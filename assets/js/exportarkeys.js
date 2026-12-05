// ================================================================
// TEMA
// ================================================================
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

// ================================================================
// DROPDOWN
// ================================================================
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

// ================================================================
// TOAST
// ================================================================
const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastMessage = document.getElementById('toastMessage');
let toastTimeout = null;

function showToast(icon, message) {
    toastIcon.textContent = icon;
    toastMessage.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ================================================================
// CONFIRMATION MODAL
// ================================================================
const confirmModalOverlay = document.getElementById('confirmModalOverlay');
const confirmIcon = document.getElementById('confirmIcon');
const confirmTitle = document.getElementById('confirmTitle');
const confirmMessage = document.getElementById('confirmMessage');
const confirmOkBtn = document.getElementById('confirmOkBtn');
const confirmCancelBtn = document.getElementById('confirmCancelBtn');

let confirmResolve = null;

function showConfirmModal(icon, title, message, confirmText = 'Confirmar', confirmClass = 'primary') {
    return new Promise((resolve) => {
        confirmIcon.textContent = icon || '⚠️';
        confirmTitle.textContent = title || 'Confirmação';
        confirmMessage.textContent = message || 'Tem certeza?';
        confirmOkBtn.textContent = confirmText;
        confirmOkBtn.className = confirmClass;
        confirmModalOverlay.classList.add('show');
        confirmResolve = resolve;
    });
}

confirmOkBtn.addEventListener('click', () => {
    confirmModalOverlay.classList.remove('show');
    if (confirmResolve) confirmResolve(true);
});

confirmCancelBtn.addEventListener('click', () => {
    confirmModalOverlay.classList.remove('show');
    if (confirmResolve) confirmResolve(false);
});

confirmModalOverlay.addEventListener('click', (e) => {
    if (e.target === confirmModalOverlay) {
        confirmModalOverlay.classList.remove('show');
        if (confirmResolve) confirmResolve(false);
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && confirmModalOverlay.classList.contains('show')) {
        confirmModalOverlay.classList.remove('show');
        if (confirmResolve) confirmResolve(false);
    }
    if (e.key === 'Escape' && modalOverlay.classList.contains('show')) {
        closeModal();
    }
});

// ================================================================
// MODAL VISUAL
// ================================================================
const modalOverlay = document.getElementById('modalOverlay');
const modalBody = document.getElementById('modalBody');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const modalCloseFooter = document.getElementById('modalCloseFooter');

function openModal() {
    const history = getSenhas();
    if (history.length === 0) {
        showToast('📭', 'Nenhuma senha para visualizar.');
        return;
    }

    modalBody.innerHTML = history.map((pass, index) => `
        <div class="chave-item">
            <span class="numero">#${index + 1}</span>
            <span class="senha">${pass}</span>
            <span class="length" style="font-size:10px; color:var(--text-muted); background:var(--bg-card); padding:2px 8px; border-radius:8px; font-weight:600;">${pass.length} chars</span>
            <button class="copy-btn-modal" onclick="event.stopPropagation(); copyPasswordModal('${pass.replace(/'/g, "\\'")}')" title="Copiar">📋</button>
        </div>
    `).join('');

    modalOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modalOverlay.classList.remove('show');
    document.body.style.overflow = '';
}

modalCloseBtn.addEventListener('click', closeModal);
modalCloseFooter.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', function(e) {
    if (e.target === modalOverlay) closeModal();
});

function copyPasswordModal(password) {
    navigator.clipboard.writeText(password).then(() => {
        showToast('✅', 'Senha copiada!');
    }).catch(() => {
        showToast('❌', 'Erro ao copiar');
    });
}

// ================================================================
// SENHAS
// ================================================================
const senhasGrid = document.getElementById('senhasGrid');
const emptyState = document.getElementById('emptyState');
const countDisplay = document.getElementById('countDisplay');
const selectInfo = document.getElementById('selectInfo');
const selectCount = document.getElementById('selectCount');
const toggleSelectBtn = document.getElementById('toggleSelectBtn');
const toggleIcon = document.getElementById('toggleIcon');
const toggleLabel = document.getElementById('toggleLabel');
const totalSenhasEl = document.getElementById('totalSenhas');
const selecionadasNumEl = document.getElementById('selecionadasNum');
const naoSelecionadasNumEl = document.getElementById('naoSelecionadasNum');

let selectedIndexes = new Set();

function getSenhas() {
    try {
        return JSON.parse(localStorage.getItem('passgen_history') || '[]');
    } catch {
        return [];
    }
}

function saveSenhas(senhas) {
    localStorage.setItem('passgen_history', JSON.stringify(senhas));
}

function renderSenhas() {
    const senhas = getSenhas();
    countDisplay.textContent = `${senhas.length} senhas`;
    selectedIndexes.clear();

    if (senhas.length === 0) {
        senhasGrid.innerHTML = '';
        emptyState.style.display = 'block';
        updateSelectInfo();
        updateToggleButton();
        updateStatus();
        return;
    }

    emptyState.style.display = 'none';

    senhasGrid.innerHTML = senhas.map((pass, index) => `
        <div class="senha-card" data-index="${index}" onclick="toggleSelect(${index})">
            <div class="checkbox-custom"></div>
            <span class="pass">${pass}</span>
            <div class="meta">
                <span class="length">${pass.length} chars</span>
                <button class="copy-btn" onclick="event.stopPropagation(); copyPassword('${pass.replace(/'/g, "\\'")}')" title="Copiar">📋</button>
            </div>
        </div>
    `).join('');

    updateSelectInfo();
    updateToggleButton();
    updateStatus();
}

function toggleSelect(index) {
    const senhas = getSenhas();
    if (index >= senhas.length) return;

    if (selectedIndexes.has(index)) {
        selectedIndexes.delete(index);
    } else {
        selectedIndexes.add(index);
    }
    updateCardStyles();
    updateSelectInfo();
    updateToggleButton();
    updateStatus();
}

function updateCardStyles() {
    document.querySelectorAll('.senha-card').forEach(card => {
        const idx = parseInt(card.dataset.index);
        card.classList.toggle('selected', selectedIndexes.has(idx));
    });
}

function updateSelectInfo() {
    const total = getSenhas().length;
    const count = selectedIndexes.size;
    selectCount.textContent = count;

    selectCount.classList.remove('highlight');
    void selectCount.offsetWidth;
    selectCount.classList.add('highlight');

    selectInfo.style.display = total > 0 ? 'inline-flex' : 'none';
}

function updateToggleButton() {
    const total = getSenhas().length;
    if (total === 0) {
        toggleIcon.textContent = '⬜';
        toggleLabel.textContent = 'Nenhuma senha';
        toggleSelectBtn.disabled = true;
        return;
    }

    toggleSelectBtn.disabled = false;

    const allSelected = selectedIndexes.size === total;

    if (allSelected) {
        toggleIcon.textContent = '⬜';
        toggleLabel.textContent = 'Desmarcar todas';
        toggleIcon.className = 'icon rotated';
    } else {
        toggleIcon.textContent = '✅';
        toggleLabel.textContent = 'Selecionar todas';
        toggleIcon.className = 'icon';
    }
}

function updateStatus() {
    const senhas = getSenhas();
    const total = senhas.length;
    const selecionadas = selectedIndexes.size;
    const naoSelecionadas = total - selecionadas;

    totalSenhasEl.textContent = total;
    totalSenhasEl.className = 'num' + (total === 0 ? ' zero' : '');
    selecionadasNumEl.textContent = selecionadas;
    selecionadasNumEl.className = 'num' + (selecionadas === 0 ? ' zero' : '');
    naoSelecionadasNumEl.textContent = naoSelecionadas;
    naoSelecionadasNumEl.className = 'num' + (naoSelecionadas === 0 ? ' zero' : '');
}

function toggleAll() {
    const senhas = getSenhas();
    const total = senhas.length;

    if (total === 0) return;

    const allSelected = selectedIndexes.size === total;

    if (allSelected) {
        selectedIndexes.clear();
        showToast('⬜', 'Todas desmarcadas');
    } else {
        senhas.forEach((_, i) => selectedIndexes.add(i));
        showToast('✅', 'Todas as senhas selecionadas');
    }

    updateCardStyles();
    updateSelectInfo();
    updateToggleButton();
    updateStatus();
}

function copyPassword(password) {
    navigator.clipboard.writeText(password).then(() => {
        showToast('✅', 'Senha copiada!');
    }).catch(() => {
        showToast('❌', 'Erro ao copiar');
    });
}

// ================================================================
// EXCLUIR SELECIONADAS
// ================================================================
async function deleteSelected() {
    const senhas = getSenhas();
    const total = senhas.length;

    if (selectedIndexes.size === 0) {
        showToast('⚠️', 'Nenhuma senha selecionada');
        return;
    }

    const naoSelecionadas = total - selectedIndexes.size;
    const selecionadas = selectedIndexes.size;

    let message = `Tem certeza que deseja excluir as ${selecionadas} senha(s) selecionada(s)?`;

    if (naoSelecionadas > 0) {
        message += `\n\n⚠️ Há ${naoSelecionadas} senha(s) que NÃO foram selecionadas e permanecerão no histórico.`;
        message += `\n\nDeseja continuar mesmo assim?`;
    } else {
        message += `\n\nTodas as senhas estão selecionadas. Deseja continuar?`;
    }

    const confirmed = await showConfirmModal(
        '🗑️',
        'Excluir selecionadas?',
        message,
        'Sim, excluir',
        'danger'
    );

    if (!confirmed) return;

    const sorted = Array.from(selectedIndexes).sort((a, b) => b - a);
    sorted.forEach(i => senhas.splice(i, 1));
    saveSenhas(senhas);
    selectedIndexes.clear();
    renderSenhas();
    showToast('🗑️', `${sorted.length} senha(s) excluída(s)`);
}

// ================================================================
// LIMPAR TUDO
// ================================================================
async function clearAll() {
    const senhas = getSenhas();
    if (senhas.length === 0) {
        showToast('📭', 'Histórico já está vazio');
        return;
    }

    const confirmed = await showConfirmModal(
        '🧹',
        'Limpar todo o histórico?',
        `Tem certeza que deseja excluir TODAS as ${senhas.length} senhas do histórico? Esta ação não pode ser desfeita.`,
        'Sim, limpar tudo',
        'danger'
    );

    if (!confirmed) return;

    localStorage.removeItem('passgen_history');
    selectedIndexes.clear();
    renderSenhas();
    showToast('🧹', 'Histórico limpo!');
}

// ================================================================
// EXPORTAR FUNÇÕES - MESMO MODELO DA PÁGINA DE HISTÓRICO
// ================================================================
function getCharPool() {
    // Usa o mesmo pool da página principal
    const chkUppercase = document.getElementById('chkUppercase');
    const chkLowercase = document.getElementById('chkLowercase');
    const chkNumbers = document.getElementById('chkNumbers');
    const chkSymbols = document.getElementById('chkSymbols');
    const chkAmbiguous = document.getElementById('chkAmbiguous');

    let sets = [];
    if (chkUppercase && chkUppercase.checked) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    if (chkLowercase && chkLowercase.checked) sets.push('abcdefghijklmnopqrstuvwxyz');
    if (chkNumbers && chkNumbers.checked) sets.push('0123456789');
    if (chkSymbols && chkSymbols.checked) sets.push('!@#$%^&*()-_=+[]{}|;:,.<>?/~`');

    let pool = sets.join('');
    if (chkAmbiguous && chkAmbiguous.checked) {
        const AMBIGUOUS = ['O', '0', 'I', 'l', '1'];
        AMBIGUOUS.forEach(char => {
            pool = pool.replaceAll(char, '');
        });
    }
    return pool;
}

function calculateEntropy(password) {
    const pool = getCharPool();
    if (!pool || !password) return 0;
    return Math.log2(Math.pow(pool.length, password.length));
}

function getStrengthData(entropy) {
    if (entropy < 30) return { label: 'Muito Fraca', color: '#ef4444', emoji: '💀' };
    if (entropy < 50) return { label: 'Fraca', color: '#f59e0b', emoji: '😕' };
    if (entropy < 70) return { label: 'Média', color: '#fbbf24', emoji: '😐' };
    if (entropy < 90) return { label: 'Forte', color: '#10b981', emoji: '💪' };
    return { label: 'Muito Forte', color: '#06b6d4', emoji: '🛡️' };
}

// ================================================================
// EXPORTAR PDF - MESMO MODELO DA PÁGINA DE HISTÓRICO
// ================================================================
async function exportPDF() {
    const senhas = getSenhas();

    if (senhas.length === 0) {
        showToast('📭', 'Nenhuma senha para exportar');
        return;
    }

    // Verifica se há selecionadas
    if (selectedIndexes.size === 0) {
        showToast('⚠️', 'Selecione pelo menos uma senha para exportar');
        return;
    }

    let selected = [];
    const naoSelecionadas = senhas.length - selectedIndexes.size;

    // Verifica se há não selecionadas
    if (naoSelecionadas > 0) {
        const message = `Você selecionou ${selectedIndexes.size} senha(s) para exportar.\n\n⚠️ Há ${naoSelecionadas} senha(s) que NÃO foram selecionadas e ficarão de fora.\n\nDeseja continuar mesmo assim?`;
        const confirmed = await showConfirmModal(
            '📄',
            'Exportar apenas selecionadas?',
            message,
            'Sim, exportar selecionadas',
            'primary'
        );
        if (!confirmed) return;
    }

    selected = Array.from(selectedIndexes).map(i => senhas[i]);

    if (selected.length === 0) {
        showToast('⚠️', 'Selecione pelo menos uma senha');
        return;
    }

    if (typeof window.jspdf === 'undefined') {
        showToast('❌', 'Biblioteca PDF não carregada.');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = 210;
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;
    let y = 20;

    // Título - mesma formatação da página de histórico
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(108, 99, 255);
    doc.text('PASSGEN - SENHAS GERADAS', pageWidth / 2, y, { align: 'center' });
    y += 10;

    // Data e total - mesma formatação
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 50);
    const dateStr = new Date().toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'medium' });
    doc.text(`Gerado em: ${dateStr}`, margin, y);
    y += 8;

    doc.text(`Total de senhas: ${selected.length}`, margin, y);
    y += 10;

    // Linha divisória - mesma cor e espessura
    doc.setDrawColor(108, 99, 255);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 10;

    // Lista de senhas - mesma formatação
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 50);

    selected.forEach((pass, i) => {
        // Verifica espaço
        if (y > 270) {
            doc.addPage();
            y = 20;
        }

        const entropy = calculateEntropy(pass);
        const strength = getStrengthData(entropy);

        // Número e senha - mesma formatação
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(30, 30, 50);
        const numStr = `[${i+1}]`;
        doc.text(numStr, margin, y);

        doc.setFont('courier', 'normal');
        doc.setFontSize(11);
        const passX = margin + doc.getTextWidth(numStr) + 4;
        const passLines = doc.splitTextToSize(pass, maxWidth - doc.getTextWidth(numStr) - 4);
        doc.text(passLines, passX, y);
        y += (passLines.length * 6) + 4;

        // Metadados - mesma formatação sem caracteres estranhos
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 130);
        const metaText = `Comprimento: ${pass.length}  |  Entropia: ${entropy.toFixed(1)} bits  |  Força: ${strength.label}`;
        const metaLines = doc.splitTextToSize(metaText, maxWidth - 10);
        doc.text(metaLines, margin + 6, y);
        y += (metaLines.length * 5) + 6;

        // Linha separadora entre senhas
        if (i < selected.length - 1) {
            doc.setDrawColor(220, 220, 235);
            doc.setLineWidth(0.3);
            doc.line(margin + 5, y, pageWidth - margin - 5, y);
            y += 6;
        }
    });

    // Rodapé - mesma formatação da página de histórico
    if (y < 280) y = 280;
    doc.setDrawColor(108, 99, 255);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 170);
    doc.text('PassGen v2.0 - Todos os dados são locais', margin, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(108, 99, 255);
    doc.text('Feito por Pablo Gonçalves Santos com DeepSeek', margin, y);

    doc.save(`passgen_senhas_${new Date().toISOString().slice(0,10)}.pdf`);
    showToast('📄', 'PDF exportado com sucesso!');
}

// ================================================================
// EXPORTAR TXT - MESMO MODELO DA PÁGINA DE HISTÓRICO
// ================================================================
async function exportTXT() {
    const senhas = getSenhas();

    if (senhas.length === 0) {
        showToast('📭', 'Nenhuma senha para exportar');
        return;
    }

    if (selectedIndexes.size === 0) {
        showToast('⚠️', 'Selecione pelo menos uma senha para exportar');
        return;
    }

    let selected = [];
    const naoSelecionadas = senhas.length - selectedIndexes.size;

    if (naoSelecionadas > 0) {
        const message = `Você selecionou ${selectedIndexes.size} senha(s) para exportar.\n\n⚠️ Há ${naoSelecionadas} senha(s) que NÃO foram selecionadas e ficarão de fora.\n\nDeseja continuar mesmo assim?`;
        const confirmed = await showConfirmModal(
            '📃',
            'Exportar apenas selecionadas?',
            message,
            'Sim, exportar selecionadas',
            'primary'
        );
        if (!confirmed) return;
    }

    selected = Array.from(selectedIndexes).map(i => senhas[i]);

    if (selected.length === 0) {
        showToast('⚠️', 'Selecione pelo menos uma senha');
        return;
    }

    const now = new Date();
    const dateStr = now.toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'medium' });

    let text = '';
    text += 'PASSGEN - SENHAS GERADAS\n';
    text += '==================================================\n\n';
    text += `Gerado em: ${dateStr}\n`;
    text += `Total de senhas: ${selected.length}\n\n`;
    text += 'SENHAS GERADAS:\n\n';

    selected.forEach((pass, i) => {
        const entropy = calculateEntropy(pass);
        const strength = getStrengthData(entropy);
        text += `[${i+1}] ${pass}\n`;
        text += `   Comprimento: ${pass.length} caracteres  |  Entropia: ${entropy.toFixed(1)} bits  |  Força: ${strength.label}\n`;
        text += `\n`; // linha em branco entre senhas
    });

    text += '==================================================\n';
    text += 'PassGen v2.0 - Todos os dados são locais\n';
    text += 'Feito por Pablo Gonçalves Santos com DeepSeek\n';
    text += '==================================================\n';

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `passgen_senhas_${new Date().toISOString().slice(0,10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast('📃', 'TXT exportado com sucesso!');
}

// ================================================================
// EVENTOS
// ================================================================
document.getElementById('toggleSelectBtn').addEventListener('click', toggleAll);
document.getElementById('deleteSelectedBtn').addEventListener('click', deleteSelected);
document.getElementById('clearBtn').addEventListener('click', clearAll);
document.getElementById('exportPdfBtn').addEventListener('click', exportPDF);
document.getElementById('exportTxtBtn').addEventListener('click', exportTXT);
document.getElementById('verBtn').addEventListener('click', openModal);
document.getElementById('backBtn').addEventListener('click', () => {
    window.location.href = 'index.html';
});

document.getElementById('modalCopyAll').addEventListener('click', function() {
    const history = getSenhas();
    if (history.length === 0) return;
    const text = history.join('\n');
    navigator.clipboard.writeText(text).then(() => {
        showToast('📋', 'Todas as senhas copiadas!');
    }).catch(() => {
        showToast('❌', 'Erro ao copiar');
    });
});

// ================================================================
// INICIALIZAÇÃO
// ================================================================
renderSenhas();
window.copyPassword = copyPassword;
window.toggleSelect = toggleSelect;
window.copyPasswordModal = copyPasswordModal;

if (typeof window.jspdf === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => console.log('jsPDF carregado.');
    document.head.appendChild(script);
}
