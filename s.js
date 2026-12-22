// Lien de partage d'une sortie, envoyé par l'app : https://vibbes.fr/s?id=<id>
// Le bouton ouvre la sortie dans l'app (vibbes://sortie?id=…, ouverte dans Events, après inscription si besoin).
(function(){
  var id = '';
  try { id = (new URLSearchParams(location.search).get('id') || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 64); } catch(_){}
  if (id) document.getElementById('appli').setAttribute('href', 'vibbes://sortie?id=' + encodeURIComponent(id));
})();
