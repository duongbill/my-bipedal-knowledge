// Gộp tiến độ trên máy với bản trên mây, không làm mất dữ liệu bên nào.

const hop = (a = [], b = []) => [...new Set([...a, ...b])];
const hopTheo = (a = [], b = [], khoa) => {
  const m = new Map();
  [...a, ...b].forEach(x => m.set(khoa(x), x));
  return [...m.values()].sort((x, y) => (x.t || 0) - (y.t || 0));
};
function gopHoc(m = {}, l = {}) {
  const r = { ...m, ...l };
  r.qua = { ...(m.qua || {}) };
  for (const k in l.qua || {}) r.qua[k] = Math.max(r.qua[k] || 0, l.qua[k]);
  r.xong = { ...(m.xong || {}) };
  for (const k in l.xong || {}) r.xong[k] = hop(r.xong[k], l.xong[k]);
  r.buoc = { ...(m.buoc || {}), ...(l.buoc || {}) };
  r.du = { ...(m.du || {}), ...(l.du || {}) };
  r.lt = { ...(m.lt || {}) };
  for (const k in l.lt || {}) r.lt[k] = { ...r.lt[k], ...l.lt[k], ...(r.lt[k]?.qua || l.lt[k].qua ? { qua: 1 } : {}) }; // bài lập trình: giữ bài làm trên máy này
  r.lan = hopTheo(m.lan, l.lan, x => x.id + '@' + x.t);
  r.ph = hopTheo(m.ph, l.ph, x => x.id + '@' + x.t);
  r.sao = hop(m.sao, l.sao);
  r.mo = l.mo || m.mo || '';
  if ('gv' in l) r.gv = l.gv;
  return r;
}
const par = x => {
  try {
    return JSON.parse(x || '{}');
  } catch (e) {
    return {};
  }
};

export { gopHoc, par };
