// Portfólio de Thiago Paes: efeitos e terminal interativo, sem dependências e sem rastreadores.
(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const CHARS = '01<>/#$%&*+=_ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // ---------- chuva de binários no fundo ----------
  const cv = $('#rain');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d');
    let W, H, cols, drops, fs = 16, last = 0;
    const mouse = { x: -999, y: -999 };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      fs = 16 * dpr; cols = Math.ceil(W / fs);
      drops = Array.from({ length: cols }, () => ({ y: Math.random() * -H, v: 0.4 + Math.random() * 0.9, on: Math.random() < 0.45 }));
      ctx.font = `${fs * 0.8}px "JetBrains Mono", monospace`;
    };
    resize(); addEventListener('resize', resize);
    addEventListener('pointermove', e => { const d = Math.min(devicePixelRatio || 1, 2); mouse.x = e.clientX * d; mouse.y = e.clientY * d; });
    const frame = t => {
      requestAnimationFrame(frame);
      if (document.hidden || t - last < 45) return; last = t;
      ctx.fillStyle = 'rgba(10,10,11,.18)'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < cols; i++) {
        const d = drops[i]; if (!d.on) { if (Math.random() < 0.002) d.on = true; continue; }
        const x = i * fs, y = d.y;
        const near = Math.hypot(x - mouse.x, y - mouse.y) < 160 * (devicePixelRatio || 1);
        const r = Math.random();
        ctx.fillStyle = near ? 'rgba(255,60,66,.95)' : r < 0.07 ? 'rgba(242,239,234,.55)' : 'rgba(224,18,26,.42)';
        ctx.fillText(Math.random() < 0.5 ? '0' : '1', x, y);
        d.y += fs * d.v * (near ? 1.8 : 1);
        if (d.y > H + fs) { d.y = -fs * Math.random() * 20; d.v = 0.4 + Math.random() * 0.9; d.on = Math.random() < 0.7; }
      }
    };
    requestAnimationFrame(frame);
  }

  // ---------- barra de progresso e seção ativa ----------
  const bar = $('.progress span');
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const links = $$('.top nav a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section').forEach(s => io.observe(s));

  // ---------- relógio do HUD ----------
  const clock = $('#clock');
  if (clock) { const tick = () => { clock.textContent = new Date().toLocaleTimeString('pt-BR', { hour12: false }); }; tick(); setInterval(tick, 1000); }

  // ---------- texto que se decodifica ----------
  const scramble = (el, text, dur = 900) => new Promise(res => {
    if (reduce) { el.textContent = text; return res(); }
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), n = Math.floor(p * text.length);
      el.textContent = text.slice(0, n) + [...text.slice(n)].map(c => c === ' ' ? ' ' : CHARS[Math.random() * CHARS.length | 0]).join('');
      p < 1 ? requestAnimationFrame(step) : (el.textContent = text, res());
    };
    requestAnimationFrame(step);
  });
  const typeText = (el, text, speed = 85) => new Promise(res => {
    if (reduce) { el.textContent = text; return res(); }
    el.textContent = ''; let i = 0;
    const iv = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) { clearInterval(iv); res(); } }, speed);
  });

  // abertura: digita o whoami e decodifica o nome
  const h1 = $('.hero h1'), typed = $('#typed');
  if (typed) typeText(typed, typed.dataset.text, 110);
  if (h1) scramble(h1, h1.dataset.text, 1300);

  // palavra que alterna na frase de abertura
  const rot = $('.rotator');
  if (rot && !reduce) {
    const words = rot.dataset.words.split('|'); let k = 0;
    setInterval(async () => {
      k = (k + 1) % words.length;
      const cur = rot.textContent;
      for (let i = cur.length; i >= 0; i--) { rot.textContent = cur.slice(0, i); await new Promise(r => setTimeout(r, 28)); }
      await typeText(rot, words[k], 55);
    }, 3200);
  }

  // glitch periódico no nome e no logo
  const logo = $('.logo-wrap');
  if (!reduce) setInterval(() => {
    if (h1) { h1.classList.add('glitching'); setTimeout(() => h1.classList.remove('glitching'), 380); }
    if (logo && Math.random() < 0.6) { logo.classList.add('glitching'); setTimeout(() => logo.classList.remove('glitching'), 450); }
  }, 4200);

  // ---------- revelar ao rolar ----------
  const logEl = $('#log');
  const logHTML = logEl ? logEl.innerHTML : '';
  if (logEl && !reduce) logEl.innerHTML = '';
  let logDone = reduce;
  const typeLog = async () => {
    if (logDone) return; logDone = true;
    const lines = logHTML.split('\n');
    for (let i = 0; i < lines.length; i++) {
      await new Promise(r => setTimeout(r, i ? 260 : 100));
      logEl.innerHTML = lines.slice(0, i + 1).join('\n') + (i < lines.length - 1 ? '\n<span class="red">_</span>' : '');
    }
  };
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in'); ro.unobserve(el);
    if (el.classList.contains('scramble')) scramble(el, el.dataset.text || el.textContent, 700);
    if (el.contains(logEl)) typeLog();
  }), { threshold: 0.15 });
  $$('.reveal, .scramble').forEach((el, i) => {
    if (el.classList.contains('scramble')) el.dataset.text = el.textContent;
    el.style.transitionDelay = el.classList.contains('reveal') ? `${(i % 3) * 90}ms` : '';
    ro.observe(el);
  });

  // ---------- brilho que segue o mouse nos cartões ----------
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  // ---------- copiar e-mail ----------
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'copiado!'; }
    catch { b.textContent = 'não foi possível copiar'; }
    setTimeout(() => { b.textContent = 'copiar'; }, 1800);
  }));

  // ---------- terminal interativo ----------
  const out = $('#term-out'), form = $('#term-form'), input = $('#term-cmd');
  if (!out || !form) return;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const print = (html, cls = '') => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const link = (href, txt) => `<a href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>`;
  const go = id => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  const CMDS = {
    help: () => [
      'comandos disponíveis:',
      '  whoami      quem sou eu',
      '  sobre       resumo do perfil',
      '  projetos    projetos no GitHub',
      '  formacao    formação e cursos',
      '  skills      ferramentas e conhecimentos',
      '  contato     como falar comigo',
      '  cv          baixar o currículo (PDF)',
      '  acid        sobre a ACID',
      '  ls          listar arquivos',
      '  clear       limpar a tela',
    ].join('\n'),
    whoami: () => 'Thiago Paes\nestudante de Ciência da Computação (UVA) | segurança ofensiva: pentest e red team',
    sobre: () => 'Busco estágio ou primeira oportunidade em TI, com foco em segurança ofensiva.\nPratico pentest na DESEC Security e no Hack The Box, mantenho projetos públicos\nno GitHub e fundei a ACID.',
    projetos: () => `security-tools  port scanner TCP em C e Python   ${link('https://github.com/ACID-Org/security-tools', 'abrir')}\nacid            iniciativa open source           ${link('https://github.com/ACID-Org', 'abrir')}\nwriteups        Juice Shop e Hack The Box (em desenvolvimento)   ${link('https://github.com/ACID-Org/writeups', 'abrir')}`,
    formacao: () => { go('trajetoria'); return 'Ciência da Computação (UVA), 2º período\nDESEC Security (400h), em andamento, rumo à DCPT\nHack The Box, prática contínua\nInglês B1 (BRASAS)'; },
    skills: () => { go('competencias'); return 'segurança: OWASP Top 10, Burp Suite, Nmap, Wireshark\nsistemas:  Linux (Fedora), Windows, Docker, OSI e TCP/IP\ncódigo:    Python, Bash, C (básico), Git, GitHub Actions'; },
    contato: () => `e-mail:   ${link('mailto:thpaes.cybersec@gmail.com', 'thpaes.cybersec@gmail.com')}\nlinkedin: ${link('https://www.linkedin.com/in/thiago-paes-cybersec/', 'in/thiago-paes-cybersec')}\ngithub:   ${link('https://github.com/thpaes-cybersec', 'thpaes-cybersec')}\nlocal:    Sorocaba, SP`,
    cv: () => { const a = document.createElement('a'); a.href = 'assets/Curriculo_Thiago_Paes.pdf'; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); return 'baixando Curriculo_Thiago_Paes.pdf ...'; },
    acid: () => `ACID: Assembleia de Cibersegurança e Inteligência Digital\niniciativa open source brasileira de estudo, pesquisa e desenvolvimento em cibersegurança\n${link('https://github.com/ACID-Org', 'github.com/ACID-Org')}`,
    ls: () => 'curriculo.pdf  projetos/  writeups/  contato.txt',
    pwd: () => '/home/thpaes',
    date: () => new Date().toLocaleString('pt-BR'),
    echo: a => esc(a.join(' ')),
    sudo: () => '<span class="err">thpaes não está no arquivo sudoers. Este incidente será reportado. ;)</span>',
    exit: () => 'não dá para sair: você está no portfólio. digite "contato" para falar comigo.',
    clear: () => { out.innerHTML = ''; return null; },
  };
  CMDS.cat = a => a[0] === 'contato.txt' ? CMDS.contato() : a[0] === 'curriculo.pdf' ? 'arquivo binário. use "cv" para baixar.' : `<span class="err">cat: ${esc(a[0] || '')}: arquivo ou diretório inexistente</span>`;
  CMDS.cd = a => (a[0] || '').startsWith('projetos') ? (go('projetos'), 'abrindo projetos/ ...') : (a[0] || '').startsWith('writeups') ? CMDS.projetos() : '';
  const hist = []; let hi = 0;
  print('ACID shell 1.0 | digite <span class="red">help</span> para ver os comandos');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const raw = input.value.trim(); input.value = '';
    print(`<span class="red">thpaes@acid</span><span class="muted">:~$</span> <span class="cmd">${esc(raw)}</span>`);
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    const [c, ...args] = raw.split(/\s+/), fn = CMDS[c.toLowerCase()];
    const res = fn ? fn(args) : `<span class="err">${esc(c)}: comando não encontrado. digite "help".</span>`;
    if (res) print(res);
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hi > 0) { input.value = hist[--hi]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ''; e.preventDefault(); }
    if (e.key === 'Tab' && input.value) { const m = Object.keys(CMDS).filter(k => k.startsWith(input.value)); if (m.length === 1 && m[0] !== input.value) { input.value = m[0]; e.preventDefault(); } }
  });
  $('.term').addEventListener('click', e => { if (!e.target.closest('a')) input.focus({ preventScroll: true }); });
})();
