import TaskController from '../controllers/taskController.js';
import DateUtils from '../utils/dateUtils.js';
import TaskFormView from './taskForm.js';
import DeleteModalView from './deleteModal.js';

/**
 * タスクリストビュー
 */
const TaskListView = {
  /**
   * タスクリストを描画
   * @param {Task[]} tasks - タスク配列
   */
  render(tasks) {
    const taskListElement = document.getElementById('taskList');
    const emptyMessageElement = document.getElementById('emptyMessage');

    if (!taskListElement) return;

    // リストをクリア
    taskListElement.innerHTML = '';

    if (tasks.length === 0) {
      taskListElement.style.display = 'none';
      if (emptyMessageElement) {
        emptyMessageElement.style.display = 'block';
      }
      return;
    }

    taskListElement.style.display = 'block';
    if (emptyMessageElement) {
      emptyMessageElement.style.display = 'none';
    }

    // タスクカードを生成
    tasks.forEach(task => {
      const taskCard = this.createTaskCard(task);
      taskListElement.appendChild(taskCard);
    });

    // イベントリスナーを設定
    this.bindTaskEvents();
  },

  /**
   * タスクカード要素を生成
   * @param {Task} task - タスクオブジェクト
   * @returns {HTMLElement} タスクカード要素
   */
  createTaskCard(task) {
    const li = document.createElement('li');
    li.className = 'task-card';
    li.setAttribute('data-task-id', task.id);
    li.setAttribute('data-priority', task.priority);

    const dueDateClass = this.getDueDateClass(task.dueDate);
    const dueDateHtml = task.dueDate 
      ? `<div class="task-card__due-date ${dueDateClass}">
           <span class="icon" aria-hidden="true">📅</span>
           <time datetime="${task.dueDate}">${DateUtils.formatDate(task.dueDate)}</time>
         </div>`
      : '';

    const descriptionHtml = task.description
      ? `<div class="task-card__description">
           <button class="task-card__toggle-description" data-task-id="${task.id}" aria-expanded="false">
             <span class="icon" aria-hidden="true">📝</span>
             <span class="toggle-text">説明を表示</span>
           </button>
           <div class="task-card__description-content" id="description-${task.id}" style="display: none;">
             ${this.escapeHtml(task.description)}
           </div>
         </div>`
      : '';

    const priorityLabel = task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低';

    li.innerHTML = `
      <div class="task-card__content">
        <div class="task-card__header">
          <label class="checkbox-label">
            <input type="checkbox" class="checkbox" data-task-id="${task.id}" ${task.completed ? 'checked' : ''}
                   aria-label="タスクを${task.completed ? '未完了' : '完了'}にする">
            <span class="checkbox-custom" aria-hidden="true"></span>
          </label>
          <span class="priority-badge priority-badge--${task.priority}">${priorityLabel}</span>
          <h3 class="task-card__title ${task.completed ? 'task-card__title--completed' : ''}">
            ${this.escapeHtml(task.title)}
          </h3>
        </div>
        ${dueDateHtml}
        ${descriptionHtml}
        <div class="task-card__actions">
          <button class="btn btn--icon btn--edit" data-task-id="${task.id}" aria-label="タスクを編集">
            <span aria-hidden="true">✏️</span>
          </button>
          <button class="btn btn--icon btn--delete" data-task-id="${task.id}" aria-label="タスクを削除">
            <span aria-hidden="true">🗑️</span>
          </button>
        </div>
      </div>
    `;

    return li;
  },

  /**
   * 期限に応じたCSSクラスを取得
   * @param {string|null} dueDate - 期限日時
   * @returns {string} CSSクラス名
   */
  getDueDateClass(dueDate) {
    if (!dueDate) return '';
    if (DateUtils.isOverdue(dueDate)) return 'due-date--overdue';
    if (DateUtils.isDueSoon(dueDate)) return 'due-date--soon';
    return '';
  },

  /**
   * HTMLエスケープ
   * @param {string} text - エスケープするテキスト
   * @returns {string} エスケープ済みテキスト
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * タスクカードのイベントを設定
   */
  bindTaskEvents() {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;

    // イベントデリゲーション
    taskList.addEventListener('change', (e) => {
      if (e.target.classList.contains('checkbox')) {
        const taskId = e.target.getAttribute('data-task-id');
        TaskController.toggleTaskCompleted(taskId);
        this.render(TaskController.state.filteredTasks);
        this.updateStatistics();
      }
    });

    taskList.addEventListener('click', (e) => {
      const taskId = e.target.closest('[data-task-id]')?.getAttribute('data-task-id');
      if (!taskId) return;

      if (e.target.closest('.btn--edit')) {
        TaskFormView.showModal('edit', TaskController.state.tasks.find(t => t.id === taskId));
      } else if (e.target.closest('.btn--delete')) {
        TaskController.state.deletingTaskId = taskId;
        DeleteModalView.show();
      } else if (e.target.closest('.task-card__toggle-description')) {
        this.toggleDescription(taskId);
      }
    });
  },

  /**
   * 説明の表示/非表示を切り替え
   * @param {string} taskId - タスクID
   */
  toggleDescription(taskId) {
    const button = document.querySelector(`.task-card__toggle-description[data-task-id="${taskId}"]`);
    const content = document.getElementById(`description-${taskId}`);
    
    if (!button || !content) return;

    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    content.style.display = isExpanded ? 'none' : 'block';
    button.setAttribute('aria-expanded', !isExpanded);
    button.querySelector('.toggle-text').textContent = isExpanded ? '説明を表示' : '説明を非表示';
  },

  /**
   * 統計情報を更新
   */
  updateStatistics() {
    const stats = TaskController.getStatistics();
    const statsElement = document.getElementById('stats');
    
    if (!statsElement) return;

    statsElement.innerHTML = `
      <span>完了: ${stats.completed}</span>
      <span>未完了: ${stats.active}</span>
      ${stats.overdue > 0 ? `<span class="stats--warning">期限超過: ${stats.overdue}</span>` : ''}
    `;
  }
};

export default TaskListView;

