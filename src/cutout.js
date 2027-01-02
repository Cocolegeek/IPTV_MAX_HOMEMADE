// Boutons du haut au téléphone : de combien ils montent avant de s'accrocher.
/**
 * `top` : leur place au repos ; `left` : bord gauche du premier bouton ; `cuts` : découpes de l'écran ({ left, right, top, bottom }, en px de la page).
 * Sans découpe au-dessus d'eux : à 14 px du bord. Caméra ou encoche de leur côté : 4 px sous elle. Toujours au moins 9 px.
 */
export function climbFor(top, left, cuts) {
  const low = (cuts || []).filter((c) => c.top < 60 && c.right > left - 4).reduce((m, c) => Math.max(m, c.bottom + 4), 0);
  return Math.max(9, Math.round(top - Math.max(14, low)));
}
