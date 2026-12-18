// Réduit les images des cartes de l'arbre.
// Les cartes s'affichent en 160×120 px, mais beaucoup d'images de data.json sont des ORIGINAUX de plusieurs Mo
// (jusqu'à 8 Mo) : le navigateur doit les télécharger et les décoder en entier, d'où le lag quand on déplace l'arbre.
// Wikimedia sait fournir la même image en plus petit : on demande simplement cette version réduite.
// data.json n'est PAS modifié : la conversion se fait à l'affichage, et les autres sites sont laissés tels quels.

// Largeur demandée par défaut. Wikimedia n'accepte que des largeurs standard (120, 250, 330, 500, 960, 1280...),
// sinon erreur 400. 500 px = net même en zoomant, pour ~30-60 Ko par image au lieu de plusieurs Mo.
// L'arbre demande une largeur selon le zoom (voir LARGEURS_ZOOM dans CardArbre.tsx) : petite de loin, grande de près.
const CARD_WIDTH = 500;

const WIKIMEDIA = "https://upload.wikimedia.org/wikipedia/";

// Personnage sans photo : dans data.json on écrit "image": "casque" (ou on laisse vide) et on affiche le casque spartiate
// déjà utilisé par les autres cases. Pour le changer, modifie simplement DEFAULT_IMAGE.
export const DEFAULT_IMAGE =
  "https://st3.depositphotos.com/31915596/33378/v/450/depositphotos_333784118-stock-illustration-spartan-logo-design-vector-template.jpg";
export const NO_PHOTO = "casque";
export const hasPhoto = (url: string | undefined): url is string => !!url && url.trim() !== NO_PHOTO;

export function cardThumb(url: string | undefined, width: number = CARD_WIDTH): string | undefined {
  if (!hasPhoto(url)) return DEFAULT_IMAGE; // vide ou "casque" : image par défaut
  // Pas d'image (vide) : on ne met pas d'attribut src du tout. Un src="" ferait retélécharger la page entière.
  if (!url) return undefined;
  // Adresses copiées depuis Wikipédia : « ?utm_source=… » à la fin et/ou hôte « thumb.wikimedia.org ». Sans ce
  // nettoyage, la moitié des images échappait à la réduction (l'original de plusieurs Mo était chargé).
  if (/^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\//.test(url)) {
    url = url.split("?")[0].replace("https://thumb.wikimedia.org/", "https://upload.wikimedia.org/");
  }
  if (!url.startsWith(WIKIMEDIA)) return url; // autre site : inchangé

  // Cas 1 : c'est déjà une miniature ".../thumb/a/ab/Nom.jpg/800px-Nom.jpg" -> on ne fait que changer la largeur,
  // et seulement si elle est plus grande que celle voulue.
  const thumb = url.match(/^(.*\/)(\d+)px-([^/]+)$/);
  if (url.includes("/thumb/") && thumb) {
    return Number(thumb[2]) > width ? `${thumb[1]}${width}px-${thumb[3]}` : url;
  }

  // Cas 2 : l'original ".../commons/2/20/Nom.jpg" -> ".../commons/thumb/2/20/Nom.jpg/500px-Nom.jpg".
  const m = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/[^/]+)\/([0-9a-f]\/[0-9a-f]{2})\/([^/?#]+)$/i);
  if (!m) return url;
  const [, base, hash, file] = m;
  const ext = file.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "webp"].includes(ext)) return `${base}/thumb/${hash}/${file}/${width}px-${file}`;
  if (ext === "svg") return `${base}/thumb/${hash}/${file}/${width}px-${file}.png`; // un SVG est converti en PNG
  return url; // gif, tif, pdf... : on ne s'y risque pas, l'image reste telle quelle
}
