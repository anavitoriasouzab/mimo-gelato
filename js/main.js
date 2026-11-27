/* =========================================================
   MIMO GELATO · movimento
   GSAP + ScrollTrigger + Lenis (rolagem suave)
   Cada bloco segue as anotações amarelas do Figma.
   ========================================================= */
(() => {
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- rolagem suave (Lenis) ---------- */
  let lenis = null;
  if (!reduz && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    window.mimoLenis = lenis;
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // links do menu usam a rolagem suave
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const alvo = document.querySelector(id);
      if (!alvo) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(alvo, { offset: id === '#topo' ? 0 : -70 });
      else alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
    });
  });

  /* ---------- selos redondos (texto em círculo) ---------- */
  document.querySelectorAll('[data-selo]').forEach((el, n) => {
    const { bg, fg, icon } = el.dataset;
    const id = `selo-path-${n}`;
    el.innerHTML = `
      <svg viewBox="0 0 260 260" aria-hidden="true">
        <circle cx="130" cy="130" r="130" fill="${bg}"/>
        <circle cx="130" cy="130" r="88" fill="none" stroke="${fg}" stroke-opacity=".5" stroke-width="2"/>
        <path id="${id}" d="M130 130 m-104 0 a104 104 0 1 1 208 0 a104 104 0 1 1 -208 0" fill="none"/>
        <text fill="${fg}" font-family="DM Sans, sans-serif" font-weight="500" font-size="15">
          <textPath href="#${id}">MIMO GELATO ✦ GELATO ARTESANAL ✦ </textPath>
        </text>
        <image href="${icon}" x="74" y="70" width="112" height="112"/>
      </svg>`;
  });

  const ajustaSelos = () => document.querySelectorAll('[data-selo] text').forEach((t) => {
    const n = t.textContent.length;
    t.setAttribute('letter-spacing', 0);
    const sobra = 2 * Math.PI * 104 - t.getComputedTextLength();
    t.setAttribute('letter-spacing', (sobra / n).toFixed(2));
  });
  ajustaSelos();
  document.fonts && document.fonts.ready.then(ajustaSelos);

  /* ---------- divide a palavra gigante em letras ---------- */
  document.querySelectorAll('[data-split]').forEach((el) => {
    const texto = el.textContent.trim();
    el.textContent = '';
    [...texto].forEach((ch) => {
      const s = document.createElement('span');
      s.className = 'char';
      s.textContent = ch;
      el.appendChild(s);
    });
  });

  /* ---------- menu fica sólido depois do topo ---------- */
  const nav = document.getElementById('nav');
  ScrollTrigger.create({
    trigger: '#sabores',
    start: 'top 80px',
    refreshPriority: -1, // calcula depois do topo fixo
    onEnter: () => nav.classList.add('is-solid'),
    onLeaveBack: () => nav.classList.remove('is-solid'),
  });

  /* =========================================================
     01 · TOPO: troca de sabor pela rolagem
     O topo fica preso por 0,85 tela de rolagem por troca de sabor.
     ========================================================= */
  const hero = document.querySelector('.hero');
  const cores = [
    ['#F9C9DA', '#F4A3C0'], // morango
    ['#E3F2CF', '#B7DA83'], // pistache
    ['#D3F2F2', '#8ED9DA'], // menta
    ['#E2D7F8', '#A98BE6'], // açaí
  ];
  const pega = (sel) => [...hero.querySelectorAll(sel)].sort((a, b) => a.dataset.i - b.dataset.i);
  const palavras = pega('.hero__word').map((w) => w.querySelectorAll('.char'));
  const copos = pega('.hero__cup');
  const frutas = pega('.hero__fruits').map((g) => g.querySelectorAll('.fruit'));
  const infos = pega('.hero__info');
  const total = copos.length;

  // estado inicial: só o sabor 1 aparece
  for (let i = 1; i < total; i++) {
    gsap.set(palavras[i], { yPercent: 150 });
    gsap.set(copos[i], { rotationY: -90, scale: 0.92, autoAlpha: 0 });
    gsap.set(frutas[i], { scale: 0 });
    gsap.set(infos[i], { autoAlpha: 0, y: 16 });
  }

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: () => `+=${window.innerHeight * (total - 1) * 0.85}`,
      pin: true,
      // o Lenis já suaviza a rolagem; somar outro atraso aqui deixava tudo arrastado
      scrub: lenis ? true : 0.3,
      snap: { snapTo: 1 / (total - 1), duration: { min: 0.2, max: 0.45 }, delay: 0.04, ease: 'power2.out' },
      invalidateOnRefresh: true,
    },
  });
  tl.addLabel('sabor-0', 0);

  for (let i = 0; i < total - 1; i++) {
    const t = i;
    const prox = i + 1;
    // fundo: degradê muda de cor
    tl.to(hero, { '--c1': cores[prox][0], '--c2': cores[prox][1], duration: 1, ease: 'none' }, t);

    if (reduz) {
      tl.to([palavras[i], copos[i], frutas[i], infos[i]], { autoAlpha: 0, duration: 0.4 }, t)
        .fromTo(palavras[prox], { yPercent: 0, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, t + 0.5)
        .fromTo(copos[prox], { rotationY: 0, scale: 1, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, t + 0.5)
        .fromTo(frutas[prox], { scale: 1, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, t + 0.5)
        .fromTo(infos[prox], { y: 0, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, t + 0.5);
    } else {
      // palavra: a atual sobe, a nova entra de baixo letra por letra
      // a saída e a entrada se sobrepõem: nunca fica um vazio no meio da troca
      tl.to(palavras[i], { yPercent: -150, stagger: 0.02, duration: 0.35, ease: 'power3.in' }, t)
        .to(palavras[prox], { yPercent: 0, stagger: 0.02, duration: 0.4, ease: 'expo.out' }, t + 0.25);
      // copo: gira até 90°, troca, e volta de -90° a 0°
      tl.to(copos[i], { rotationY: 90, scale: 0.92, autoAlpha: 0, duration: 0.34, ease: 'power2.in' }, t)
        .to(copos[prox], { rotationY: 0, scale: 1, autoAlpha: 1, duration: 0.45, ease: 'expo.out' }, t + 0.3);
      // frutas: somem e as do novo sabor nascem
      tl.to(frutas[i], { scale: 0, rotation: '+=35', stagger: 0.03, duration: 0.3, ease: 'back.in(1.6)' }, t)
        .fromTo(frutas[prox], { rotation: -35 }, { scale: 1, rotation: 0, stagger: 0.03, duration: 0.4, ease: 'back.out(1.7)' }, t + 0.3);
      // card: textos trocam com fade
      tl.to(infos[i], { autoAlpha: 0, y: -12, duration: 0.22 }, t)
        .to(infos[prox], { autoAlpha: 1, y: 0, duration: 0.35, ease: 'expo.out' }, t + 0.38);
    }
    tl.addLabel(`sabor-${prox}`, t + 1);
  }
  tl.set({}, {}, total - 1); // garante duração exata: 1 unidade por troca

  // frutas acompanham o mouse (parallax leve)
  if (!reduz && window.matchMedia('(pointer: fine)').matches) {
    const camada = hero.querySelector('.hero__fruitlayer');
    const mx = gsap.quickTo(camada, 'x', { duration: 0.8, ease: 'power3.out' });
    const my = gsap.quickTo(camada, 'y', { duration: 0.8, ease: 'power3.out' });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      mx(((e.clientX - r.left) / r.width - 0.5) * 36);
      my(((e.clientY - r.top) / r.height - 0.5) * 28);
    });
  }

  if (reduz) return; // daqui pra baixo é só movimento de entrada

  /* =========================================================
     02 · SABORES DA SEMANA: mãos entram, setas se desenham
     ========================================================= */
  gsap.utils.toArray('.flavor-row').forEach((row) => {
    const esquerda = row.classList.contains('is-left');
    const img = row.querySelector('.flavor-row__img');
    const seta = row.querySelector('.flavor-row__arrow path');
    const label = row.querySelector('.flavor-row__label');
    const len = seta.getTotalLength();
    gsap.set(seta, { strokeDasharray: len, strokeDashoffset: len });
    // a mão entra pela borda da tela, a seta se desenha junto
    gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 82%' } })
      .from(img, { xPercent: esquerda ? -45 : 45, rotation: esquerda ? -5 : 5, duration: 0.75, ease: 'expo.out' })
      .to(seta, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, 0.2)
      .from(label, { autoAlpha: 0, y: 14, duration: 0.45, ease: 'expo.out' }, 0.3);
  });

  /* ---------- entradas gerais (sobe 40px com fade) ---------- */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 24, autoAlpha: 0, duration: 0.6, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  // fotos do Instagram entram em cascata
  gsap.from('.insta__grid a', {
    y: 24, autoAlpha: 0, duration: 0.5, stagger: 0.05, ease: 'expo.out',
    scrollTrigger: { trigger: '.insta__grid', start: 'top 90%' },
  });

  // recalcula quando as imagens terminam de carregar
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
