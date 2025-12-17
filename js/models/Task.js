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

export default Task;

