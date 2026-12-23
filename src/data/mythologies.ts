// Les mythologies du site : un fichier de données par arbre (même format partout).
// Pour en ajouter une : créer son fichier JSON (cartes + unions), l'ajouter ici, puis classer ses cartes dans lib/familles.ts.
// Les noms de cartes doivent être uniques d'une mythologie à l'autre : la famille d'une fiche se lit par le nom.

import grecque from "./grecque.json";
import nordique from "./nordique.json";
import egyptienne from "./egyptienne.json";

export type MythoCle = "grecque" | "nordique" | "egyptienne";

// une carte ou une union, telle qu'écrite dans les fichiers JSON
export type HeroBrut = {
    id: string;
    name: string;
    type?: string;
    x?: number;
    y?: number;
    targets?: (string | { target: string; sourceHandle?: string; targetHandle?: string; relation?: string })[];
    image?: string;
    imageProfil?: string;
    description?: string;
    descriptionCard?: string;
};

// titre au-dessus d'un arbre (x = centre du titre, y = au-dessus de la 1re rangée)
export type Titre = { name: string; x: number; y: number };

// Schéma des mondes (arbre nordique : Yggdrasil et les neuf mondes). Ce ne sont pas des personnages : pas de fiche.
// x, y = coin en haut à gauche ; w, h = taille. forme : cercle (un monde), maison (un lieu), etiquette (un simple texte).
export type Monde = { id: string; name: string; description: string; couleur: string; forme: string; x: number; y: number; w: number; h: number };
// style : axe (trait de l'arbre), bifrost (le pont arc-en-ciel), fleche (lieu -> monde)
export type LienMonde = { source: string; sourceHandle: string; target: string; targetHandle: string; label: string; style: string };

// Titres de l'arbre grec. Si tu déplaces un arbre dans grecque.json, déplace son titre ici.
const TITRES_GRECS: Titre[] = [
    { name: "Maison royale de Thèbes et des Atrides", x: -5871, y: -120 },
    { name: "Maison des Atrides", x: -4554, y: 1150 },
    { name: "Descendance de Prométhée", x: -2854, y: -120 },
    { name: "La Maison de Troie", x: -7588, y: -120 },
    { name: "La Maison d'Athènes", x: -8732, y: -120 },
];

export const MYTHOLOGIES: { cle: MythoCle; label: string; heroes: HeroBrut[]; titres: Titre[]; mondes?: Monde[]; liensMondes?: LienMonde[] }[] = [
    { cle: "grecque", label: "Grecque", heroes: grecque.heroes as unknown as HeroBrut[], titres: TITRES_GRECS },
    {
        cle: "nordique", label: "Nordique", heroes: nordique.heroes as HeroBrut[], titres: nordique.titres,
        mondes: nordique.mondes, liensMondes: nordique.liensMondes,
    },
    { cle: "egyptienne", label: "Égyptienne", heroes: egyptienne.heroes as HeroBrut[], titres: egyptienne.titres },
];

export const mythologie = (cle: string | undefined) => MYTHOLOGIES.find((m) => m.cle === cle);

// toutes les cartes de toutes les mythologies (fiches, familles, dictionnaire)
export const TOUS_LES_HEROS: HeroBrut[] = MYTHOLOGIES.flatMap((m) => m.heroes);

// mythologie d'une carte, par son identifiant (nordiques : « n… », égyptiens : « e… »)
const MYTHO_PAR_ID = new Map<string, MythoCle>();
for (const m of MYTHOLOGIES) for (const h of m.heroes) MYTHO_PAR_ID.set(h.id, m.cle);
export const mythoDeId = (id: string): MythoCle => MYTHO_PAR_ID.get(id) ?? "grecque";
