// Ancienne adresse (github.io, QR codes et liens déjà diffusés) : renvoi vers https://coachneiram.fr, même page.
// Ne pas charger sur feu-vert.html, neiram/ ni l'appli des clients : ces pages restent sur github.io.
if (/\.github\.io$/.test(location.hostname)) {
  location.replace('https://coachneiram.fr' + location.pathname + location.search + location.hash);
}
