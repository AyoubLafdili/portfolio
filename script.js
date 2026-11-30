(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { return null; }
  }

  // Theme toggle (remembered per visitor)
  var toggle = document.getElementById('themeToggle');
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  toggle.addEventListener('click', function () {
    var next = currentTheme() === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    store('theme', next);
  });

  // Nav: becomes a pill and shrinks smoothly as the page scrolls
  var nav = document.getElementById('mainNav');
  var ticking = false;
  function updateNav() {
    ticking = false;
    var y = window.scrollY;
    nav.classList.toggle('scrolling', y > 0);
    if (window.innerWidth < 768) { nav.style.width = ''; return; }
    var max = Math.min(window.innerWidth * 0.8, 1120);
    var min = Math.min(max, 720);
    var p = Math.min(y / 1000, 1);
    var ease = 1 - Math.pow(1 - p, 4);
    nav.style.width = (max - (max - min) * ease) + 'px';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateNav); }
  }, { passive: true });
  window.addEventListener('resize', updateNav);
  updateNav();

  // Highlight the nav link of the section on screen
  var navLinks = document.querySelectorAll('.nav-links a');
  if ('IntersectionObserver' in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href'));
      if (s) navObs.observe(s);
    });
  }

  // Project filters
  var filters = document.querySelectorAll('.filter');
  var cards = document.querySelectorAll('#projectGrid .card');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      cards.forEach(function (c) {
        c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f);
      });
    });
  });

  // Tech marquee: clone the list so the loop is seamless
  var list = document.querySelector('.marquee-list');
  if (list) {
    var clone = list.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    list.parentNode.appendChild(clone);
  }

  // Reveal on scroll
  var targets = document.querySelectorAll('.section-head, .feature, .card, .skill, .about-grid, .r-block, .resume-card, .contact');
  if ('IntersectionObserver' in window && !reduceMotion) {
    targets.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  // Like counter: shared through Firebase when config.js is filled, otherwise per visitor
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  var cfg = (window.PORTFOLIO_CONFIG || {}).firebase;
  var liked = store('portfolioLiked') === 'true';
  var count = 0;
  var remote = null;

  function render() {
    likeCount.textContent = count;
    likeBtn.classList.toggle('liked', liked);
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    likeBtn.disabled = liked;
  }

  if (cfg) {
    var v = '11.0.2';
    Promise.all([
      import('https://www.gstatic.com/firebasejs/' + v + '/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/' + v + '/firebase-firestore.js')
    ]).then(function (m) {
      var fs = m[1];
      var db = fs.getFirestore(m[0].initializeApp(cfg));
      var ref = fs.doc(db, 'likes', 'counter');
      fs.onSnapshot(ref, function (snap) {
        if (snap.exists()) { count = Math.max(0, snap.data().likes || 0); render(); }
      });
      remote = { increment: function () { return fs.updateDoc(ref, { likes: fs.increment(1) }); } };
    }).catch(function (err) { console.error('Like counter unavailable:', err); });
  } else {
    count = liked ? 1 : 0;
  }
  render();

  likeBtn.addEventListener('click', function () {
    if (liked) return;
    var prev = count;
    liked = true; count += 1;
    store('portfolioLiked', 'true');
    render();
    likeBtn.classList.remove('pulse'); void likeBtn.offsetWidth; likeBtn.classList.add('pulse');
    if (remote) {
      remote.increment().catch(function (err) {
        console.error('Could not save like:', err);
        liked = false; count = prev;
        store('portfolioLiked', 'false');
        render();
      });
    }
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
