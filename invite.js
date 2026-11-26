// Page d'invitation : https://vibbes.fr/invite?code=ABCD1234
// Affiche le code de l'ami, permet de le copier, et ouvre l'app si elle est installée (vibbes://invite?code=…).
(function(){
  var code = '';
  try { code = (new URLSearchParams(location.search).get('code') || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12).toUpperCase(); } catch(_){}
  var carte = document.getElementById('carte-code');
  if (!code || code.length < 4) { if (carte) carte.className += ' cache'; return; }

  document.getElementById('code').textContent = code;
  document.getElementById('ouvrir').setAttribute('href', 'vibbes://invite?code=' + encodeURIComponent(code));

  var copie = document.getElementById('copie');
  document.getElementById('copier').addEventListener('click', function(){
    function ok(){ copie.textContent = 'Code copié. Colle-le à l’inscription dans l’app.'; }
    function ko(){ copie.textContent = 'Note ce code : ' + code; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(ok, ko);
    else ko();
  });
})();
