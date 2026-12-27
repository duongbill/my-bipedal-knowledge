// Kiểm tài liệu sau khi sửa (bước build chưa làm việc này):
//  1. link tới file .md có thật, neo #… trỏ tới tiêu đề có thật (tính id giống tools/build-tai-lieu.mjs)
//  2. chữ "xem 5.5", "xem mục S.2" trỏ tới mục có file thật
//  3. mọi file .md (trừ README và ghi chú trong hinh/) đều có link trong tai-lieu/README.md
// Chạy ở gốc dự án: node .claude/skills/viet-tai-lieu/kiem-link.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, posix, basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..'), tl = join(goc, 'tai-lieu');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const slug = s => norm(s.replace(/<[^>]+>/g, '')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const mk = new Marked({ gfm: true });
const tatCa = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? tatCa(join(d, e.name)) : e.name.endsWith('.md') ? [join(d, e.name)] : []);
const files = tatCa(tl).map(f => relative(tl, f).split('\\').join('/'));
const boCode = md => md.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');

// id các tiêu đề của từng file, đánh số trùng như bước build
const neo = new Map();
for (const f of files) {
  const ids = new Set(), dem = new Map();
  for (const m of boCode(readFileSync(join(tl, f), 'utf8')).matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    let id = slug(mk.parseInline(m[1])) || 'muc'; const n = dem.get(id) || 0; dem.set(id, n + 1); if (n) id += '-' + n; ids.add(id);
  }
  neo.set(f, ids);
}
const soMuc = new Set(files.map(f => basename(f, '.md').match(/^([0-9A-Z]+\.[0-9]+)-/)?.[1]).filter(Boolean));

const loi = [];
for (const f of files) {
  const md = boCode(readFileSync(join(tl, f), 'utf8'));
  for (const [, href] of md.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    if (/^(https?:|mailto:|#\/)/.test(href)) continue;
    const [duong, n] = href.split('#');
    if (!duong) { if (n && !neo.get(f).has(n)) loi.push(`${f}: neo #${n} không có trong chính file`); continue }
    const dich = posix.normalize(posix.join(posix.dirname(f), duong));
    if (!existsSync(join(tl, dich))) { loi.push(`${f}: link gãy → ${href}`); continue }
    if (n && dich.endsWith('.md') && !neo.get(dich)?.has(n)) loi.push(`${f}: neo #${n} không có trong ${dich}`);
  }
  for (const [chu, so] of md.matchAll(/xem (?:mục |bài |phần )?([0-9A-Z]+\.[0-9]+)\b/gi)) if (!soMuc.has(so)) loi.push(`${f}: "${chu}" nhưng không có mục ${so}`);
}
const readme = readFileSync(join(tl, 'README.md'), 'utf8');
for (const f of files) if (f != 'README.md' && !f.startsWith('hinh/') && !readme.includes('(' + f + ')')) loi.push(`README.md: chưa có link tới ${f}`);

console.log(loi.length ? loi.join('\n') + `\n\n${loi.length} vấn đề` : `OK: ${files.length} file, không có link gãy`);
process.exit(loi.length ? 1 : 0);
