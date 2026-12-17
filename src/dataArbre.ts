import heroesData from './data.json';

const heroes = heroesData.heroes;

const heroNodes = heroes.map(h => ({
    id: h.name,
    position: { x: h.x, y: h.y },
    data: { ...h, heroId: h.id },
    type: h.type === 'union' ? 'union' : 'custom',

}));

// Titres au-dessus des arbres de gauche (x = centre du titre, y = au-dessus de la 1re rangée).
// Si tu déplaces un arbre dans data.json, déplace son titre ici.
const titres = [
    { name: 'Maison royale de Thèbes et des Atrides', x: -5871, y: -120 },
    { name: 'Maison des Atrides', x: -4554, y: 1150 },
    { name: 'Descendance de Prométhée', x: -2854, y: -120 },
    { name: 'La Maison de Troie', x: -7588, y: -120 },
    { name: "La Maison d'Athènes", x: -8732, y: -120 },
].map(t => ({
    id: `Titre-${t.name}`,
    position: { x: t.x - 450, y: t.y },
    data: { name: t.name },
    type: 'titre',
    draggable: false,
    selectable: false,
    focusable: false,
}));

export const arbreNodes = [...heroNodes, ...titres];

export const arbreEdges = heroes.flatMap(h =>
    (h.targets || []).map(t => {
      const targetObj = typeof t === 'string' ? { target: t } : t;
  
      return {
        id: `e${h.name}-${targetObj.target}`,
        source: h.name,
        target: targetObj.target,
        type: 'smoothstep',
        sourceHandle: 'sourceHandle' in targetObj ? targetObj.sourceHandle : 'bottom',
        targetHandle: 'targetHandle' in targetObj ? targetObj.targetHandle : 'top',
      };
    })
  );
  