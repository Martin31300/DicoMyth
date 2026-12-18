// Wikipédia pour la page « Auteurs » : on connaît déjà le titre EXACT de chaque article (data/auteurs.ts),
// donc pas de recherche ni de filtre « mythologie » comme dans lib/wiki.ts : on lit directement l'article.
//   - getResume(titre)  : la courte description, le résumé et l'image (API REST, très rapide)
//   - getArticle(titre) : l'article complet découpé en sections, pour « Lire la suite »
// Les réponses sont gardées 7 jours dans le navigateur. Licence des textes : CC BY-SA (on cite toujours la source).
// Un titre préfixé « en: » (ex. « en:Geryoneis ») est lu sur le Wikipédia anglais : œuvres sans article en français.

import { useEffect, useState } from "react";

export type Resume = { titre: string; cle: string; anglais: boolean; description?: string; extrait: string; image?: string; url: string };
export type Bloc = { type: "titre" | "texte"; texte: string };
export type Section = { titre: string; blocs: Bloc[] };

const PREFIXE = "dico-auteurs-v2:"; // v2 : le résumé indique sa langue
const DUREE = 7 * 24 * 3600 * 1000;

function lireCache<T>(cle: string): T | undefined {
    try {
        const brut = localStorage.getItem(PREFIXE + cle);
        if (!brut) return undefined;
        const { t, v } = JSON.parse(brut) as { t: number; v: T };
        return Date.now() - t < DUREE ? v : undefined;
    } catch {
        return undefined;
    }
}
function ecrireCache(cle: string, v: unknown) {
    try {
        localStorage.setItem(PREFIXE + cle, JSON.stringify({ t: Date.now(), v }));
    } catch {
        /* stockage plein : tant pis, on rechargera */
    }
}

// Pas plus de 4 appels à Wikipédia en même temps (les grilles demandent des dizaines d'images d'un coup).
let enCours = 0;
const fileAttente: (() => void)[] = [];
async function limite<T>(f: () => Promise<T>): Promise<T> {
    if (enCours >= 4) await new Promise<void>((ok) => fileAttente.push(ok));
    enCours++;
    try {
        return await f();
    } finally {
        enCours--;
        fileAttente.shift()?.();
    }
}

// une miniature Wikimedia « …/330px-Nom.jpg » demandée à une autre largeur (Wikimedia n'accepte que des largeurs standard)
const agrandir = (url: string, largeur: number) => url.replace(/\/((?:[a-z0-9]+-)*)\d+px-/i, (_m, p: string) => `/${p}${largeur}px-`);

const memoire = new Map<string, Promise<unknown>>();
function unique<T>(cle: string, f: () => Promise<T>): Promise<T> {
    const deja = lireCache<T>(cle);
    if (deja !== undefined) return Promise.resolve(deja);
    let p = memoire.get(cle) as Promise<T> | undefined;
    if (!p) {
        p = limite(f).then(
            (v) => (ecrireCache(cle, v), v),
            (e) => {
                memoire.delete(cle); // erreur réseau : on pourra réessayer
                throw e;
            },
        );
        memoire.set(cle, p);
    }
    return p;
}

// « en:Titre » -> Wikipédia anglais ; sinon français
const decoupe = (cle: string) => (cle.startsWith("en:") ? { lang: "en", titre: cle.slice(3) } : { lang: "fr", titre: cle });

export function getResume(cle: string): Promise<Resume> {
    return unique("r:" + cle, async () => {
        const { lang, titre } = decoupe(cle);
        const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titre.replace(/ /g, "_"))}`);
        if (!r.ok) throw new Error(`Wikipédia a répondu ${r.status}`);
        const d = await r.json();
        const vignette: string | undefined = d.thumbnail?.source;
        return {
            titre: d.title,
            cle,
            anglais: lang === "en",
            description: d.description,
            extrait: (d.extract ?? "").trim(),
            image: vignette ? agrandir(vignette, 960) : undefined,
            url: d.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(titre)}`,
        };
    });
}

// sections sans contenu à lire (références, liens…)
const IGNOREES = ["notes et références", "notes", "références", "voir aussi", "articles connexes", "bibliographie", "liens externes", "sources", "sources antiques", "sources modernes", "annexes", "galerie", "éditions", "traductions",
    "notes and references", "references", "see also", "bibliography", "further reading", "external links", "editions", "translations", "citations", "works cited", "selected editions", "editions and translations"];

export function getArticle(cle: string): Promise<Section[]> {
    return unique("a:" + cle, async () => {
        const { lang, titre } = decoupe(cle);
        const url = `https://${lang}.wikipedia.org/w/api.php` + "?action=query&format=json&origin=*&redirects=1&prop=extracts&explaintext=1&titles=" + encodeURIComponent(titre);
        const r = await fetch(url);
        if (!r.ok) throw new Error(`Wikipédia a répondu ${r.status}`);
        const d = await r.json();
        const page = Object.values(d.query.pages)[0] as { extract?: string };
        // le texte brut marque les titres avec des « = » : « == Contexte == », « === Les causes === »
        const sections: Section[] = [];
        let cur: Section | null = null;
        let saute = false;
        for (const ligne of (page.extract ?? "").split("\n")) {
            const t = ligne.match(/^(={2,6})\s*(.+?)\s*\1\s*$/);
            if (t) {
                if (t[1].length === 2) {
                    saute = IGNOREES.includes(t[2].toLowerCase());
                    cur = saute ? null : { titre: t[2], blocs: [] };
                    if (cur) sections.push(cur);
                } else if (cur) cur.blocs.push({ type: "titre", texte: t[2] });
                continue;
            }
            const texte = ligne.trim();
            if (texte && cur && !saute) cur.blocs.push({ type: "texte", texte });
        }
        return sections.filter((s) => s.blocs.some((b) => b.type === "texte"));
    });
}

// petit « hook » : donne le résumé d'un article (undefined pendant le chargement, null en cas d'erreur)
export function useResume(titre: string | undefined) {
    const [etat, setEtat] = useState<{ titre?: string; v?: Resume | null }>({});
    useEffect(() => {
        if (!titre) return;
        let vivant = true;
        getResume(titre).then(
            (v) => vivant && setEtat({ titre, v }),
            () => vivant && setEtat({ titre, v: null }),
        );
        return () => {
            vivant = false;
        };
    }, [titre]);
    return etat.titre === titre ? etat.v : undefined;
}
