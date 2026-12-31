(function () {
  var KEY = 'lang';
  // 모든 언어 이동 페이지에 있는 언어. 번체 중국어는 폴더가 있는 페이지만 data-lang-redirect에 적는다.
  var LANGS = ['ko', 'en'];

  // 번체를 쓰는 언어 코드만 번체 폴더로 보낸다. 간체(zh-CN 등)는 다른 언어와 같이 영어로 보낸다.
  function folderOf(code) {
    code = String(code).toLowerCase();
    return /^zh-(hant|tw|hk|mo)/.test(code) ? 'zh-hant' : code.slice(0, 2);
  }

  function preferred(langs) {
    try {
      var saved = localStorage.getItem(KEY);
      if (langs.indexOf(saved) >= 0) return saved;
    } catch (e) {}
    var prefs = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < prefs.length; i++) {
      var folder = folderOf(prefs[i]);
      if (langs.indexOf(folder) >= 0) return folder;
    }
    return 'en';
  }

  var root = document.documentElement;
  if (root.hasAttribute('data-lang-redirect')) {
    var listed = root.getAttribute('data-lang-redirect');
    var langs = listed ? listed.split(' ') : LANGS;
    // 예전 링크의 #ko, #en은 언어 선택으로 처리한다.
    var hash = location.hash.slice(1);
    var lang = langs.indexOf(hash) >= 0 ? hash : preferred(langs);
    location.replace(lang + '/' + location.search + (hash === lang ? '' : location.hash));
    return;
  }
  if (root.hasAttribute('data-lang-pick')) {
    // 없는 주소라도 주소에 언어 폴더(/ko/, /en/)가 있으면 그 언어로 보여 준다.
    var inPath = location.pathname.match(/\/(ko|en)(\/|$)/);
    root.lang = inPath ? inPath[1] : preferred(LANGS);
    var title = root.getAttribute('data-title-' + root.lang);
    if (title) document.title = title;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[hreflang]');
    if (!a) return;
    try { localStorage.setItem(KEY, folderOf(a.getAttribute('hreflang'))); } catch (err) {}
  });
})();
