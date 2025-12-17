import TaskController from './controllers/taskController.js';
import TaskListView from './views/taskList.js';
import TaskFormView from './views/taskForm.js';
import DeleteModalView from './views/deleteModal.js';

/**
 * アプリケーションエントリーポイント
 */

// DOMContentLoaded後に初期化
document.addEventListener('DOMContentLoaded', () => {
  // コントローラーを初期化
  TaskController.init();

  // ビューを初期化
  TaskListView.render(TaskController.state.filteredTasks);
  TaskListView.updateStatistics();
  TaskFormView.bindEvents();
  DeleteModalView.bindEvents();

  // イベントリスナーを設定
  setupEventListeners();
});

/**
 * グローバルなイベントリスナーを設定
 */
function setupEventListeners() {
  // タスク追加ボタン
  const addTaskBtn = document.getElementById('addTaskBtn');
  if (addTaskBtn) {
    addTaskBtn.addEventListener('click', () => {
      TaskFormView.showModal('add');
    });
  }

  // 検索入力
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      TaskController.setSearchQuery(e.target.value);
      TaskListView.render(TaskController.state.filteredTasks);
    });
  }

  // フィルタ選択
  const filterSelect = document.getElementById('filterSelect');
  if (filterSelect) {
    filterSelect.addEventListener('change', (e) => {
      TaskController.setFilterType(e.target.value);
      TaskListView.render(TaskController.state.filteredTasks);
    });
  }

  // ソート選択
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      TaskController.setSortType(e.target.value);
      TaskListView.render(TaskController.state.filteredTasks);
    });
  }
}

