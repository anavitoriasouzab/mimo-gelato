/* =========================================================
   MIMO GELATO · Monte seu copinho
   Tamanho define quantas bolas e coberturas cabem.
   O copinho ao lado se monta aos poucos: cada sabor cai
   como uma bola no copo e cada cobertura entra por cima.
   O botão leva o pedido pronto para o WhatsApp.
   ========================================================= */
(() => {
  const form = document.getElementById('builder');
  if (!form) return;

  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temGsap = !reduz && window.gsap;
  const NS = 'http://www.w3.org/2000/svg';
  const NUMERO_WHATSAPP = ''; // ex.: '5592999999999' (sem número, o WhatsApp pede o contato)

  const copo = form.querySelector('.copo');
  const el = {
    defs: copo.querySelector('defs'),
    todo: copo.querySelector('.copo__todo'),
    bolas: copo.querySelector('.copo__bolas'),
    cob: copo.querySelector('.copo__cob'),
    texto: document.getElementById('resumo-texto'),
    preco: document.getElementById('resumo-preco'),
    pedir: document.getElementById('pedir'),
    aviso: document.getElementById('aviso'),
    conta: {
      sabor: form.querySelector('[data-conta="sabor"]'),
      cob: form.querySelector('[data-conta="cob"]'),
    },
  };
  const caixas = {
    sabor: [...form.querySelectorAll('input[name="sabor"]')],
    cob: [...form.querySelectorAll('input[name="cob"]')],
  };
  // ordem em que a pessoa marcou (para tirar sempre o último)
  const ordem = { sabor: [], cob: [] };

  const tamanho = () => {
    const r = form.querySelector('input[name="tamanho"]:checked');
    return {
      nome: r.value,
      bolas: +r.dataset.bolas,
      cob: +r.dataset.cob, // 0 = à vontade
      preco: +r.dataset.preco,
      cor: r.dataset.cor,
      escala: +r.dataset.escala,
    };
  };
  const limite = (grupo, t) => (grupo === 'sabor' ? t.bolas : t.cob || Infinity);
  const escolhidos = (grupo) => ordem[grupo].map((v) => caixas[grupo].find((c) => c.value === v));
  const lista = (itens) => (itens.length < 2 ? itens.join('') : `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`);
  const reais = (n) => `R$ ${n}`;

  /* ---------- utilidades de desenho ---------- */
  const svg = (tag, attrs = {}, pai) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (pai) pai.append(n);
    return n;
  };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mistura = (hex, alvo, t) => {
    const a = rgb(hex);
    const b = rgb(alvo);
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
  };
  // pseudoaleatório estável: o mesmo copinho sempre sai igual
  const sorte = (n) => {
    const x = Math.sin(n * 91.7) * 43758.5453;
    return x - Math.floor(x);
  };

  // volume de cada sabor: luz no alto à esquerda, sombra embaixo
  function gradiente(sabor) {
    const id = `bola-${sabor.value}`;
    if (!el.defs.querySelector(`#${id}`)) {
      const c = sabor.dataset.cor;
      const g = svg('radialGradient', { id, cx: '.4', cy: '.3', r: '.85', fx: '.34', fy: '.22' }, el.defs);
      svg('stop', { offset: '0', 'stop-color': mistura(c, '#ffffff', 0.5) }, g);
      svg('stop', { offset: '.45', 'stop-color': c }, g);
      svg('stop', { offset: '1', 'stop-color': mistura(c, '#000000', 0.3) }, g);
    }
    return `url(#${id})`;
  }

  /* ---------- bolas ---------- */
  // a bola mais alta vem primeiro na lista para ficar atrás das outras
  const POS = {
    1: [[120, 116]],
    2: [[95, 122], [145, 122]],
    3: [[120, 88], [93, 126], [147, 126]],
  };
  const BOLA = 'M-39 8 C-43 -23 -21 -41 0 -41 C22 -41 43 -23 39 8 C35 14 29 9 23 14 C17 19 10 12 3 16 C-4 20 -11 12 -18 16 C-25 19 -31 12 -39 8 Z';
  const BABADO = 'M-39 8 C-31 12 -25 19 -18 16 C-11 12 -4 20 3 16 C10 12 17 19 23 14 C29 9 35 14 39 8';
  const SULCOS = ['M-28 -8 C-18 -18 -4 -21 9 -17', 'M-14 4 C-2 -4 12 -6 27 -1', 'M6 -30 C14 -28 22 -22 27 -14'];
  const PONTOS = [[-20, -16], [6, -26], [19, -9], [-6, -5], [25, -22], [-27, 0], [11, 3], [-12, -29], [-1, -15], [16, -31]];

  // o que aparece dentro de cada sabor
  function pedacinhos(sabor, g, semente) {
    const v = sabor.value;
    if (v === 'acai') {
      svg('path', { d: 'M-30 -4 C-26 -22 -12 -32 4 -33', class: 'bola__brilho bola__brilho--forte' }, g);
      return;
    }
    if (v === 'cupuacu') {
      ['M-22 -12 C-16 -20 -6 -18 -8 -10', 'M6 -4 C12 -12 22 -10 20 -2'].forEach((d) => svg('path', { d, class: 'bola__veio', stroke: '#D9B45F' }, g));
      return;
    }
    const tipo = {
      morango: { cor: ['#C2185B', '#E0436E'], n: 7, f: 'pedaco' },
      pistache: { cor: ['#5E8A2C', '#EEF4D6', '#7FA544'], n: 8, f: 'grao' },
      menta: { cor: ['#3A2318', '#5A3424'], n: 8, f: 'lasca' },
    }[v];
    for (let i = 0; i < tipo.n; i++) {
      const [x, y] = PONTOS[(i + semente) % PONTOS.length];
      const cor = tipo.cor[i % tipo.cor.length];
      const giro = Math.round(sorte(i + semente * 7) * 180);
      if (tipo.f === 'pedaco') svg('ellipse', { cx: x, cy: y, rx: 3.4, ry: 2.2, fill: cor, opacity: '.85', transform: `rotate(${giro} ${x} ${y})` }, g);
      if (tipo.f === 'grao') svg('rect', { x: x - 2, y: y - 1.5, width: 4, height: 3, rx: 1, fill: cor, transform: `rotate(${giro} ${x} ${y})` }, g);
      if (tipo.f === 'lasca') svg('path', { d: `M${x - 2.5} ${y - 1} l4 -1.4 l1 2.6 l-4.2 1.2 z`, fill: cor, transform: `rotate(${giro} ${x} ${y})` }, g);
    }
  }

  let bolasAntes = [];
  function desenhaBolas(t, sabores) {
    const pos = POS[t.bolas];
    // as bolas que sobram repetem os sabores escolhidos
    const agora = pos.map((_, i) => (sabores.length ? sabores[i % sabores.length] : null));
    // ordem de enchimento: de baixo para cima (a de cima é a última a cair)
    const enche = pos.length === 3 ? [1, 2, 0] : pos.map((_, i) => i);
    const porPosicao = [];
    enche.forEach((p, k) => { porPosicao[p] = agora[k]; });

    el.bolas.textContent = '';
    let atraso = 0;
    pos.forEach(([x, y], p) => {
      const s = porPosicao[p];
      const lugar = svg('g', { transform: `translate(${x} ${y})` }, el.bolas);
      if (!s) {
        svg('path', { d: BOLA, class: 'bola--vazia' }, lugar);
        return;
      }
      svg('ellipse', { cx: 0, cy: 12, rx: 36, ry: 8, class: 'bola__sombra' }, lugar);
      const g = svg('g', { class: 'bola' }, lugar);
      const cor = s.dataset.cor;
      svg('path', { d: BOLA, fill: gradiente(s), stroke: mistura(cor, '#000000', 0.32), 'stroke-width': 1.5 }, g);
      svg('path', { d: BABADO, fill: 'none', stroke: mistura(cor, '#000000', 0.38), 'stroke-width': 3, opacity: '.35', 'stroke-linecap': 'round' }, g);
      SULCOS.forEach((d) => svg('path', { d, fill: 'none', stroke: mistura(cor, '#000000', 0.3), 'stroke-width': 2, opacity: '.4', 'stroke-linecap': 'round' }, g));
      pedacinhos(s, g, p * 3);
      svg('path', { d: 'M-24 -24 C-16 -33 -5 -35 4 -34', class: 'bola__brilho' }, g);
      svg('ellipse', { cx: -17, cy: -25, rx: 6, ry: 3.4, fill: '#fff', opacity: '.35', transform: 'rotate(-32 -17 -25)' }, g);

      const chave = `${p}:${s.value}`;
      if (temGsap && !bolasAntes.includes(chave)) {
        gsap.timeline({ delay: atraso })
          .from(g, { y: -120, autoAlpha: 0, duration: 0.36, ease: 'power2.in' })
          .fromTo(g, { scaleX: 1.14, scaleY: 0.82 }, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)', transformOrigin: '50% 100%' });
        atraso += 0.12;
      }
    });
    bolasAntes = pos.map((_, p) => (porPosicao[p] ? `${p}:${porPosicao[p].value}` : ''));
    // bolas de cima para baixo, para as coberturas caírem nas mais altas
    return pos.map((xy, p) => ({ xy, cheia: !!porPosicao[p] })).filter((b) => b.cheia).map((b) => b.xy).sort((a, b) => a[1] - b[1]);
  }

  /* ---------- coberturas ---------- */
  const TOPO = [[-22, -25], [-6, -35], [12, -31], [26, -18], [-30, -10], [2, -22], [18, -6], [-14, -14]];
  let cobAntes = [];

  function desenhaCob(topos, cobs) {
    el.cob.textContent = '';
    if (!topos.length) { cobAntes = []; return; }
    const [tx, ty] = topos[0];

    cobs.forEach((c, k) => {
      const g = svg('g', { class: `cob cob--${c.value}` }, el.cob);
      const nova = !cobAntes.includes(c.value);
      let anima = null;

      if (c.value === 'calda') {
        topos.slice(0, 2).forEach(([x, y]) => {
          const d = `M${x - 32} ${y - 12} C${x - 22} ${y - 32} ${x - 12} ${y - 2} ${x - 2} ${y - 24} C${x + 6} ${y - 40} ${x + 18} ${y - 8} ${x + 31} ${y - 20}`;
          svg('path', { d, class: 'calda' }, g);
          svg('path', { d: `M${x - 20} ${y - 17} q2 9 0 15`, class: 'calda calda--pingo' }, g);
          svg('path', { d: `M${x + 14} ${y - 15} q2 7 0 11`, class: 'calda calda--pingo' }, g);
          svg('path', { d, class: 'calda__brilho', transform: 'translate(-1 -2)' }, g);
        });
        anima = () => g.querySelectorAll('path').forEach((p) => {
          const len = p.getTotalLength();
          gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' });
        });
      } else if (c.value === 'biscoito') {
        const w = svg('g', { transform: `translate(${tx + 14} ${ty - 66}) rotate(16)` }, g);
        svg('rect', { x: 0, y: 0, width: 12, height: 72, rx: 6, class: 'wafer' }, w);
        for (let yy = 4; yy < 66; yy += 9) svg('path', { d: `M1 ${yy + 7} L11 ${yy}`, class: 'wafer__espiral' }, w);
        svg('ellipse', { cx: 6, cy: 2.4, rx: 5.2, ry: 2.2, fill: '#7A4A22' }, w);
        svg('rect', { x: 2.5, y: 6, width: 2.5, height: 56, rx: 1.2, fill: '#fff', opacity: '.3' }, w);
        anima = () => gsap.from(w, { y: -50, autoAlpha: 0, duration: 0.45, ease: 'back.out(1.6)' });
      } else {
        const estilo = {
          farofa: { n: 9, cores: ['#B9773E', '#D9A066', '#8E5A2B'] },
          granola: { n: 6, cores: ['#D7A04E', '#E8BC6A', '#B98034'] },
          frutas: { n: 4, cores: ['#E53950', '#F6B23A', '#E53950', '#8CC04B'] },
        }[c.value];
        const pecas = [];
        topos.forEach(([x, y], b) => {
          const quantas = b === 0 ? estilo.n : Math.ceil(estilo.n / 2);
          for (let i = 0; i < quantas; i++) {
            const [dx, dy] = TOPO[(i + k * 2 + b) % TOPO.length];
            const px = x + dx + (sorte(i + k + b * 5) - 0.5) * 6;
            const py = y + dy + (sorte(i * 3 + k) - 0.5) * 4;
            const cor = estilo.cores[i % estilo.cores.length];
            const giro = Math.round(sorte(i + k * 11 + b) * 180);
            let p;
            if (c.value === 'frutas') {
              p = svg('g', { transform: `rotate(${giro} ${px} ${py})` }, g);
              svg('rect', { x: px - 4.5, y: py - 4.5, width: 9, height: 9, rx: 2, fill: cor, stroke: mistura(cor, '#000000', 0.35), 'stroke-width': 0.8 }, p);
              svg('rect', { x: px - 3, y: py - 3, width: 3.5, height: 2, rx: 1, fill: '#fff', opacity: '.55' }, p);
            } else if (c.value === 'granola') {
              p = svg('path', { d: `M${px - 5} ${py} l3 -3.5 l5 0.5 l2.5 3.5 l-3 3 l-5.5 -0.5 z`, fill: cor, stroke: '#9C6B2A', 'stroke-width': 0.8, 'stroke-linejoin': 'round', transform: `rotate(${giro} ${px} ${py})` }, g);
            } else {
              p = svg('path', { d: `M${px - 2.5} ${py} l1.8 -2 l2.6 0.6 l0.6 2.2 l-2.2 1.4 z`, fill: cor, transform: `rotate(${giro} ${px} ${py})` }, g);
            }
            pecas.push(p);
          }
        });
        anima = () => gsap.from(pecas, { y: -46, autoAlpha: 0, duration: 0.42, ease: 'power2.in', stagger: 0.025 });
      }
      if (temGsap && nova && anima) anima();
    });
    cobAntes = cobs.map((c) => c.value);
  }

  /* ---------- atualiza tudo ---------- */
  function atualiza(avisoExtra = '') {
    const t = tamanho();

    ['sabor', 'cob'].forEach((grupo) => {
      const max = limite(grupo, t);
      const n = ordem[grupo].length;
      caixas[grupo].forEach((c) => {
        const bloqueia = !c.checked && n >= max;
        c.disabled = bloqueia;
        c.closest('.opcao').classList.toggle('is-cheio', bloqueia);
      });
      el.conta[grupo].textContent = max === Infinity ? `${n} · à vontade` : `${n} de ${max}`;
    });

    const sabores = escolhidos('sabor');
    const cobs = escolhidos('cob');

    copo.style.setProperty('--copo', t.cor);
    el.todo.style.transform = `scale(${t.escala})`;
    const topos = desenhaBolas(t, sabores);
    desenhaCob(topos, cobs);

    const nomesSab = sabores.map((s) => s.dataset.nome);
    const nomesCob = cobs.map((c) => c.dataset.nome);
    let linha = t.nome;
    if (nomesSab.length) linha += ` de ${lista(nomesSab)}`;
    if (nomesCob.length) linha += `, com ${lista(nomesCob)}`;
    el.texto.textContent = linha;
    el.preco.textContent = reais(t.preco);

    const pronto = sabores.length > 0;
    el.pedir.setAttribute('aria-disabled', String(!pronto));
    const msg = `Oi, Mimo! Quero um copinho ${t.nome.toLowerCase()} (${reais(t.preco)})`
      + (nomesSab.length ? ` de ${lista(nomesSab)}` : '')
      + (nomesCob.length ? `, com ${lista(nomesCob)}` : '') + '.';
    el.pedir.href = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(msg)}`;

    let aviso = avisoExtra;
    if (!aviso && !pronto) aviso = 'Escolha pelo menos um sabor.';
    else if (!aviso && sabores.length < t.bolas) aviso = 'As bolas que sobrarem repetem os sabores que você marcou.';
    el.aviso.textContent = aviso;
  }

  /* ---------- eventos ---------- */
  form.addEventListener('change', (e) => {
    const c = e.target;
    let avisoExtra = '';
    if (c.name === 'sabor' || c.name === 'cob') {
      ordem[c.name] = ordem[c.name].filter((v) => v !== c.value);
      if (c.checked) ordem[c.name].push(c.value);
    }
    if (c.name === 'tamanho') {
      // tamanho menor: tira os últimos escolhidos que não cabem mais
      const t = tamanho();
      const tirados = [];
      ['sabor', 'cob'].forEach((grupo) => {
        while (ordem[grupo].length > limite(grupo, t)) {
          const v = ordem[grupo].pop();
          const cx = caixas[grupo].find((x) => x.value === v);
          cx.checked = false;
          tirados.push(cx.dataset.nome);
        }
      });
      if (tirados.length) avisoExtra = `Tiramos ${lista(tirados)} para caber no ${t.nome.toLowerCase()}.`;
    }
    atualiza(avisoExtra);
  });

  form.addEventListener('submit', (e) => e.preventDefault());

  el.pedir.addEventListener('click', (e) => {
    if (el.pedir.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      el.aviso.textContent = 'Escolha pelo menos um sabor para pedir.';
      caixas.sabor[0].focus();
    }
  });

  // "Quero esse" no topo já marca o sabor no copinho
  document.querySelectorAll('[data-quero]').forEach((a) => {
    a.addEventListener('click', () => {
      const cx = caixas.sabor.find((c) => c.value === a.dataset.quero);
      if (!cx || cx.checked) return;
      if (ordem.sabor.length >= tamanho().bolas) {
        const v = ordem.sabor.pop();
        caixas.sabor.find((c) => c.value === v).checked = false;
      }
      cx.checked = true;
      ordem.sabor.push(cx.value);
      atualiza();
    });
  });

  atualiza();
})();
