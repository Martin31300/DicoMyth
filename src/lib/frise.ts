// Outils de mise en page de la frise, repris du dépôt « frise » (lib/cluster.ts et lib/layout.ts).
//   - layoutLevel : regroupe les œuvres trop serrées (titre sur 1 ligne → 2 lignes → bulle avec un nombre)
//   - assignRows  : range les bandes des auteurs sur des étages sans qu'elles se touchent

const CHAR_WIDTH = 7; // environ 7 pixels par lettre
const GAP = 6;        // espace minimal entre deux voisins

// ---------- Œuvres : 1 ligne, 2 lignes ou bulle ----------
export type Noeud<T> = {
    membres: T[];      // 1 = œuvre seule, 2 ou plus = bulle
    x: number;
    sommeX: number;    // somme des positions des membres (la bulle se place au milieu d'eux)
    lignes: string[];  // le titre sur 1 ou 2 lignes (vide pour une bulle)
    gauche: number;
    droite: number;
    rayon: number;
};

// « Bataille de Pharsale » → ["Bataille", "de Pharsale"] (coupe qui rend la ligne la plus longue la plus courte)
export function couperTitre(titre: string): string[] {
    const mots = titre.split(" ");
    if (mots.length < 2) return [titre];
    let meilleur = [titre];
    let longueur = titre.length;
    for (let i = 1; i < mots.length; i++) {
        const a = mots.slice(0, i).join(" ");
        const b = mots.slice(i).join(" ");
        const l = Math.max(a.length, b.length);
        if (l < longueur) {
            meilleur = [a, b];
            longueur = l;
        }
    }
    return meilleur;
}

export function noeudSeul<T>(membre: T, titre: string, importance: number, x: number, deuxLignes: boolean): Noeud<T> {
    const lignes = deuxLignes ? couperTitre(titre) : [titre];
    const largeur = Math.max(...lignes.map((l) => l.length)) * CHAR_WIDTH;
    const rayon = 4 + importance;
    const demi = Math.max(largeur, 2 * rayon) / 2;
    return { membres: [membre], x, sommeX: x, lignes, gauche: x - demi, droite: x + demi, rayon };
}

// une bulle grossit avec le nombre de membres, jusqu'à 14 px (deux niveaux sont à 36 px : jamais de chevauchement)
function bulle<T>(membres: T[], sommeX: number): Noeud<T> {
    const x = sommeX / membres.length;
    const rayon = Math.min(9 + membres.length * 0.5, 14);
    return { membres, x, sommeX, lignes: [], gauche: x - rayon, droite: x + rayon, rayon };
}

const touche = <T,>(a: Noeud<T>, b: Noeud<T>) => a.droite + GAP > b.gauche && b.droite + GAP > a.gauche;

// reçoit les œuvres d'UN niveau d'importance (même hauteur) et renvoie ce qu'il faut dessiner
export function layoutLevel<T>(entrees: { membre: T; titre: string; importance: number; x: number }[]): Noeud<T>[] {
    const tries = [...entrees].sort((a, b) => a.x - b.x);
    const uneLigne = tries.map((e) => noeudSeul(e.membre, e.titre, e.importance, e.x, false));
    // 1. ceux qui touchent un voisin passent sur deux lignes
    let noeuds = uneLigne.map((n, i) => {
        const gene = (i > 0 && touche(uneLigne[i - 1], n)) || (i < uneLigne.length - 1 && touche(n, uneLigne[i + 1]));
        const e = tries[i];
        return gene ? noeudSeul(e.membre, e.titre, e.importance, e.x, true) : n;
    });
    // 2. tant que deux voisins se touchent encore, on les fusionne en une bulle
    for (;;) {
        noeuds.sort((a, b) => a.x - b.x);
        const i = noeuds.findIndex((n, k) => k > 0 && touche(noeuds[k - 1], n));
        if (i === -1) return noeuds;
        const a = noeuds[i - 1];
        const b = noeuds[i];
        noeuds = [...noeuds.slice(0, i - 1), bulle([...a.membres, ...b.membres], a.sommeX + b.sommeX), ...noeuds.slice(i + 1)];
    }
}

// ---------- Auteurs : étages des bandes ----------
export type Boite = { gauche: number; droite: number; priorite: number };

// « premier étage libre » : les plus importants d'abord (étages du bas), puis de gauche à droite
export function assignRows(boites: Boite[], gap = 6): number[] {
    const etages: Boite[][] = [];
    const res = new Array<number>(boites.length);
    const ordre = boites.map((_, i) => i).sort((a, b) => boites[b].priorite - boites[a].priorite || boites[a].gauche - boites[b].gauche);
    for (const i of ordre) {
        const b = boites[i];
        let e = etages.findIndex((pose) => pose.every((o) => b.gauche >= o.droite + gap || b.droite + gap <= o.gauche));
        if (e === -1) {
            e = etages.length;
            etages.push([]);
        }
        etages[e].push(b);
        res[i] = e;
    }
    return res;
}
