// Lien / QR code de la page d'un organisateur, envoyé par l'app : https://vibbes.fr/o?u=<pseudo>
// Le bouton ouvre sa page dans l'app (vibbes://organizer?u=…, ouverte dans Events une fois connecté).
(function(){
  var u = '';
  try { u = (new URLSearchParams(location.search).get('u') || '').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 40); } catch(_){}
  if (u) document.getElementById('appli').setAttribute('href', 'vibbes://organizer?u=' + encodeURIComponent(u));
})();
