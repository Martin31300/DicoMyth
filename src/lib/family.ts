// Famille d'un personnage, lue dans TES arbres (data/*.json, toutes mythologies) : rien n'est inventé, rien n'est écrit.
// Dans l'arbre, un couple est un nœud « Union-A-B » : ses sources sont les parents, ses cibles les enfants.
// Les doublons (« Zeus » copié plusieurs fois) sont regroupés : on lit les liens de TOUTES les copies.

import { TOUS_LES_HEROS } from "../data/mythologies";

type Raw = { id: string; name: string; type?: string; targets?: (string | { target: string; relation?: string })[] };
export type Relative = { name: string; id: string };
export type Family = { parents: Relative[]; partners: Relative[]; children: Relative[] };

const heroes = TOUS_LES_HEROS as Raw[];
const canon = (s: string) => s.replace(/\s+/g, " ").trim();
const isUnion = (n: Raw) => n.type === "union";
const targetsOf = (n: Raw) => (n.targets ?? []).map((t) => (typeof t === "string" ? t : t.target));
// Un lien direct entre deux personnes est « parent -> enfant », sauf s'il est marqué dans data.json :
//   "relation": "partner" = couple ; "relation": "membre" = fait partie du groupe (Echion, un des Spartes) : ni parent ni enfant.
const relationOf = (from: Raw, to: string) =>
  (from.targets ?? []).find((t): t is { target: string; relation?: string } => typeof t !== "string" && t.target === to)?.relation;
const isPartnerLink = (from: Raw, to: string) => relationOf(from, to) === "partner";
const isMemberLink = (from: Raw, to: string) => relationOf(from, to) === "membre";

const byName = new Map(heroes.map((h) => [h.name, h]));

// Qui pointe vers qui : pour un nom de nœud, la liste des nœuds qui le ciblent.
const incoming = new Map<string, Raw[]>();
for (const h of heroes) {
  for (const t of targetsOf(h)) {
    const list = incoming.get(t) ?? [];
    list.push(h);
    incoming.set(t, list);
  }
}

// Une liste sans doublons, au nom propre, avec l'identifiant de la page à ouvrir.
function toRelatives(nodes: Raw[], selfName: string): Relative[] {
  const seen = new Set<string>([selfName]);
  const out: Relative[] = [];
  for (const n of nodes) {
    const key = canon(n.name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name: key, id: n.id });
  }
  return out;
}

export function getFamily(name: string): Family {
  const self = canon(name);
  const group = heroes.filter((h) => !isUnion(h) && canon(h.name) === self);
  const parents: Raw[] = [];
  const partners: Raw[] = [];
  const children: Raw[] = [];

  for (const node of group) {
    // Ce que ce nœud cible : une union (donc un couple, et ses enfants) ou directement un enfant.
    for (const t of targetsOf(node)) {
      const target = byName.get(t);
      if (!target) continue;
      if (isUnion(target)) {
        for (const src of incoming.get(target.name) ?? []) if (!isUnion(src)) partners.push(src);
        for (const c of targetsOf(target)) {
          const child = byName.get(c);
          if (child && !isUnion(child)) children.push(child);
        }
      } else if (isMemberLink(node, t)) {
        continue;
      } else if (isPartnerLink(node, t)) {
        partners.push(target);
      } else {
        children.push(target);
      }
    }
    // Qui cible ce nœud : une union (ses parents sont les sources de l'union) ou directement un parent.
    for (const src of incoming.get(node.name) ?? []) {
      if (isUnion(src)) {
        for (const p of incoming.get(src.name) ?? []) if (!isUnion(p)) parents.push(p);
      } else if (isMemberLink(src, node.name)) {
        continue;
      } else if (isPartnerLink(src, node.name)) {
        partners.push(src);
      } else {
        parents.push(src);
      }
    }
  }

  return {
    parents: toRelatives(parents, self),
    partners: toRelatives(partners, self),
    children: toRelatives(children, self),
  };
}
