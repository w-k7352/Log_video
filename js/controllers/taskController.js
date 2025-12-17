import Task from '../models/Task.js';
import StorageService from '../services/storage.js';

/**
 * タスク管理コントローラー
 */
const TaskController = {
  /**
   * アプリケーション状態
   */
  state: {
    tasks: [],
    filteredTasks: [],
    filterType: 'all',
    sortType: 'date-desc',
    searchQuery: '',
    editingTaskId: null,
    deletingTaskId: null,
    showModal: false,
    modalType: null
  },

  /**
   * 初期化
   */
  init() {
    this.loadTasks();
    this.applyFilters();
  },

  /**
   * タスクを読み込み
   */
  loadTasks() {
    this.state.tasks = StorageService.loadTasks();
    this.applyFilters();
  },

  /**
   * タスクを追加
   * @param {Object} taskData - タスクデータ
   * @returns {boolean} 成功したかどうか
   */
  addTask(taskData) {
    try {
      const task = new Task(taskData);
      const validation = task.validate();
      
      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }

      this.state.tasks.push(task);
      StorageService.saveTasks(this.state.tasks);
      this.applyFilters();
      
      return { success: true, task: task };
    } catch (error) {
      console.error('Failed to add task:', error);
      return { success: false, errors: [{ message: 'タスクの追加に失敗しました' }] };
    }
  },

  /**
   * タスクを更新
   * @param {string} taskId - タスクID
   * @param {Object} updateData - 更新データ
   * @returns {boolean} 成功したかどうか
   */
  updateTask(taskId, updateData) {
    try {
      const task = this.state.tasks.find(t => t.id === taskId);
      if (!task) {
        return { success: false, errors: [{ message: 'タスクが見つかりません' }] };
      }

      task.update(updateData);
      const validation = task.validate();
      
      if (!validation.valid) {
        // 元に戻す
        this.loadTasks();
        return { success: false, errors: validation.errors };
      }

      StorageService.saveTasks(this.state.tasks);
      this.applyFilters();
      
      return { success: true, task: task };
    } catch (error) {
      console.error('Failed to update task:', error);
      return { success: false, errors: [{ message: 'タスクの更新に失敗しました' }] };
    }
  },

  /**
   * タスクを削除
   * @param {string} taskId - タスクID
   * @returns {boolean} 成功したかどうか
   */
  deleteTask(taskId) {
    try {
      const index = this.state.tasks.findIndex(t => t.id === taskId);
      if (index === -1) {
        return { success: false, errors: [{ message: 'タスクが見つかりません' }] };
      }

      this.state.tasks.splice(index, 1);
      StorageService.saveTasks(this.state.tasks);
      this.applyFilters();
      
      return { success: true };
    } catch (error) {
      console.error('Failed to delete task:', error);
      return { success: false, errors: [{ message: 'タスクの削除に失敗しました' }] };
    }
  },

  /**
   * タスクの完了状態を切り替え
   * @param {string} taskId - タスクID
   */
  toggleTaskCompleted(taskId) {
    const task = this.state.tasks.find(t => t.id === taskId);
    if (task) {
      task.toggleCompleted();
      StorageService.saveTasks(this.state.tasks);
      this.applyFilters();
    }
  },

  /**
   * フィルタとソートを適用
   */
  applyFilters() {
    let filtered = [...this.state.tasks];

    // フィルタ適用
    if (this.state.filterType === 'active') {
      filtered = filtered.filter(task => !task.completed);
    } else if (this.state.filterType === 'completed') {
      filtered = filtered.filter(task => task.completed);
    }

    // 検索適用
    if (this.state.searchQuery.trim()) {
      const query = this.state.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
      );
    }

    // ソート適用
    filtered.sort((a, b) => {
      switch (this.state.sortType) {
        case 'date-desc':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'date-asc':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'due-asc':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        case 'due-desc':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return -1;
          if (!b.dueDate) return 1;
          return new Date(b.dueDate) - new Date(a.dueDate);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'title':
          return a.title.localeCompare(b.title, 'ja');
        default:
          return 0;
      }
    });

    this.state.filteredTasks = filtered;
  },

  /**
   * フィルタタイプを設定
   * @param {string} filterType - フィルタタイプ
   */
  setFilterType(filterType) {
    this.state.filterType = filterType;
    this.applyFilters();
  },

  /**
   * ソートタイプを設定
   * @param {string} sortType - ソートタイプ
   */
  setSortType(sortType) {
    this.state.sortType = sortType;
    this.applyFilters();
  },

  /**
   * 検索クエリを設定
   * @param {string} query - 検索クエリ
   */
  setSearchQuery(query) {
    this.state.searchQuery = query;
    this.applyFilters();
  },

  /**
   * 統計情報を取得
   * @returns {Object} 統計情報
   */
  getStatistics() {
    const now = new Date();
    
    return {
      total: this.state.tasks.length,
      completed: this.state.tasks.filter(t => t.completed).length,
      active: this.state.tasks.filter(t => !t.completed).length,
      overdue: this.state.tasks.filter(t => 
        !t.completed && t.dueDate && new Date(t.dueDate) < now
      ).length
    };
  }
};

export default TaskController;

