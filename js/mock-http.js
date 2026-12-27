import { AppError } from './store.js';
let ready;
export function mockReady() {
  return ready ??= import('../vendor/mock-worker.js').then(m => m.startMock());
}
export async function mockRequest(path, options = {}) {
  await mockReady();
  let response;
  try {
    response = await fetch(new URL('../api/'+path,import.meta.url), {
      ...options,
      headers:{'Content-Type':'application/json','X-Mock-Mode':sessionStorage.getItem('physicssim.mock-mode.v1')||'normal',...options.headers}
    });
  } catch { throw new AppError('NETWORK_MOCK','Không kết nối được mock API. Tải lại trang rồi thử lại.'); }
  const body = await response.json();
  if(!response.ok) {
    const error = new AppError(body.code||'HTTP_ERROR',body.message||'Mock API báo lỗi.');
    error.status=response.status;
    throw error;
  }
  return body;
}
