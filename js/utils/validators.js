import DateUtils from './dateUtils.js';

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

export default Validators;

