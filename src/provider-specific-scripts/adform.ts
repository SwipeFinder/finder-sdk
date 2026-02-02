(function () {
    const script = document.createElement('script');
    script.src = window.API_URL || 'https://s1.adform.net/banners/scripts/rmb/Adform.DHTML.js?bv=' + Math.random();
    document.head.appendChild(script);
})();