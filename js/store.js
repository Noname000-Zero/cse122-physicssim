export const STORE_KEY = 'physicssim.prototype.v1';
export const SESSION_KEY = 'physicssim.demo-user.v1';
export const MODE_KEY = 'physicssim.mock-mode.v1';
export const modes = ['normal', 'empty', 'error', 'slow'];
const tables = ['users', 'courses', 'chapters', 'lessons', 'simulations', 'assignments',
  'questions', 'exams', 'submissions', 'classes', 'enrollments', 'simulationRuns',
  'progress', 'flashcards', 'notifications'];

export class AppError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
function validStudyProfiles(rows) {
  const target=value=>value && ['lesson','lab','run','comparison'].includes(value.type) && typeof value.id==='string';
  return Array.isArray(rows) && rows.every(row=>typeof row?.id==='string' && Array.isArray(row.favorites)
    && row.favorites.every(target) && (row.last===undefined || target(row.last))
    && (row.guideSeen===undefined || typeof row.guideSeen==='boolean'));
}
export function validateDb(db) {
  if (db?.schemaVersion !== 1 || !tables.every(table =>
    Array.isArray(db[table]) && db[table].every(row => typeof row?.id === 'string'))) {
    throw new AppError('STORAGE_ERROR', 'Kho dữ liệu sai phiên bản hoặc cấu trúc. Có thể khôi phục seed bằng nút đặt lại.');
  }
  if (db.comparisons !== undefined && (!Array.isArray(db.comparisons) || db.comparisons.some(row=>typeof row?.id !== 'string'))) {
    throw new AppError('STORAGE_ERROR','Danh sách so sánh lưu cục bộ không hợp lệ.');
  }
  if(db.studyProfiles!==undefined && !validStudyProfiles(db.studyProfiles)) {
    throw new AppError('STORAGE_ERROR','Dữ liệu học tiếp và yêu thích không hợp lệ.');
  }
  return db;
}
export function createStore({ storage, loadSeed, wait, mode = () => 'normal', lock = fn => fn(), remote }) {
  let seedPromise;
  function seed() {
    seedPromise ??= Promise.resolve().then(loadSeed).then(validateDb).catch(error => {
      seedPromise = undefined;
      throw error;
    });
    return seedPromise;
  }
  async function snapshot(selected = 'normal') {
    if(remote)return validateDb(await remote.read(selected));
    await seed();
    try {
      const raw = storage.getItem(STORE_KEY);
      return raw === null ? structuredClone(await seed()) : validateDb(JSON.parse(raw));
    } catch {
      throw new AppError('STORAGE_ERROR', 'Không đọc được kho demo. Dữ liệu cũ được giữ cho đến khi xác nhận đặt lại.');
    }
  }
  async function latency() {
    const selected = mode();
    await wait(selected === 'slow' ? 1700 : 220);
    if (!remote && selected === 'error') throw new AppError('NETWORK_MOCK', 'Đang mô phỏng lỗi. Chọn Bình thường rồi thử lại.');
    return selected;
  }
  async function persist(db) {
    if(remote){await remote.write(validateDb(db));return;}
    try { storage.setItem(STORE_KEY, JSON.stringify(validateDb(db))); }
    catch { throw new AppError('STORAGE_ERROR', 'Không ghi được kho demo. Kiểm tra quyền hoặc dung lượng trình duyệt.'); }
  }
  return {
    snapshot,
    async read(select, { empty } = {}) {
      const selected = await latency();
      const db = await snapshot(mode());
      return selected === 'empty' && empty !== undefined ? structuredClone(empty) : select(db);
    },
    async write(update) {
      if (await latency() === 'empty') throw new AppError('CONFLICT', 'Chế độ Rỗng chỉ dùng để thử màn đọc. Chọn Bình thường để ghi.');
      return lock(async () => {
        const db = await snapshot(mode());
        const result = update(db);
        await persist(db);
        return result;
      });
    },
    async reset(confirmed) {
      if (confirmed !== true) return false;
      return lock(async () => { await persist(await seed()); return true; });
    }
  };
}

