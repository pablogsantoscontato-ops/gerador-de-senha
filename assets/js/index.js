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

const AMBIGUOUS = ['O', '0', 'I', 'l', '1'];

// ===== CHAVES DE ARMAZENAMENTO SEPARADAS =====
const STORAGE_INDEX = 'passgen_index_history'; // Apenas Index (temporário)
const STORAGE_PERMANENT = 'passgen_history';   // Histórico e Exportar (permanente)

function getCharSets() {
    let sets = [];
    if (chkUppercase.checked) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    if (chkLowercase.checked) sets.push('abcdefghijklmnopqrstuvwxyz');
    if (chkNumbers.checked) sets.push('0123456789');
    if (chkSymbols.checked) sets.push('!@#$%^&*()-_=+[]{}|;:,.<>?/~`');
    return sets;
}

function getCharPool() {
    let pool = getCharSets().join('');
    if (chkAmbiguous.checked) {
        AMBIGUOUS.forEach(char => {
            pool = pool.replaceAll(char, '');
        });
    }
    return pool;
}

function generatePassword(length) {
    const pool = getCharPool();
    if (!pool) return 'Selecione pelo menos uma opção';

    let password = '';
    const poolLength = pool.length;
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);

    for (let i = 0; i < length; i++) {
        password += pool[array[i] % poolLength];
    }
    return password;
}

function generatePasswords(count, length) {
    const passwords = [];
    for (let i = 0; i < count; i++) {
        passwords.push(generatePassword(length));
    }
    return passwords;
}

function calculateEntropy(password) {
    const pool = getCharPool();
    if (!pool || !password || password.includes('Selecione')) return 0;
    const poolSize = pool.length;
    return Math.log2(Math.pow(poolSize, password.length));
}

function getStrengthData(entropy) {
    if (entropy < 30) return { label: 'Muito Fraca', color: '#ef4444', emoji: '💀' };
    if (entropy < 50) return { label: 'Fraca', color: '#f59e0b', emoji: '😕' };
    if (entropy < 70) return { label: 'Média', color: '#fbbf24', emoji: '😐' };
    if (entropy < 90) return { label: 'Forte', color: '#10b981', emoji: '💪' };
    return { label: 'Muito Forte', color: '#06b6d4', emoji: '🛡️' };
}

function getPossibilities(password) {
    const pool = getCharPool();
    if (!pool || !password || password.includes('Selecione')) return 0;
    return Math.pow(pool.length, password.length);
}

function formatNumber(num) {
    if (num > 1e15) return num.toExponential(2);
    return num.toLocaleString('pt-BR');
}

function updateUI(password) {
    const entropy = calculateEntropy(password);
    const chars = password.length;
    const possibilities = getPossibilities(password);
    const strength = getStrengthData(entropy);

    if (!password || password.includes('Selecione')) {
        passwordOutput.value = 'Selecione pelo menos uma opção';
        passwordOutput.className = 'password-text placeholder';
    } else {
        passwordOutput.value = password;
        passwordOutput.className = 'password-text';
    }

    const pct = entropy > 0 ? Math.min((entropy / 128) * 100, 100) : 0;
    strengthFill.style.width = pct + '%';
    strengthFill.style.background = strength.color;

    strengthDot.style.background = entropy > 0 ? strength.color : '#9ca3af';
    strengthLabel.textContent = entropy > 0 ? `${strength.emoji} ${strength.label}` : 'Aguardando';

    displayLength.textContent = chars || '0';
    displayEntropy.textContent = entropy > 0 ? entropy.toFixed(1) : '0';
    displayStrength.textContent = entropy > 0 ? strength.label : '--';

    statEntropy.textContent = entropy > 0 ? entropy.toFixed(1) : '--';
    statChars.textContent = chars || '--';
    statPossibilities.textContent = possibilities > 0 ? formatNumber(possibilities) : '--';
    statStrength.textContent = entropy > 0 ? strength.label : '--';
}

// ===== FUNÇÕES DO HISTÓRICO DO INDEX (TEMPORÁRIO) =====
function getIndexHistory() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_INDEX) || '[]');
    } catch {
        return [];
    }
}

function saveIndexHistory(history) {
    localStorage.setItem(STORAGE_INDEX, JSON.stringify(history));
}

function addToIndexHistory(password) {
    if (!password || password.includes('Selecione')) return;
    let history = getIndexHistory();
    history = history.filter(p => p !== password);
    history.unshift(password);
    if (history.length > 15) history = history.slice(0, 15);
    saveIndexHistory(history);
    renderIndexHistory();
}

// ===== FUNÇÕES DO HISTÓRICO PERMANENTE (BACKUP) =====
function addToPermanentHistory(password) {
    if (!password || password.includes('Selecione')) return;
    let history = JSON.parse(localStorage.getItem(STORAGE_PERMANENT) || '[]');
    history = history.filter(p => p !== password);
    history.unshift(password);
    if (history.length > 20) history = history.slice(0, 20);
    localStorage.setItem(STORAGE_PERMANENT, JSON.stringify(history));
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
            <span class="pass">${pass}</span>
            <div class="meta">
                <span class="length">${pass.length} chars</span>
                <button class="copy-btn" onclick="copyHistory('${pass.replace(/'/g, "\\'")}')" title="Copiar">📋</button>
            </div>
        </div>
    `).join('');
}

window.copyHistory = function(password) {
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

// ===== GERAR E ADICIONAR AOS DOIS HISTÓRICOS =====
function generateAndDisplay() {
    const length = parseInt(lengthSlider.value);
    const count = parseInt(countSlider.value);

    if (count === 1) {
        const password = generatePassword(length);
        updateUI(password);
        // Adiciona ao Index (temporário)
        addToIndexHistory(password);
        // Adiciona ao backup permanente
        addToPermanentHistory(password);
        if (!password.includes('Selecione')) {
            showToast('🔐', 'Senha gerada com sucesso!');
        } else {
            showToast('⚠️', 'Selecione pelo menos um tipo de caractere');
        }
    } else {
        const passwords = generatePasswords(count, length);
        if (passwords.some(p => p.includes('Selecione'))) {
            updateUI('Selecione pelo menos uma opção');
            showToast('⚠️', 'Selecione pelo menos um tipo de caractere');
            return;
        }
        updateUI(passwords[0]);
        // Adiciona todas ao Index (temporário)
        passwords.forEach(p => addToIndexHistory(p));
        // Adiciona todas ao backup permanente
        passwords.forEach(p => addToPermanentHistory(p));
        showToast('🔐', `${count} senhas geradas!`);
    }

    generateBtn.style.transform = 'scale(0.95)';
    setTimeout(() => generateBtn.style.transform = '', 200);
}

// ===== REDIRECIONAR PARA EXPORTAR CHAVES =====
function redirectToExport() {
    const history = JSON.parse(localStorage.getItem(STORAGE_PERMANENT) || '[]');
    if (history.length === 0) {
        showToast('⚠️', 'Nenhuma senha para exportar. Gere algumas primeiro!');
        return;
    }
    window.location.href = 'exportarkeys.html';
}

// ===== INICIALIZAÇÃO =====
function init() {
    renderIndexHistory();

    const history = JSON.parse(localStorage.getItem(STORAGE_PERMANENT) || '[]');
    if (history.length > 0) {
        updateUI(history[0]);
    } else {
        const length = parseInt(lengthSlider.value);
        const password = generatePassword(length);
        updateUI(password);
    }
}

// ===== EVENTOS =====
lengthSlider.addEventListener('input', function() {
    lengthDisplay.textContent = this.value;
    const current = passwordOutput.value;
    if (current && !current.includes('Clique') && !current.includes('Selecione')) {
        const length = parseInt(this.value);
        const password = generatePassword(length);
        updateUI(password);
    }
});

countSlider.addEventListener('input', function() {
    countDisplay.textContent = this.value;
});

document.querySelectorAll('.checkbox-group input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
        const current = passwordOutput.value;
        if (current && !current.includes('Clique') && !current.includes('Selecione')) {
            const length = parseInt(lengthSlider.value);
            const password = generatePassword(length);
            updateUI(password);
        }
    });
});

generateBtn.addEventListener('click', generateAndDisplay);
refreshBtn.addEventListener('click', generateAndDisplay);
generateMainBtn.addEventListener('click', generateAndDisplay);
exportBtn.addEventListener('click', redirectToExport);

copyBtn.addEventListener('click', function() {
    const text = passwordOutput.value;
    if (!text || text === 'Clique em Gerar' || text.includes('Selecione')) {
        showToast('⚠️', 'Nada para copiar');
        return;
    }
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

// ===== INICIALIZAÇÃO =====
init();

console.log('🔐 Index: Histórico temporário:', localStorage.getItem(STORAGE_INDEX));
console.log('🔐 Backup permanente:', localStorage.getItem(STORAGE_PERMANENT));

// ===== PREENCHIMENTO VISUAL DOS SLIDERS (design) =====
document.querySelectorAll('input[type="range"]').forEach(function (r) {
    function paint() {
        var p = ((r.value - r.min) / (r.max - r.min)) * 100;
        r.style.setProperty('--fill', p + '%');
    }
    r.addEventListener('input', paint);
    paint();
});
