(function(){
  var BASE = 'https://zbnaaojyjcjmvmjlfzxj.supabase.co/rest/v1';
  var URL_API = BASE + '/waitlist';
  var CLE = 'sb_publishable_1Sm2UEc9yiUNTpySz3bk9Q_ih0WUXVy';
  var EN_TETES = { 'apikey': CLE, 'Authorization': 'Bearer ' + CLE, 'Content-Type': 'application/json' };
  var f = document.getElementById('f'), b = document.getElementById('b'), m = document.getElementById('m');
  var e = document.getElementById('email'), v = document.getElementById('ville'), piege = document.getElementById('site');
  var ouvertLe = Date.now(), envois = 0;
  var source = '';
  try {
    var params = new URLSearchParams(location.search);
    // Depuis une page d'invitation (vibbes.fr/invite?code=…) : on note de quel ami vient l'inscription.
    // Depuis le lien d'un inscrit de la liste (vibbes.fr/?src=liste-CODE) : pareil, pour le parrainage.
    var codeAmi = (params.get('code') || '').replace(/[^a-zA-Z0-9]/g,'').slice(0,12).toUpperCase();
    source = (params.get('src') || (codeAmi ? 'ami-' + codeAmi : '')).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
  } catch(_){}

  function dire(txt, ok){ m.textContent = txt; m.className = 'msg ' + (ok ? 'ok' : 'err'); }
  var OK = 'Inscription confirmée. Tu seras informé·e du lancement en avant-première.';

  // Code de parrainage : 8 caractères faciles à lire (pas de 0/O ni de 1/I).
  function nouveauCode(){
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
    var r = new Uint8Array(8); (window.crypto || window.msCrypto).getRandomValues(r);
    for (var i = 0; i < 8; i++) out += a[r[i] % a.length];
    return out;
  }

  // ---------- Après l'inscription : inviter ses amis ----------
  var panneau = document.getElementById('parrain');
  function montrerParrainage(code, dejaInscrit){
    if (!panneau) { dire(OK, true); return; }
    var lien = 'https://vibbes.fr/' + (code ? '?src=liste-' + code : '');
    var texte = 'Je me suis inscrit·e sur Vibbes, l\u2019appli pour se faire des amis et sortir près de chez soi. Elle arrive à Hyères et Toulon, viens avec moi :';
    document.getElementById('parrain-titre').textContent = dejaInscrit ? 'Tu es déjà sur la liste.' : 'C\u2019est noté, tu es sur la liste.';
    var champ = document.getElementById('lien-parrain'); champ.value = lien;
    document.getElementById('p-whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(texte + ' ' + lien);
    document.getElementById('p-sms').href = 'sms:?&body=' + encodeURIComponent(texte + ' ' + lien);
    var plus = document.getElementById('p-plus');
    if (!navigator.share) plus.hidden = true;
    plus.onclick = function(){ navigator.share({ title: 'Vibbes', text: texte, url: lien }).catch(function(){}); };
    document.getElementById('copier').onclick = function(){
      var btn = this;
      var fini = function(){ btn.textContent = 'Copié !'; setTimeout(function(){ btn.textContent = 'Copier'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(lien).then(fini, function(){ champ.select(); });
      else { champ.select(); try { document.execCommand('copy'); fini(); } catch(_){} }
    };
    f.hidden = true; panneau.hidden = false;
  }

  f.addEventListener('submit', function(ev){
    ev.preventDefault();
    // Robots : champ piège rempli ou formulaire envoyé en moins de 2 secondes
    if ((piege && piege.value) || Date.now() - ouvertLe < 2000) { dire(OK, true); f.reset(); return; }
    if (envois >= 5) { dire('Trop de tentatives. Recharge la page pour réessayer.', false); return; }
    var email = e.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) { dire('Cet e-mail ne semble pas valide. Vérifie-le et réessaie.', false); e.focus(); return; }
    envois++;
    var code = nouveauCode();
    b.disabled = true; b.textContent = 'Envoi…';
    fetch(URL_API, {
      method: 'POST',
      headers: Object.assign({ 'Prefer': 'return=minimal' }, EN_TETES),
      body: JSON.stringify({ email: email, ville: v.value.trim().slice(0,80) || null, source: source || null, code: code })
    }).then(function(r){
      if (r.ok) { f.reset(); montrerParrainage(code, false); }
      else if (r.status === 409) { montrerParrainage(null, true); }
      else if (r.status === 400) { dire('Le service est très sollicité. Réessaie dans une minute.', false); }
      else { dire('L’inscription a échoué. Réessaie dans un instant.', false); }
    }).catch(function(){
      dire('Pas de connexion. Vérifie ton réseau et réessaie.', false);
    }).then(function(){ b.disabled = false; b.textContent = 'Rejoindre la liste'; });
  });

  // ---------- Compteur d'inscrits : seulement à partir de 200 (en dessous, il ferait l'effet inverse) ----------
  var compteur = document.getElementById('compteur');
  if (compteur) {
    fetch(BASE + '/rpc/waitlist_count', { method: 'POST', headers: EN_TETES, body: '{}' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(n){
        if (typeof n === 'number' && n >= 200) {
          compteur.textContent = 'Déjà ' + n.toLocaleString('fr-FR') + ' inscrits sur la liste';
          compteur.hidden = false;
        }
      }).catch(function(){});
  }
})();
