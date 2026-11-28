/**
 * أدوات مركزية للتعامل الآمن مع التواريخ وFirestore Timestamps
 * Central Date & Timestamp Utilities
 */

/**
 * تحويل أي كائن تاريخ أو Firestore Timestamp أو كائن مسريل { seconds, nanoseconds } إلى كائن Date صالح
 * @param {any} timestamp 
 * @returns {Date|null}
 */
export function toDateSafe(timestamp) {
  if (!timestamp) return null;
  if (typeof timestamp.toDate === 'function') {
    const d = timestamp.toDate();
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof timestamp.seconds === 'number') {
    const ms = timestamp.seconds * 1000 + (typeof timestamp.nanoseconds === 'number' ? Math.floor(timestamp.nanoseconds / 1000000) : 0);
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof timestamp === 'number') {
    const d = new Date(timestamp);
    return isNaN(d.getTime()) ? null : d;
  }
  if (timestamp instanceof Date) {
    return isNaN(timestamp.getTime()) ? null : timestamp;
  }
  const d = new Date(timestamp);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * استخراج التوقيت بالمللي ثانية بشكل آمن تماماً لا يرجع NaN أبداً
 * @param {any} timestamp 
 * @returns {number}
 */
export function toTimestampMs(timestamp) {
  const d = toDateSafe(timestamp);
  return d ? d.getTime() : 0;
}

/**
 * تنسيق التاريخ بأمان
 * @param {any} timestamp 
 * @param {Intl.DateTimeFormatOptions} options 
 * @returns {string}
 */
export function formatDateSafe(timestamp, options) {
  const d = toDateSafe(timestamp);
  if (!d) return '—';
  try {
    return d.toLocaleString('ar-IQ', options);
  } catch (e) {
    return '—';
  }
}
