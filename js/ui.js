export function element(tag, text = '', attributes = {}) {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}
export function link(label, href, primary = false) {
  return element('a', label, { href, class: primary ? 'button primary' : 'text-link' });
}
export function button(label, primary = false) {
  return element('button', label, { type:'button', class: primary ? 'primary' : '' });
}
export function block(title, ...children) {
  const node = element('section', '', { class:'panel' });
  node.append(element('h2',title), ...children);
  return node;
}
export function status(node, text, kind = '') {
  node.textContent = text;
  node.className = 'status' + (kind ? ' ' + kind : '');
}
export const notice = () => element('p','',{ role:'status', class:'status' });
const decimal = new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2});
export const number = value => decimal.format(value);
export function field(label, input) {
  const wrapper = element('label');
  if(!input.hasAttribute('aria-label')&&!input.hasAttribute('aria-labelledby'))input.setAttribute('aria-label',label);
  wrapper.append(element('span',label),input);
  return wrapper;
}
export function table(headers, rows) {
  const scroll = element('div','',{class:'table-wrap',tabindex:'0','aria-label':'Bảng dữ liệu'});
  const grid = element('table'), head = grid.createTHead().insertRow(), body = grid.createTBody();
  headers.forEach(label=>head.append(element('th',label,{scope:'col'})));
  for (const row of rows) { const tr=body.insertRow(); row.forEach(value=>tr.insertCell().textContent=value); }
  scroll.append(grid);
  return scroll;
}
export async function action(control, output, operation) {
  if (control.disabled) return;
  control.disabled = true;
  status(output,'Đang lưu…','loading');
  try { await operation(); }
  catch (error) { status(output,error.message,'error'); }
  finally { control.disabled = false; }
}

