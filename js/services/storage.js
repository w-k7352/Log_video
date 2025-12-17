import Task from '../models/Task.js';

/**
 * ローカルストレージ管理サービス
 */
const StorageService = {
  STORAGE_KEY: 'todoApp_tasks',

  /**
   * タスク配列を保存
   * @param {Task[]} tasks - タスク配列
   * @returns {boolean} 成功したかどうか
   */
  saveTasks(tasks) {
    try {
      if (!this.isStorageAvailable()) {
        console.warn('localStorage is not available');
        return false;
      }

      const tasksData = tasks.map(task => task.toJSON ? task.toJSON() : task);
      const jsonString = JSON.stringify(tasksData);
      localStorage.setItem(this.STORAGE_KEY, jsonString);
      return true;
    } catch (error) {
      console.error('Failed to save tasks:', error);
      // クォータ超過エラーの場合
      if (error.name === 'QuotaExceededError') {
        alert('ストレージの容量が不足しています。一部のデータのみ保存されました。');
      }
      return false;
    }
  },

  /**
   * タスク配列を読み込み
   * @returns {Task[]} タスク配列
   */
  loadTasks() {
    try {
      if (!this.isStorageAvailable()) {
        return [];
      }

      const jsonString = localStorage.getItem(this.STORAGE_KEY);
      if (!jsonString) {
        return [];
      }

      const tasksData = JSON.parse(jsonString);
      return tasksData.map(data => new Task(data));
    } catch (error) {
      console.error('Failed to load tasks:', error);
      return [];
    }
  },

  /**
   * すべてのタスクを削除
   */
  clearTasks() {
    try {
      if (this.isStorageAvailable()) {
        localStorage.removeItem(this.STORAGE_KEY);
      }
    } catch (error) {
      console.error('Failed to clear tasks:', error);
    }
  },

  /**
   * localStorageが利用可能かチェック
   * @returns {boolean}
   */
  isStorageAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }
};

export default StorageService;

