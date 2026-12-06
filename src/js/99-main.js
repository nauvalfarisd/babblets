// Mulai game
function boot() {
  Store.load();
  const lang = Store.data.lang;
  if (!lang || !Content.packOf(lang)) UI.go('lang');
  else UI.go('map');
}

document.addEventListener('pointerdown', () => Sfx.unlock(), { once: true });
window.__lg = { Store, Content, Gacha, Quiz, UI, Illus };
boot();
