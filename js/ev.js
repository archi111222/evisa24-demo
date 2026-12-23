(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function calmNow() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var lockY = null;
  function lockPage() {
    var root = document.documentElement, st = document.body.style, on = !!$('dialog[open]');
    if (on === (lockY !== null)) return;
    if (on) {
      var bar = window.innerWidth > root.clientWidth; lockY = window.scrollY;
      root.style.height = root.scrollHeight + 'px'; root.style.scrollbarGutter = bar ? 'stable' : ''; root.style.overflow = 'hidden';
      st.position = 'fixed'; st.top = -lockY + 'px'; st.left = '0'; st.width = '100%';
    } else {
      var y = lockY; lockY = null;
      st.position = st.top = st.left = st.width = ''; root.style.height = root.style.scrollbarGutter = root.style.overflow = '';
      root.style.scrollBehavior = 'auto'; window.scrollTo(0, y); root.style.scrollBehavior = '';
    }
  }

  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () {
    var v = window.visualViewport, d = $$('dialog[open]').pop(); if (!d) return;
    var kb = v.scale > 1.01 ? 0 : Math.max(0, Math.round(document.documentElement.clientHeight - v.height));
    d.style.setProperty('--ev-dlg-kb', (kb > 100 ? kb : 0) + 'px');
    var a = document.activeElement; if (kb > 100 && d.contains(a) && a.matches('input, select, textarea') && a.getBoundingClientRect().bottom > v.offsetTop + v.height) a.scrollIntoView({ block: 'center' });
  });
  function openDlg(d) { if (!d) return; if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); lockPage(); }
  function closeDlg(d) { if (!d) return; if (d.close) d.close(); else d.removeAttribute('open'); lockPage(); }
  $$('[data-dialog-open]').forEach(function (b) { b.addEventListener('click', function () { openDlg(document.getElementById(b.getAttribute('data-dialog-open'))); }); });
  $$('[data-dialog-close]').forEach(function (b) { b.addEventListener('click', function () { closeDlg(b.closest('dialog')); }); });
  $$('dialog').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) closeDlg(d); }); d.addEventListener('close', function () { d.style.removeProperty('--ev-dlg-kb'); lockPage(); }); });

  var menu = $('#ev-menu');
  $$('[data-burger]').forEach(function (b) {
    b.addEventListener('click', function () { openDlg(menu); b.setAttribute('aria-expanded', 'true'); });
    if (menu) menu.addEventListener('close', function () { b.setAttribute('aria-expanded', 'false'); });
  });
  $$('[data-menu-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var list = document.getElementById(b.getAttribute('aria-controls')); var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open)); if (list) list.hidden = !open;
    });
  });

  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  function closeDrops(except) {
    $$('[data-drop]').forEach(function (b) {
      if (b === except) return; b.setAttribute('aria-expanded', 'false');
      var p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = true;
    });
  }
  $$('[data-drop]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation(); var p = document.getElementById(b.getAttribute('aria-controls'));
      var open = canHover.matches && e.detail > 0 ? true : b.getAttribute('aria-expanded') !== 'true';
      closeDrops(b); b.setAttribute('aria-expanded', String(open)); if (p) p.hidden = !open;
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('[data-drop], [id^="ev-visas"]')) closeDrops(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrops(); });

  var pickDlg = $('[data-pick]'), goDlg = $('[data-go]');
  var field = $('[data-pick-field]'), val = $('[data-pick-val]'), picked = null, pickTo = '';
  function setText(sel, text) { var el = $(sel, goDlg); if (el && text != null) el.textContent = text; }

  function setNw(sel, text) { var el = $(sel, goDlg); if (!el || text == null) return; el.textContent = '';
    String(text).split(/([0-9A-Za-zА-Яа-яЁё]+(?:-[0-9A-Za-zА-Яа-яЁё]+)+)/).forEach(function (p, i) { if (!p) return; if (i % 2) { var s = document.createElement('span'); s.className = 'ev-nw'; s.textContent = p; el.appendChild(s); } else el.appendChild(document.createTextNode(p)); }); }
  function openGo(it) {
    if (!goDlg || !it) return;
    var d = it.dataset;
    var use = $('[data-go-flag]', goDlg); if (use) use.setAttribute('href', 'sprite.svg#' + d.flag);
    setNw('[data-go-title]', d.title); setText('[data-go-term]', d.term); setText('[data-go-term-s]', d.termS);
    setText('[data-go-stay]', d.stay); setText('[data-go-price]', d.price); setText('[data-go-need]', d.need);
    var href = $('[data-go-href]', goDlg); if (href && d.href) href.setAttribute('href', d.href);
    var form = $('[data-cb-form]', goDlg); if (form) form.removeAttribute('data-error');
    openDlg(goDlg);
  }
  function openPick(to) {
    if (!pickDlg) return; pickTo = to || '';
    var q = $('[data-pick-q]', pickDlg); if (q) { q.value = ''; filter(''); }
    var soon = $('[data-pick-soon]', pickDlg); if (soon) soon.hidden = true;
    openDlg(pickDlg); if (q && window.matchMedia('(hover: hover)').matches) q.focus();
  }
  function filter(t) {
    t = t.trim().toLowerCase(); var n = 0;
    $$('[data-pick-list] li', pickDlg).forEach(function (li) {
      var a = $('[data-q]', li), ok = !t || a.getAttribute('data-q').indexOf(t) >= 0 || a.textContent.toLowerCase().indexOf(t) >= 0;
      li.hidden = !ok; if (ok) n++;
    });
    var empty = $('[data-pick-empty]', pickDlg); if (empty) empty.hidden = n > 0;
  }
  if (pickDlg) {
    var q = $('[data-pick-q]', pickDlg); if (q) q.addEventListener('input', function () { filter(q.value); });
    pickDlg.addEventListener('click', function (e) {
      var a = e.target.closest('[data-pick-list] a'); if (!a) return; e.preventDefault(); choose(a);
    });
  }

  function choose(a) {
    if (a.hasAttribute('data-soon')) {
      if (!pickDlg.open) openPick();
      var soon = $('[data-pick-soon]', pickDlg); if (soon) soon.hidden = false; return;
    }
    picked = a; closeDlg(pickDlg);
    if (val) val.textContent = a.dataset.acc || a.textContent;
    if (field) field.setAttribute('data-picked', '');
    $$('[data-pick-flag]').forEach(function (f) { f.toggleAttribute('data-on', f.getAttribute('data-pick-flag') === a.dataset.flag); });
    if (pickTo === 'anketa' && a.dataset.href) { location.href = a.dataset.href; return; }
    openGo(a);
  }
  $$('[data-pick-flag]').forEach(function (f) {
    f.addEventListener('click', function () {
      var id = f.getAttribute('data-pick-flag'), a = null;
      $$('[data-pick-list] a', pickDlg).forEach(function (x) { if (!a && x.querySelector('use[href$="#' + id + '"]')) a = x; });
      if (a) { pickTo = ''; choose(a); }
    });
  });
  $$('[data-pick-open]').forEach(function (b) { b.addEventListener('click', function () { openPick(b.getAttribute('data-pick-open')); }); });
  $$('[data-pick-go]').forEach(function (b) {
    b.addEventListener('click', function () { var m = b.closest('dialog'); if (m && m !== goDlg) closeDlg(m); if (picked) openGo(picked); else openPick(); });
  });

  function fmt(d) {
    var out = '';
    if (d.length) out = '(' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  }

  function ph7Extra(d, cut, tail) {
    if (tail && /^89$/.test(d)) return true;
    if (cut) return false;
    if (/^[78][34789]\d{9}/.test(d)) return true;
    return tail && (/^8[3478]$/.test(d) || /^7[389]$/.test(d) || /^74[^7]$/.test(d) || /^77[02349]$/.test(d));
  }

  var PH = [["ru","Россия","7","(000) 000-00-00"],["kz","Казахстан","7","(000) 000-00-00"],["au","Австралия","61","000 000 000"],["at","Австрия","43","000 000000"],["az","Азербайджан","994","00 000 00 00"],["ax","Аландские о-ва","358","00 0000000"],["al","Албания","355","00 000 0000"],["dz","Алжир","213","000 00 00 00"],["as","Американское Самоа","1","000 000 0000"],["ai","Ангилья","1","000 000 0000"],["ao","Ангола","244","000 000 000"],["ad","Андорра","376","000 000"],["ag","Антигуа и Барбуда","1","000 000 0000"],["ar","Аргентина","54","0 00 0000 0000"],["am","Армения","374","00 000000"],["aw","Аруба","297","000 0000"],["af","Афганистан","93","00 000 0000"],["bs","Багамы","1","000 000 0000"],["bd","Бангладеш","880","0000 000000"],["bb","Барбадос","1","000 000 0000"],["bh","Бахрейн","973","0000 0000"],["by","Беларусь","375","00 000 00 00"],["bz","Белиз","501","000 0000"],["be","Бельгия","32","000 00 00 00"],["bj","Бенин","229","00 00 00 00 00"],["bm","Бермудские о-ва","1","000 000 0000"],["bg","Болгария","359","00 000 000"],["bo","Боливия","591","00000000"],["bq","Бонэйр, Синт-Эстатиус и Саба","599","000 0000"],["ba","Босния и Герцеговина","387","00 000 000"],["bw","Ботсвана","267","00 000 000"],["br","Бразилия","55","00 00000 0000"],["io","Британская территория в Индийском океане","246","000 0000"],["bn","Бруней","673","000 0000"],["bf","Буркина-Фасо","226","00 00 00 00"],["bi","Бурунди","257","00 00 00 00"],["bt","Бутан","975","00 00 00 00"],["vu","Вануату","678","000 0000"],["va","Ватикан","39","000 000 0000"],["gb","Великобритания","44","0000 000000"],["hu","Венгрия","36","00 000 0000"],["ve","Венесуэла","58","000 0000000"],["vg","Виргинские о-ва (Великобритания)","1","000 000 0000"],["vi","Виргинские о-ва (США)","1","000 000 0000"],["tl","Восточный Тимор","670","0000 0000"],["vn","Вьетнам","84","000 000 000"],["ga","Габон","241","00 00 00 00"],["ht","Гаити","509","00 00 0000"],["gy","Гайана","592","000 0000"],["gm","Гамбия","220","000 0000"],["gh","Гана","233","00 000 0000"],["gp","Гваделупа","590","000 00 00 00"],["gt","Гватемала","502","0000 0000"],["gn","Гвинея","224","000 00 00 00"],["gw","Гвинея-Бисау","245","000 000 000"],["de","Германия","49","0000 0000000"],["gg","Гернси","44","0000 000000"],["gi","Гибралтар","350","00000000"],["hn","Гондурас","504","0000 0000"],["hk","Гонконг (САР)","852","0000 0000"],["gd","Гренада","1","000 000 0000"],["gl","Гренландия","299","00 00 00"],["gr","Греция","30","000 000 0000"],["ge","Грузия","995","000 00 00 00"],["gu","Гуам","1","000 000 0000"],["dk","Дания","45","00 00 00 00"],["je","Джерси","44","0000 000000"],["dj","Джибути","253","00 00 00 00"],["dm","Доминика","1","000 000 0000"],["do","Доминиканская Республика","1","000 000 0000"],["eg","Египет","20","00 00000000"],["zm","Замбия","260","00 0000000"],["eh","Западная Сахара","212","0 00 00 00 00"],["zw","Зимбабве","263","00 000 0000"],["il","Израиль","972","00 000 0000"],["in","Индия","91","00000 00000"],["id","Индонезия","62","000 000 000"],["jo","Иордания","962","0 0000 0000"],["iq","Ирак","964","000 000 0000"],["ir","Иран","98","000 000 0000"],["ie","Ирландия","353","00 000 0000"],["is","Исландия","354","000 0000"],["es","Испания","34","000 00 00 00"],["it","Италия","39","000 000 0000"],["ye","Йемен","967","000 000 000"],["cv","Кабо-Верде","238","000 00 00"],["kh","Камбоджа","855","00 000 000"],["cm","Камерун","237","0 00 00 00 00"],["ca","Канада","1","000 000 0000"],["qa","Катар","974","0000 0000"],["ke","Кения","254","000 000000"],["cy","Кипр","357","00 000000"],["kg","Киргизия","996","000 000 000"],["ki","Кирибати","686","00000000"],["cn","Китай","86","000 0000 0000"],["kp","КНДР","850","000 000 0000"],["cc","Кокосовые о-ва","61","000 000 000"],["co","Колумбия","57","000 0000000"],["km","Коморы","269","000 00 00"],["cg","Конго — Браззавиль","242","00 000 0000"],["cd","Конго — Киншаса","243","000 000 000"],["xk","Косово","383","00 000 000"],["cr","Коста-Рика","506","0000 0000"],["ci","Кот-д’Ивуар","225","00 00 00 0000"],["cu","Куба","53","0 0000000"],["kw","Кувейт","965","000 00000"],["cw","Кюрасао","599","0 000 0000"],["la","Лаос","856","00 00 000 000"],["lv","Латвия","371","00 000 000"],["ls","Лесото","266","0000 0000"],["lr","Либерия","231","00 000 0000"],["lb","Ливан","961","00 000 000"],["ly","Ливия","218","00 0000000"],["lt","Литва","370","000 00000"],["li","Лихтенштейн","423","000 000 000"],["lu","Люксембург","352","000 000 000"],["mu","Маврикий","230","0000 0000"],["mr","Мавритания","222","00 00 00 00"],["mg","Мадагаскар","261","00 00 000 00"],["yt","Майотта","262","000 00 00 00"],["mo","Макао (САР)","853","0000 0000"],["mw","Малави","265","000 00 00 00"],["my","Малайзия","60","00 000 0000"],["ml","Мали","223","00 00 00 00"],["mv","Мальдивы","960","000 0000"],["mt","Мальта","356","0000 0000"],["ma","Марокко","212","0 00 00 00 00"],["mq","Мартиника","596","000 00 00 00"],["mh","Маршалловы о-ва","692","000 0000"],["mx","Мексика","52","000 000 0000"],["mz","Мозамбик","258","00 000 0000"],["md","Молдова","373","000 00 000"],["mc","Монако","377","0 00 00 00 00"],["mn","Монголия","976","0000 0000"],["ms","Монтсеррат","1","000 000 0000"],["mm","Мьянма (Бирма)","95","0 000 0000"],["na","Намибия","264","00 000 0000"],["nr","Науру","674","000 0000"],["np","Непал","977","000 0000000"],["ne","Нигер","227","00 00 00 00"],["ng","Нигерия","234","000 000 0000"],["nl","Нидерланды","31","0 00000000"],["ni","Никарагуа","505","0000 0000"],["nu","Ниуэ","683","000 0000"],["nz","Новая Зеландия","64","00 000 0000"],["nc","Новая Каледония","687","00 00 00"],["no","Норвегия","47","000 00 000"],["im","о-в Мэн","44","0000 000000"],["nf","о-в Норфолк","672","0 00000"],["cx","о-в Рождества","61","000 000 000"],["sh","о-в Св. Елены","290","00000"],["ky","о-ва Кайман","1","000 000 0000"],["ck","о-ва Кука","682","00 000"],["ae","ОАЭ","971","00 000 0000"],["om","Оман","968","0000 0000"],["pk","Пакистан","92","000 0000000"],["pw","Палау","680","000 0000"],["ps","Палестинские территории","970","000 000 000"],["pa","Панама","507","0000 0000"],["pg","Папуа — Новая Гвинея","675","0000 0000"],["py","Парагвай","595","000 000000"],["pe","Перу","51","000 000 000"],["pl","Польша","48","000 000 000"],["pt","Португалия","351","000 000 000"],["pr","Пуэрто-Рико","1","000 000 0000"],["kr","Республика Корея","82","00 0000 0000"],["re","Реюньон","262","000 00 00 00"],["rw","Руанда","250","000 000 000"],["ro","Румыния","40","000 000 000"],["sv","Сальвадор","503","0000 0000"],["ws","Самоа","685","00 00000"],["sm","Сан-Марино","378","00 00 00 00"],["st","Сан-Томе и Принсипи","239","000 0000"],["sa","Саудовская Аравия","966","00 000 0000"],["mk","Северная Македония","389","00 000 000"],["mp","Северные Марианские о-ва","1","000 000 0000"],["sc","Сейшельские о-ва","248","0 000 000"],["bl","Сен-Бартелеми","590","000 00 00 00"],["mf","Сен-Мартен","590","000 00 00 00"],["pm","Сен-Пьер и Микелон","508","00 00 00"],["sn","Сенегал","221","00 000 00 00"],["vc","Сент-Винсент и Гренадины","1","000 000 0000"],["kn","Сент-Китс и Невис","1","000 000 0000"],["lc","Сент-Люсия","1","000 000 0000"],["rs","Сербия","381","00 0000000"],["sg","Сингапур","65","0000 0000"],["sx","Синт-Мартен","1","000 000 0000"],["sy","Сирия","963","000 000 000"],["sk","Словакия","421","000 000 000"],["si","Словения","386","00 000 000"],["us","Соединенные Штаты","1","000 000 0000"],["sb","Соломоновы о-ва","677","00 00000"],["so","Сомали","252","0 0000000"],["sd","Судан","249","00 000 0000"],["sr","Суринам","597","000 0000"],["sl","Сьерра-Леоне","232","00 000000"],["tj","Таджикистан","992","00 000 0000"],["th","Таиланд","66","00 000 0000"],["tw","Тайвань","886","000 000 000"],["tz","Танзания","255","000 000 000"],["tc","Тёркс и Кайкос","1","000 000 0000"],["tg","Того","228","00 00 00 00"],["tk","Токелау","690","0000"],["to","Тонга","676","000 0000"],["tt","Тринидад и Тобаго","1","000 000 0000"],["tv","Тувалу","688","00 0000"],["tn","Тунис","216","00 000 000"],["tm","Туркменистан","993","00 000000"],["tr","Турция","90","000 000 00 00"],["ug","Уганда","256","000 000000"],["uz","Узбекистан","998","00 000 00 00"],["ua","Украина","380","00 000 0000"],["wf","Уоллис и Футуна","681","00 00 00"],["uy","Уругвай","598","00 000 000"],["fo","Фарерские о-ва","298","00 00 00"],["fm","Федеративные Штаты Микронезии","691","000 0000"],["fj","Фиджи","679","000 0000"],["ph","Филиппины","63","000 000 0000"],["fi","Финляндия","358","00 0000000"],["fk","Фолклендские о-ва","500","00000"],["fr","Франция","33","0 00 00 00 00"],["gf","Французская Гвиана","594","000 00 00 00"],["pf","Французская Полинезия","689","00 00 00 00"],["hr","Хорватия","385","00 000 0000"],["cf","Центрально-Африканская Республика","236","00 00 00 00"],["td","Чад","235","00 00 00 00"],["me","Черногория","382","00 000 000"],["cz","Чехия","420","000 000 000"],["cl","Чили","56","0 0000 0000"],["ch","Швейцария","41","00 000 00 00"],["se","Швеция","46","00 000 00 00"],["sj","Шпицберген и Ян-Майен","47","000 00 000"],["lk","Шри-Ланка","94","00 000 0000"],["ec","Эквадор","593","00 000 0000"],["gq","Экваториальная Гвинея","240","000 000 000"],["er","Эритрея","291","0 000 000"],["sz","Эсватини","268","0000 0000"],["ee","Эстония","372","0000 0000"],["et","Эфиопия","251","00 000 0000"],["za","Южно-Африканская Республика","27","00 000 0000"],["ss","Южный Судан","211","000 000 000"],["jm","Ямайка","1","000 000 0000"],["jp","Япония","81","00 0000 0000"]];
  var PH_MAIN = {"1":"us","7":"ru","20":"eg","27":"za","30":"gr","31":"nl","32":"be","33":"fr","34":"es","36":"hu","39":"it","40":"ro","41":"ch","43":"at","44":"gb","45":"dk","46":"se","47":"no","48":"pl","49":"de","51":"pe","52":"mx","53":"cu","54":"ar","55":"br","56":"cl","57":"co","58":"ve","60":"my","61":"au","62":"id","63":"ph","64":"nz","65":"sg","66":"th","81":"jp","82":"kr","84":"vn","86":"cn","90":"tr","91":"in","92":"pk","93":"af","94":"lk","95":"mm","98":"ir","211":"ss","212":"ma","213":"dz","216":"tn","218":"ly","220":"gm","221":"sn","222":"mr","223":"ml","224":"gn","225":"ci","226":"bf","227":"ne","228":"tg","229":"bj","230":"mu","231":"lr","232":"sl","233":"gh","234":"ng","235":"td","236":"cf","237":"cm","238":"cv","239":"st","240":"gq","241":"ga","242":"cg","243":"cd","244":"ao","245":"gw","246":"io","248":"sc","249":"sd","250":"rw","251":"et","252":"so","253":"dj","254":"ke","255":"tz","256":"ug","257":"bi","258":"mz","260":"zm","261":"mg","262":"re","263":"zw","264":"na","265":"mw","266":"ls","267":"bw","268":"sz","269":"km","290":"sh","291":"er","297":"aw","298":"fo","299":"gl","350":"gi","351":"pt","352":"lu","353":"ie","354":"is","355":"al","356":"mt","357":"cy","358":"fi","359":"bg","370":"lt","371":"lv","372":"ee","373":"md","374":"am","375":"by","376":"ad","377":"mc","378":"sm","380":"ua","381":"rs","382":"me","383":"xk","385":"hr","386":"si","387":"ba","389":"mk","420":"cz","421":"sk","423":"li","500":"fk","501":"bz","502":"gt","503":"sv","504":"hn","505":"ni","506":"cr","507":"pa","508":"pm","509":"ht","590":"gp","591":"bo","592":"gy","593":"ec","594":"gf","595":"py","596":"mq","597":"sr","598":"uy","599":"cw","670":"tl","672":"nf","673":"bn","674":"nr","675":"pg","676":"to","677":"sb","678":"vu","679":"fj","680":"pw","681":"wf","682":"ck","683":"nu","685":"ws","686":"ki","687":"nc","688":"tv","689":"pf","690":"tk","691":"fm","692":"mh","850":"kp","852":"hk","853":"mo","855":"kh","856":"la","880":"bd","886":"tw","960":"mv","961":"lb","962":"jo","963":"sy","964":"iq","965":"kw","966":"sa","967":"ye","968":"om","970":"ps","971":"ae","972":"il","973":"bh","974":"qa","975":"bt","976":"mn","977":"np","992":"tj","993":"tm","994":"az","995":"ge","996":"kg","998":"uz"};
  var PH_BY = {}; PH.forEach(function (r, i) { PH_BY[r[0]] = { iso: r[0], name: r[1], code: r[2], mask: r[3], i: i }; });
  function phIs7(m) { return !m || m === 'ru' || m === 'kz'; }
  function phFlag(iso) { var c = PH_BY[iso]; return c ? '<span class="ev-phone__fl" aria-hidden="true" style="background-position:' + (c.i % 16) * 100 / 15 + '% ' + Math.floor(c.i / 16) * 100 / 15 + '%"></span>' : ''; }
  function phMask(d, iso) {
    if (phIs7(iso)) return fmt(d);
    var m = PH_BY[iso].mask, out = '', k = 0;
    for (var j = 0; j < m.length && k < d.length; j++) out += m[j] === '0' ? d[k++] : m[j];
    return (out + d.slice(k)).slice(0, 20);
  }
  function phoneFull(el) {
    var m = el.getAttribute('data-phone-mode') || 'ru', n = el.value.replace(/\D/g, '').length;
    if (phIs7(m)) return n === 10;
    var need = (PH_BY[m].mask.match(/0/g) || []).length || 9; return n >= need - 1 && n <= need + 1;
  }
  $$('.ev-phone__code').forEach(function (btn) {
    var host = btn.closest('.ev-field') || btn.parentNode, el = $('input[type="tel"]', host); if (!el) return;
    host.classList.add('ev-phone-host');
    var ph7 = el.getAttribute('placeholder') || '(___) ___-__-__';
    var box = document.createElement('div'); box.className = 'ev-phone__list'; box.hidden = true;
    box.innerHTML = '<label class="ev-phone__search"><svg class="ev-phone__search-svg" viewBox="0 0 24 24" aria-hidden="true"><use href="sprite.svg#i-search"/></svg><input class="ev-phone__q" type="text" placeholder="Страна или код" aria-label="Поиск страны"></label><ul class="ev-phone__ul" role="listbox" aria-label="Код страны"></ul>';
    host.appendChild(box);
    var ul = $('ul', box), q = $('input', box), built = false;
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    function build() {
      if (built) return; built = true;
      ul.innerHTML = PH.map(function (r, i) {
        return '<li class="ev-phone__opt" role="option" tabindex="-1" data-id="' + r[0] + '" data-q="' + (r[1] + ' +' + r[2]).toLowerCase() + '">' + phFlag(r[0]) + '<span class="ev-phone__name">' + r[1] + '</span><span class="ev-phone__cc">+' + r[2] + '</span></li>' + (i === 1 ? '<li class="ev-phone__sep" aria-hidden="true"></li>' : '');
      }).join('');
    }
    function set(id, keep) {
      var c = PH_BY[id] || PH_BY.ru, prev = el.getAttribute('data-phone-mode');
      el.setAttribute('data-phone-mode', c.iso);
      btn.innerHTML = phFlag(c.iso) + '+' + c.code + '<svg class="ev-phone__chev" viewBox="0 0 24 24" aria-hidden="true"><use href="sprite.svg#i-down"/></svg>';
      btn.setAttribute('aria-label', 'Код страны: ' + c.name + ' +' + c.code);
      el.setAttribute('placeholder', phIs7(c.iso) ? ph7 : c.mask.replace(/0/g, '_'));
      if (!keep && prev && PH_BY[prev] && PH_BY[prev].code !== c.code) el.value = '';
    }
    function filter(t) { t = t.trim().toLowerCase().replace(/^\+/, ''); $$('li', ul).forEach(function (o) { o.hidden = !!t && (o.classList.contains('ev-phone__sep') || (o.getAttribute('data-q').indexOf(t) === -1 && o.getAttribute('data-q').indexOf('+' + t) === -1)); }); }
    function open(v) {
      if (v) { build(); var cur = el.getAttribute('data-phone-mode') || 'ru'; $$('.ev-phone__opt', ul).forEach(function (o) { o.setAttribute('aria-selected', String(o.getAttribute('data-id') === cur)); }); q.value = ''; filter(''); }
      box.hidden = !v; btn.setAttribute('aria-expanded', String(v));
      if (v) { var s = $('.ev-phone__opt[aria-selected="true"]', ul); if (s) s.scrollIntoView({ block: 'nearest' }); q.focus({ preventScroll: true }); }
    }
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(box.hidden); });
    box.addEventListener('click', function (e) {
      e.stopPropagation(); var o = e.target.closest('.ev-phone__opt'); if (!o) return;
      set(o.getAttribute('data-id')); open(false); el.focus();
    });
    q.addEventListener('input', function () { filter(q.value); });
    q.addEventListener('keydown', function (e) {
      var vis = $$('.ev-phone__opt', ul).filter(function (o) { return !o.hidden; });
      if (e.key === 'ArrowDown') { e.preventDefault(); if (vis[0]) vis[0].focus(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (vis[0]) vis[0].click(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); open(false); btn.focus(); }
    });
    ul.addEventListener('keydown', function (e) {
      var o = document.activeElement.closest && document.activeElement.closest('.ev-phone__opt'); if (!o) return;
      var vis = $$('.ev-phone__opt', ul).filter(function (x) { return !x.hidden; }), k = vis.indexOf(o);
      if (e.key === 'ArrowDown' && vis[k + 1]) { e.preventDefault(); vis[k + 1].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); (vis[k - 1] || q).focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.click(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); open(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) { if (!box.hidden && !host.contains(e.target)) open(false); });

    var last = '', cut = false;
    function dig(v) { return v.replace(/\D/g, ''); }
    el.addEventListener('focus', function () { last = dig(el.value); cut = last.length >= 10; });
    el.addEventListener('input', function (e) {
      var raw = el.value, m = el.getAttribute('data-phone-mode') || 'ru', d = dig(raw), type = e.inputType || '';
      var own = document.activeElement === el, pos = own ? el.selectionStart : raw.length, k = dig(raw.slice(0, pos)).length;
      if (d === last && /^deleteContent(Back|For)ward$/.test(type)) {
        var at = type === 'deleteContentBackward' ? k - 1 : k;
        if (at >= 0 && at < d.length) { d = d.slice(0, at) + d.slice(at + 1); k = at; }
      }
      var many = d.length - last.length > 1, tail = k === d.length && d.length > last.length;
      if (d.length < 2 && last.length > 2 || many) cut = false;
      function drop(n) { d = d.slice(n); k = Math.max(0, k - n); cut = true; }
      if (raw.trim().charAt(0) === '+') {
        var found = false;
        for (var L = 1; L <= 3 && L < d.length; L++) { var iso = PH_MAIN[d.slice(0, L)]; if (iso) { if (!phIs7(iso) || !phIs7(m)) { set(iso, true); m = iso; } drop(L); found = true; break; } }
        if (!found) { last = d; return; }
      }
      if (phIs7(m)) {
        if (ph7Extra(d, cut, tail)) drop(1);
        if (many && d.length >= 10) cut = true;
        var to = cut || d.length > 1 && d !== '74' ? (/^7/.test(d) ? 'kz' : /^[3489]/.test(d) ? 'ru' : m) : m;
        if (to !== m) { set(to, true); m = to; }
      }
      d = d.slice(0, phIs7(m) ? 10 : 15); last = d;
      var v = phMask(d, m); el.value = v;
      if (own && k < d.length) { var i = 0; for (var n = 0; n < k; i++) if (/\d/.test(v[i])) n++; el.setSelectionRange(i, i); }
    });
    set('ru', true); el._phoneSet = set;
  });

  function phoneMsg(el) {
    if (!el.value.replace(/\D/g, '').length) return el.getAttribute('data-msg') || 'Введите номер телефона';
    return phIs7(el.getAttribute('data-phone-mode')) ? 'Номер неполный: нужно 10\u00a0цифр после\u00a0+7' : 'Номер неполный: код страны и\u00a0номер';
  }
  function mailMsg(el) { return el.value.trim() ? 'Проверьте почту: например, anna@mail.ru' : 'Введите почту'; }
  function formMsg(place, cls, tip) {
    var m = document.createElement('p'); m.className = 'ev-err' + (cls ? ' ' + cls : ''); m.setAttribute('role', 'alert'); m.hidden = true;
    if (tip) place.appendChild(m); else place.after(m);
    return function (text) { m.textContent = text || ''; m.hidden = !text; };
  }

  $$('[data-cb-form]').forEach(function (f) {
    var tel = $('input[type="tel"]', f), say = formMsg(f, 'ev-err_tip', true);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = tel && phoneFull(tel);
      f.toggleAttribute('data-error', !ok); say(ok ? '' : phoneMsg(tel));
      if (!ok) { if (tel) tel.focus(); return; }

      f.setAttribute('data-sent', '');
      var dlg = $('[data-lead]'); if (!dlg) return;
      var lt = $('[data-lead-form] input[type="tel"]', dlg);
      if (lt) { if (lt._phoneSet) lt._phoneSet(tel.getAttribute('data-phone-mode') || 'ru'); lt.value = tel.value; lt.dispatchEvent(new Event('input', { bubbles: true })); }
      var m = f.closest('dialog'); if (m && m !== dlg) closeDlg(m);
      var lform = $('[data-lead-form]', dlg), lok = $('[data-lead-ok]', dlg); if (lform) lform.hidden = false; if (lok) lok.hidden = true;
      openDlg(dlg);
    });
    function calmDown() { f.removeAttribute('data-error'); say(''); }
    if (tel) tel.addEventListener('input', calmDown);
    var host = f.closest('dialog'); if (host) host.addEventListener('close', calmDown);
  });

  var leadDlg = $('[data-lead]');
  function leadReset() {
    if (!leadDlg) return;
    var f = $('[data-lead-form]', leadDlg), ok = $('[data-lead-ok]', leadDlg);
    if (f) f.hidden = false; if (ok) ok.hidden = true;
  }
  $$('[data-lead-open]').forEach(function (b) {
    b.addEventListener('click', function () { var m = b.closest('dialog'); if (m && m !== leadDlg) closeDlg(m); leadReset(); openDlg(leadDlg); });
  });
  if (leadDlg) {
    var lf = $('[data-lead-form]', leadDlg);

    var nick = function () { var box = $('[data-lead-nick]', leadDlg), on = !!$('[data-lchannel="Telegram"][aria-pressed="true"]', leadDlg); box.hidden = !on; $('input', box).disabled = !on; };
    $$('[data-lchannel]', leadDlg).forEach(function (c) {
      c.addEventListener('click', function () { $$('[data-lchannel]', leadDlg).forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); }); nick(); });
    });
    nick();
    if (lf) lf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!checkForm(lf)) return;
      lf.hidden = true; var ok = $('[data-lead-ok]', leadDlg); if (ok) ok.hidden = false;
    });
  }

  function num(v) { return parseInt(String(v).replace(/\D/g, ''), 10) || 0; }
  function fieldOk(el) {
    var t = el.getAttribute('data-req');
    if (t === 'check') return el.checked;
    if (t === 'email' && el.hasAttribute('data-optional') && !el.value.trim()) return true;
    if (t === 'email') return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim());
    if (t === 'sum') return num(el.value) > 0;
    if (t === 'phone') return el.hasAttribute('data-phone-mode') ? phoneFull(el) : el.value.replace(/\D/g, '').length >= 8;
    return !!el.value.trim();
  }
  function setErr(el, bad) {
    var box = el.closest('.ev-field, .ev-check') || el.parentNode, msg = box.nextElementSibling;
    if (!msg || !msg.hasAttribute('data-check-err')) {
      if (!bad) return;
      msg = document.createElement('p'); msg.className = 'ev-lead__err'; msg.setAttribute('data-check-err', ''); box.after(msg);
    }
    msg.textContent = el.type === 'tel' ? phoneMsg(el) : el.type === 'email' && el.value.trim() ? mailMsg(el) : el.getAttribute('data-msg') || ''; msg.hidden = !bad; box.toggleAttribute('data-error', bad);
  }
  function checkForm(f) {
    var first = null;
    $$('[data-req]', f).forEach(function (el) { var good = fieldOk(el); setErr(el, !good); if (!good && !first) first = el; });
    if (first) first.focus(); return !first;
  }
  $$('[data-req]').forEach(function (el) { el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () { if (fieldOk(el)) setErr(el, false); }); });

  $$('[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!checkForm(f)) return;
      var ok = $('[data-form-ok]', f); if (ok) ok.hidden = false;
      f.reset();
    });
  });

  var payDlg = $('[data-pay]');
  if (payDlg) {
    var pf = $('[data-pay-form]', payDlg), pok = $('[data-pay-ok]', payDlg), psum = $('[data-pay-sum]', payDlg);
    if (psum) psum.addEventListener('input', function () { var n = num(psum.value); psum.value = n ? n.toLocaleString('ru-RU') : ''; });
    $$('[data-dialog-open="ev-pay-dlg"]').forEach(function (b) { b.addEventListener('click', function () { pf.hidden = false; pok.hidden = true; }); });
    pf.addEventListener('submit', function (e) {
      e.preventDefault(); if (!checkForm(pf)) return;
      var n = $('[data-pay-num]', pf).value.trim();
      $('[data-pay-text]', payDlg).textContent = 'Здесь откроется страница банка, чтобы оплатить ' + num(psum.value).toLocaleString('ru-RU') + ' ₽' + (n ? ' по заявке ' + n : '') + '. Чек придёт на ' + $('[data-pay-email]', pf).value.trim() + '.';
      pf.hidden = true; pok.hidden = false; pf.reset();
    });
  }

  $$('[data-rev]').forEach(function (sec) {
    var list = $('[data-rev-list]', sec);
    $$('[data-rev-tab]', sec).forEach(function (t) {
      t.addEventListener('click', function () {
        var k = t.getAttribute('data-rev-tab');
        $$('[data-rev-tab]', sec).forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
        $$('li', list).forEach(function (li) { li.hidden = k !== 'all' && li.getAttribute('data-src') !== k; });
        list.scrollLeft = 0;
      });
    });
    $$('[data-rev-step]', sec).forEach(function (b) {
      b.addEventListener('click', function () {
        var li = $$('li', list).filter(function (x) { return !x.hidden; })[0]; if (!li) return;
        var step = li.getBoundingClientRect().width + parseFloat(getComputedStyle(list).columnGap || 0);
        list.scrollBy({ left: step * Number(b.getAttribute('data-rev-step')), behavior: 'smooth' });
      });
    });
  });

  $$('[data-faq]').forEach(function (sec) {
    var more = $('[data-faq-more]', sec), all = false, theme = 'all';
    function draw() {
      $$('[data-faq-list] details', sec).forEach(function (d) {
        var fit = theme === 'all' || d.getAttribute('data-g') === theme;
        d.hidden = !fit || (theme === 'all' && !all && d.hasAttribute('data-faq-extra'));
      });
      if (more) more.hidden = theme !== 'all' || all;
    }
    $$('[data-faq-tab]', sec).forEach(function (t) {
      t.addEventListener('click', function () {
        theme = t.getAttribute('data-faq-tab');
        $$('[data-faq-tab]', sec).forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
        draw();
        t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calmNow() ? 'auto' : 'smooth' });
      });
    });
    if (more) more.addEventListener('click', function () { all = true; draw(); });

    function body(d) { return d.querySelector('summary').nextElementSibling; }
    function shut(d) {
      if (!d.open) return; var a = body(d);
      if (calmNow() || !a.animate) { d.open = false; return; }
      var h = a.offsetHeight, pb = getComputedStyle(a).paddingBottom;
      d.setAttribute('data-closing', '');
      a.animate([{ height: h + 'px', paddingBottom: pb, opacity: 1 }, { height: '0px', paddingBottom: '0px', opacity: 0 }], { duration: 280, easing: 'cubic-bezier(.4,0,.2,1)' })
        .onfinish = function () { d.open = false; d.removeAttribute('data-closing'); };
    }
    function show(d) {
      d.open = true; var a = body(d); if (calmNow() || !a.animate) return;
      var h = a.offsetHeight, pb = getComputedStyle(a).paddingBottom;
      a.animate([{ height: '0px', paddingBottom: '0px', opacity: 0 }, { height: h + 'px', paddingBottom: pb, opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    $$('[data-faq-list] summary', sec).forEach(function (s) {
      s.addEventListener('click', function (e) {
        e.preventDefault(); var d = s.parentNode;
        if (d.open && !d.hasAttribute('data-closing')) { shut(d); return; }
        $$('[data-faq-list] details[open]', sec).forEach(function (x) { if (x !== d) shut(x); });
        show(d);
      });
    });
  });

  $$('[data-sub]').forEach(function (f) {
    var mail = $('[data-sub-mail]', f), row = $('.ev-sub__bar', f), say = formMsg(row, f.closest('.ev-foot-sub') ? 'ev-err_dark' : '');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = mail ? mail.value.trim() : '', good = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
      f.toggleAttribute('data-error', !good); say(good ? '' : mailMsg(mail));
      if (!good) { if (mail) mail.focus(); return; }
      var echo = $('[data-sub-echo]', f); if (echo) echo.textContent = v;
      var ok = $('[data-sub-ok]', f); if (ok) ok.hidden = false;
      f.setAttribute('data-sent', '');
    });
    if (mail) mail.addEventListener('input', function () { f.removeAttribute('data-error'); say(''); });
  });

  $$('[data-fab]').forEach(function (fab) {
    var btn = $('[data-fab-btn]', fab), panel = document.getElementById(btn.getAttribute('aria-controls')), from = null;

    function set(open, by) { from = open ? by : null; btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; fab.toggleAttribute('data-called', !!(open && by)); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(panel.hidden); });
    document.addEventListener('click', function (e) {
      var call = e.target.closest('[data-fab-open]');
      if (call) { set(true, call); var a = $('a', panel); if (a) a.focus({ preventScroll: true }); } else if (!panel.hidden && !fab.contains(e.target)) set(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || panel.hidden) return; var back = from; set(false); if (back) back.focus({ preventScroll: true }); });
  });

  var tabletDown = window.matchMedia('(max-width: 992px)');
  var sticky = $('[data-sticky]'), stickySrc = $('[data-sticky-src]'), mcta = $('[data-mcta]');
  var pickBox = $('[data-mcta-hide]'), endBox = $$('[data-mcta-hide]')[1], lastY = window.scrollY, tick = false;
  function onScroll() {
    tick = false; if (lockY !== null) return; var y = window.scrollY, H = document.documentElement.clientHeight;
    if (sticky && stickySrc) {
      var on = stickySrc.getBoundingClientRect().bottom < 0, form = $('[data-sticky-hide]');
      if (on && form && !form.closest('[hidden]') && tabletDown.matches) { var fr = form.getBoundingClientRect(); if (fr.top < 64 && fr.bottom > 120) on = false; }
      sticky.toggleAttribute('data-on', on); sticky.inert = !on;
      if (Math.abs(y - lastY) > 8) {
        var dropOpen = $('[data-drop][aria-expanded="true"]', sticky);
        sticky.toggleAttribute('data-down', y > lastY && !dropOpen); lastY = y;
      }
      var down = sticky.hasAttribute('data-down'), top = sticky.firstElementChild ? sticky.firstElementChild.offsetHeight : 0;
      document.documentElement.style.setProperty('--ev-head-b', on ? (sticky.offsetHeight - (down ? top : 0)) + 'px' : '0px');
    }
    if (mcta && pickBox) {
      var pr = pickBox.getBoundingClientRect();
      var show = !(pr.top < H && pr.bottom > 0) && (!endBox || endBox.getBoundingClientRect().top > H) && !document.body.hasAttribute('data-flow');
      mcta.toggleAttribute('data-on', show); mcta.inert = !show;
    }
  }
  function queue() { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', queue, { passive: true }); window.addEventListener('resize', queue); onScroll();

  if (canHover.matches) {
    $$('[data-drop]').forEach(function (b) {
      var wrap = b.parentNode, panel = document.getElementById(b.getAttribute('aria-controls')), timer = null;
      wrap.addEventListener('mouseenter', function () { clearTimeout(timer); closeDrops(b); b.setAttribute('aria-expanded', 'true'); if (panel) panel.hidden = false; });
      wrap.addEventListener('mouseleave', function () { timer = setTimeout(function () { b.setAttribute('aria-expanded', 'false'); if (panel) panel.hidden = true; }, 160); });
    });
  }

  $$('[data-tip-btn]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation(); var t = b.closest('[data-tip]'), open = !t.hasAttribute('data-open');
      $$('[data-tip][data-open]').forEach(function (x) { x.removeAttribute('data-open'); }); t.toggleAttribute('data-open', open);
      if (open) fitTip(t);
    });
  });

  function fitTip(t) {
    var box = $('.ev-tip__box', t); if (!box) return; box.style.translate = '';
    var r = box.getBoundingClientRect(), W = document.documentElement.clientWidth, dx = 0;
    if (r.left < 8) dx = 8 - r.left; else if (r.right > W - 8) dx = W - 8 - r.right;
    if (dx) box.style.translate = Math.round(dx) + 'px 0';
  }
  $$('[data-tip]').forEach(function (t) { t.addEventListener('mouseenter', function () { fitTip(t); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $$('[data-tip][data-open]').forEach(function (x) { x.removeAttribute('data-open'); }); });
  document.addEventListener('click', function (e) { if (!e.target.closest('[data-tip]')) $$('[data-tip][data-open]').forEach(function (x) { x.removeAttribute('data-open'); }); });

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, robot = navigator.webdriver, IO = 'IntersectionObserver' in window;

  if (IO && !calm && !robot) {
    var rv = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); rv.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    $$('[data-reveal]').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) { el.setAttribute('data-rv', ''); rv.observe(el); } });
  }

  $$('[data-how-line]').forEach(function (list) {
    var dots = $$('li', list).map(function (li) { return li.firstElementChild; });
    function measure() {
      if (dots.length < 2) return; var top = list.getBoundingClientRect().top;
      var a = dots[0].getBoundingClientRect(), z = dots[dots.length - 1].getBoundingClientRect();
      list.style.setProperty('--ev-line-top', Math.round(a.top + a.height / 2 - top) + 'px');
      list.style.setProperty('--ev-line-h', Math.round(z.top - a.top) + 'px');
    }
    measure(); window.addEventListener('resize', measure);
    list.setAttribute('data-line', calm || !IO ? 'drawn' : 'ready');
    if (!calm && IO) {
      var lo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { measure(); list.setAttribute('data-line', 'drawn'); lo.disconnect(); } }, { threshold: 0.35 });
      lo.observe(list);
    }
  });
  $$('[data-float]').forEach(function (el) {
    if (!IO) { el.setAttribute('data-vis', ''); return; }
    new IntersectionObserver(function (es) { el.toggleAttribute('data-vis', es[0].isIntersecting); }, { threshold: 0.25 }).observe(el);
  });

  $$('[data-edges]').forEach(function (el) {
    if (!IO) { el.setAttribute('data-lit', ''); return; }
    var th = parseFloat(el.getAttribute('data-edges')) || 0.2;
    new IntersectionObserver(function (es) { el.toggleAttribute('data-lit', es[0].isIntersecting); }, { threshold: th }).observe(el);
  });

  function toAnketa(smooth) {
    var a = $('[data-anketa]'); if (!a) return false;
    a.scrollIntoView({ block: 'start', behavior: smooth && !calmNow() ? 'smooth' : 'auto' }); return true;
  }
  $$('[data-to-form]').forEach(function (b) { b.addEventListener('click', function (e) { if (toAnketa(true)) e.preventDefault(); }); });
  if (location.hash === '#anketa') setTimeout(function () { toAnketa(false); }, 0);

  $$('[data-need-sec]').forEach(function (sec) {
    var list = $('[data-need-list]', sec), dots = $('[data-need-dots]', sec), nav = $('[data-need-nav]', sec);
    var cards = Array.prototype.slice.call(list.children), shown = -1;
    function step() { return (cards[0] ? cards[0].offsetWidth : 0) + 10; }

    function stops() { return Math.max(1, Math.round((list.scrollWidth - list.clientWidth) / (step() || 1)) + 1); }
    function upd() {
      var over = list.scrollWidth > list.clientWidth + 4, n = stops();
      if (nav) nav.hidden = !over; if (dots) dots.hidden = !over;
      if (dots && n !== shown) { dots.innerHTML = new Array(n + 1).join('<i class="ev-need__dot"></i>'); shown = n; }
      var i = Math.min(n - 1, Math.round(list.scrollLeft / (step() || 1)));
      if (dots) $$('i', dots).forEach(function (d, k) { d.toggleAttribute('data-on', k === i); });
      if (nav) { var b = $$('[data-need-step]', nav); b[0].disabled = list.scrollLeft < 4; b[1].disabled = list.scrollLeft + list.clientWidth > list.scrollWidth - 4; }
    }
    list.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true }); window.addEventListener('resize', upd); upd();
    $$('[data-need-step]', sec).forEach(function (b) {
      b.addEventListener('click', function () { list.scrollBy({ left: step() * Number(b.getAttribute('data-need-step')), behavior: calmNow() ? 'auto' : 'smooth' }); });
    });
  });

  var A = $('[data-anketa]');
  if (A) (function () {
    var steps = $$('[data-step]', A), cur = 1, back6 = false, DOC = A.getAttribute('data-doc') || 'Виза';
    var money = function (n) { return n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽'; };
    function visible(el) { for (var e = el; e && e !== A && !e.hasAttribute('data-step'); e = e.parentElement) if (e.hidden) return false; return true; }
    function val(name) { var b = $('[data-yn="' + name + '"] [aria-pressed="true"]', A); return b ? b.getAttribute('data-val') : ''; }
    function txt(name) { var b = $('[data-yn="' + name + '"] [aria-pressed="true"]', A); return b ? b.textContent.trim() : ''; }
    function visa() { return $('input[name="visa"]:checked', A); }

    function tariff() { return $('input[name="tariff"]:checked', A); }
    function addNow() { var t = tariff(); return t ? Number(t.getAttribute('data-add') || 0) : 0; }
    function urgent() { return addNow() > 0; }
    function termNow() { var t = tariff(); return t && t.getAttribute('data-term') || A.getAttribute('data-term-default') || ''; }
    function tname() { var t = tariff(); return t ? (t.getAttribute('data-tname') || '') : ''; }
    function stepNum(id) { var st = $('[data-step-id="' + id + '"]', A); return st ? Number(st.getAttribute('data-step')) : 0; }
    var total = Number(A.getAttribute('data-steps-total') || 6);

    function summary() {
      var v = visa(), add = addNow(), price = v ? Number(v.getAttribute('data-price')) : 0;
      var total = price ? money(price + add) : 'Цену назовёт менеджер';
      var purpose = val('purpose'), pname = { tourist: 'Туристическая', business: 'Бизнес-виза', medical: 'Медицинская виза' }[purpose] || '';
      var card = v ? v.getAttribute('data-card').replace(/&nbsp;/g, ' ') : '';
      $$('[data-total]', A).forEach(function (e) { e.textContent = total; e.toggleAttribute('data-none', !price); });
      $$('[data-incl]', A).forEach(function (e) { e.hidden = !price; });
      $$('[data-term-current]', A).forEach(function (e) { e.textContent = termNow(); });
      $$('[data-stay-other]', A).forEach(function (e) { if (e._ru == null) e._ru = e.textContent; e.textContent = val('passport') === 'other' ? e.getAttribute('data-stay-other') : e._ru; });

      var vname = purpose === 'tourist' && pname && $('[data-yn="purpose"]', A) ? pname + ', ' + card : card;
      vname = vname.replace(/(\d) (?=[а-яё])/g, '$1\u00a0');
      var sc = $('[data-sum-card]', A), st = $('[data-sum-type]', A); if (v && sc) sc.textContent = v.getAttribute('data-kind'); if (v && st) st.textContent = v.getAttribute('data-kind-term');
      var sn = $('[data-sum-note]', A); if (sn) { if (sn._was == null) sn._was = sn.innerHTML; sn.innerHTML = urgent() ? 'Возьмём в&nbsp;работу в&nbsp;день заявки' : sn._was; }
      var tg = $('[data-sum-tag]', A); if (tg) tg.textContent = vname;
      $$('[data-vvar]', A).forEach(function (x) { x.toggleAttribute('data-on', !!v && x.getAttribute('data-vvar') === v.value); x.toggleAttribute('data-away', !!v && x.getAttribute('data-purpose') !== v.closest('.ev-vcard').getAttribute('data-purpose') && !!purpose); });
      var lab = $('[data-visa-label]', A); if (lab) lab.textContent = purpose === 'tourist' ? 'Срок визы' : DOC;
      $$('.ev-opt', A).forEach(function (o) { o.toggleAttribute('data-on', $('input', o).checked); });
      $$('.ev-vcard', A).forEach(function (o) { o.toggleAttribute('data-on', $('input', o).checked); });
      $$('[data-for-visa]', A).forEach(function (m) { m.hidden = !v || m.getAttribute('data-for-visa').split(',').indexOf(v.value) < 0; });
      $$('.ev-anketa__more input, .ev-anketa__more select, .ev-anketa__more textarea', A).forEach(function (e) { e.disabled = !!e.closest('.ev-anketa__more[hidden]'); });

      var dx = $('#drop-extra', A), dt = v && v.getAttribute('data-file-title'); if (dx) { dx.hidden = !dt; if (dt) { $('[data-up-title]', dx).textContent = dt; $('[data-up-lead]', dx).textContent = v.getAttribute('data-file-hint'); } }
      var dp = $('#drop-prev', A); if (dp) dp.hidden = val('prev') !== 'yes';
    }

    $$('[data-yn]', A).forEach(function (set) {
      $$(':scope > .ev-anketa__chips [data-val]', set).forEach(function (b) {
        b.addEventListener('click', function () {
          $$(':scope > .ev-anketa__chips [data-val]', set).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          var v = b.getAttribute('data-val');
          $$(':scope > .ev-anketa__more', set).forEach(function (m) { m.hidden = m.getAttribute('data-for').split(',').indexOf(v) < 0; });
          var msg = $(':scope > [data-yn-msg]', set); if (msg) msg.hidden = true;
          if (set.getAttribute('data-yn') === 'purpose') {
            var first = null;
            $$('.ev-vcard', A).forEach(function (c) { var on = c.getAttribute('data-purpose') === v; c.hidden = !on; if (on && !first) first = c; });
            if (first) $('input', first).checked = true;
          }
          summary(); ready();
        });
      });
    });
    $$('input[name="visa"], input[name="tariff"]', A).forEach(function (r) { r.addEventListener('change', function () { summary(); checkArrival(); }); });

    var RULES = {
      text: function (v) { return v.trim().length > 1 || (v.trim().length === 1 && /\d/.test(v)); },
      email: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()); },
      phone: function (v, el) { var d = v.replace(/\D/g, ''); return el.hasAttribute('data-phone-mode') ? phoneFull(el) : d.length >= 8 && d.length <= 15; },
      date: function (v) { return !!parseDate(v.trim()); },
      'date-opt': function (v) { return !v.trim() || !!parseDate(v.trim()); },
      latin: function (v) { return /^[A-Za-z][A-Za-z\s'’ʼ-]*$/.test(v.trim()); },
      latin_num: function (v) { return /^[A-Za-z0-9][A-Za-z0-9\s.-]+$/.test(v.trim()); },
      consent: function (v, el) { return el.checked; }
    };

    function rules(name) { try { return JSON.parse(A.getAttribute(name) || 'null'); } catch (e) { return null; } }
    var blocked = rules('data-passport-blocked') || [], passRule = rules('data-passport-rule');
    function today0() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }
    function why(el) {
      var v = el.value || '', d;
      if (el.id === 'pp-other') {
        var words = v.toLowerCase().split(/[\s,.()«»"-]+/), hit = blocked.filter(function (b) { return b.words.some(function (w) { return words.some(function (x) { return w.length > 3 ? x.indexOf(w) === 0 : x === w; }); }); })[0];
        return hit ? hit.text : '';
      }
      if ((el.id === 'arrival' || el.id === 'depart') && (d = parseDate(v.trim()))) {
        var a = el.id === 'depart' && parseDate(($('#arrival', A) || {}).value);
        if (a && d < a) return 'Вылет раньше въезда\u00a0— проверьте даты';
        if (d < today0()) return 'Эта дата уже прошла\u00a0— проверьте день и\u00a0год';
      }
      if (/^abroad_(from|to)$/.test(el.id) && (d = parseDate(v.trim())) && d > today0()) return 'Эта дата ещё не\u00a0наступила\u00a0— проверьте день и\u00a0год';
      if ((el.id === 'birth' || el.id === 'pissue' || el.id === 'p2issue') && (d = parseDate(v.trim()))) {
        if (d > today0()) return 'Эта дата ещё не\u00a0наступила\u00a0— проверьте день и\u00a0год';
        var born = el.id !== 'birth' && parseDate(($('#birth', A) || {}).value);
        if (born && d <= born) return 'Паспорт выдан раньше даты рождения\u00a0— проверьте даты';
      }
      return '';
    }
    function okField(el) { var r = RULES[el.getAttribute('data-req')]; return !r || r(el.value || '', el) && !why(el); }
    function mark(el, bad) {
      var fld = el.closest('.ev-field'), box = fld || el.closest('.ev-check') || el.parentNode, msg = fld ? $('[data-anketa-err]', fld) : box.nextElementSibling;
      if (!msg || !msg.hasAttribute('data-anketa-err')) {
        if (!bad) return;
        msg = document.createElement('p'); msg.className = 'ev-anketa__err'; msg.setAttribute('data-anketa-err', ''); if (fld) fld.appendChild(msg); else box.after(msg);
      }
      var text = why(el) || el.getAttribute('data-msg');
      if (el.hasAttribute('data-phone-mode')) text = phoneMsg(el);
      if (msg._t !== text) { msg._t = text; say(msg, text); }
      msg.hidden = !bad; box.toggleAttribute('data-error', bad);
    }

    function say(msg, text) {
      var w = 'Напишите нам', i = (text || '').indexOf(w); msg.textContent = i < 0 ? text : text.slice(0, i); if (i < 0) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ev-anketa__link'; b.setAttribute('data-fab-open', ''); b.textContent = w;
      msg.appendChild(b); msg.appendChild(document.createTextNode(text.slice(i + w.length)));
    }
    function fieldsOf(step) { return $$('[data-req]', step).filter(visible); }
    function stepOk(step, show) {
      var first = null;
      fieldsOf(step).forEach(function (el) { var good = okField(el); if (show) mark(el, !good); if (!good && !first) first = el; });
      $$('[data-yn][data-required]', step).filter(visible).forEach(function (set) {
        var good = !!$('[aria-pressed="true"]', set); if (show) $('[data-yn-msg]', set).hidden = good; if (!good && !first) first = $('[data-val]', set);
      });
      if (step.getAttribute('data-step-id') === 'docs') {
        ['passport', 'photo'].forEach(function (k) {
          var up = $('#drop-' + k, step); if (!up) return;
          var good = up.hasAttribute('data-done') || ($('[data-up-later]', up) || {}).checked;
          var m = $(k === 'passport' ? '#pass-msg' : '#files-msg', step); if (show && m) m.hidden = good; if (!good && !first) first = $('[data-up-input]', up);
        });
      }
      return first;
    }
    function ready() { var s = steps[cur - 1], n = s && $('[data-next]', s); if (n) n.toggleAttribute('data-inactive', !!stepOk(s, false)); }

    var phoneW = window.matchMedia('(max-width: 767px)');
    function backLbl() { return phoneW.matches ? 'К\u00a0проверке' : 'Вернуться к\u00a0проверке'; }
    function fitNext() {
      $$('[data-next]', A).forEach(function (b) {
        var l = $('.ev-anketa__next-lbl', b); if (!l || !b.offsetParent) return;
        if (back6 && cur < total) l.textContent = backLbl();
        b.removeAttribute('data-short'); b.removeAttribute('data-tight');
        if (l.scrollWidth > l.clientWidth + 1) b.setAttribute('data-short', '');
        if (l.scrollWidth > l.clientWidth + 1) b.setAttribute('data-tight', '');
      });
    }
    window.addEventListener('resize', function () { requestAnimationFrame(fitNext); });
    $$('[data-req]', A).forEach(function (el) {
      var ev = el.type === 'checkbox' ? 'change' : 'input';
      el.addEventListener(ev, function () {
        if (okField(el)) mark(el, false); else if (why(el)) mark(el, true);
        var dep = { arrival: '#depart', birth: '#pissue' }[el.id]; dep = dep && $(dep, A); if (dep && dep.value && parseDate(el.value)) mark(dep, !okField(dep));
        ready();
      });
      el.addEventListener('blur', function () { if (el.value && el.type !== 'checkbox') mark(el, !okField(el)); });
    });

    $$('[data-date-mask]', A).forEach(function (el) {
      el.addEventListener('input', function () {
        var d = el.value.replace(/\D/g, '').slice(0, 8), o = d.slice(0, 2);
        if (d.length > 2) o += '.' + d.slice(2, 4); if (d.length > 4) o += '.' + d.slice(4); el.value = o;
      });
    });
    function parseDate(v) { var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(v || ''); if (!m) return null; var d = new Date(+m[3], m[2] - 1, +m[1]); return d.getDate() === +m[1] && d.getMonth() === m[2] - 1 && +m[3] > 1900 ? d : null; }
    function workDays(from, to) { var n = 0, d = new Date(from); while (d < to) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n++; } return n; }

    var termDays = rules('data-term-days') || { max: 5, work: true };
    function checkArrival() {
      var a = parseDate(($('#arrival', A) || {}).value), late = $('#arr-late', A), none = $('#arr-none', A); if (!late) return;
      if (!a || a < today0()) { late.hidden = none.hidden = true; return; }
      var wd = workDays(today0(), a), days = Math.round((a - today0()) / 864e5), left = termDays.work ? wd : days;
      none.hidden = wd >= 2; late.hidden = !((left <= termDays.max || days <= (termDays.portal || 0)) && wd >= 2 && !urgent());
    }

    function checkPassport() {
      var box = $('#pass-short', A), exp = parseDate(($('#pexp', A) || {}).value); if (!box || !passRule) return;
      if (!exp) { box.hidden = true; return; }
      var from = passRule.from, need = from !== 'apply' && parseDate(($('#arrival', A) || {}).value) || today0(), v = visa();
      if (from === 'visa_end') need.setDate(need.getDate() + Number(v && v.getAttribute('data-days') || 0));
      var day = need.getDate(); need.setMonth(need.getMonth() + passRule.months); if (need.getDate() !== day) need.setDate(0);
      box.hidden = exp >= need;
    }
    var arr = $('#arrival', A), pexp = $('#pexp', A); if (arr) arr.addEventListener('input', checkArrival);
    if (pexp) pexp.addEventListener('input', checkPassport);
    $$('[data-urgent-pick]', A).forEach(function (b) { b.addEventListener('click', function () { var u = $('input[name="tariff"][data-add]', A); if (u) { u.checked = true; summary(); checkArrival(); } }); });

    $$('[data-upload]', A).forEach(function (up) {
      var inp = $('[data-up-input]', up), note = null;
      function fileMsg(text) {
        if (!note) { if (!text) return; note = document.createElement('p'); note.className = 'ev-anketa__err'; note.setAttribute('role', 'alert'); note.setAttribute('data-up-err', ''); up.after(note); }
        note.textContent = text; note.hidden = !text;
      }
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        var pdf = /pdf/.test(inp.accept), big = f.size > 10 * 1024 * 1024, kind = /\.(jpe?g|png|heic|heif)$/i.test(f.name) || (pdf && /\.pdf$/i.test(f.name));
        fileMsg(!kind ? 'Такой формат не\u00a0подойдёт: нужен JPG' + (pdf ? ', PNG или\u00a0PDF' : ' или\u00a0PNG') : big ? 'Файл больше 10\u00a0МБ: выберите поменьше' : '');
        if (!kind || big) { inp.value = ''; return; }
        showFile(f.name, /^image\//.test(f.type) && !/hei[cf]/.test(f.type) ? URL.createObjectURL(f) : '');
      });

      function showFile(name, url) {
        up.setAttribute('data-done', ''); $('[data-up-name]', up).textContent = name; $('[data-up-done]', up).hidden = false;
        var img = $('[data-up-img]', up), file = $('[data-up-file]', up), rep = $('[data-up-replace]', up), sample = $('.ev-upload__sample', up);
        if (img) { var isImg = !!url; if (isImg) img.src = url; img.hidden = !isImg; if (file) file.hidden = isImg; if (sample) sample.hidden = true; if (rep) rep.hidden = false; }
        var badge = $('[data-up-badge]', up), cap = $('[data-up-cap]', up), pick = $('[data-up-pick]', up);
        if (badge) badge.textContent = '✓ Ваш файл'; if (cap) cap.hidden = true; if (pick && img) pick.hidden = true;
        stepOk($('[data-step-id="docs"]', A), false) || ['pass-msg', 'files-msg'].forEach(function (id) { var m = document.getElementById(id); if (m) m.hidden = true; });
        sync(); ready();
      }

      var later = $('[data-up-later]', up), mail = $('[data-up-mail]', up);
      function sync() { if (mail) mail.hidden = !later.checked || up.hasAttribute('data-done'); }
      up._show = showFile; up._sync = sync;
      if (later) later.addEventListener('change', function () { sync(); ready(); });
    });

    function nowrap(t) { var s = document.createElement('span'); s.className = 'ev-nw'; s.textContent = t; return s; }
    function phoneOut() { var e = $('#phone', A); return '+' + PH_BY[e.getAttribute('data-phone-mode') || 'ru'].code + ' ' + e.value.trim(); }
    function review() {
      var f = function (id) { var e = $('#' + id, A); return e ? e.value.trim() : ''; };
      var has = function (id) { return !!$('#' + id, A); }, hasYn = function (n) { return !!$('[data-yn="' + n + '"]', A); };
      var rl = function (n, dflt) { var e = $('[data-yn="' + n + '"]', A) || $('#' + n, A); return (e && e.getAttribute('data-rl')) || dflt; };
      var lbl = function (id, dflt) { var e = $('#' + id, A), l = e && e.closest('.ev-field') && $('.ev-field__label', e.closest('.ev-field')); return l ? l.textContent.trim() : dflt; };
      var date = function (id) { return f(id) || '—'; };
      var up = function (id, done, later) { var u = $('#drop-' + id, A); return u && u.hasAttribute('data-done') ? done : ($('#' + id + '-later', A) || {}).checked ? 'Пришлю на почту' : (later || '—'); };
      var jobMore = [f('jobtitle'), f('company')].filter(Boolean).join(', ');
      var job = txt('job') + (['work', 'biz'].indexOf(val('job')) >= 0 && jobMore ? ': ' + jobMore : '');
      var who = val('who') === 'agency' ? 'Турагентство «' + (f('agency') || '—') + '», туристу не звоним' : val('who') === 'other' ? 'За другого человека, сам не едет' : 'За себя';
      var covered = {}, mark = function () { for (var k = 0; k < arguments.length; k++) covered[arguments[k]] = true; };
      var R = function (label, value, present) { return present === false ? null : [label, value]; };
      mark('agency', 'jobtitle', 'company', 'pp-other', 'spouse', 'oldname', 'p2num', 'p2issue', 'prev-year', 'prev-visa', 'refusal', 'saarc-list', 'ref-name', 'ref-phone', 'stay');
      var docs = [R('Фамилия и имя', [f('surname'), f('given')].join(' ').trim(), has('surname')), R('Дата рождения', date('birth'), has('birth')), R('Пол', txt('sex') || '—', hasYn('sex')), R('Номер загранпаспорта', f('pnum'), has('pnum')),
                  R('Выдан', [f('pissue'), f('pplace')].filter(Boolean).join(', '), has('pissue') || has('pplace')), R('Действует до', date('pexp'), has('pexp')), R('Загранпаспорт', up('passport', 'Загружен'), !!$('#drop-passport', A)), R('Фото лица', up('photo', 'Загружено'), !!$('#drop-photo', A))];
      mark('surname', 'given', 'birth', 'sex', 'pnum', 'pissue', 'pplace', 'pexp');
      var ex = $('#drop-extra', A);
      if (ex && !ex.hidden) { var et = $('[data-up-title]', ex); docs.push([et ? et.firstChild.textContent.trim() : 'Документ', up('extra', 'Загружено', 'Пришлю позже')]); }
      if (val('prev') === 'yes' && $('#drop-prev', A)) docs.push(['Прошлая виза', $('#drop-prev', A).hasAttribute('data-done') ? 'Фото загружено' : 'Без фото']);
      var nick = val('channel') === 'Telegram' ? f('tg-nick').replace(/^@+\s*/, '') : '';
      var v = visa(), groups = [
        [DOC, 'visa', [R('Паспорт', val('passport') === 'other' ? 'Другой страны: ' + (f('pp-other') || '—') : 'России', hasYn('passport')), R(DOC, v ? v.getAttribute('data-name').replace(/&nbsp;/g, ' ') : ''),
                     R('Оформление', tname() + ', ' + (urgent() ? 'без очереди' : termNow()), !!tariff()), R('Итого', $('[data-total]', A).textContent + (v && v.getAttribute('data-price') ? ', всё включено' : ''))]],
        ['Контакты', 'contacts', [R('Имя', f('cname'), has('cname')), R('Кто оформляет', who, hasYn('who')), R('Телефон', f('phone') ? phoneOut() : '', has('phone')), R('Email', f('email'), has('email')), R('Переписка', val('channel') || 'WhatsApp', hasYn('channel')), R('Ник в Telegram', '@' + nick, !!nick)]],
        ['Поездка', 'trip', [R('Въезд', date('arrival'), has('arrival'))].concat(f('depart') ? [['Вылет', f('depart')]] : []).concat([R(lbl('port', 'Аэропорт прилёта'), f('port'), has('port')), R('Города', f('cities'), has('cities')),
                     R('Где остановитесь', val('hotel') === 'no' ? 'Пока не знаю — подскажет менеджер' : f('stay'), hasYn('hotel')), R(rl('ref', 'Контакт в стране'), val('ref') === 'yes' ? f('ref-name') + ', ' + f('ref-phone') : 'Уточнит менеджер', hasYn('ref'))])],
        ['О заявителе', 'applicant', [R(val('passport') === 'other' ? 'Удостоверение личности' : 'Внутренний паспорт', f('inner'), has('inner')), R('Адрес', f('addr'), has('addr')), R('Религия', f('religion'), has('religion')), R('Образование', txt('edu') || '—', hasYn('edu')),
                     R('Меняли ФИО', val('namechg') === 'yes' ? 'Да, прежние: ' + f('oldname') : 'Нет', hasYn('namechg')), R('Второй паспорт', val('pass2') === 'yes' ? f('p2num') + ', выдан ' + date('p2issue') : 'Нет', hasYn('pass2')),
                     R('Работа', job, hasYn('job')), R('Семья', txt('marital') + (val('marital') === 'married' ? ': ' + f('spouse') : ''), hasYn('marital')), R('Отец', f('father') + ', ' + f('father-birth'), has('father')), R('Мать', f('mother') + ', ' + f('mother-birth'), has('mother')),
                     R(rl('prev', 'Бывали раньше'), val('prev') === 'yes' ? 'Да' + (has('prev-year') ? ', ' + f('prev-year') : '') : 'Нет', hasYn('prev')), R('Отказы', val('refused') === 'yes' ? 'Да: ' + f('refusal') : 'Нет', hasYn('refused')),
                     R('Страны СААРК за 3 года', val('saarc') === 'yes' ? f('saarc-list') : 'Нет', hasYn('saarc')), R('Страны за 10 лет', f('countries') || 'Не указали — уточнит менеджер', has('countries'))]],
        ['Документы', 'docs', docs]];
      mark('passport', 'visa', 'tariff', 'cname', 'who', 'phone', 'email', 'channel', 'tg-nick', 'consent', 'arrival', 'depart', 'port', 'cities', 'hotel', 'ref', 'inner', 'addr', 'religion', 'edu', 'namechg', 'pass2', 'job', 'marital', 'father', 'father-birth', 'mother', 'mother-birth', 'prev', 'refused', 'saarc', 'countries');

      groups.forEach(function (g) {
        var st = $('[data-step-id="' + g[1] + '"]', A); if (!st) return;
        $$('.ev-field, [data-yn]', st).forEach(function (el) {
          if (el.closest('.ev-anketa__more[hidden]') || el.closest('[data-yn]') && el.closest('[data-yn]') !== el) return;
          var inp = el.hasAttribute('data-yn') ? null : $('input, select, textarea', el), id = el.hasAttribute('data-yn') ? el.getAttribute('data-yn') : (inp && inp.id);
          if (!id || covered[id] || (inp && inp.type === 'checkbox')) return;
          var label = el.hasAttribute('data-yn') ? ($('.ev-anketa__label', el) || {}).textContent : ($('.ev-field__label', el) || {}).textContent;
          var value = el.hasAttribute('data-yn') ? txt(id) : inp.value.trim();
          if (label) g[2].push([label.trim().replace(/, если\s.*$/, ''), value]); covered[id] = true;
        });
      });
      var box = $('[data-review]', A); box.innerHTML = '';
      groups.forEach(function (g) {
        var rows = g[2].filter(Boolean), n = stepNum(g[1]); if (!rows.length || !n) return;
        var d = document.createElement('div'); d.className = 'ev-anketa__rev';
        d.innerHTML = '<div class="ev-anketa__rev-head"><b class="ev-anketa__rev-t"></b><button type="button" class="ev-anketa__link" data-goto="' + n + '">Изменить</button></div><dl class="ev-kv ev-anketa__rev-kv"></dl>';
        $('b', d).textContent = g[0];
        rows.forEach(function (r) { var row = document.createElement('div'); row.className = 'ev-kv__row'; row.innerHTML = '<dt class="ev-kv__k"></dt><dd class="ev-kv__v"></dd>'; row.firstChild.textContent = r[0]; row.lastChild.textContent = r[1] || '—'; $('dl', d).appendChild(row); });
        box.appendChild(d);
      });
      var ch = val('channel') || 'WhatsApp'; $('[data-send-hint]', A).innerHTML = '<b>Платить сейчас не&nbsp;нужно.</b> Менеджер проверит анкету и&nbsp;пришлёт ссылку на&nbsp;оплату в&nbsp;' + ch + '.';
    }
    A.addEventListener('click', function (e) { var g = e.target.closest('[data-goto]'); if (g) { back6 = true; go(Number(g.getAttribute('data-goto'))); } });

    function go(n, quiet) {
      cur = n; steps.forEach(function (s) { s.hidden = Number(s.getAttribute('data-step')) !== n; });
      document.body.toggleAttribute('data-flow', n > 1);
      if (n === total) review();
      $$('[data-plist]', A).forEach(function (li) { var k = Number(li.getAttribute('data-plist')); li.toggleAttribute('data-done', k < n); li.toggleAttribute('data-now', k === n); });
      $$('[data-bars] span', A).forEach(function (b, k) { b.toggleAttribute('data-on', k < n); });
      var name = steps[n - 1] ? steps[n - 1].getAttribute('data-title') : '';
      var c = $('[data-step-count]', A); if (c) c.textContent = n <= total ? n + '/' + total : '';
      var s = $('[data-sum-step]', A); if (s) s.textContent = n <= total ? 'Шаг ' + n + ' из ' + total + ' · ' + name : '';
      var nx = $('[data-next]', steps[n - 1]); if (nx && n < total) {
        var nl = $('.ev-anketa__next-lbl', nx); if (nl._was == null) nl._was = nl.innerHTML;
        if (back6) nl.textContent = backLbl(); else nl.innerHTML = nl._was;
      }
      if (!quiet) window.scrollTo({ top: n > 1 ? 0 : A.getBoundingClientRect().top + window.scrollY, behavior: "auto" });
      ready(); fitNext(); checkPassport();
    }
    function show(el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center', behavior: calmNow() ? 'auto' : 'smooth' }); }
    $$('[data-next]', A).forEach(function (b) {
      b.addEventListener('click', function () {
        var st = steps[cur - 1], bad = stepOk(st, true);
        if (bad) { show(bad); return; }
        go(back6 ? total : cur + 1);
      });
    });
    $$('[data-back]', A).forEach(function (b) { b.addEventListener('click', function () { back6 = false; if (cur > 1) go(cur - 1); }); });

    function toSend(num) {
      var list = function (el) { try { return JSON.parse(el && el.getAttribute('data-docs-later') || '[]'); } catch (e) { return []; } };
      var miss = [['passport', 'паспорт'], ['photo', 'фото']].filter(function (x) { var u = $('#drop-' + x[0], A); return u && !u.hasAttribute('data-done'); }).map(function (x) { return x[1]; });
      var ex = $('#drop-extra', A), docs = list(A).concat(ex && ex.hasAttribute('data-done') ? [] : list(visa()));
      $('[data-send-box]', A).hidden = !miss.length && !docs.length;
      $('[data-send-mail]', A).hidden = !miss.length; $('[data-send-what]', A).textContent = miss.join(' и\u00a0');
      var link = $('[data-send-link]', A); link.href = link.href.split('?')[0] + '?subject=' + encodeURIComponent('Заявка ' + num);
      $('[data-send-docs]', A).hidden = !docs.length; var ul = $('[data-send-list]', A); ul.innerHTML = '';
      docs.forEach(function (t) { var li = document.createElement('li'); li.className = 'ev-anketa__send-li'; li.textContent = t; ul.appendChild(li); });
      $('[data-next-check]', A).textContent = (miss.indexOf('паспорт') < 0 ? 'Сверит данные с\u00a0фото паспорта и\u00a0напишет' : 'Напишет') + ', если что-то нужно поправить.';
      $('[data-next-urgent]', A).hidden = !urgent();
    }
    var send = $('[data-send]', A);
    if (send) send.addEventListener('click', function () {
      for (var k = 1; k < total; k++) { var bad = stepOk(steps[k - 1], true); if (bad) { back6 = true; go(k); show(bad); return; } }
      var num = 'EV-' + String(Math.floor(100000 + Math.random() * 900000)); $('[data-order-num]', A).textContent = num;
      var ch = val('channel') || 'WhatsApp', ph = ($('#phone', A) || {}).value || '', em = ($('#email', A) || {}).value || '';
      $('[data-stay-touch]', A).textContent = 'Менеджер напишет в ' + ch + ', позвонит на ' + (ph ? phoneOut() : 'ваш телефон') + ' или ответит на почту ' + em + ', если нужно что-то уточнить.';
      var stay = $('[data-stay-touch]', A), txt = stay.textContent; stay.textContent = '';
      (ph ? txt.split(phoneOut()) : [txt]).forEach(function (part, k) {
        if (k) stay.appendChild(nowrap(phoneOut()));
        part.split('что-то').forEach(function (t, m) { if (m) stay.appendChild(nowrap('что-то')); stay.appendChild(document.createTextNode(t)); });
      });
      var v = visa(), priced = v && v.getAttribute('data-price');
      $('[data-next-pay]', A).textContent = priced ? 'В ' + ch + '. Сумма — ' + $('[data-total]', A).textContent + ', как на первом шаге.' : 'Менеджер назовёт цену и\u00a0пришлёт ссылку на\u00a0оплату в\u00a0' + ch + '.';
      toSend(num); $('[data-next-visa]', A).textContent = 'На ' + em + '.';
      back6 = false; go(total + 1);
    });
    var more = $('[data-one-more]', A); if (more) more.addEventListener('click', function () {
      $$('[data-step-id="trip"] input, [data-step-id="applicant"] input, [data-step-id="docs"] input', A).forEach(function (i) { if (i.type === 'checkbox') i.checked = false; else if (i.type !== 'radio' && i.type !== 'file') i.value = ''; });
      $$('[data-upload]', A).forEach(function (u) {
        u.removeAttribute('data-done'); var x;
        if ((x = $('[data-up-done]', u))) x.hidden = true; if ((x = $('[data-up-img]', u))) x.hidden = true; if ((x = $('[data-up-file]', u))) x.hidden = true;
        if ((x = $('.ev-upload__sample', u))) x.hidden = false; if ((x = $('[data-up-replace]', u))) x.hidden = true; if ((x = $('[data-up-cap]', u))) x.hidden = false;
        if ((x = $('[data-up-pick]', u))) x.hidden = false; if ((x = $('[data-up-badge]', u))) x.textContent = 'Образец'; if ((x = $('[data-up-input]', u))) x.value = ''; if (u._sync) u._sync();
      });
      go(1);
    });
    var rs = $('[data-restart]', A); if (rs) rs.addEventListener('click', function () { go(1); });

    $$('[data-proto-fill]').forEach(function (b) {
      b.addEventListener('click', function () {
        var demo = {}; try { demo = JSON.parse(A.getAttribute('data-demo') || '{}'); } catch (e) {}
        var p2 = function (n) { return (n < 10 ? '0' : '') + n; }, arr = new Date(); arr.setDate(arr.getDate() + (Number(demo.arrival_days) || 30)); delete demo.arrival_days;
        var kz = val('passport') === 'other';
        var vals = { arrival: p2(arr.getDate()) + '.' + p2(arr.getMonth() + 1) + '.' + arr.getFullYear(), phone: '(900) 000-00-00', email: 'anna@mail.ru', cname: 'Анна',
          inner: kz ? '900101300123' : '4510 123456', addr: 'Москва, ул. Лесная, д. 5, кв. 12', jobtitle: 'Бухгалтер', company: 'ООО «Ромашка», Москва',
          religion: 'Христианство', surname: 'IVANOVA', given: 'ANNA', birth: '12.04.1990', pnum: '75 1234567', pplace: 'MVD 77001', pissue: '15.03.2022', pexp: '15.03.2032',
          father: 'Иванов Сергей', 'father-birth': 'Тула, Россия', mother: 'Иванова Ольга', 'mother-birth': 'Тула, Россия',
          port: 'Гоа', cities: 'Гоа, Дели', stay: 'Hotel Imperial, New Delhi', countries: 'Турция, ОАЭ, Таиланд' };
        for (var dk in demo) if (Object.prototype.hasOwnProperty.call(demo, dk)) vals[dk] = demo[dk];
        Object.keys(vals).forEach(function (id) {
          var el = $('#' + id, A); if (!el) return;
          if (el.tagName === 'SELECT') { [].forEach.call(el.options, function (o, i) { if (o.text === vals[id]) el.selectedIndex = i; }); } else el.value = vals[id];
          el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
          var f = el.closest('.ev-field'); if (f) f.removeAttribute('data-error'); var m = f && $('[data-anketa-err]', f); if (m) m.hidden = true;
        });
        [['edu', 'higher'], ['sex', 'F']].forEach(function (x) { var c = $('[data-yn="' + x[0] + '"] [data-val="' + x[1] + '"]', A); if (c && c.getAttribute('aria-pressed') !== 'true') c.click(); });
        $$('[data-yn][data-required]', A).forEach(function (set) { if (!$('[aria-pressed="true"]', set)) { var c = $('[data-val]', set); if (c) c.click(); } });
        var cs = $('#consent', A); if (cs && !cs.checked) cs.click();
        [['passport', 'assets/anketa-passport-sample.webp', 'passport-anna.jpg'], ['photo', 'assets/anketa-photo-sample.webp', 'photo-anna.jpg']].forEach(function (x) {
          var inp = $('#file-' + x[0], A), up = $('#drop-' + x[0], A); if (!inp) return;
          if (location.protocol === 'file:' || !window.DataTransfer || !window.fetch) { if (up && up._show) up._show(x[2], x[1]); return; }
          fetch(x[1]).then(function (r) { return r.blob(); }).then(function (bl) {
            var dt = new DataTransfer(); dt.items.add(new File([bl], x[2], { type: 'image/jpeg' })); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
          }).catch(function () {});
        });
        checkArrival(); ready();
        var t = b.textContent; b.textContent = 'Заполнили ✓'; setTimeout(function () { b.textContent = t; }, 1600);
      });
    });
    summary(); go(1, true);
  })();

  (function () {
    var btns = $$('[data-dp-btn]'); if (!btns.length) return;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    var MON = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'], DOW = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    var pop = document.createElement('div'); pop.className = 'ev-dp'; pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Календарь');
    document.body.appendChild(pop);
    var cur = null, view = null, lim = null;
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function iso(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }
    function today() { var t = new Date(); return iso(t.getFullYear(), t.getMonth(), t.getDate()); }
    function toIso(t) { var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
    function toText(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.slice(8, 10) + '.' + v.slice(5, 7) + '.' + v.slice(0, 4) : ''; }
    function limits(inp) {
      var y = new Date().getFullYear(), id = inp.id || '', t = today();
      if (/birth/.test(id)) return { min: '', max: t, y0: y - 100, y1: y };
      if (/issue|abroad/.test(id)) return { min: '', max: t, y0: y - 20, y1: y };
      if (/exp/.test(id)) return { min: t, max: '', y0: y, y1: y + 15 };
      var a = id === 'depart' && toIso(($('#arrival') || {}).value); if (a && a > t) t = a;
      return { min: t, max: '', y0: +t.slice(0, 4), y1: y + 2 };
    }
    function set(inp, v) { inp.value = toText(v); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    function render() {
      var y = view.y, m = view.m, first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), t = today(), sel = toIso(cur.value), h = '';
      h += '<div class="ev-dp__head"><button type="button" class="ev-dp__nav" data-dp="prev" aria-label="Предыдущий месяц"><svg class="ev-dp__svg" viewBox="0 0 24 24" aria-hidden="true"><use href="sprite.svg#i-left"/></svg></button><span class="ev-dp__sel"><select class="ev-dp__select" data-dp="m" aria-label="Месяц">';
      MON.forEach(function (n, i) { h += '<option value="' + i + '"' + (i === m ? ' selected' : '') + '>' + n + '</option>'; });
      h += '</select><select class="ev-dp__select ev-dp__select_y" data-dp="y" aria-label="Год">';
      for (var yy = lim.y1; yy >= lim.y0; yy--) h += '<option value="' + yy + '"' + (yy === y ? ' selected' : '') + '>' + yy + '</option>';
      h += '</select></span><button type="button" class="ev-dp__nav" data-dp="next" aria-label="Следующий месяц"><svg class="ev-dp__svg" viewBox="0 0 24 24" aria-hidden="true"><use href="sprite.svg#i-chev"/></svg></button></div>';
      h += '<div class="ev-dp__dow">' + DOW.map(function (d) { return '<span class="ev-dp__dw">' + d + '</span>'; }).join('') + '</div><div class="ev-dp__grid">';
      for (var i = 0; i < first; i++) h += '<span></span>';
      for (var d = 1; d <= days; d++) {
        var v = iso(y, m, d), off = (lim.min && v < lim.min) || (lim.max && v > lim.max);
        h += '<button type="button" class="ev-dp__day"' + (v === t ? ' data-today' : '') + (v === sel ? ' data-sel' : '') + ' data-day="' + v + '"' + (off ? ' disabled' : '') + '>' + d + '</button>';
      }
      pop.innerHTML = h + '</div>';
    }
    function place() {
      var f = cur.closest('.ev-field') || cur, r = f.getBoundingClientRect(), w = pop.offsetWidth, hgt = pop.offsetHeight;
      var left = Math.min(Math.max(8, r.left), document.documentElement.clientWidth - w - 8);
      var up = window.innerHeight - r.bottom < hgt + 16 && r.top > hgt + 16;
      pop.style.left = (left + window.scrollX) + 'px'; pop.style.top = ((up ? r.top - hgt - 8 : r.bottom + 8) + window.scrollY) + 'px';
    }
    function open(inp) {
      cur = inp; lim = limits(inp);
      var v = toIso(inp.value), d = new Date(); if (inp.id === 'depart' && (!v || v < lim.min)) v = lim.min;
      view = v ? { y: +v.slice(0, 4), m: +v.slice(5, 7) - 1 } : { y: /birth/.test(inp.id || '') ? d.getFullYear() - 30 : d.getFullYear(), m: d.getMonth() };
      view.y = Math.min(lim.y1, Math.max(lim.y0, view.y));
      pop.hidden = false; render(); place();
    }
    function close() { if (pop.hidden) return; pop.hidden = true; cur = null; }
    function move(k) {
      var m = view.m + k, y = view.y; if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
      if (y < lim.y0 || y > lim.y1) return; view = { y: y, m: m }; render();
    }
    btns.forEach(function (b) {
      var inp = $('input[data-date-mask]', b.closest('.ev-field')), nat = $('[data-dp-native]', b), arr = inp.id === 'depart' && $('#arrival');
      if (nat) { var edge = function () { var l = limits(inp); nat.min = l.min; nat.max = l.max; }; edge(); if (arr) arr.addEventListener('input', edge);
        nat.addEventListener('change', function () { set(inp, nat.value); });
        inp.addEventListener('input', function () { nat.value = toIso(inp.value); }); }
      b.addEventListener('click', function (e) { if (!fine.matches) return; e.preventDefault(); e.stopPropagation(); if (cur === inp) close(); else open(inp); });
    });
    pop.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-dp]'), day = e.target.closest('[data-day]');
      if (nav && nav.tagName === 'BUTTON') move(nav.getAttribute('data-dp') === 'prev' ? -1 : 1);
      if (day && !day.disabled) { var inp = cur; set(inp, day.getAttribute('data-day')); close(); try { inp.focus({ preventScroll: true }); } catch (err) {} }
    });
    pop.addEventListener('change', function (e) { var s = e.target.closest('select[data-dp]'); if (!s) return; if (s.getAttribute('data-dp') === 'm') view.m = +s.value; else view.y = +s.value; render(); });
    document.addEventListener('mousedown', function (e) { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('[data-dp-btn]')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { var i = cur; close(); if (i) i.focus({ preventScroll: true }); } });
    window.addEventListener('resize', close);
  })();

  var cat = $('[data-cat]');
  if (cat) (function () {
    var q = $('[data-cat-q]', cat), region = 'all';
    function norm(t) { return String(t).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/g, ''); }
    function apply() {
      var v = norm(q ? q.value : '');
      $$('[data-cat-item]', cat).forEach(function (li) {
        li.hidden = !((region === 'all' || li.getAttribute('data-region').split(' ').indexOf(region) >= 0) &&
          (!v || li.getAttribute('data-q').split('|').some(function (w) { return norm(w).indexOf(v) >= 0; })));
      });
    }
    $$('[data-cat-region]', cat).forEach(function (b) {
      b.addEventListener('click', function () {
        region = b.getAttribute('data-cat-region');
        $$('[data-cat-region]', cat).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    });
    if (q) q.addEventListener('input', apply);
  })();

  $$('[data-otabs]').forEach(function (bar) {
    var tabs = $$('[role="tab"]', bar);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      });
    });
  });

  (function () {
    var boxes = $$('[data-ymap]'); if (!boxes.length) return;
    function mount(b) {
      if (b.querySelector('iframe')) return;
      var ll = b.getAttribute('data-ymap'), f = document.createElement('iframe');
      f.className = 'ev-offices__frame'; f.title = b.getAttribute('data-ymap-t') || 'Офис на Яндекс Картах'; f.setAttribute('allowfullscreen', ''); f.loading = 'lazy';
      f.src = 'https://yandex.ru/map-widget/v1/?ll=' + encodeURIComponent(ll) + '&z=16&pt=' + encodeURIComponent(ll + ',pm2rdm');
      b.appendChild(f);
    }
    if (!('IntersectionObserver' in window)) { boxes.forEach(mount); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { mount(e.target); io.unobserve(e.target); } }); }, { rootMargin: '300px' });
    boxes.forEach(function (b) { io.observe(b); });
  })();

  $$('[data-otz]').forEach(function (bar) {
    $$('[data-otz-f]', bar).forEach(function (b) {
      b.addEventListener('click', function () {
        var s = b.getAttribute('data-otz-f');
        $$('[data-otz-f]', bar).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-otz-item]').forEach(function (li) { li.hidden = s !== 'all' && li.getAttribute('data-src') !== s; });
      });
    });
  });

  $$('[data-filter]').forEach(function (box) {
    $$('[data-filter-v]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-filter-v');
        $$('[data-filter-v]', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-filter-item]', box).forEach(function (li) { li.hidden = v !== 'all' && li.getAttribute('data-filter-key') !== v; });
      });
    });
  });

  $$('[data-scroll]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = document.getElementById((a.getAttribute('href') || '').slice(1)); if (!t) return;
      e.preventDefault(); t.scrollIntoView({ behavior: calmNow() ? 'auto' : 'smooth', block: 'start' });
    });
  });

  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'ev-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3200);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-toast]'); if (!a) return;
    e.preventDefault(); toast(a.getAttribute('data-toast'));
  });

  var bar = $('[data-cookie-bar]');
  if (bar) {
    var choice = null; try { choice = localStorage.getItem('ev-cookie'); } catch (e) {}
    bar.hidden = !!choice;
    $$('[data-cookie]', bar).forEach(function (b) {
      b.addEventListener('click', function () { try { localStorage.setItem('ev-cookie', b.getAttribute('data-cookie')); } catch (e) {} bar.hidden = true; });
    });
  }
})();
