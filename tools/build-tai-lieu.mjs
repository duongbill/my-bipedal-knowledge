// Gói thư mục tai-lieu/ thành js/tai-lieu/data.js để web đọc được cả khi mở index.html trực tiếp (file://).
// Chạy: npm run build   (sau mỗi lần sửa file .md trong tai-lieu/)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, posix, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const thuMuc = join(goc, 'tai-lieu');
const norm = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
const slug = s =>
  norm(s.replace(/<[^>]+>/g, ''))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const idTu = f => basename(f, '.md');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ---------- mục lục lấy từ tai-lieu/README.md ---------- */
const readme = readFileSync(join(thuMuc, 'README.md'), 'utf8');
const muc = [];
let phan = null,
  chuong = null;
for (const dong of readme.split(/\r?\n/)) {
  let m;
  if ((m = dong.match(/^###\s+(.+)/))) {
    phan = { ten: m[1].trim(), chuong: [] };
    muc.push(phan);
    chuong = null;
  } else if ((m = dong.match(/^\*\*(\d+|[A-Z])\.\s+(.+)\*\*\s*$/)) && phan) {
    chuong = { so: m[1], ten: m[2].trim(), bai: [] };
    phan.chuong.push(chuong);
  } else if ((m = dong.match(/^-\s+\[([^\]]+)\]\(([^)]+\.md)\)/)) && phan) {
    if (!chuong) {
      chuong = { so: '', ten: 'Bảng tra và phụ lục', bai: [] };
      phan.chuong.push(chuong);
    }
    chuong.bai.push({ id: idTu(m[2]), ten: m[1].trim(), file: m[2] });
  } else if (/^---\s*$/.test(dong) || /^##\s/.test(dong)) {
    if (phan) {
      phan = null;
      chuong = null;
    }
  }
}
const thuTu = muc.flatMap(p => p.chuong.flatMap(c => c.bai));
const theoFile = new Map(thuTu.map(b => [b.file, b.id]));

/* ---------- markdown → HTML ---------- */
function dich(md, fileTuongDoi) {
  const daDung = new Map();
  const mk = new Marked({ gfm: true });
  mk.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        let id = slug(html) || 'muc';
        const n = daDung.get(id) || 0;
        daDung.set(id, n + 1);
        if (n) id += '-' + n;
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        let h = href,
          ngoai = /^https?:\/\//.test(href);
        if (!ngoai && /\.md(#.*)?$/.test(href)) {
          const [duong, neo] = href.split('#');
          const dich = posix.normalize(posix.join(posix.dirname(fileTuongDoi), duong));
          const id = dich === 'README.md' ? '' : theoFile.get(dich) || idTu(dich);
          h = '#/tai-lieu' + (id ? '/' + id : '') + (neo ? '/' + neo : '');
        }
        return `<a href="${esc(h)}"${title ? ` title="${esc(title)}"` : ''}${ngoai ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
      },
      image({ href, text }) {
        // Ảnh: đường dẫn tính từ file .md → đổi sang đường dẫn tính từ index.html. SVG được nhúng thẳng.
        const tuGoc = posix.normalize(posix.join(posix.dirname(fileTuongDoi), href));
        const that = join(thuMuc, tuGoc);
        if (!existsSync(that)) {
          console.warn(`  ! thiếu ảnh ${tuGoc} (trong ${fileTuongDoi})`);
          return '';
        }
        const cap = text ? `<figcaption>${esc(text)}</figcaption>` : '';
        if (tuGoc.endsWith('.svg')) {
          const svg = readFileSync(that, 'utf8')
            .replace(/<\?xml[^>]*>\s*/, '')
            .trim();
          return `<figure class="hinh hinh-so-do">${svg}${cap}</figure>`;
        }
        return `<figure class="hinh"><img src="tai-lieu/${tuGoc}" alt="${esc(text)}" loading="lazy">${cap}</figure>`;
      },
      table(token) {
        const tieuDe = token.header
          .map(
            (c, i) =>
              `<th${token.align[i] ? ` style="text-align:${token.align[i]}"` : ''}>${this.parser.parseInline(c.tokens)}</th>`,
          )
          .join('');
        const than = token.rows
          .map(
            r =>
              '<tr>' +
              r
                .map(
                  (c, i) =>
                    `<td${token.align[i] ? ` style="text-align:${token.align[i]}"` : ''}>${this.parser.parseInline(c.tokens)}</td>`,
                )
                .join('') +
              '</tr>',
          )
          .join('\n');
        return `<div class="cuon"><table><thead><tr>${tieuDe}</tr></thead><tbody>${than}</tbody></table></div>\n`;
      },
    },
  });
  let html = mk.parse(md);
  // Khung lưu ý: "> [!NOTE]" (IMPORTANT, WARNING, CAUTION), và đoạn mở đầu bằng ⚠️ hoặc 📌 trong các trang cũ
  const LUU = {
    NOTE: ['ghi-chu', 'Ghi chú'],
    IMPORTANT: ['quan-trong', 'Quan trọng'],
    WARNING: ['canh-bao', 'Cảnh báo'],
    CAUTION: ['nguy', 'Nguy hiểm'],
  };
  const khungLuu = (k, than) => `<div class="tl-luu ${LUU[k][0]}" role="note"><b>${LUU[k][1]}</b>${than}</div>`;
  html = html
    .replace(/<blockquote>\s*<p>\[!(NOTE|IMPORTANT|WARNING|CAUTION)\]\s*([\s\S]*?)<\/blockquote>/g, (_, k, than) =>
      khungLuu(k, '<p>' + than),
    )
    .replace(/<p>(⚠️|📌)\s*([\s\S]*?)<\/p>/g, (_, b, than) =>
      khungLuu(b == '📌' ? 'NOTE' : 'WARNING', `<p>${than}</p>`),
    );
  html = html
    .replace(/<p>((?:\s*<figure[\s\S]*?<\/figure>)+)\s*<\/p>/g, (_, f) =>
      f.match(/<figure/g).length > 1 ? `<div class="hinh-doi">${f}</div>` : f,
    )
    .replace(/<p>\s*<\/p>/g, '');
  let soHinh = 0;
  html = html.replace(/<figcaption>/g, () => `<figcaption><b>Hình ${++soHinh}.</b> `);
  // Đánh dấu nhãn đặc biệt để tô màu (bỏ qua khối code)
  const NHAN =
    /(?:<code>)?\[(Suy ra(?: từ cấu hình)?|Lệch tài liệu gốc|Đã kiểm chứng|Bài tập|Nâng cao|Cơ bản|Ngoài phạm vi chính)\](?:<\/code>)?/g;
  html = html
    .split(/(<pre[\s\S]*?<\/pre>)/)
    .map(p => (p.startsWith('<pre') ? p : p.replace(NHAN, (_, t) => `<span class="nhan nhan-${slug(t)}">${t}</span>`)))
    .join('');
  return html;
}
const chuTron = html =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const trang = {};
const ghi = (id, file) => {
  const md = readFileSync(join(thuMuc, file), 'utf8');
  const tieuDe = (md.match(/^#\s+(.+)/m) || [, id])[1].trim();
  const html = dich(md.replace(/^#\s+.+\r?\n/m, ''), file); // h1 do khung trang vẽ
  const muc2 = [...html.matchAll(/<h([23]) id="([^"]+)">(.*?)<\/h\1>/g)].map(m => [+m[1], m[2], chuTron(m[3])]);
  trang[id] = { ten: tieuDe, html, chu: chuTron(html), muc: muc2 };
};
ghi('', 'README.md');
for (const b of thuTu) ghi(b.id, b.file);

/* ---------- từ điển chú thích từ khó: phụ lục G + tools/tu-dien.json ---------- */
const DIEN = JSON.parse(readFileSync(join(goc, 'tools', 'tu-dien.json'), 'utf8'));
const idMuc = so => {
  // "5.3" → id trang; "Phụ lục I" → I-…; "8" → 8.1-…; "2.2–2.4" → 2.2-…
  so = String(so || '')
    .trim()
    .replace(/^Phụ lục\s+/i, '')
    .split(/[–-]/)[0]
    .trim();
  if (!so) return '';
  const ids = thuTu.map(b => b.id);
  return ids.find(i => i.startsWith(so + '-')) || ids.find(i => i.startsWith(so + '.')) || '';
};
const boNgoac = s => s.replace(/\s*\([^)]*\)/g, '').trim();
const tachMau = s =>
  s
    .split(/\s*[,/]\s*/)
    .map(x => boNgoac(x))
    .filter(x => x.length > 1);
const tu = [];
const gRaw = readFileSync(join(thuMuc, 'phu-luc', 'G-thuat-ngu.md'), 'utf8');
for (const d of gRaw.split('\n')) {
  const c = d.split('|').map(x => x.trim());
  if (c.length < 6 || c[1] == 'Tiếng Anh' || /^-+$/.test(c[1])) continue;
  const [, en, vi, giai, so] = c;
  if (DIEN.bo.includes(en)) continue;
  const ngoac = [...en.matchAll(/\(([^)]+)\)/g)].map(m => m[1]).filter(x => /^[A-Z0-9]{2,6}$/.test(x));
  const mau = [...tachMau(vi), ...tachMau(en), ...ngoac, ...(DIEN.them[en] || [])];
  tu.push({ en, vi: vi || en, giai: giai.replace(/`/g, ''), muc: idMuc(so), st: DIEN.st[en] || '', mau });
}
for (const m of DIEN.moi)
  tu.push({
    en: m.en,
    vi: m.vi,
    giai: m.giai,
    muc: idMuc(m.muc),
    st: m.st || '',
    mau: [...new Set([...tachMau(m.vi), ...(m.mau || [])])],
  });
tu.forEach(t => {
  t.mau = [...new Set(t.mau.map(x => x.trim()).filter(x => x.length > 1))];
});
const thieu = tu.filter(t => !t.muc).map(t => t.en);
if (thieu.length) console.warn('⚠ Thuật ngữ không tìm được mục:', thieu.join(', '));

const ra = `// Tạo tự động bởi tools/build-tai-lieu.mjs từ thư mục tai-lieu/. Đừng sửa tay: sửa file .md rồi chạy "npm run build".
window.TAILIEU = ${JSON.stringify({ muc, thuTu: thuTu.map(b => b.id), trang, tu })};
`;
writeFileSync(join(goc, 'js', 'tai-lieu', 'data.js'), ra);
console.log(
  `Đã gói ${thuTu.length} trang + trang tổng quan, ${tu.length} thuật ngữ, ${(Buffer.byteLength(ra) / 1024).toFixed(0)} KB → js/tai-lieu/data.js`,
);
