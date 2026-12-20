const THEME = 'petit-theme';
function theme(to) {
  document.documentElement.dataset.theme = to;
  document.getElementById('theme').setAttribute('aria-label', to === 'dark' ? '밝은 테마로 바꾸기' : '검은 테마로 바꾸기');
}
function savedTheme() {
  try { return localStorage.getItem(THEME) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}
document.getElementById('theme').addEventListener('click', () => {
  const to = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  theme(to);
  try { localStorage.setItem(THEME, to); } catch {}
});
addEventListener('storage', e => { if (e.key === THEME) theme(savedTheme()); });
addEventListener('pageshow', e => { if (e.persisted) theme(savedTheme()); });
theme(savedTheme());
