// Kunduzgi / tungi rejim (sayt, kabinet va xodimlar paneli uchun umumiy).
// Rejim sahifa chizilishidan oldin <head> dagi kichik skript bilan qo'yiladi; bu fayl faqat tugmani boshqaradi.
// Tanlov brauzerda eslab qolinadi; tanlanmagan bo'lsa qurilma sozlamasi ishlaydi.
(function () {
  const root = document.documentElement, btn = document.getElementById('themeBtn');
  const light = document.querySelector('meta[name="theme-color"]'), lightColor = light ? light.content : '#5c0f1f';
  function set(t, save) {
    root.setAttribute('data-theme', t);
    if (save) try { localStorage.setItem('madeira.theme', t); } catch (e) { }
    if (light) light.content = t === 'dark' ? '#0e0b0a' : lightColor;
    if (btn) { const n = t === 'dark' ? 'Kunduzgi rejim' : 'Tungi rejim'; btn.title = n; btn.setAttribute('aria-label', n); }
  }
  set(root.getAttribute('data-theme') || 'light', false);
  if (btn) btn.addEventListener('click', () => set(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true));
  // tanlov qilinmagan bo'lsa, qurilma rejimi o'zgarganda sahifa ham o'zgaradi
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    let saved = null; try { saved = localStorage.getItem('madeira.theme'); } catch (er) { }
    if (!saved) set(e.matches ? 'dark' : 'light', false);
  });
})();
