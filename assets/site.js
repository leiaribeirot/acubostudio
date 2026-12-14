// Topo ao rolar, som do CARBONO na abertura, uma mídia tocando por vez e player do Spotify sob clique.
(() => {
  const topo = document.querySelector('.topo');
  const onScroll = () => topo && topo.classList.toggle('rolou', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const abertura = document.getElementById('video-abertura');
  const som = document.querySelector('[data-som]');
  const textoSom = som && som.querySelector('.som-texto');
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const marcaSom = (ligado) => {
    if (!som) return;
    som.setAttribute('aria-pressed', String(ligado));
    textoSom.textContent = ligado ? 'Silenciar' : 'Ouvir CARBONO';
  };

  // Abertura: o vídeo começa mudo (o navegador só deixa tocar sozinho assim); o botão liga a música.
  if (abertura && !calmo) {
    abertura.preload = 'auto';
    abertura.play().catch(() => {});
  }
  if (som && abertura) {
    som.addEventListener('click', () => {
      const ligar = abertura.muted || abertura.paused;
      abertura.muted = !ligar;
      if (ligar) {
        abertura.play().catch(() => {});
        if (window.clarity) window.clarity('event', 'som-carbono');
      }
      marcaSom(ligar);
    });
  }

  // Uma mídia com som por vez: tocar um vídeo cala a abertura e pausa os outros.
  document.querySelectorAll('video[controls]').forEach((v) =>
    v.addEventListener('play', () => {
      document.querySelectorAll('video[controls]').forEach((o) => { if (o !== v) o.pause(); });
      if (abertura && !abertura.muted) { abertura.muted = true; marcaSom(false); }
    })
  );

  // Spotify: o iframe só entra quando a pessoa clica (nada de terceiros carregando sozinho).
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('.player-botao');
    if (!b) return;
    const box = b.closest('.player');
    const [tipo, id] = box.dataset.spotify.split('/');
    const f = document.createElement('iframe');
    f.src = `https://open.spotify.com/embed/${tipo}/${id}?utm_source=generator&theme=0&autoplay=1`;
    // Nos álbuns em destaque o player abre embaixo das capas, sem desmontar a fileira.
    const palco = box.closest('.albuns') && box.closest('.albuns').nextElementSibling;
    f.height = tipo === 'track' || palco ? 152 : 352;
    f.loading = 'lazy';
    f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    f.title = b.getAttribute('aria-label') || b.textContent.trim();
    (palco || box).replaceChildren(f);
    if (palco) box.closest('.albuns').querySelectorAll('li').forEach((li) => li.classList.toggle('tocando', li.contains(box)));
    document.querySelectorAll('video[controls]').forEach((o) => o.pause());
    if (abertura && !abertura.muted) { abertura.muted = true; marcaSom(false); }
    if (window.clarity) window.clarity('event', 'spotify');
  });
})();
