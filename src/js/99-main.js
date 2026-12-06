// Mulai game
function boot() {
  Store.load();
  UI.go('splash');
}

document.addEventListener('pointerdown', () => Sfx.unlock(), { once: true });
window.__lg = { Store, Content, Gacha, Quiz, UI, Illus };
boot();
