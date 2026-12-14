// Sécurité : la page refuse d'être affichée à l'intérieur d'un autre site (anti-clickjacking)
if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (_) { document.documentElement.style.display = 'none'; } }
{
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  // Boutons d'inscription : remonter au formulaire et placer le curseur dans l'e-mail
  document.querySelectorAll('[data-inscription]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    document.getElementById('haut').scrollIntoView({behavior: calme ? 'auto' : 'smooth'});
    setTimeout(() => document.getElementById('email').focus({preventScroll: true}), calme ? 0 : 700);
  }));

  // Barre d'inscription : visible une fois le haut de page passé, cachée sur l'appel final
  const barre = document.getElementById('barre');
  if ('IntersectionObserver' in window) {
    let heroVu = true;
    const caches = new Set();
    const maj = () => {
      const montre = !heroVu && caches.size === 0;
      barre.classList.toggle('vue', montre);
      barre.setAttribute('aria-hidden', montre ? 'false' : 'true');
      barre.querySelector('a').tabIndex = montre ? 0 : -1;
    };
    const obs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.target.classList.contains('hero')) heroVu = en.isIntersecting;
        else if (en.isIntersecting) caches.add(en.target); else caches.delete(en.target);
      });
      maj();
    }, {threshold: 0.15});
    obs.observe(document.querySelector('.hero'));
    obs.observe(document.querySelector('.final'));
    obs.observe(document.querySelector('.ecrans'));
  }


  // Comment ça marche : l'étape au centre de l'écran s'allume et le téléphone change d'écran
  const etapesEl = document.querySelectorAll('.etape');
  const imgsEtapes = document.querySelectorAll('.comment-cadre img');
  if ('IntersectionObserver' in window) {
    const oe = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const i = en.target.dataset.i;
      etapesEl.forEach(e => e.classList.toggle('on', e.dataset.i === i));
      imgsEtapes.forEach(im => im.classList.toggle('on', im.dataset.i === i));
    }), {rootMargin: '-45% 0px -45% 0px'});
    etapesEl.forEach(e => oe.observe(e));
  }

  // Écrans sur téléphone : défilement automatique en boucle (copies des écrans pour une boucle sans à-coup)
  const piste = document.querySelector('.piste');
  piste.querySelectorAll('li').forEach(li => { const c = li.cloneNode(true); c.classList.add('clone'); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach(i => i.alt = ''); piste.appendChild(c); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(en => piste.classList.toggle('joue', en[0].isIntersecting), {threshold: 0.1}).observe(document.querySelector('.ecrans'));
  }

  // Titre découpé en lignes masquées (mots enveloppés, regroupés par ligne après mise en page)
  const titre = document.getElementById('titre');
  function decouper(){
    const mots = [];
    titre.childNodes.forEach(n => {
      const accent = n.nodeType === 1;
      (n.textContent || '').split(/\s+/).filter(Boolean).forEach(w => mots.push({w, accent}));
    });
    titre.innerHTML = mots.map(m => '<span class="mot">' + (m.accent ? '<em>' + m.w + '</em>' : m.w) + '</span>').join(' ');
    const lignes = [];
    let haut = null;
    titre.querySelectorAll('.mot').forEach(s => {
      const t = s.offsetTop;
      if (haut === null || Math.abs(t - haut) > 4) { lignes.push([]); haut = t; }
      lignes[lignes.length - 1].push(s.innerHTML);
    });
    titre.innerHTML = lignes.map(l => '<span class="ligne-m"><span>' + l.join(' ') + '</span></span>').join('');
  }

  // Manifeste : chaque mot s'allume avec le scroll
  const manifeste = document.getElementById('manifeste');
  manifeste.innerHTML = manifeste.textContent.split(/\s+/).map(w => '<span class="m">' + w + '</span>').join(' ');

  if (window.gsap && window.ScrollTrigger && !calme) {
    gsap.registerPlugin(ScrollTrigger);
    const tels = gsap.utils.toArray('.tel-h');
    const titreOriginal = titre.innerHTML;

    gsap.set(titre, {autoAlpha: 0});
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      decouper();
      gsap.set(titre, {autoAlpha: 1});
      // Une fois révélé, le titre redevient un texte normal (il se remet en page si l'écran change de taille)
      gsap.from('.ligne-m > span', {yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .1, delay: .25,
        onComplete: () => { titre.innerHTML = titreOriginal; }});
      gsap.from(['.chapo', '#f'], {y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: .1, delay: .7, clearProps: 'transform,opacity'});
    });

    // Arrivée des téléphones (sur une couche à part, nettoyée à la fin)
    gsap.from('.entree', {y: 180, rotation: i => (i % 2 ? 14 : -14), opacity: 0,
      duration: 1.4, ease: 'expo.out', stagger: .09, delay: .1, clearProps: 'transform,opacity'});

    const mm = gsap.matchMedia();
    const ordi = '(min-width: 901px) and (pointer: fine)';

    mm.add(ordi, () => {
      // Parallaxe à la souris
      const couches = tels.map(t => t.querySelector('.souris'));
      const qx = couches.map(c => gsap.quickTo(c, 'x', {duration: 1, ease: 'power3.out'}));
      const qy = couches.map(c => gsap.quickTo(c, 'y', {duration: 1, ease: 'power3.out'}));
      const bouge = e => {
        const dx = e.clientX / window.innerWidth - .5, dy = e.clientY / window.innerHeight - .5;
        tels.forEach((t, i) => { const p = +t.dataset.p; qx[i](dx * 40 * p); qy[i](dy * 30 * p); });
      };
      window.addEventListener('pointermove', bouge);

      return () => {
        window.removeEventListener('pointermove', bouge);
        gsap.set(couches, {clearProps: 'transform'});
      };
    });

    mm.add('(min-width: 901px)', () => {
      // Au scroll : les écrans s'écartent, le titre s'efface doucement
      tels.forEach(t => {
        const cote = t.classList.contains('p1') || t.classList.contains('p2') ? -1 : 1;
        const p = +t.dataset.p, central = t.classList.contains('p5');
        gsap.to(t.querySelector('.decal'), {
          xPercent: central ? 0 : cote * 60 * p, yPercent: central ? -55 : -40 * p, rotation: central ? 0 : cote * 6 * p, ease: 'none',
          scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1}
        });
      });
      gsap.to('.coeur', {yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: {trigger: '.hero', start: '30% top', end: 'bottom top', scrub: 1}});
    });

    mm.add('(max-width: 900px)', () => {
      gsap.to('.scene .decal', {yPercent: -12, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1}});
    });

    // Apparition des légendes des écrans
    gsap.from('.piste li > div', {opacity: 0, x: 40, duration: 1, ease: 'power3.out', stagger: .1, clearProps: 'transform,opacity',
      scrollTrigger: {trigger: '.ecrans', start: 'top 70%'}});

    // Mots du manifeste
    gsap.to('#manifeste .m', {opacity: 1, stagger: .05, ease: 'none',
      scrollTrigger: {trigger: manifeste, start: 'top 80%', end: 'bottom 45%', scrub: true}});

    // Révélation douce des titres de section
    gsap.utils.toArray('.bloc h2, .envies h2, .securite h2, .final h2, .comment h2').forEach(h => gsap.from(h, {y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: {trigger: h, start: 'top 85%'}}));

    window.addEventListener('load', () => ScrollTrigger.refresh());
  } else {
    document.querySelectorAll('#manifeste .m').forEach(s => s.style.opacity = 1);
  }
}
