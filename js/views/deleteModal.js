import TaskController from '../controllers/taskController.js';
import TaskListView from './taskList.js';

/**
 * 削除確認モーダルビュー
 */
const DeleteModalView = {
  /**
   * モーダルを表示
   */
  show() {
    const modal = document.getElementById('deleteModal');
    if (!modal) return;

    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('cancelDeleteBtn')?.focus();
  },

  /**
   * モーダルを非表示
   */
  hide() {
    const modal = document.getElementById('deleteModal');
    if (!modal) return;

    modal.setAttribute('aria-hidden', 'true');
    TaskController.state.deletingTaskId = null;
  },

  /**
   * 削除を確認
   */
  confirmDelete() {
    const taskId = TaskController.state.deletingTaskId;
    if (!taskId) return;

    const result = TaskController.deleteTask(taskId);
    if (result.success) {
      TaskListView.render(TaskController.state.filteredTasks);
      TaskListView.updateStatistics();
      this.hide();
    } else {
      alert('タスクの削除に失敗しました');
    }
  },

  /**
   * イベントリスナーを設定
   */
  bindEvents() {
    const modal = document.getElementById('deleteModal');
    const closeBtn = document.getElementById('closeDeleteModalBtn');
    const cancelBtn = document.getElementById('cancelDeleteBtn');
    const confirmBtn = document.getElementById('confirmDeleteBtn');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.hide());
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.hide());
    }

    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => this.confirmDelete());
    }

    if (modal) {
      const overlay = modal.querySelector('.modal__overlay');
      if (overlay) {
        overlay.addEventListener('click', () => this.hide());
      }

      modal.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.hide();
        }
      });
    }
  }
};

export default DeleteModalView;

