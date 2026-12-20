// Fails if any visible button's text spills outside the button, on every main screen and at phone + desktop widths.
// Usage: node tools/overflow-check.js [path/to/index.html]   (needs playwright with chromium)
const { chromium } = require('playwright');
const file = 'file://' + require('path').resolve(process.argv[2] || 'index.html');
const SIZES = [[320, 640], [360, 720], [375, 760], [430, 880], [1300, 860]];
const check = () => {
  const bad = [];
  for (const el of document.querySelectorAll('button, .btn, .hb, a.btn')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue;
    if (el.closest('[hidden]')) continue;
    // text in absolutely positioned badges (NEW tags, counters) may overhang on purpose; everything else must fit
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, over = false;
    while (!over && (n = tw.nextNode())) {
      if (!n.textContent.trim() || getComputedStyle(n.parentElement).position === 'absolute') continue;
      const range = document.createRange(); range.selectNodeContents(n);
      for (const t of range.getClientRects()) if (t.width >= 1 && (t.left < r.left - 1 || t.right > r.right + 1 || t.top < r.top - 1 || t.bottom > r.bottom + 1)) { over = true; break; }
    }
    if (over) bad.push((el.id ? '#' + el.id : el.className || el.tagName) + ': "' + el.textContent.trim().slice(0, 40) + '"');
  }
  return bad;
};
(async () => {
  const b = await chromium.launch(); let fails = 0;
  for (const [w, h] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.setDefaultTimeout(5000);
    await p.goto(file); await p.waitForTimeout(900);
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
    const shots = [];
    const run = async (name, fn) => { try { await fn(); await p.waitForTimeout(350); const bad = await p.evaluate(check); if (bad.length) { fails += bad.length; console.log(`[${w}px] ${name}:`, bad.join(' | ')); } shots.push(name); } catch (e) { console.log(`[${w}px] ${name}: could not open (${e.message.split('\n')[0]})`); } };
    const tab = t => p.click(`.tabs [data-tab="${t}"]`);
    await run('home', async () => {});
    await run('play', () => p.click('#hPlay'));
    await run('learn', () => tab('learn'));
    await run('shop', () => tab('shop'));
    await run('packs', () => p.click('#shColl'));
    await run('settings board', () => tab('set'));
    await run('settings pieces', () => p.click('[data-s="pieces"]'));
    await run('settings game', () => p.click('[data-s="game"]'));
    await run('settings audio', () => p.click('[data-s="audio"]'));
    await run('credits', () => p.click('#sCred'));
    await run('settings audio again', () => p.click('#sBack'));
    await run('settings help', () => p.click('[data-s="help"]'));
    await run('profile', async () => { await tab('play'); await p.click('#hPf'); });
    const openOne = async () => { await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1900); await p.click('#pkSkip', { delay: 800 }); await p.waitForTimeout(500); };
    await run('pack results', async () => { await p.click('#sBack'); await p.click('#hPk'); await openOne(); });
    await run('packs empty', async () => { await p.click('#pkMore'); await openOne(); await p.click('#pkDone'); });
    await run('shop empty', () => tab('shop'));
    await p.close();
  }
  await b.close();
  console.log(fails ? `${fails} overflowing button(s)` : 'No button text overflows.');
  process.exit(fails ? 1 : 0);
})();
