// Vibbes — landing v3 : navigation, photos de l'ouverture, bandes de sorties, apparitions, barre d'inscription.
(function () {
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Navigation : fond flouté dès qu'on descend
  var nav = document.getElementById('nav');
  var majNav = function () { nav.classList.toggle('pleine', window.scrollY > 30); };
  majNav(); window.addEventListener('scroll', majNav, { passive: true });

  // Ouverture : les photos se succèdent doucement (chargées une par une, seulement si besoin)
  var photos = [].slice.call(document.querySelectorAll('.hero-photos img'));
  if (!calme && photos.length > 1) {
    var i = 0;
    setInterval(function () {
      if (document.hidden) return;
      var suiv = photos[(i + 1) % photos.length];
      if (suiv.dataset.src) { suiv.src = suiv.dataset.src; delete suiv.dataset.src; }
      var montrer = function () {
        photos[i].classList.remove('vue');
        i = (i + 1) % photos.length;
        void photos[i].offsetWidth; // relance le léger zoom
        photos[i].classList.add('vue');
      };
      if (suiv.complete && suiv.naturalWidth) montrer(); else suiv.onload = montrer;
    }, 6500);
  }

  // Bandes de sorties : on double les cartes pour qu'elles défilent sans couture
  document.querySelectorAll('.piste').forEach(function (p) {
    [].slice.call(p.children).forEach(function (c) { var d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); p.appendChild(d); });
  });

  // Apparitions au défilement
  var aMontrer = document.querySelectorAll('.apparait');
  if (calme || !('IntersectionObserver' in window)) aMontrer.forEach(function (e) { e.classList.add('ok'); });
  else {
    var obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('ok'); obs.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    aMontrer.forEach(function (e) { obs.observe(e); });
  }

  // Barre « Rejoindre » sur téléphone : visible quand le formulaire du haut et l'appel final sont hors de l'écran
  var barre = document.getElementById('barre');
  if (barre && 'IntersectionObserver' in window) {
    var vus = new Set();
    var o2 = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) { if (en.isIntersecting) vus.add(en.target); else vus.delete(en.target); });
      barre.classList.toggle('vue', vus.size === 0 && !document.getElementById('f').hidden);
    });
    o2.observe(document.querySelector('.hero')); o2.observe(document.querySelector('.final'));
  }

  // Boutons « Rejoindre » : on remonte au formulaire et on place le curseur dans l'e-mail
  document.querySelectorAll('[data-inscription]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' });
      var champ = document.getElementById('email');
      if (champ && !document.getElementById('f').hidden) setTimeout(function () { champ.focus({ preventScroll: true }); }, calme ? 0 : 650);
    });
  });
})();
