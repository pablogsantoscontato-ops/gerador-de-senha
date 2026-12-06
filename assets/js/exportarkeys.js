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

    modalBody.innerHTML = history.map((rec, index) => `
        <div class="chave-item">
            <span class="numero">#${index + 1}</span>
            <span class="senha">${PassGen.escapeHtml(rec.p)}</span>
            <span class="length" style="font-size:10px; color:var(--text-muted); background:var(--bg-card); padding:2px 8px; border-radius:8px; font-weight:600;">${PassGen.lengthOf(rec.p)} chars</span>
            <button class="copy-btn-modal" onclick="event.stopPropagation(); copyByIndex(${index})" title="Copiar">📋</button>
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
    // Registros { p: senha, pool: alfabeto usado, t: data }
    return PassGen.getHistory();
}

function saveSenhas(senhas) {
    PassGen.saveHistory(senhas);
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

    senhasGrid.innerHTML = senhas.map((rec, index) => `
        <div class="senha-card" data-index="${index}" onclick="toggleSelect(${index})">
            <div class="checkbox-custom"></div>
            <span class="pass">${PassGen.escapeHtml(rec.p)}</span>
            <div class="meta">
                <span class="length">${PassGen.lengthOf(rec.p)} chars</span>
                <button class="copy-btn" onclick="event.stopPropagation(); copyByIndex(${index})" title="Copiar">📋</button>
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

function copyByIndex(index) {
    const rec = getSenhas()[index];
    if (rec) copyPassword(rec.p);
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

    PassGen.clearHistory();
    selectedIndexes.clear();
    renderSenhas();
    showToast('🧹', 'Histórico limpo!');
}

// ================================================================
// EXPORTAR (PDF / TXT) - usa o módulo compartilhado PassGen
// O tamanho, a entropia e a força vêm do texto real de cada senha,
// então o que sai no arquivo é exatamente o que está na tela.
// ================================================================
async function getSelectedForExport(icon) {
    const senhas = getSenhas();

    if (senhas.length === 0) {
        showToast('📭', 'Nenhuma senha para exportar');
        return null;
    }

    if (selectedIndexes.size === 0) {
        showToast('⚠️', 'Selecione pelo menos uma senha para exportar');
        return null;
    }

    const naoSelecionadas = senhas.length - selectedIndexes.size;
    if (naoSelecionadas > 0) {
        const message = `Você selecionou ${selectedIndexes.size} senha(s) para exportar.\n\n⚠️ Há ${naoSelecionadas} senha(s) que NÃO foram selecionadas e ficarão de fora.\n\nDeseja continuar mesmo assim?`;
        const confirmed = await showConfirmModal(
            icon,
            'Exportar apenas selecionadas?',
            message,
            'Sim, exportar selecionadas',
            'primary'
        );
        if (!confirmed) return null;
    }

    // Ordem da lista (e não a ordem dos cliques)
    return Array.from(selectedIndexes)
        .sort((a, b) => a - b)
        .map(i => senhas[i])
        .filter(Boolean);
}

async function exportPDF() {
    const selected = await getSelectedForExport('📄');
    if (!selected || selected.length === 0) return;

    if (typeof window.jspdf === 'undefined') {
        showToast('❌', 'Biblioteca PDF não carregada.');
        return;
    }

    try {
        PassGen.downloadPDF(selected);
        showToast('📄', 'PDF exportado com sucesso!');
    } catch (err) {
        console.error(err);
        showToast('❌', err.message || 'Erro ao gerar PDF');
    }
}

async function exportTXT() {
    const selected = await getSelectedForExport('📃');
    if (!selected || selected.length === 0) return;

    PassGen.downloadTXT(selected);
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
    const text = history.map(r => r.p).join('\n');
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
window.copyByIndex = copyByIndex;

if (typeof window.jspdf === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => console.log('jsPDF carregado.');
    document.head.appendChild(script);
}
