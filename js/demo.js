/* Только для демо: страниц других стран здесь нет — ссылка на такую страницу (и страна-заглушка «#» в шапке, меню, подвале)
   показывает сообщение, как плитки каталога; прочие заглушки «#» (мессенджеры) не прыгают наверх */
(function () {
  var HAS = ['index.html', 'india.html', 'vietnam.html', 'thailand.html', 'korea.html', 'sri-lanka.html', 'israel.html', 'cambodia.html', 'saudi-arabia.html', 'egypt.html', 'indonesia.html', 'bahrain.html', 'togo.html', 'catalog.html', 'kak-oformit.html', 'garantii.html', 'o-nas.html', 'kontakty.html', 'voprosy.html', 'otzyvy.html', 'blog.html', 'statya.html', 'partneram.html', 'oferta.html', 'politika.html', 'soglasie.html', 'oplata-i-vozvrat.html', '404.html'], MSG = 'Страница страны скоро появится. Пока можно написать менеджеру', COUNTRY = '.ev-header__drop-item, .ev-menu__link, .ev-footer__pill';
  function missing(a) {
    var h = a.getAttribute('href') || '', p = h.split('#')[0];
    return (/^[\w-]+\.html$/.test(p) && HAS.indexOf(p) < 0) || (h === '#' && a.matches(COUNTRY));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.closest('[data-pick-list]')) return;   /* пункт «Куда едете?» открывает окно страны */
    if (missing(a)) {
      var d = a.closest('dialog[open]'); if (d) d.close();                       /* окно закрываем — сообщение внизу экрана */
      a.setAttribute('data-toast', MSG); a.setAttribute('data-demo-toast', '');   /* сообщение показывает ev.js ([data-toast]) */
    } else {
      if (a.hasAttribute('data-demo-toast')) { a.removeAttribute('data-toast'); a.removeAttribute('data-demo-toast'); }
      if (a.getAttribute('href') === '#') e.preventDefault();
    }
  }, true);
})();
