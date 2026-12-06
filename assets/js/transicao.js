/* Transição limpa entre páginas do PassGen: cortina suave + linha rubi */
(function () {
    try { var t = localStorage.getItem('theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) {}
    var st = document.createElement('style');
    st.textContent =
        'html::after{content:"";position:fixed;inset:0;z-index:99998;pointer-events:none;background:var(--bg-primary,#f7f8f8);animation:ptOut .5s ease .05s both}' +
        'html::before{content:"";position:fixed;left:0;top:0;height:3px;width:100%;z-index:99999;pointer-events:none;background:#d71340;transform-origin:left;transform:scaleX(0);opacity:0}' +
        'html.pt-leave::after{animation:ptIn .3s ease both}' +
        'html.pt-leave::before{opacity:1;animation:ptBar .45s ease both}' +
        '@keyframes ptOut{from{opacity:1}to{opacity:0;visibility:hidden}}' +
        '@keyframes ptIn{from{opacity:0;visibility:visible}to{opacity:1;visibility:visible}}' +
        '@keyframes ptBar{to{transform:scaleX(1)}}' +
        '@media (prefers-reduced-motion:reduce){html::after,html::before{display:none}}';
    document.head.appendChild(st);
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
        var u = new URL(a.href, location.href);
        if (u.origin !== location.origin || u.pathname === location.pathname) return;
        e.preventDefault();
        document.documentElement.classList.add('pt-leave');
        setTimeout(function () { location.href = u.href; }, 320);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) document.documentElement.classList.remove('pt-leave'); });
})();
