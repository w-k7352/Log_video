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

export default DateUtils;

