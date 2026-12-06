// ================================================================
// PASSGEN CORE
// Fonte única da verdade para: geração, tamanho, entropia,
// histórico (localStorage), PDF e TXT.
// Index, Histórico e Exportar Chaves usam TODOS este módulo, então
// o tamanho escolhido no gerador é exatamente o que aparece nas
// listas, no PDF e no TXT.
// ================================================================
(function (global) {
    'use strict';

    // ---------- Constantes ----------
    const SETS = {
        upper:   'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        lower:   'abcdefghijklmnopqrstuvwxyz',
        numbers: '0123456789',
        symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?/~`'
    };
    const AMBIGUOUS = ['O', '0', 'I', 'l', '1'];

    const KEYS = {
        index:     'passgen_index_history', // histórico temporário do Index (strings)
        permanent: 'passgen_history',       // histórico permanente (registros)
        settings:  'passgen_settings'       // última configuração do gerador
    };
    const MAX_PERMANENT = 100;

    // ---------- Util ----------
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Tamanho real, contando por caractere (não por unidade UTF-16)
    function lengthOf(str) {
        return Array.from(String(str)).length;
    }

    // ---------- Geração ----------
    // opts: { upper, lower, numbers, symbols, avoidAmbiguous }
    function buildSets(opts) {
        const sets = [];
        ['upper', 'lower', 'numbers', 'symbols'].forEach(function (k) {
            if (!opts[k]) return;
            let chars = SETS[k];
            if (opts.avoidAmbiguous) {
                AMBIGUOUS.forEach(function (c) { chars = chars.split(c).join(''); });
            }
            if (chars.length) sets.push(chars);
        });
        return sets;
    }

    function buildPool(opts) {
        return buildSets(opts).join('');
    }

    // Inteiro aleatório uniforme em [0, max) sem viés de módulo
    function randomInt(max) {
        const limit = Math.floor(0x100000000 / max) * max;
        const buf = new Uint32Array(1);
        do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
        return buf[0] % max;
    }

    // Gera UMA senha com exatamente `length` caracteres.
    // Garante pelo menos 1 caractere de cada tipo marcado.
    function generate(length, opts) {
        length = parseInt(length, 10);
        if (!Number.isInteger(length) || length < 1) {
            throw new Error('Comprimento inválido');
        }
        const sets = buildSets(opts);
        if (sets.length === 0) {
            throw new Error('Selecione pelo menos um tipo de caractere');
        }
        if (length < sets.length) {
            throw new Error('Comprimento menor que o número de tipos selecionados');
        }
        const pool = sets.join('');
        const chars = [];

        sets.forEach(function (s) { chars.push(s[randomInt(s.length)]); });
        while (chars.length < length) chars.push(pool[randomInt(pool.length)]);

        // Fisher-Yates
        for (let i = chars.length - 1; i > 0; i--) {
            const j = randomInt(i + 1);
            const t = chars[i]; chars[i] = chars[j]; chars[j] = t;
        }

        const password = chars.join('');
        // Trava de coesão: nunca devolve tamanho diferente do pedido
        if (lengthOf(password) !== length) {
            throw new Error('Falha interna: tamanho gerado diferente do solicitado');
        }
        return password;
    }

    function generateMany(count, length, opts) {
        const list = [];
        for (let i = 0; i < count; i++) list.push(generate(length, opts));
        return list;
    }

    // ---------- Entropia / força ----------
    // Entropia = comprimento × log2(tamanho do alfabeto)
    function entropyOf(length, poolSize) {
        if (!poolSize || poolSize < 2 || !length) return 0;
        return length * Math.log2(poolSize);
    }

    function strengthOf(entropy) {
        if (entropy < 30) return { label: 'Muito Fraca', color: '#ef4444', emoji: '💀' };
        if (entropy < 50) return { label: 'Fraca',       color: '#f59e0b', emoji: '😕' };
        if (entropy < 70) return { label: 'Média',       color: '#fbbf24', emoji: '😐' };
        if (entropy < 90) return { label: 'Forte',       color: '#10b981', emoji: '💪' };
        return { label: 'Muito Forte', color: '#06b6d4', emoji: '🛡️' };
    }

    // Combinações = pool^length, calculado por log10 (não estoura em Infinity)
    function formatPossibilities(poolSize, length) {
        if (!poolSize || poolSize < 2 || !length) return '--';
        const l10 = length * Math.log10(poolSize);
        if (l10 < 15) return Math.round(Math.pow(poolSize, length)).toLocaleString('pt-BR');
        const exp = Math.floor(l10);
        const mant = Math.pow(10, l10 - exp);
        return mant.toFixed(2) + 'e+' + exp;
    }

    // Para senhas antigas (salvas só como texto): estima o alfabeto pelo conteúdo
    function inferPoolSize(password) {
        let size = 0;
        if (/[A-Z]/.test(password)) size += 26;
        if (/[a-z]/.test(password)) size += 26;
        if (/[0-9]/.test(password)) size += 10;
        if (/[^A-Za-z0-9]/.test(password)) size += SETS.symbols.length;
        return size;
    }

    // ---------- Registros e histórico ----------
    // Registro: { p: senha, pool: tamanho do alfabeto usado, t: timestamp }
    function normalizeRecord(r) {
        if (typeof r === 'string') {
            return { p: r, pool: inferPoolSize(r), t: null };
        }
        if (r && typeof r.p === 'string') {
            return { p: r.p, pool: r.pool || inferPoolSize(r.p), t: r.t || null };
        }
        return null;
    }

    function getHistory() {
        try {
            const raw = JSON.parse(localStorage.getItem(KEYS.permanent) || '[]');
            if (!Array.isArray(raw)) return [];
            return raw.map(normalizeRecord).filter(Boolean);
        } catch (e) {
            return [];
        }
    }

    function saveHistory(list) {
        localStorage.setItem(KEYS.permanent, JSON.stringify(list));
    }

    function clearHistory() {
        localStorage.removeItem(KEYS.permanent);
    }

    // Adiciona (sem duplicar) e mantém só as mais recentes
    function addToHistory(password, poolSize) {
        if (!password) return;
        let list = getHistory().filter(function (r) { return r.p !== password; });
        list.unshift({ p: password, pool: poolSize || inferPoolSize(password), t: Date.now() });
        if (list.length > MAX_PERMANENT) list = list.slice(0, MAX_PERMANENT);
        saveHistory(list);
    }

    // Detalhes usados em tela, PDF e TXT (sempre calculados do texto real)
    function describe(record) {
        const length = lengthOf(record.p);
        const entropy = entropyOf(length, record.pool);
        return { length: length, entropy: entropy, strength: strengthOf(entropy), pool: record.pool };
    }

    // ---------- Configurações do gerador ----------
    function loadSettings() {
        try {
            const s = JSON.parse(localStorage.getItem(KEYS.settings) || 'null');
            return s && typeof s === 'object' ? s : null;
        } catch (e) { return null; }
    }
    function saveSettings(s) {
        try { localStorage.setItem(KEYS.settings, JSON.stringify(s)); } catch (e) { /* ignora */ }
    }

    // ---------- Texto comum de exportação ----------
    function summarizeLengths(records) {
        const counts = {};
        records.forEach(function (r) {
            const n = lengthOf(r.p);
            counts[n] = (counts[n] || 0) + 1;
        });
        return Object.keys(counts)
            .map(Number)
            .sort(function (a, b) { return b - a; })
            .map(function (n) { return n + ' caracteres (' + counts[n] + 'x)'; })
            .join(', ');
    }

    function dateString() {
        return new Date().toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'medium' });
    }

    function fileStamp() {
        return new Date().toISOString().slice(0, 10);
    }

    // ---------- TXT ----------
    function buildTXT(records) {
        const line = '==================================================';
        let text = '';
        text += 'PASSGEN - SENHAS GERADAS\n' + line + '\n\n';
        text += 'Gerado em: ' + dateString() + '\n';
        text += 'Total de senhas: ' + records.length + '\n';
        text += 'Comprimentos: ' + summarizeLengths(records) + '\n\n';
        text += 'SENHAS GERADAS:\n\n';

        records.forEach(function (rec, i) {
            const d = describe(rec);
            text += '[' + (i + 1) + '] ' + rec.p + '\n';
            text += '   Comprimento: ' + d.length + ' caracteres  |  Alfabeto: ' + d.pool +
                    '  |  Entropia: ' + d.entropy.toFixed(1) + ' bits  |  Força: ' + d.strength.label + '\n\n';
        });

        text += line + '\n';
        text += 'PassGen v2.0 - Todos os dados são locais\n';
        text += 'Feito por Pablo Gonçalves Santos com DeepSeek\n';
        text += line + '\n';
        return text;
    }

    function downloadTXT(records) {
        const blob = new Blob([buildTXT(records)], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'passgen_senhas_' + fileStamp() + '.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    // ---------- PDF ----------
    // Cada senha é desenhada INTEIRA. Se couber em uma linha (reduzindo a
    // fonte até 8pt), fica em uma linha; senão quebra em blocos de tamanho
    // fixo. Ao final de cada senha conferimos: soma dos pedaços impressos
    // === tamanho da senha. Se não bater, o PDF não é gerado.
    function buildPDF(records) {
        if (!global.jspdf) throw new Error('Biblioteca PDF não carregada');
        const jsPDF = global.jspdf.jsPDF;
        const doc = new jsPDF('p', 'mm', 'a4');

        const PAGE_W = 210;
        const MARGIN = 20;
        const CONTENT_W = PAGE_W - 2 * MARGIN;
        const TOP = 20;
        const BOTTOM = 270;            // limite do conteúdo (rodapé fica abaixo)
        const PURPLE = [108, 99, 255];
        const DARK = [30, 30, 50];

        let y = TOP;

        // Cabeçalho
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.setTextColor(PURPLE[0], PURPLE[1], PURPLE[2]);
        doc.text('PASSGEN - SENHAS GERADAS', PAGE_W / 2, y, { align: 'center' });
        y += 10;

        doc.setFontSize(11);
        doc.setTextColor(DARK[0], DARK[1], DARK[2]);
        doc.text('Gerado em: ' + dateString(), MARGIN, y);
        y += 7;
        doc.text('Total de senhas: ' + records.length, MARGIN, y);
        y += 7;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        const summary = doc.splitTextToSize('Comprimentos: ' + summarizeLengths(records), CONTENT_W);
        doc.text(summary, MARGIN, y);
        y += summary.length * 5 + 3;

        doc.setDrawColor(PURPLE[0], PURPLE[1], PURPLE[2]);
        doc.setLineWidth(0.5);
        doc.line(MARGIN, y, PAGE_W - MARGIN, y);
        y += 9;

        records.forEach(function (rec, i) {
            const pass = rec.p;
            const d = describe(rec);
            const chars = Array.from(pass);

            // Largura do rótulo [n]
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            const label = '[' + (i + 1) + ']';
            const labelW = doc.getTextWidth(label);
            const passX = MARGIN + labelW + 4;
            const avail = PAGE_W - MARGIN - passX;

            // Escolhe a maior fonte (11 → 8pt) em que a senha cabe em 1 linha
            doc.setFont('courier', 'normal');
            let fontSize = 11;
            let charW = 0;
            for (; fontSize >= 8; fontSize--) {
                doc.setFontSize(fontSize);
                charW = doc.getTextWidth('M');
                if (chars.length * charW <= avail) break;
            }
            if (fontSize < 8) fontSize = 8;
            doc.setFontSize(fontSize);
            charW = doc.getTextWidth('M');

            // Quebra em blocos de tamanho fixo (só se não coube em 1 linha)
            const perLine = Math.max(1, Math.floor(avail / charW));
            const lines = [];
            for (let k = 0; k < chars.length; k += perLine) {
                lines.push(chars.slice(k, k + perLine).join(''));
            }

            // Confere antes de desenhar
            const printed = lines.reduce(function (s, l) { return s + Array.from(l).length; }, 0);
            if (printed !== d.length || lines.join('') !== pass) {
                throw new Error('Inconsistência no tamanho da senha #' + (i + 1));
            }

            const lineH = 5.5;
            const blockH = lines.length * lineH + 4 + 6 + 8;
            if (y + blockH > BOTTOM) {
                doc.addPage();
                y = TOP;
            }

            // Número
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.setTextColor(DARK[0], DARK[1], DARK[2]);
            doc.text(label, MARGIN, y);

            // Senha
            doc.setFont('courier', 'normal');
            doc.setFontSize(fontSize);
            lines.forEach(function (l, idx) {
                doc.text(l, passX, y + idx * lineH);
            });
            y += lines.length * lineH + 1;

            // Metadados
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(100, 100, 130);
            const meta = 'Comprimento: ' + d.length + ' caracteres  |  Alfabeto: ' + d.pool +
                         '  |  Entropia: ' + d.entropy.toFixed(1) + ' bits  |  Força: ' + d.strength.label;
            const metaLines = doc.splitTextToSize(meta, CONTENT_W - 6);
            doc.text(metaLines, MARGIN + 6, y + 3);
            y += metaLines.length * 4.5 + 5;

            // Separador
            if (i < records.length - 1) {
                doc.setDrawColor(220, 220, 235);
                doc.setLineWidth(0.3);
                doc.line(MARGIN + 5, y, PAGE_W - MARGIN - 5, y);
                y += 6;
            }
        });

        // Rodapé em TODAS as páginas, com "Página X de Y"
        const total = doc.getNumberOfPages();
        for (let p = 1; p <= total; p++) {
            doc.setPage(p);
            doc.setDrawColor(PURPLE[0], PURPLE[1], PURPLE[2]);
            doc.setLineWidth(0.5);
            doc.line(MARGIN, 280, PAGE_W - MARGIN, 280);

            doc.setFont('helvetica', 'italic');
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 170);
            doc.text('PassGen v2.0 - Todos os dados são locais', MARGIN, 285);

            doc.setFont('helvetica', 'normal');
            doc.setTextColor(PURPLE[0], PURPLE[1], PURPLE[2]);
            doc.text('Feito por Pablo Gonçalves Santos com DeepSeek', MARGIN, 290);

            doc.setTextColor(100, 100, 130);
            doc.text('Página ' + p + ' de ' + total, PAGE_W - MARGIN, 285, { align: 'right' });
        }

        return doc;
    }

    function downloadPDF(records) {
        const doc = buildPDF(records);
        doc.save('passgen_senhas_' + fileStamp() + '.pdf');
    }

    // ---------- API pública ----------
    global.PassGen = {
        SETS: SETS, AMBIGUOUS: AMBIGUOUS, KEYS: KEYS,
        escapeHtml: escapeHtml, lengthOf: lengthOf,
        buildSets: buildSets, buildPool: buildPool,
        generate: generate, generateMany: generateMany,
        entropyOf: entropyOf, strengthOf: strengthOf,
        formatPossibilities: formatPossibilities, inferPoolSize: inferPoolSize,
        getHistory: getHistory, saveHistory: saveHistory,
        clearHistory: clearHistory, addToHistory: addToHistory,
        describe: describe,
        loadSettings: loadSettings, saveSettings: saveSettings,
        buildTXT: buildTXT, downloadTXT: downloadTXT,
        buildPDF: buildPDF, downloadPDF: downloadPDF
    };
})(window);
