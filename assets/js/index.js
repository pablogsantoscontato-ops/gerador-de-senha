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

// ===== TOAST =====
const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastMessage = document.getElementById('toastMessage');
let toastTimeout = null;

function showToast(icon, message) {
    toastIcon.textContent = icon;
    toastMessage.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ===== GERADOR =====
const passwordOutput = document.getElementById('passwordOutput');
const lengthSlider = document.getElementById('lengthSlider');
const lengthDisplay = document.getElementById('lengthDisplay');
const countSlider = document.getElementById('countSlider');
const countDisplay = document.getElementById('countDisplay');
const chkUppercase = document.getElementById('chkUppercase');
const chkLowercase = document.getElementById('chkLowercase');
const chkNumbers = document.getElementById('chkNumbers');
const chkSymbols = document.getElementById('chkSymbols');
const chkAmbiguous = document.getElementById('chkAmbiguous');
const generateBtn = document.getElementById('generateBtn');
const refreshBtn = document.getElementById('refreshBtn');
const generateMainBtn = document.getElementById('generateMainBtn');
const copyBtn = document.getElementById('copyBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const historyList = document.getElementById('historyList');
const exportBtn = document.getElementById('exportBtn');

// Strength elements
const strengthFill = document.getElementById('strengthFill');
const strengthBadge = document.getElementById('strengthBadge');
const strengthDot = document.getElementById('strengthDot');
const strengthLabel = document.getElementById('strengthLabel');

// Footer stats
const displayLength = document.getElementById('displayLength');
const displayEntropy = document.getElementById('displayEntropy');
const displayStrength = document.getElementById('displayStrength');

// Stats grid
const statEntropy = document.getElementById('statEntropy');
const statChars = document.getElementById('statChars');
const statPossibilities = document.getElementById('statPossibilities');
const statStrength = document.getElementById('statStrength');

// ===== CHAVES DE ARMAZENAMENTO =====
// Index (temporário): apenas texto. Permanente: registros (senha + alfabeto usado),
// gerenciado pelo PassGen (assets/js/passgen-core.js), compartilhado com
// Histórico e Exportar Chaves.
const STORAGE_INDEX = PassGen.KEYS.index;
const MAX_INDEX = 15;

// Senha atualmente exibida (para saber se já está salva no histórico)
const current = { password: null, poolSize: 0, saved: false };

function getOptions() {
    return {
        upper: chkUppercase.checked,
        lower: chkLowercase.checked,
        numbers: chkNumbers.checked,
        symbols: chkSymbols.checked,
        avoidAmbiguous: chkAmbiguous.checked
    };
}

function getPoolSize() {
    return PassGen.buildPool(getOptions()).length;
}

function persistSettings() {
    const o = getOptions();
    PassGen.saveSettings({
        length: parseInt(lengthSlider.value, 10),
        count: parseInt(countSlider.value, 10),
        upper: o.upper, lower: o.lower, numbers: o.numbers, symbols: o.symbols,
        avoidAmbiguous: o.avoidAmbiguous
    });
}

function applySettings(s) {
    if (!s) return;
    const clamp = (v, el) => Math.min(Math.max(parseInt(v, 10) || parseInt(el.value, 10), parseInt(el.min, 10)), parseInt(el.max, 10));
    lengthSlider.value = clamp(s.length, lengthSlider);
    countSlider.value = clamp(s.count, countSlider);
    chkUppercase.checked = s.upper !== false;
    chkLowercase.checked = s.lower !== false;
    chkNumbers.checked = s.numbers !== false;
    chkSymbols.checked = s.symbols !== false;
    chkAmbiguous.checked = !!s.avoidAmbiguous;
    lengthDisplay.textContent = lengthSlider.value;
    countDisplay.textContent = countSlider.value;
}

// Reduz a fonte até a senha inteira ficar visível (ex.: 64 caracteres)
function fitPasswordText() {
    passwordOutput.style.fontSize = '';
    if (passwordOutput.classList.contains('placeholder')) return;
    let size = parseFloat(getComputedStyle(passwordOutput).fontSize);
    while (passwordOutput.scrollWidth > passwordOutput.clientWidth && size > 9) {
        size -= 1;
        passwordOutput.style.fontSize = size + 'px';
    }
}

function updateUI(password, poolSize) {
    if (!password) {
        passwordOutput.value = 'Selecione pelo menos uma opção';
        passwordOutput.className = 'password-text placeholder';
        strengthFill.style.width = '0%';
        strengthDot.style.background = '#9ca3af';
        strengthLabel.textContent = 'Aguardando';
        displayLength.textContent = '0';
        displayEntropy.textContent = '0';
        displayStrength.textContent = '--';
        statEntropy.textContent = '--';
        statChars.textContent = '--';
        statPossibilities.textContent = '--';
        statStrength.textContent = '--';
        fitPasswordText();
        return;
    }

    const chars = PassGen.lengthOf(password);
    const entropy = PassGen.entropyOf(chars, poolSize);
    const strength = PassGen.strengthOf(entropy);

    passwordOutput.value = password;
    passwordOutput.className = 'password-text';
    fitPasswordText();

    const pct = entropy > 0 ? Math.min((entropy / 128) * 100, 100) : 0;
    strengthFill.style.width = pct + '%';
    strengthFill.style.background = strength.color;

    strengthDot.style.background = entropy > 0 ? strength.color : '#9ca3af';
    strengthLabel.textContent = entropy > 0 ? `${strength.emoji} ${strength.label}` : 'Aguardando';

    displayLength.textContent = chars;
    displayEntropy.textContent = entropy > 0 ? entropy.toFixed(1) : '0';
    displayStrength.textContent = entropy > 0 ? strength.label : '--';

    statEntropy.textContent = entropy > 0 ? entropy.toFixed(1) : '--';
    statChars.textContent = chars;
    statPossibilities.textContent = PassGen.formatPossibilities(poolSize, chars);
    statStrength.textContent = entropy > 0 ? strength.label : '--';
}

function show(password, poolSize, saved) {
    current.password = password;
    current.poolSize = poolSize;
    current.saved = !!saved;
    updateUI(password, poolSize);
}

// Garante que a senha que está na tela também está no histórico
// (é ela que a pessoa copia/exporta, então precisa estar lá)
function ensureCurrentSaved() {
    if (!current.password || current.saved) return;
    addToIndexHistory([current.password]);
    PassGen.addToHistory(current.password, current.poolSize);
    current.saved = true;
}

// ===== HISTÓRICO DO INDEX (TEMPORÁRIO) =====
function getIndexHistory() {
    try {
        const list = JSON.parse(localStorage.getItem(STORAGE_INDEX) || '[]');
        return Array.isArray(list) ? list.filter(p => typeof p === 'string') : [];
    } catch {
        return [];
    }
}

function saveIndexHistory(history) {
    localStorage.setItem(STORAGE_INDEX, JSON.stringify(history));
}

// Recebe a lista na ordem em que deve aparecer (primeira = topo)
function addToIndexHistory(passwords) {
    let history = getIndexHistory();
    passwords.forEach(p => { history = history.filter(h => h !== p); });
    history = passwords.concat(history).slice(0, MAX_INDEX);
    saveIndexHistory(history);
    renderIndexHistory();
}

function renderIndexHistory() {
    const history = getIndexHistory();

    if (history.length === 0) {
        historyList.innerHTML = `
            <div class="history-empty">
                <span class="icon">📭</span>
                Nenhuma senha gerada ainda
            </div>
        `;
        return;
    }

    historyList.innerHTML = history.map((pass, index) => `
        <div class="history-item" style="animation-delay: ${index * 0.05}s">
            <span class="pass">${PassGen.escapeHtml(pass)}</span>
            <div class="meta">
                <span class="length">${PassGen.lengthOf(pass)} chars</span>
                <button class="copy-btn" onclick="copyHistory(${index})" title="Copiar">📋</button>
            </div>
        </div>
    `).join('');
}

window.copyHistory = function(index) {
    const password = getIndexHistory()[index];
    if (!password) return;
    navigator.clipboard.writeText(password).then(() => {
        showToast('✅', 'Senha copiada!');
    }).catch(() => {
        showToast('❌', 'Erro ao copiar');
    });
};

// ===== LIMPAR APENAS O INDEX (NÃO AFETA O BACKUP) =====
function clearIndexHistory() {
    if (confirm('Tem certeza que deseja limpar o histórico do Index? Isso NÃO afeta o histórico permanente.')) {
        localStorage.removeItem(STORAGE_INDEX);
        renderIndexHistory();
        showToast('🗑️', 'Histórico do Index limpo! O backup permanece intacto.');
    }
}

// ===== GERAR E SALVAR NOS DOIS HISTÓRICOS =====
function generateAndDisplay() {
    const length = parseInt(lengthSlider.value, 10);
    const count = parseInt(countSlider.value, 10);
    const options = getOptions();
    const poolSize = getPoolSize();

    let passwords;
    try {
        passwords = PassGen.generateMany(count, length, options);
    } catch (err) {
        show(null, 0, false);
        showToast('⚠️', err.message);
        return;
    }

    // Trava de coesão: tudo que foi gerado tem exatamente o tamanho escolhido
    if (!passwords.every(p => PassGen.lengthOf(p) === length)) {
        showToast('❌', 'Erro: tamanho gerado diferente do escolhido');
        return;
    }

    // Primeira gerada fica no topo dos históricos
    addToIndexHistory(passwords);
    for (let i = passwords.length - 1; i >= 0; i--) {
        PassGen.addToHistory(passwords[i], poolSize);
    }

    show(passwords[0], poolSize, true);
    persistSettings();

    if (count === 1) {
        showToast('🔐', `Senha de ${length} caracteres gerada!`);
    } else {
        showToast('🔐', `${count} senhas de ${length} caracteres geradas!`);
    }

    generateBtn.style.transform = 'scale(0.95)';
    setTimeout(() => generateBtn.style.transform = '', 200);
}

// Pré-visualização ao mexer nos controles (só é salva ao copiar/exportar)
function previewPassword() {
    persistSettings();
    try {
        const password = PassGen.generate(parseInt(lengthSlider.value, 10), getOptions());
        show(password, getPoolSize(), false);
    } catch (err) {
        show(null, 0, false);
    }
}

// ===== REDIRECIONAR PARA EXPORTAR CHAVES =====
function redirectToExport() {
    ensureCurrentSaved();
    if (PassGen.getHistory().length === 0) {
        showToast('⚠️', 'Nenhuma senha para exportar. Gere algumas primeiro!');
        return;
    }
    window.location.href = 'exportarkeys.html';
}

// ===== INICIALIZAÇÃO =====
function init() {
    applySettings(PassGen.loadSettings());
    renderIndexHistory();

    // Mostra a última senha só se ela bate com o comprimento do slider;
    // senão gera uma nova, para a tela nunca contradizer o controle.
    const last = PassGen.getHistory()[0];
    if (last && PassGen.lengthOf(last.p) === parseInt(lengthSlider.value, 10)) {
        show(last.p, last.pool, true);
    } else {
        previewPassword();
    }
}

// ===== EVENTOS =====
lengthSlider.addEventListener('input', function() {
    lengthDisplay.textContent = this.value;
    previewPassword();
});

countSlider.addEventListener('input', function() {
    countDisplay.textContent = this.value;
    persistSettings();
});

document.querySelectorAll('.checkbox-group input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', previewPassword);
});

window.addEventListener('resize', fitPasswordText);

generateBtn.addEventListener('click', generateAndDisplay);
refreshBtn.addEventListener('click', generateAndDisplay);
generateMainBtn.addEventListener('click', generateAndDisplay);
exportBtn.addEventListener('click', redirectToExport);

copyBtn.addEventListener('click', function() {
    const text = current.password;
    if (!text) {
        showToast('⚠️', 'Nada para copiar');
        return;
    }
    ensureCurrentSaved();
    navigator.clipboard.writeText(text).then(() => {
        showToast('✅', 'Senha copiada!');
    }).catch(() => {
        passwordOutput.select();
        document.execCommand('copy');
        showToast('✅', 'Senha copiada!');
    });
});

clearHistoryBtn.addEventListener('click', clearIndexHistory);

// ===== KEYBOARD SHORTCUT =====
document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'g') {
        e.preventDefault();
        generateAndDisplay();
    }
});

// ===== PREENCHIMENTO VISUAL DOS SLIDERS (design) =====
document.querySelectorAll('input[type="range"]').forEach(function (r) {
    function paint() {
        var p = ((r.value - r.min) / (r.max - r.min)) * 100;
        r.style.setProperty('--fill', p + '%');
    }
    r.addEventListener('input', paint);
    paint();
});

// ===== INICIALIZAÇÃO =====
init();
// Repinta os sliders com os valores restaurados das configurações salvas
document.querySelectorAll('input[type="range"]').forEach(function (r) {
    var p = ((r.value - r.min) / (r.max - r.min)) * 100;
    r.style.setProperty('--fill', p + '%');
});
