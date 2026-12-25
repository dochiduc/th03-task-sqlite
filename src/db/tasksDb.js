import * as SQLite from 'expo-sqlite';

const DB_NAME = 'th03_tasks.db';
export const MAX_TITLE_LENGTH = 120;

let dbInstance = null;

/**
 * Mở và khởi tạo CSDL SQLite cục bộ (dùng singleton tránh mở trùng)
 */
const withTimeout = (promise, ms, message) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms)),
  ]);

export const getDatabase = async () => {
  if (dbInstance) return dbInstance;
  try {
    const db = await withTimeout(
      SQLite.openDatabaseAsync(DB_NAME),
      8000,
      'Quá thời gian mở SQLite. Hãy kiểm tra trên Expo Go (Android/iOS).'
    );
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
    `);
    dbInstance = db;
    return dbInstance;
  } catch (error) {
    dbInstance = null;
    throw new Error(`Không thể mở/khởi tạo CSDL SQLite: ${error.message || error}`);
  }
};


/**
 * Chuẩn hóa và kiểm tra dữ liệu đầu vào cho tiêu đề công việc
 */
const validateTitle = (rawTitle) => {
  if (typeof rawTitle !== 'string') {
    throw new Error('Tiêu đề công việc không hợp lệ.');
  }
  const normalized = rawTitle.trim().replace(/\s+/g, ' ');
  if (!normalized) {
    throw new Error('Tiêu đề công việc không được để trống hoặc chỉ có khoảng trắng.');
  }
  if (normalized.length > MAX_TITLE_LENGTH) {
    throw new Error(`Tiêu đề quá dài (tối đa ${MAX_TITLE_LENGTH} ký tự).`);
  }
  return normalized;
};

/**
 * Đọc toàn bộ danh sách công việc từ bảng tasks
 */
export const loadTasks = async () => {
  const db = await getDatabase();
  try {
    const rows = await db.getAllAsync(
      'SELECT id, title, completed, created_at FROM tasks ORDER BY id DESC;'
    );
    return Array.isArray(rows) ? rows : [];
  } catch (error) {
    throw new Error(`Lỗi đọc danh sách công việc: ${error.message || error}`);
  }
};

/**
 * Thêm công việc mới (chặn trùng tên không phân biệt hoa/thường)
 */
export const insertTask = async (rawTitle) => {
  const title = validateTitle(rawTitle);
  const db = await getDatabase();

  try {
    const existing = await db.getFirstAsync(
      'SELECT id FROM tasks WHERE LOWER(TRIM(title)) = LOWER(?) LIMIT 1;',
      [title]
    );
    if (existing) {
      throw new Error(`Công việc "${title}" đã tồn tại trong danh sách.`);
    }

    const createdAt = new Date().toISOString();
    const result = await db.runAsync(
      'INSERT INTO tasks (title, completed, created_at) VALUES (?, 0, ?);',
      [title, createdAt]
    );
    return result.lastInsertRowId;
  } catch (error) {
    if (error.message?.includes('đã tồn tại')) {
      throw error;
    }
    throw new Error(`Lỗi thêm công việc vào SQLite: ${error.message || error}`);
  }
};

/**
 * Sửa tên công việc (vẫn kiểm tra trùng với bản ghi khác)
 */
export const updateTask = async (id, rawTitle) => {
  const title = validateTitle(rawTitle);
  const db = await getDatabase();

  try {
    const duplicate = await db.getFirstAsync(
      'SELECT id FROM tasks WHERE LOWER(TRIM(title)) = LOWER(?) AND id != ? LIMIT 1;',
      [title, id]
    );
    if (duplicate) {
      throw new Error(`Đã có công việc khác tên "${title}".`);
    }

    const result = await db.runAsync(
      'UPDATE tasks SET title = ? WHERE id = ?;',
      [title, id]
    );
    if (result.changes === 0) {
      throw new Error('Không tìm thấy công việc cần cập nhật.');
    }
  } catch (error) {
    if (error.message?.includes('Đã có công việc') || error.message?.includes('Không tìm thấy')) {
      throw error;
    }
    throw new Error(`Lỗi cập nhật công việc: ${error.message || error}`);
  }
};

/**
 * Đánh dấu hoàn thành / chưa hoàn thành
 */
export const toggleTaskCompleted = async (id, nextCompleted) => {
  const db = await getDatabase();
  const value = nextCompleted ? 1 : 0;

  try {
    const result = await db.runAsync(
      'UPDATE tasks SET completed = ? WHERE id = ?;',
      [value, id]
    );
    if (result.changes === 0) {
      throw new Error('Không tìm thấy công việc để đổi trạng thái.');
    }
  } catch (error) {
    throw new Error(`Lỗi đổi trạng thái công việc: ${error.message || error}`);
  }
};

/**
 * Xóa công việc theo id
 */
export const deleteTask = async (id) => {
  const db = await getDatabase();

  try {
    const result = await db.runAsync('DELETE FROM tasks WHERE id = ?;', [id]);
    if (result.changes === 0) {
      throw new Error('Không tìm thấy công việc để xóa.');
    }
  } catch (error) {
    throw new Error(`Lỗi xóa công việc: ${error.message || error}`);
  }
};
