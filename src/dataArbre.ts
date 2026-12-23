import { mythologie, type HeroBrut, type MythoCle } from './data/mythologies';

// Nœuds et liens d'UN arbre (une mythologie). Calculés une seule fois par mythologie, puis gardés.
const cache = new Map<MythoCle, ReturnType<typeof construire>>();
export function arbreDe(cle: MythoCle) {
    if (!cache.has(cle)) cache.set(cle, construire(cle));
    return cache.get(cle)!;
}

const cible = (t: unknown) => (typeof t === 'string' ? t : (t as { target: string }).target);

function construire(cle: MythoCle) {
const { heroes, titres: titresBruts } = mythologie(cle)!;

// Nom affiché d'une union (bulle au clic) : ses deux parents, de gauche à droite.
// On ne lit pas le nom technique (« Union-Cyrène-Appolon ») : il contient des fautes et des espaces.
const parNom = new Map(heroes.map(h => [h.name, h]));
// parents = cartes dont le lien VA vers l'union (par n'importe quel côté), sauf ses enfants (cartes que l'union désigne :
// Arion, Ploutos…). S'il n'y a pas exactement deux parents, on lit le nom de l'union (« Union-Perséphone-Zeus »).
const parents = new Map<string, HeroBrut[]>();
for (const h of heroes) {
    if (h.type === 'union') continue;
    for (const t of h.targets || []) {
        const union = parNom.get(cible(t));
        if (union?.type === 'union') parents.set(union.name, [...(parents.get(union.name) ?? []), h]);
    }
}
function nomUnion(name: string): string {
    const enfants = new Set((parNom.get(name)?.targets ?? []).map(cible));
    const p = (parents.get(name) ?? []).filter(c => !enfants.has(c.name));
    const cartes = (p.length === 2 ? p : []).sort((a, b) => (a.x ?? 0) - (b.x ?? 0));
    const noms = cartes.map(c => c.name.replace(/\s+/g, ' ').trim());
    if (noms.length >= 2) return noms.join(' & ');
    // une seule carte reliée (ex. Œdipe à Thèbes) : on se rabat sur le nom technique
    return name.replace(/^Union-/, '').replace(/[.\s]+$/, '').split('-').map(s => s.trim()).join(' & ');
}

const heroNodes = heroes.map(h => ({
    id: h.name,
    position: { x: h.x, y: h.y },
    data: { ...h, heroId: h.id, ...(h.type === 'union' ? { couple: nomUnion(h.name) } : {}) },
    type: h.type === 'union' ? 'union' : 'custom',

}));

// Titres au-dessus des arbres (voir data/mythologies.ts pour les titres grecs, nordique.json pour les nordiques).
const titres = titresBruts.map(t => ({
    id: `Titre-${t.name}`,
    position: { x: t.x - 450, y: t.y },
    data: { name: t.name },
    type: 'titre',
    draggable: false,
    selectable: false,
    focusable: false,
}));

const arbreNodes = [...heroNodes, ...titres];

const arbreEdges = heroes.flatMap(h =>
    (h.targets || []).map(t => {
      const targetObj = typeof t === 'string' ? { target: t } : t;
  
      const sourceHandle = 'sourceHandle' in targetObj ? targetObj.sourceHandle : 'bottom';
      const targetHandle = 'targetHandle' in targetObj ? targetObj.targetHandle : 'top';
      // Lien de couple (sortie/entrée par un côté) : la carte et l'union sont très proches (15 à 40 px). Avec l'écart
      // par défaut (20 px de chaque côté) le trait n'a pas la place de tourner et fait des « nœuds » ; on le réduit.
      const lienCouple = sourceHandle === 'left' || sourceHandle === 'right' || targetHandle === 'left' || targetHandle === 'right';

      return {
        id: `e${h.name}-${targetObj.target}`,
        source: h.name,
        target: targetObj.target,
        type: 'lien', // LienEdge : smoothstep + effet de survol (voir Components/LienEdge.tsx)
        sourceHandle,
        targetHandle,
        ...(lienCouple ? { data: { offset: 4, borderRadius: 4 } } : {}),
      };
    })
  );

return { arbreNodes, arbreEdges };
}
