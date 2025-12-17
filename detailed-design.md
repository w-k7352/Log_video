# TodoリストWebアプリケーション 詳細設計書

## 1. 設計概要

### 1.1 目的
この詳細設計書は、要件定義書と基本設計書を基に、実装レベルの詳細な仕様を定義する。

### 1.2 参照資料
- 要件定義書 v1.0
- 基本設計書 v1.0

### 1.3 設計原則
- 実装者がコードを直接書けるレベルの詳細さ
- 各モジュールの責任範囲を明確化
- エラーケースも含めた完全な仕様定義

## 2. HTML構造設計

### 2.1 index.html 構造

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Todo App</title>
  <link rel="stylesheet" href="css/styles.css">
  <link rel="stylesheet" href="css/components.css">
</head>
<body>
  <!-- ヘッダー -->
  <header class="header" role="banner">
    <h1 class="header__title">Todo App</h1>
    <div class="header__stats" id="stats" aria-live="polite">
      <!-- 統計情報が動的に挿入される -->
    </div>
  </header>

  <!-- メインコンテンツ -->
  <main class="main" role="main">
    <!-- 操作パネル -->
    <section class="control-panel" aria-label="操作パネル">
      <button class="btn btn--primary" id="addTaskBtn" aria-label="タスクを追加">
        <span aria-hidden="true">+</span> タスク追加
      </button>
      
      <div class="search-box">
        <label for="searchInput" class="sr-only">タスクを検索</label>
        <input 
          type="text" 
          id="searchInput" 
          class="input input--search" 
          placeholder="タスクを検索..."
          aria-label="タスク検索"
        >
      </div>

      <div class="filter-box">
        <label for="filterSelect" class="sr-only">フィルタ</label>
        <select id="filterSelect" class="select" aria-label="タスクフィルタ">
          <option value="all">すべて</option>
          <option value="active">未完了</option>
          <option value="completed">完了済み</option>
        </select>
      </div>

      <div class="sort-box">
        <label for="sortSelect" class="sr-only">ソート</label>
        <select id="sortSelect" class="select" aria-label="タスクソート">
          <option value="date-desc">作成日時（新しい順）</option>
          <option value="date-asc">作成日時（古い順）</option>
          <option value="due-asc">期限（近い順）</option>
          <option value="due-desc">期限（遠い順）</option>
          <option value="priority">優先度</option>
          <option value="title">タイトル順</option>
        </select>
      </div>
    </section>

    <!-- タスクリスト -->
    <section class="task-list-container" aria-label="タスク一覧">
      <ul class="task-list" id="taskList" role="list">
        <!-- タスクカードが動的に挿入される -->
      </ul>
      <div class="task-list__empty" id="emptyMessage" style="display: none;">
        タスクがありません
      </div>
    </section>
  </main>

  <!-- モーダルダイアログ: タスク追加/編集 -->
  <div class="modal" id="taskModal" role="dialog" aria-labelledby="modalTitle" aria-hidden="true">
    <div class="modal__overlay" aria-hidden="true"></div>
    <div class="modal__content">
      <div class="modal__header">
        <h2 id="modalTitle" class="modal__title">タスクを追加</h2>
        <button class="modal__close" id="closeModalBtn" aria-label="モーダルを閉じる">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      
      <form class="task-form" id="taskForm" novalidate>
        <div class="form-group">
          <label for="taskTitle" class="form-label">
            タイトル <span class="required" aria-label="必須">*</span>
          </label>
          <input 
            type="text" 
            id="taskTitle" 
            class="input" 
            required 
            maxlength="200"
            aria-required="true"
            aria-describedby="titleError"
          >
          <span class="error-message" id="titleError" role="alert" aria-live="polite"></span>
        </div>

        <div class="form-group">
          <label for="taskDescription" class="form-label">説明</label>
          <textarea 
            id="taskDescription" 
            class="textarea" 
            rows="4" 
            maxlength="1000"
            aria-describedby="descriptionError"
          ></textarea>
          <span class="error-message" id="descriptionError" role="alert" aria-live="polite"></span>
        </div>

        <div class="form-group">
          <label for="taskDueDate" class="form-label">期限（日付）</label>
          <input 
            type="date" 
            id="taskDueDate" 
            class="input"
            aria-describedby="dueDateError"
          >
          <span class="error-message" id="dueDateError" role="alert" aria-live="polite"></span>
        </div>

        <div class="form-group">
          <label for="taskDueTime" class="form-label">期限（時刻）</label>
          <input 
            type="time" 
            id="taskDueTime" 
            class="input"
            aria-describedby="dueTimeError"
          >
          <span class="error-message" id="dueTimeError" role="alert" aria-live="polite"></span>
        </div>

        <div class="form-group">
          <fieldset class="radio-group">
            <legend class="form-label">優先度 <span class="required" aria-label="必須">*</span></legend>
            <div class="radio-group__options">
              <label class="radio-label">
                <input 
                  type="radio" 
                  name="priority" 
                  value="high" 
                  class="radio"
                  aria-required="true"
                >
                <span>高</span>
              </label>
              <label class="radio-label">
                <input 
                  type="radio" 
                  name="priority" 
                  value="medium" 
                  class="radio" 
                  checked
                  aria-required="true"
                >
                <span>中</span>
              </label>
              <label class="radio-label">
                <input 
                  type="radio" 
                  name="priority" 
                  value="low" 
                  class="radio"
                  aria-required="true"
                >
                <span>低</span>
              </label>
            </div>
          </fieldset>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn--secondary" id="cancelBtn">キャンセル</button>
          <button type="submit" class="btn btn--primary" id="saveBtn">保存</button>
        </div>
      </form>
    </div>
  </div>

  <!-- モーダルダイアログ: 削除確認 -->
  <div class="modal" id="deleteModal" role="dialog" aria-labelledby="deleteModalTitle" aria-hidden="true">
    <div class="modal__overlay" aria-hidden="true"></div>
    <div class="modal__content modal__content--small">
      <div class="modal__header">
        <h2 id="deleteModalTitle" class="modal__title">タスクを削除しますか？</h2>
        <button class="modal__close" id="closeDeleteModalBtn" aria-label="モーダルを閉じる">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <div class="modal__body">
        <p>この操作は取り消せません。</p>
      </div>
      <div class="modal__footer">
        <button type="button" class="btn btn--secondary" id="cancelDeleteBtn">キャンセル</button>
        <button type="button" class="btn btn--danger" id="confirmDeleteBtn">削除</button>
      </div>
    </div>
  </div>

  <!-- フッター -->
  <footer class="footer" role="contentinfo">
    <p>&copy; 2025 Todo App</p>
  </footer>

  <!-- JavaScript -->
  <script type="module" src="js/main.js"></script>
</body>
</html>
```

### 2.2 タスクカードのHTML構造（動的に生成）

```html
<li class="task-card" data-task-id="${task.id}" data-priority="${task.priority}">
  <div class="task-card__content">
    <div class="task-card__header">
      <label class="checkbox-label">
        <input 
          type="checkbox" 
          class="checkbox" 
          data-task-id="${task.id}"
          ${task.completed ? 'checked' : ''}
          aria-label="タスクを${task.completed ? '未完了' : '完了'}にする"
        >
        <span class="checkbox-custom" aria-hidden="true"></span>
      </label>
      
      <span class="priority-badge priority-badge--${task.priority}" aria-label="優先度: ${task.priority}">
        ${task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
      </span>
      
      <h3 class="task-card__title ${task.completed ? 'task-card__title--completed' : ''}">
        ${escapeHtml(task.title)}
      </h3>
    </div>

    ${task.dueDate ? `
      <div class="task-card__due-date ${getDueDateClass(task.dueDate)}" aria-label="期限: ${formatDate(task.dueDate)}">
        <span class="icon" aria-hidden="true">📅</span>
        <time datetime="${task.dueDate}">${formatDate(task.dueDate)}</time>
      </div>
    ` : ''}

    ${task.description ? `
      <div class="task-card__description">
        <button 
          class="task-card__toggle-description" 
          data-task-id="${task.id}"
          aria-expanded="false"
          aria-controls="description-${task.id}"
        >
          <span class="icon" aria-hidden="true">📝</span>
          <span class="toggle-text">説明を表示</span>
        </button>
        <div 
          class="task-card__description-content" 
          id="description-${task.id}" 
          style="display: none;"
        >
          ${escapeHtml(task.description)}
        </div>
      </div>
    ` : ''}

    <div class="task-card__actions">
      <button 
        class="btn btn--icon btn--edit" 
        data-task-id="${task.id}"
        aria-label="タスクを編集"
        title="編集"
      >
        <span aria-hidden="true">✏️</span>
      </button>
      <button 
        class="btn btn--icon btn--delete" 
        data-task-id="${task.id}"
        aria-label="タスクを削除"
        title="削除"
      >
        <span aria-hidden="true">🗑️</span>
      </button>
    </div>
  </div>
</li>
```

## 3. CSS設計詳細

### 3.1 CSS変数（カラースキーム）

```css
:root {
  /* カラーパレット */
  --color-primary: #4a90e2;
  --color-primary-dark: #357abd;
  --color-secondary: #95a5a6;
  --color-danger: #e74c3c;
  --color-success: #2ecc71;
  --color-warning: #f39c12;
  
  /* 優先度カラー */
  --color-priority-high: #e74c3c;
  --color-priority-medium: #f39c12;
  --color-priority-low: #3498db;
  
  /* 背景色 */
  --color-bg-primary: #ffffff;
  --color-bg-secondary: #f8f9fa;
  --color-bg-tertiary: #e9ecef;
  
  /* テキストカラー */
  --color-text-primary: #2c3e50;
  --color-text-secondary: #7f8c8d;
  --color-text-disabled: #bdc3c7;
  
  /* ボーダー */
  --color-border: #dee2e6;
  --color-border-focus: #4a90e2;
  
  /* フォント */
  --font-family-base: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-size-base: 16px;
  --font-size-sm: 14px;
  --font-size-lg: 18px;
  --font-size-xl: 24px;
  --font-weight-normal: 400;
  --font-weight-bold: 700;
  
  /* スペーシング */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  
  /* ボーダー半径 */
  --border-radius-sm: 4px;
  --border-radius-md: 8px;
  --border-radius-lg: 12px;
  
  /* シャドウ */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 2px 4px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 4px 8px rgba(0, 0, 0, 0.15);
  
  /* トランジション */
  --transition-fast: 0.15s ease;
  --transition-base: 0.3s ease;
}

/* ダークモード（将来実装用） */
[data-theme="dark"] {
  --color-bg-primary: #1a1a1a;
  --color-bg-secondary: #2d2d2d;
  --color-text-primary: #ffffff;
  --color-text-secondary: #b0b0b0;
}
```

### 3.2 主要コンポーネントスタイル

#### 3.2.1 ボタン

```css
.btn {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid transparent;
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-normal);
  cursor: pointer;
  transition: all var(--transition-fast);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
}

.btn--primary {
  background-color: var(--color-primary);
  color: white;
}

.btn--primary:hover {
  background-color: var(--color-primary-dark);
}

.btn--secondary {
  background-color: var(--color-bg-secondary);
  color: var(--color-text-primary);
  border-color: var(--color-border);
}

.btn--danger {
  background-color: var(--color-danger);
  color: white;
}

.btn--icon {
  padding: var(--spacing-xs);
  background: transparent;
  border: none;
  font-size: var(--font-size-lg);
}
```

#### 3.2.2 タスクカード

```css
.task-card {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-fast);
}

.task-card:hover {
  box-shadow: var(--shadow-md);
}

.task-card__title--completed {
  text-decoration: line-through;
  color: var(--color-text-secondary);
}

.priority-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-bold);
  color: white;
}

.priority-badge--high {
  background-color: var(--color-priority-high);
}

.priority-badge--medium {
  background-color: var(--color-priority-medium);
}

.priority-badge--low {
  background-color: var(--color-priority-low);
}

.due-date--overdue {
  color: var(--color-danger);
  font-weight: var(--font-weight-bold);
}

.due-date--soon {
  color: var(--color-warning);
  font-weight: var(--font-weight-bold);
}
```

#### 3.2.3 モーダル

```css
.modal {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
}

.modal[aria-hidden="false"] {
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal__overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
}

.modal__content {
  position: relative;
  background: var(--color-bg-primary);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-lg);
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
  z-index: 1001;
}
```

### 3.3 レスポンシブデザイン

```css
/* モバイル（767px以下） */
@media (max-width: 767px) {
  .control-panel {
    flex-direction: column;
    gap: var(--spacing-sm);
  }

  .task-card {
    padding: var(--spacing-sm);
  }

  .modal__content {
    width: 95%;
    padding: var(--spacing-md);
  }
}

/* タブレット（768px～1199px） */
@media (min-width: 768px) and (max-width: 1199px) {
  .control-panel {
    flex-wrap: wrap;
  }
}

/* デスクトップ（1200px以上） */
@media (min-width: 1200px) {
  .main {
    max-width: 1200px;
    margin: 0 auto;
  }
}
```

## 4. JavaScript実装詳細

### 4.1 モジュール: models/Task.js

#### 4.1.1 クラス定義

```javascript
/**
 * タスクモデルクラス
 * @class Task
 */
class Task {
  /**
   * コンストラクタ
   * @param {Object} data - タスクデータ
   * @param {string} [data.id] - タスクID（未指定時は自動生成）
   * @param {string} data.title - タスクタイトル（必須）
   * @param {string} [data.description=''] - タスク説明
   * @param {string|null} [data.dueDate=null] - 期限日時（ISO 8601形式）
   * @param {('high'|'medium'|'low')} [data.priority='medium'] - 優先度
   * @param {boolean} [data.completed=false] - 完了状態
   * @param {string} [data.createdAt] - 作成日時（ISO 8601形式）
   * @param {string} [data.updatedAt] - 更新日時（ISO 8601形式）
   */
  constructor(data) {
    this.id = data.id || this.generateId();
    this.title = data.title.trim();
    this.description = (data.description || '').trim();
    this.dueDate = data.dueDate || null;
    this.priority = data.priority || 'medium';
    this.completed = data.completed || false;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  /**
   * UUID v4を生成
   * @returns {string} UUID文字列
   */
  generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * バリデーション
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    // タイトルバリデーション
    if (!this.title || this.title.length === 0) {
      errors.push({ field: 'title', message: 'タイトルを入力してください' });
    } else if (this.title.length > 200) {
      errors.push({ field: 'title', message: 'タイトルは200文字以内で入力してください' });
    }

    // 説明バリデーション
    if (this.description.length > 1000) {
      errors.push({ field: 'description', message: '説明は1000文字以内で入力してください' });
    }

    // 優先度バリデーション
    if (!['high', 'medium', 'low'].includes(this.priority)) {
      errors.push({ field: 'priority', message: '優先度が不正です' });
    }

    return {
      valid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 完了状態を切り替え
   */
  toggleCompleted() {
    this.completed = !this.completed;
    this.updatedAt = new Date().toISOString();
  }

  /**
   * タスクを更新
   * @param {Object} updateData - 更新データ
   */
  update(updateData) {
    if (updateData.title !== undefined) {
      this.title = updateData.title.trim();
    }
    if (updateData.description !== undefined) {
      this.description = updateData.description.trim();
    }
    if (updateData.dueDate !== undefined) {
      this.dueDate = updateData.dueDate;
    }
    if (updateData.priority !== undefined) {
      this.priority = updateData.priority;
    }
    this.updatedAt = new Date().toISOString();
  }

  /**
   * オブジェクトに変換（localStorage保存用）
   * @returns {Object}
   */
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      dueDate: this.dueDate,
      priority: this.priority,
      completed: this.completed,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}
```

### 4.2 モジュール: services/storage.js

#### 4.2.1 ストレージサービス

```javascript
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
```

### 4.3 モジュール: utils/dateUtils.js

#### 4.3.1 日付ユーティリティ

```javascript
/**
 * 日付処理ユーティリティ
 */
const DateUtils = {
  /**
   * ISO 8601形式の日時文字列をフォーマット
   * @param {string} dateString - ISO 8601形式の日時文字列
   * @returns {string} フォーマット済み日時文字列（例: "2025/01/15 14:30"）
   */
  formatDate(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}/${month}/${day} ${hours}:${minutes}`;
  },

  /**
   * 日付と時刻の入力値を結合してISO 8601形式に変換
   * @param {string} dateValue - 日付入力値（YYYY-MM-DD形式）
   * @param {string} timeValue - 時刻入力値（HH:mm形式）
   * @returns {string|null} ISO 8601形式の日時文字列、またはnull
   */
  combineDateTime(dateValue, timeValue) {
    if (!dateValue) return null;
    
    const dateTimeString = timeValue 
      ? `${dateValue}T${timeValue}:00` 
      : `${dateValue}T00:00:00`;
    
    const date = new Date(dateTimeString);
    return isNaN(date.getTime()) ? null : date.toISOString();
  },

  /**
   * ISO 8601形式の日時文字列を日付と時刻に分割
   * @param {string} dateString - ISO 8601形式の日時文字列
   * @returns {Object} {date: string, time: string}
   */
  splitDateTime(dateString) {
    if (!dateString) return { date: '', time: '' };

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return { date: '', time: '' };

    const dateStr = date.toISOString().split('T')[0];
    const timeStr = date.toTimeString().slice(0, 5); // HH:mm形式

    return { date: dateStr, time: timeStr };
  },

  /**
   * 期限超過チェック
   * @param {string} dateString - ISO 8601形式の日時文字列
   * @returns {boolean} 期限超過しているかどうか
   */
  isOverdue(dateString) {
    if (!dateString) return false;
    
    const dueDate = new Date(dateString);
    const now = new Date();
    return dueDate < now;
  },

  /**
   * 期限間近チェック
   * @param {string} dateString - ISO 8601形式の日時文字列
   * @param {number} hours - 何時間以内を「間近」とするか（デフォルト: 24）
   * @returns {boolean} 期限間近かどうか
   */
  isDueSoon(dateString, hours = 24) {
    if (!dateString) return false;

    const dueDate = new Date(dateString);
    const now = new Date();
    const diffMs = dueDate.getTime() - now.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    return diffHours > 0 && diffHours <= hours;
  }
};
```

### 4.4 モジュール: utils/validators.js

#### 4.4.1 バリデーション

```javascript
/**
 * バリデーションユーティリティ
 */
const Validators = {
  /**
   * タイトルバリデーション
   * @param {string} title - タイトル
   * @returns {Object} {valid: boolean, message: string}
   */
  validateTitle(title) {
    const trimmed = (title || '').trim();
    
    if (trimmed.length === 0) {
      return { valid: false, message: 'タイトルを入力してください' };
    }
    
    if (trimmed.length > 200) {
      return { valid: false, message: 'タイトルは200文字以内で入力してください' };
    }
    
    return { valid: true, message: '' };
  },

  /**
   * 説明バリデーション
   * @param {string} description - 説明
   * @returns {Object} {valid: boolean, message: string}
   */
  validateDescription(description) {
    const text = description || '';
    
    if (text.length > 1000) {
      return { valid: false, message: '説明は1000文字以内で入力してください' };
    }
    
    return { valid: true, message: '' };
  },

  /**
   * 期限バリデーション
   * @param {string} dateValue - 日付入力値
   * @param {string} timeValue - 時刻入力値
   * @returns {Object} {valid: boolean, message: string}
   */
  validateDueDate(dateValue, timeValue) {
    if (!dateValue) {
      return { valid: true, message: '' }; // 期限は任意
    }

    const dateTimeString = DateUtils.combineDateTime(dateValue, timeValue);
    if (!dateTimeString) {
      return { valid: false, message: '有効な日時を入力してください' };
    }

    return { valid: true, message: '' };
  }
};
```

### 4.5 モジュール: controllers/taskController.js

#### 4.5.1 タスクコントローラー

```javascript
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
```

### 4.6 モジュール: views/taskList.js

#### 4.6.1 タスクリストビュー

```javascript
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
```

### 4.7 モジュール: views/taskForm.js

#### 4.7.1 タスクフォームビュー

```javascript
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
```

### 4.8 モジュール: main.js

#### 4.8.1 エントリーポイント

```javascript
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
```

### 4.9 モジュール: views/deleteModal.js

#### 4.9.1 削除確認モーダルビュー

```javascript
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
```

## 5. データフロー詳細

### 5.1 タスク追加のデータフロー

```
1. ユーザーが「タスク追加」ボタンをクリック
   ↓
2. TaskFormView.showModal('add') が呼ばれる
   ↓
3. モーダルが表示され、フォームがリセットされる
   ↓
4. ユーザーがフォームに入力
   ↓
5. 「保存」ボタンクリック
   ↓
6. TaskFormView.handleSubmit() が実行される
   ↓
7. バリデーション実行（Validators）
   ↓
8. バリデーション成功時：
   - TaskController.addTask() が呼ばれる
   - 新しいTaskインスタンスが作成される
   - TaskController.state.tasks に追加される
   - StorageService.saveTasks() でlocalStorageに保存
   - TaskController.applyFilters() でフィルタ/ソート適用
   ↓
9. TaskListView.render() でUI更新
   ↓
10. TaskListView.updateStatistics() で統計情報更新
   ↓
11. TaskFormView.hideModal() でモーダルを閉じる
```

### 5.2 タスク表示のデータフロー

```
1. アプリケーション起動時
   ↓
2. main.js の DOMContentLoaded イベント
   ↓
3. TaskController.init() が呼ばれる
   ↓
4. StorageService.loadTasks() でlocalStorageから読み込み
   ↓
5. TaskController.state.tasks に設定
   ↓
6. TaskController.applyFilters() でフィルタ/ソート/検索適用
   ↓
7. TaskListView.render(TaskController.state.filteredTasks) で描画
   ↓
8. 各タスクに対して TaskListView.createTaskCard() でHTML生成
   ↓
9. DOMに挿入
```

## 6. エラーハンドリング詳細

### 6.1 バリデーションエラー

- **実装箇所**: `utils/validators.js`, `models/Task.js`
- **表示方法**: フォームの各フィールド下に赤色テキストで表示
- **エラーメッセージID**: `{fieldId}Error` (例: `titleError`)

### 6.2 ストレージエラー

- **localStorage未対応**: 警告をコンソールに出力、メモリのみで動作
- **クォータ超過**: アラート表示、保存失敗
- **読み込みエラー**: 空配列で初期化、エラーログ出力

### 6.3 予期しないエラー

- **try-catch**: 各主要処理でtry-catchを使用
- **エラーログ**: console.errorで詳細を出力
- **ユーザー通知**: 必要に応じてアラートまたはトースト表示

## 7. パフォーマンス最適化詳細

### 7.1 レンダリング最適化

- **イベントデリゲーション**: タスクリスト全体にリスナーを設定
- **差分更新検討**: 変更があったタスクのみ再描画（将来実装）

### 7.2 ストレージ最適化

- **バッチ操作**: 複数のタスク変更をまとめて保存（現状は各操作ごとに保存）
- **データサイズ**: 不要なデータは保存しない

## 8. アクセシビリティ詳細

### 8.1 ARIA属性

- `role="dialog"`: モーダルダイアログ
- `aria-labelledby`: ダイアログのタイトル
- `aria-hidden`: 非表示状態
- `aria-live`: 動的に更新される要素
- `aria-label`: アイコンボタンなどのラベル

### 8.2 キーボード操作

- **Tab**: フォーカス移動
- **Enter**: フォーム送信、ボタン実行
- **Escape**: モーダルを閉じる
- **フォーカストラップ**: モーダル内でのフォーカス管理

## 9. 実装上の注意事項

### 9.1 XSS対策

- ユーザー入力は `escapeHtml()` 関数でエスケープ
- `innerHTML` を使用する際は必ずエスケープ処理

### 9.2 日付処理

- すべての日時はISO 8601形式で保存
- 表示時のみローカル形式に変換

### 9.3 状態管理

- アプリケーション状態は `TaskController.state` で一元管理
- 状態変更時は必ずUI更新を実行

### 9.4 イベントリスナー

- 不要なイベントリスナーの削除を忘れない
- イベントデリゲーションを活用してメモリ使用量を削減

---

**作成日**: 2025年1月
**バージョン**: 1.0
**更新履歴**:
- v1.0 (2025-01): 初版作成

