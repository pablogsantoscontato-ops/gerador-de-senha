// ===== TEMA =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const themeLabel = document.getElementById('themeLabel');

function getTheme() {
    return document.documentElement.getAttribute('data-theme') || 'light';
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    themeLabel.textContent = theme === 'dark' ? 'Claro' : 'Escuro';
}

themeToggle.addEventListener('click', () => {
    const current = getTheme();
    setTheme(current === 'dark' ? 'light' : 'dark');
});

const savedTheme = localStorage.getItem('theme');
if (savedTheme) setTheme(savedTheme);
else if (window.matchMedia('(prefers-color-scheme: dark)').matches) setTheme('dark');

// ===== DROPDOWN =====
const dropdownBtn = document.getElementById('dropdownBtn');
const dropdownContent = document.getElementById('dropdownContent');
const dropdownClose = document.getElementById('dropdownClose');
const arrowIcon = document.getElementById('arrowIcon');

dropdownBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    dropdownContent.classList.toggle('show');
    arrowIcon.classList.toggle('rotated');
});

dropdownClose.addEventListener('click', function(e) {
    e.stopPropagation();
    dropdownContent.classList.remove('show');
    arrowIcon.classList.remove('rotated');
});

document.addEventListener('click', function(event) {
    const dropdown = document.querySelector('.dropdown');
    if (!dropdown.contains(event.target)) {
        dropdownContent.classList.remove('show');
        arrowIcon.classList.remove('rotated');
    }
});


// ===== ESTÚDIO PASSGEN: INTERAÇÕES =====
const $ = (id) => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const toast = (m) => { $('toastMsg').textContent = m; $('toast').classList.add('show'); setTimeout(() => $('toast').classList.remove('show'), 1800); };
const copy = (t) => navigator.clipboard.writeText(t).then(() => toast('Senha copiada!'), () => toast('Não foi possível copiar'));

// Gerador seguro (rejeição para evitar viés)
function gen(len, pool) {
    let out = '', lim = Math.floor(0x100000000 / pool.length) * pool.length;
    const buf = new Uint32Array(1);
    while (out.length < len) { crypto.getRandomValues(buf); if (buf[0] < lim) out += pool[buf[0] % pool.length]; }
    return out;
}
const ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*?';
// Efeito "decodificar" no texto
function scramble(el, text) {
    if (reduce) { el.textContent = text; return; }
    let i = 0; clearInterval(el._t);
    el._t = setInterval(() => {
        el.textContent = text.slice(0, i) + gen(text.length - i, ALL);
        if ((i += 2) > text.length) { clearInterval(el._t); el.textContent = text; }
    }, 28);
}

// Barra de progresso e brilho do hero
addEventListener('scroll', () => { const h = document.documentElement; $('progress').style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`; }, { passive: true });
const hero = document.querySelector('.ag-hero');
hero.addEventListener('mousemove', (e) => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px'); });

// Revelar ao rolar + contadores
const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (e.target.dataset.to !== undefined) {
        const to = +e.target.dataset.to, t0 = performance.now();
        const tick = (t) => { const p = Math.min((t - t0) / 1400, 1); e.target.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
    }
}), { threshold: 0.2 });
document.querySelectorAll('.rv,[data-to]').forEach((el) => io.observe(el));

// Digitação no hero
const words = ['senhas fortes.', 'privacidade real.', 'segurança sem servidores.', 'experiências fluidas.'];
let wi = 0, ci = 0, del = false;
(function type() {
    const w = words[wi]; $('typed').textContent = w.slice(0, ci);
    if (!del && ci === w.length) { del = true; return setTimeout(type, 1600); }
    if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; }
    ci += del ? -1 : 1; setTimeout(type, del ? 35 : 75);
})();

// Cartão ao vivo do hero
const lc = () => scramble($('lcPass'), gen(16, ALL));
lc(); setInterval(lc, 3400);
$('lcCopy').onclick = () => copy($('lcPass').textContent);

// Conteúdo dinâmico
const about = {
    'Missão': 'Entregar uma ferramenta <strong>segura, simples e confiável</strong> para que qualquer pessoa crie senhas fortes sem abrir mão da privacidade.',
    'Visão': 'Ser referência em <strong>segurança digital acessível</strong>: produtos que ensinam enquanto protegem.',
    'Valores': '<strong>Privacidade primeiro</strong>, transparência, design cuidadoso, simplicidade e melhoria contínua.'
};
$('aboutTabs').innerHTML = Object.keys(about).map((k, i) => `<button class="tab${i ? '' : ' on'}">${k}</button>`).join('');
$('aboutPanel').innerHTML = about['Missão'];
$('aboutTabs').onclick = (e) => {
    if (!e.target.matches('.tab')) return;
    document.querySelectorAll('#aboutTabs .tab').forEach((t) => t.classList.toggle('on', t === e.target));
    const p = $('aboutPanel'); p.innerHTML = about[e.target.textContent]; p.style.animation = 'none'; p.offsetWidth; p.style.animation = '';
};
$('featGrid').innerHTML = [
    ['🔢', 'Comprimento ajustável', 'De 4 a 64 caracteres para cada situação'], ['🔤', 'Conjuntos de caracteres', 'Maiúsculas, minúsculas, números e símbolos'],
    ['🚫', 'Evitar ambíguos', 'Remove O, 0, I, l e 1 para evitar erros'], ['📊', 'Métricas de força', 'Entropia, combinações e classificação'],
    ['📜', 'Histórico local', 'Até 15 senhas guardadas no navegador'], ['📤', 'Exportação', 'PDF ou TXT com um clique'],
    ['🌓', 'Tema claro e escuro', 'Interface adaptável ao seu conforto'], ['📱', 'Design responsivo', 'Desktop, tablet e celular'], ['🔒', '100% local', 'Nenhuma senha enviada à internet']
].map((f) => `<div class="feature-item"><span class="icon">${f[0]}</span><h4>${f[1]}</h4><p>${f[2]}</p></div>`).join('');
$('techGrid').innerHTML = [['📄', 'HTML5', 'Estrutura semântica'], ['🎨', 'CSS3', 'Variáveis e animações'], ['⚡', 'JavaScript', 'Lógica e interação'], ['🔐', 'Crypto API', 'Aleatoriedade segura'], ['💾', 'localStorage', 'Dados só no seu navegador'], ['📱', 'Mobile-first', 'Pensado para todas as telas'], ['🔤', 'Source Sans 3', 'Tipografia profissional'], ['📄', 'jsPDF', 'Exportação em PDF']]
    .map((t) => `<div class="tech-item"><span class="icon">${t[0]}</span><div class="name">${t[1]}</div><div class="desc">${t[2]}</div></div>`).join('');
$('team').innerHTML = [['👨‍💻', 'Pablo Gonçalves Santos', 'Idealizador e desenvolvedor', 'Define o produto, toma as decisões e conduz o projeto do início ao fim.'],
['🤖', 'Claude', 'Copiloto de IA · Anthropic', 'Apoio em arquitetura, código, revisão e refinamento do design.'],
['🧠', 'DeepSeek', 'Copiloto de IA', 'Apoio em lógica, ideias e prototipagem das funcionalidades.']]
    .map((p) => `<div class="person"><div class="av">${p[0]}</div><h4>${p[1]}</h4><small>${p[2]}</small><p>${p[3]}</p></div>`).join('');
$('faqList').innerHTML = [['Minhas senhas são enviadas para algum servidor?', 'Não. Elas são geradas no seu navegador com a Crypto API e ficam apenas no seu dispositivo.'],
['O PassGen é gratuito?', 'Sim, é um projeto gratuito e aberto ao uso: basta abrir a página.'],
['Quem desenvolveu o projeto?', 'Pablo Gonçalves Santos, com a ajuda das IAs Claude e DeepSeek.'],
['Posso exportar minhas senhas?', 'Pode. Na página Exportar Chaves você seleciona e baixa em PDF ou TXT.'],
['Como falo com a equipe?', 'Pela página de Contato, ou pergunte ao PassBot aqui ao lado.']]
    .map((q) => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('');
document.querySelectorAll('.feature-item').forEach((el) => el.addEventListener('mousemove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }));

// Demo de entropia
const dEls = { up: 'dUp', low: 'dLow', num: 'dNum', sym: 'dSym' };
const SETS = { up: 'ABCDEFGHJKLMNPQRSTUVWXYZ', low: 'abcdefghijkmnopqrstuvwxyz', num: '23456789', sym: '!@#$%&*?' };
function fmtTime(s) {
    if (s < 1) return 'instantâneo'; if (s < 60) return Math.round(s) + ' segundos'; if (s < 3600) return Math.round(s / 60) + ' minutos';
    if (s < 86400) return Math.round(s / 3600) + ' horas'; const y = s / 31557600; if (y < 1) return Math.round(s / 86400) + ' dias';
    if (y < 1e3) return Math.round(y) + ' anos'; if (y < 1e6) return Math.round(y / 1e3) + ' mil anos'; if (y < 1e9) return Math.round(y / 1e6) + ' milhões de anos';
    return y < 1.4e10 ? Math.round(y / 1e9) + ' bilhões de anos' : 'mais que a idade do universo';
}
function demo() {
    let pool = ''; for (const k in dEls) if ($(dEls[k]).checked) pool += SETS[k];
    if (!pool) { $('dLow').checked = true; pool = SETS.low; }
    const len = +$('dRange').value; $('dLen').textContent = len;
    scramble($('dPass'), gen(len, pool));
    const bits = len * Math.log2(pool.length), [lbl, col] = bits < 40 ? ['⚠️ Fraca', '#d71340'] : bits < 60 ? ['🟠 Média', '#e09f1f'] : bits < 80 ? ['🛡️ Boa', '#6a9e2f'] : ['🛡️ Forte', '#1e7e3e'];
    $('dLabel').textContent = lbl; $('dBits').textContent = Math.round(bits) + ' bits de entropia';
    $('dTime').textContent = 'Quebra em ~' + fmtTime(Math.pow(2, bits - 1) / 1e10);
    $('dBar').style.width = Math.min(100, bits / 1.2) + '%'; $('dBar').style.background = col;
}
['dRange', 'dUp', 'dLow', 'dNum', 'dSym'].forEach((id) => $(id).addEventListener('input', demo));
$('dNew').onclick = demo; $('dCopy').onclick = () => copy($('dPass').textContent); demo();

// Processo (autoplay)
const steps = [['01 Descoberta', 'Entendemos o problema: <strong>senhas fracas e ferramentas que coletam dados</strong>. Definimos que tudo rodaria localmente.'],
['02 Design', 'Criamos a identidade <strong>rubi e vinho</strong>, a tipografia e os componentes, com foco em clareza e conforto visual.'],
['03 Código', 'Desenvolvimento em <strong>HTML, CSS e JavaScript puros</strong>, com a Crypto API para aleatoriedade segura.'],
['04 Testes', 'Testes de uso, responsividade, temas claro e escuro e <strong>revisão de cada funcionalidade</strong>.'],
['05 Lançamento', 'Publicação da v2.0 e <strong>melhoria contínua</strong> a partir do uso real.']];
let si = 0, st0 = performance.now(), paused = false;
$('steps').innerHTML = steps.map((s, i) => `<button class="step" data-i="${i}">${s[0]}</button>`).join('');
function showStep(i) {
    si = i; st0 = performance.now();
    document.querySelectorAll('.step').forEach((b, k) => b.classList.toggle('on', k === i));
    const p = $('stepPanel'); p.innerHTML = steps[i][1]; p.style.animation = 'none'; p.offsetWidth; p.style.animation = '';
}
$('steps').onclick = (e) => { if (e.target.dataset.i) showStep(+e.target.dataset.i); };
$('processo').onmouseenter = () => { paused = true; }; $('processo').onmouseleave = () => { paused = false; st0 = performance.now(); };
showStep(0);
(function loop(t) { if (!paused) { const p = (t - st0) / 6000; $('stepTimer').style.width = Math.min(p, 1) * 100 + '%'; if (p >= 1) showStep((si + 1) % steps.length); } requestAnimationFrame(loop); })(performance.now());

// ===== PASSBOT =====
const chat = $('chat'), msgs = $('chatMsgs'), hello = new Date().getHours() < 12 ? 'Bom dia' : new Date().getHours() < 18 ? 'Boa tarde' : 'Boa noite';
const kb = [
    [/oi|ol[aá]|bom dia|boa (tarde|noite)|e a[ií]/, `${hello}! 👋 Eu sou o PassBot. Posso te contar sobre o projeto, a segurança ou te levar a outra página.`],
    [/quem|pablo|criou|fez|desenvolv|claude|deepseek|ia\b/, 'O PassGen foi feito por <strong>Pablo Gonçalves Santos</strong> com a ajuda das IAs <strong>Claude</strong> e <strong>DeepSeek</strong> 🧠'],
    [/segur|senha.*(salva|envia)|servidor|privacidade|offline/, 'Suas senhas são geradas no navegador com a Crypto API e <strong>nunca saem do seu dispositivo</strong> 🔒'],
    [/funciona|gerar|usar|come[cç]ar/, 'É só ajustar tamanho e caracteres e clicar em gerar. Quer testar?', ['index.html', 'Abrir o gerador →']],
    [/entropia|for[cç]a|quebr/, 'Entropia mede a imprevisibilidade. Quanto mais bits, mais tempo para quebrar. Teste na demo logo acima 😉', ['#demo', 'Ir para a demo ↑']],
    [/hist[oó]rico/, 'O histórico guarda até 15 senhas no seu navegador.', ['historico.html', 'Ver histórico →']],
    [/exporta|pdf|txt|baixar/, 'Você exporta senhas selecionadas em PDF ou TXT.', ['exportarkeys.html', 'Exportar chaves →']],
    [/dica/, 'Tenho dicas de segurança bem práticas!', ['dicas.html', 'Ver dicas →']],
    [/contato|falar|suporte|email|e-mail/, 'Fale com a equipe pela página de contato.', ['contato.html', 'Ir para contato →']],
    [/tema|escuro|claro/, 'Use o botão no topo para alternar entre tema claro e escuro 🌓'],
    [/valeu|obrigad|brigad|tchau/, 'De nada! Foi um prazer. Qualquer coisa, estou por aqui 💜']
];
const chips = ['Quem fez o PassGen?', 'É seguro?', 'Como funciona?', 'Ver dicas'];
function say(html, who, link) {
    const m = document.createElement('div'); m.className = 'msg ' + who;
    m.innerHTML = html + (link ? `<br><a href="${link[0]}">${link[1]}</a>` : ''); msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight;
}
function botReply(html, link) {
    const t = document.createElement('div'); t.className = 'msg bot typing'; t.innerHTML = '<i></i><i></i><i></i>'; msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
    setTimeout(() => { t.remove(); say(html, 'bot', link); }, 650);
}
function ask(q) {
    say(q.replace(/</g, '&lt;'), 'me');
    const hit = kb.find((k) => k[0].test(q.toLowerCase()));
    hit ? botReply(hit[1], hit[2]) : botReply('Hmm, não entendi essa 🤔 Tente uma das sugestões abaixo ou fale com a equipe.', ['contato.html', 'Ir para contato →']);
}
$('chatChips').innerHTML = chips.map((c) => `<button>${c}</button>`).join('');
$('chatChips').onclick = (e) => e.target.matches('button') && ask(e.target.textContent);
$('chatForm').onsubmit = (e) => { e.preventDefault(); const v = $('chatInput').value.trim(); if (v) { ask(v); $('chatInput').value = ''; } };
let started = false;
function openChat() {
    chat.classList.add('open'); $('chatInput').focus();
    if (!started) { started = true; botReply(`${hello}! 👋 Eu sou o <strong>PassBot</strong>, o assistente do estúdio. O que você quer saber?`); }
}
$('chatFab').onclick = () => chat.classList.contains('open') ? chat.classList.remove('open') : openChat();
$('chatClose').onclick = () => chat.classList.remove('open');
$('openChat').onclick = openChat; $('chatHint').onclick = openChat;
addEventListener('keydown', (e) => e.key === 'Escape' && chat.classList.remove('open'));
// O bot puxa assunto conforme a pessoa rola a página
const hints = { empresa: 'Quer saber quem está por trás do PassGen? 👀', demo: 'Mexe nos controles aí! A força muda ao vivo 😉', time: 'Psiu, o PassGen foi feito com Claude e DeepSeek 🤝' };
let hinted = 0;
const hio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || chat.classList.contains('open') || hinted >= 3) return;
    hio.unobserve(e.target); hinted++; const h = $('chatHint'); h.textContent = hints[e.target.id]; h.classList.add('show'); setTimeout(() => h.classList.remove('show'), 4500);
}), { threshold: 0.5 });
Object.keys(hints).forEach((id) => hio.observe($(id)));
setTimeout(() => { if (!chat.classList.contains('open') && !hinted) { $('chatHint').textContent = `${hello}! 👋 Posso te mostrar o PassGen?`; $('chatHint').classList.add('show'); setTimeout(() => $('chatHint').classList.remove('show'), 4500); } }, 3500);
