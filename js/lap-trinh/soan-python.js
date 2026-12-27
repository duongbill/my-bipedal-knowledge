// Ô soạn Python gọn nhẹ: số dòng, tô màu, Tab thụt 4 cách, Enter giữ thụt đầu dòng, đánh dấu dòng lỗi.
(() => {
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const RE =
    /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|f?"(?:\\.|[^"\\\n])*"?|f?'(?:\\.|[^'\\\n])*'?)|\b(import|from|as|def|return|if|elif|else|for|while|in|and|or|not|True|False|None|break|continue|pass|class|try|except|with|global|lambda)\b|\b(\d+\.?\d*(?:e-?\d+)?)\b|\b([a-z_]\w*)(?=\()/gi;
  window.toPython = s => {
    let r = '',
      i = 0;
    for (const m of s.matchAll(RE)) {
      r +=
        esc(s.slice(i, m.index)) +
        `<i class="p${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'n' : 'f'}">${esc(m[0])}</i>`;
      i = m.index + m[0].length;
    }
    return r + esc(s.slice(i));
  };
  window.soanPython = (ma, doi) => {
    const d = document.createElement('div');
    d.className = 'py';
    d.innerHTML =
      '<div class="py-so" aria-hidden="true"></div><div class="py-o"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Chương trình Python"></textarea></div>';
    const t = d.querySelector('textarea'),
      p = d.querySelector('pre'),
      n = d.querySelector('.py-so');
    let loi = 0;
    const ve = () => {
      p.innerHTML = toPython(t.value) + '\n ';
      const c = t.value.split('\n').length;
      n.innerHTML = Array.from({ length: c }, (_, i) => `<b${i + 1 == loi ? ' class="loi"' : ''}>${i + 1}</b>`).join(
        '',
      );
      t.style.height = p.style.minHeight = c * 1.6 + 1.2 + 'em';
      t.style.width = Math.max(...t.value.split('\n').map(x => x.length)) + 4 + 'ch';
    };
    const chen = s => {
      if (!document.execCommand('insertText', false, s)) {
        t.setRangeText(s, t.selectionStart, t.selectionEnd, 'end');
        t.dispatchEvent(new Event('input'));
      }
    };
    t.oninput = () => {
      loi = 0;
      ve();
      doi?.(t.value);
    };
    t.onkeydown = e => {
      if (e.key == 'Escape') t.blur();
      if (e.key == 'Tab' && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        const a = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1;
        if (e.shiftKey || t.value.slice(t.selectionStart, t.selectionEnd).includes('\n')) {
          const b = t.selectionEnd,
            x = t.value.slice(a, b),
            y = x
              .split('\n')
              .map(l => (e.shiftKey ? l.replace(/^ {1,4}/, '') : l && '    ' + l))
              .join('\n');
          t.setSelectionRange(a, b);
          chen(y);
          t.setSelectionRange(a, a + y.length);
        } else chen('    '.slice((t.selectionStart - a) % 4));
      }
      if (e.key == 'Enter' && !e.ctrlKey) {
        e.preventDefault();
        const a = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1,
          l = t.value.slice(a, t.selectionStart);
        chen('\n' + l.match(/^ */)[0] + (/:\s*(#.*)?$/.test(l) ? '    ' : ''));
      }
    };
    d.dat = s => {
      t.value = s;
      loi = 0;
      ve();
    };
    d.lay = () => t.value;
    d.loi = x => {
      loi = x;
      ve();
      if (x) d.scrollTop = Math.max(0, (x - 4) * parseFloat(getComputedStyle(p).lineHeight));
    };
    d.dat(ma);
    return d;
  };
})();
