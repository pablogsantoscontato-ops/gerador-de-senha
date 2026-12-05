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
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== FORMULÁRIO =====
function handleSubmit(event) {
    event.preventDefault();

    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const assunto = document.getElementById('assunto').value.trim();
    const mensagem = document.getElementById('mensagem').value.trim();

    if (!nome || !email || !assunto || !mensagem) {
        showToast('⚠️', 'Preencha todos os campos!');
        return;
    }

    if (mensagem.length < 10) {
        showToast('⚠️', 'A mensagem deve ter pelo menos 10 caracteres');
        return;
    }

    // Simular envio
    const btn = document.querySelector('.submit-btn');
    btn.textContent = '⏳ Enviando...';
    btn.disabled = true;

    setTimeout(() => {
        showToast('✅', 'Mensagem enviada com sucesso!');
        btn.textContent = '📤 Enviar Mensagem';
        btn.disabled = false;
        document.getElementById('contactForm').reset();

        // Armazenar no localStorage
        const mensagens = JSON.parse(localStorage.getItem('passgen_contato') || '[]');
        mensagens.push({
            nome,
            email,
            assunto,
            mensagem,
            data: new Date().toISOString()
        });
        localStorage.setItem('passgen_contato', JSON.stringify(mensagens));
    }, 1500);
}

// ===== EXPOR FUNÇÃO GLOBAL =====
window.handleSubmit = handleSubmit;
