import TaskController from '../controllers/taskController.js';
import TaskListView from './taskList.js';
import DateUtils from '../utils/dateUtils.js';
import Validators from '../utils/validators.js';

/**
 * タスクフォームビュー
 */
const TaskFormView = {
  /**
   * モーダルを表示
   * @param {string} type - モーダルタイプ（'add' | 'edit'）
   * @param {Task} [task] - 編集時のタスクオブジェクト
   */
  showModal(type, task = null) {
    const modal = document.getElementById('taskModal');
    const form = document.getElementById('taskForm');
    const titleElement = document.getElementById('modalTitle');

    if (!modal || !form || !titleElement) return;

    TaskController.state.modalType = type;
    TaskController.state.showModal = true;

    if (type === 'edit' && task) {
      TaskController.state.editingTaskId = task.id;
      titleElement.textContent = 'タスクを編集';
      this.populateForm(task);
    } else {
      TaskController.state.editingTaskId = null;
      titleElement.textContent = 'タスクを追加';
      this.resetForm();
    }

    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('taskTitle')?.focus();
    
    // フォーカストラップ
    this.setupFocusTrap(modal);
  },

  /**
   * モーダルを非表示
   */
  hideModal() {
    const modal = document.getElementById('taskModal');
    if (!modal) return;

    modal.setAttribute('aria-hidden', 'true');
    TaskController.state.showModal = false;
    TaskController.state.modalType = null;
    TaskController.state.editingTaskId = null;
    this.resetForm();
  },

  /**
   * フォームにタスクデータを設定（編集時）
   * @param {Task} task - タスクオブジェクト
   */
  populateForm(task) {
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description;
    
    const { date, time } = DateUtils.splitDateTime(task.dueDate);
    document.getElementById('taskDueDate').value = date;
    document.getElementById('taskDueTime').value = time;

    const priorityRadio = document.querySelector(`input[name="priority"][value="${task.priority}"]`);
    if (priorityRadio) {
      priorityRadio.checked = true;
    }

    this.clearErrors();
  },

  /**
   * フォームをリセット
   */
  resetForm() {
    const form = document.getElementById('taskForm');
    if (form) {
      form.reset();
      // 優先度をデフォルト（中）に設定
      const mediumRadio = document.querySelector('input[name="priority"][value="medium"]');
      if (mediumRadio) {
        mediumRadio.checked = true;
      }
    }
    this.clearErrors();
  },

  /**
   * エラーメッセージをクリア
   */
  clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
      el.textContent = '';
      el.classList.remove('error-message--show');
    });
  },

  /**
   * エラーメッセージを表示
   * @param {string} fieldId - フィールドID
   * @param {string} message - エラーメッセージ
   */
  showError(fieldId, message) {
    const errorElement = document.getElementById(`${fieldId}Error`);
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.add('error-message--show');
    }
  },

  /**
   * フォーム送信処理
   * @param {Event} e - イベントオブジェクト
   */
  handleSubmit(e) {
    e.preventDefault();
    this.clearErrors();

    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const dueDate = document.getElementById('taskDueDate').value;
    const dueTime = document.getElementById('taskDueTime').value;
    const priority = document.querySelector('input[name="priority"]:checked')?.value;

    // バリデーション
    let hasError = false;

    const titleValidation = Validators.validateTitle(title);
    if (!titleValidation.valid) {
      this.showError('title', titleValidation.message);
      hasError = true;
    }

    const descValidation = Validators.validateDescription(description);
    if (!descValidation.valid) {
      this.showError('description', descValidation.message);
      hasError = true;
    }

    const dateValidation = Validators.validateDueDate(dueDate, dueTime);
    if (!dateValidation.valid) {
      this.showError('dueDate', dateValidation.message);
      hasError = true;
    }

    if (hasError) {
      return;
    }

    // タスクデータを準備
    const taskData = {
      title,
      description,
      dueDate: DateUtils.combineDateTime(dueDate, dueTime),
      priority
    };

    // 追加または更新
    let result;
    if (TaskController.state.modalType === 'edit') {
      result = TaskController.updateTask(TaskController.state.editingTaskId, taskData);
    } else {
      result = TaskController.addTask(taskData);
    }

    if (result.success) {
      TaskListView.render(TaskController.state.filteredTasks);
      TaskListView.updateStatistics();
      this.hideModal();
    } else {
      // エラー表示
      result.errors?.forEach(error => {
        if (error.field) {
          this.showError(error.field, error.message);
        }
      });
    }
  },

  /**
   * フォーカストラップを設定（アクセシビリティ）
   * @param {HTMLElement} modal - モーダル要素
   */
  setupFocusTrap(modal) {
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    modal.addEventListener('keydown', handleTabKey);
  },

  /**
   * イベントリスナーを設定
   */
  bindEvents() {
    const form = document.getElementById('taskForm');
    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const modal = document.getElementById('taskModal');

    if (form) {
      form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.hideModal());
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.hideModal());
    }

    if (modal) {
      const overlay = modal.querySelector('.modal__overlay');
      if (overlay) {
        overlay.addEventListener('click', () => this.hideModal());
      }

      // Escapeキーで閉じる
      modal.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.hideModal();
        }
      });
    }
  }
};

export default TaskFormView;

