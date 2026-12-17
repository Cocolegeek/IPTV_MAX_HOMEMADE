// Version affichée : « 2.k » (VITE_VERSION, fournie par la construction) ; le numéro interne VITE_BUILD ne sert qu'à comparer.
const build = Number(import.meta.env.VITE_BUILD) || 0;
export const versionLabel = () => (import.meta.env.VITE_VERSION ? String(import.meta.env.VITE_VERSION) : build ? '1.0.' + build : 'locale');
// Étiquette de release ou version d'application (« v2.3.412 », « 2.3.412 », « v1.0.306 ») -> texte affiché (« 2.3 », « 1.0.306 »).
export const showVersion = (v) => {
  const p = String(v || '').replace(/^v/, '').split('.');
  return p[0] === '1' ? '1.0.' + p[p.length - 1] : p.slice(0, 2).join('.');
};
