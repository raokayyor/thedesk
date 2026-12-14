/* The Desk · signed-in header for the student app pages. Exposes window.deskAccount (a promise of /api/account). */
(function () {
  window.deskAccount = fetch('/api/account', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).catch(function () { return { signedIn: false }; });
  window.deskAccount.then(function (me) {
    var nav = document.getElementById('deskNav'); if (!nav) return;
    var here = location.pathname;
    var links = me.signedIn
      ? [['/', 'Home'], ['/interview.html', 'Interviews'], ['/graduate-programmes.html', 'Firm guides'], ['/community.html', 'Community']]
      : [['/reports.html', 'Interview reports'], ['/community.html', 'Community'], ['/signin.html', 'Sign in']];
    nav.textContent = '';
    links.forEach(function (l) { var a = document.createElement('a'); a.href = l[0]; a.textContent = l[1]; if (here === l[0]) a.setAttribute('aria-current', 'page'); nav.appendChild(a); });
  });
})();
