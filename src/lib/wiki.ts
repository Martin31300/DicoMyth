// Récupération automatique de la fiche d'un héros / dieu depuis Wikipédia.
// Aucune dépendance : de simples fetch sur l'API REST de Wikipédia (mise en cache par Wikimedia, sans la limite
// stricte de l'API "action"). Rien n'est écrit dans data.json : on LIT seulement.

import overrides from "../wikiOverrides.json";

// ---------- Types ----------
export type WikiBlock = { kind: "title" | "text"; text: string; level?: number };
export type WikiImage = { url: string; caption: string; page: string };
export type WikiSection = { title: string; blocks: WikiBlock[]; image?: WikiImage };

export type WikiProfile = {
  title: string;        // titre de l'article trouvé
  lang: "fr" | "en";    // langue de l'article (en = repli si le français n'existe pas)
  url: string;          // adresse de l'article (source à citer : licence CC BY-SA)
  description?: string; // courte description Wikipédia, ex : « déesse grecque »
  intro: string[];      // paragraphes de l'introduction
  introImage?: WikiImage;
  sections: WikiSection[];
  leadImage?: string;   // image principale (bandeau en haut)
};

// Pour forcer un article précis quand la recherche automatique se trompe ou ne trouve pas :
// il suffit d'ajouter une ligne dans src/wikiOverrides.json, par ex. { "Hélène": { "title": "Hélène de Troie" } }
type Override = { title?: string; lang?: "fr" | "en" };
const OVERRIDES = overrides as Record<string, Override>;

// ---------- Clé canonique ----------
// Dans l'arbre, les doublons sont faits avec des espaces ("  Zeus  ") : on les retire,
// donc toutes les copies d'un même nom pointent vers la même fiche.
export function canonicalName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

// ---------- Réglages par langue ----------
const LANGS = {
  fr: {
    suffixes: [" (mythologie)", " (mythologie grecque)", " (mythologie romaine)", " (mythologie nordique)", " (mythologie égyptienne)"],
    // Sécurité : l'article doit parler de mythologie (description courte ou début du texte).
    // On préfère « pas de fiche » à la fiche d'un homonyme (ex : « Python » le langage).
    mythRegex: /mytholog|divinité|divinis|déesse|dieu |dieux|titan|nymphe|héros|héroïne|légend|argonaute|monstre|créature|personnage (grec|de la)/i, // « divinisé » : Imhotep, Amenhotep…
    ignored: [
      "notes et références", "notes", "références", "voir aussi", "articles connexes", "bibliographie",
      "liens externes", "sources", "sources antiques", "sources modernes", "annexes", "galerie",
    ],
  },
  en: {
    suffixes: [" (mythology)", " (Greek mythology)", " (Norse mythology)", " (Egyptian mythology)"],
    mythRegex: /mytholog|\bgods?\b|goddess|deity|deif|religion|titan|nymph|hero|demigod|legendary|monster|creature/i, // religion / deified : dieux égyptiens
    ignored: [
      "notes", "references", "see also", "external links", "sources", "bibliography",
      "further reading", "footnotes", "gallery", "citations", "ancient sources", "modern sources",
    ],
  },
} as const;

// ---------- Cache (7 jours) : évite de rappeler Wikipédia à chaque visite ----------
const CACHE_PREFIX = "dico-wiki-v6:";
const CACHE_MS = 7 * 24 * 3600 * 1000;
const memory = new Map<string, Promise<WikiProfile | null>>();

function readCache(key: string): WikiProfile | null | undefined {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return undefined;
    const { t, v } = JSON.parse(raw) as { t: number; v: WikiProfile | null };
    // Un « introuvable » ne reste que 10 minutes en cache (pour prendre en compte tes corrections tout de suite).
    return Date.now() - t < (v === null ? 10 * 60 * 1000 : CACHE_MS) ? v : undefined;
  } catch {
    return undefined;
  }
}
function writeCache(key: string, v: WikiProfile | null) {
  const value = JSON.stringify({ t: Date.now(), v });
  try {
    localStorage.setItem(CACHE_PREFIX + key, value);
  } catch {
    // Stockage plein : on supprime les fiches en cache les plus anciennes, puis on réessaie une fois.
    try {
      const mine = Object.keys(localStorage)
        .filter((k) => k.startsWith(CACHE_PREFIX))
        .map((k) => ({ k, t: (JSON.parse(localStorage.getItem(k) ?? "{}") as { t?: number }).t ?? 0 }))
        .sort((a, b) => a.t - b.t);
      for (const { k } of mine.slice(0, Math.max(5, Math.ceil(mine.length / 2)))) localStorage.removeItem(k);
      localStorage.setItem(CACHE_PREFIX + key, value);
    } catch {
      /* toujours impossible : tant pis, la fiche sera simplement redemandée la prochaine fois */
    }
  }
}

// ---------- Appels à l'API REST ----------
// fetch avec patience : si Wikipédia répond 429 (trop de requêtes), on attend le délai qu'elle indique
// (au plus 15 s) puis on réessaie, jusqu'à 3 fois.
async function politeFetch(url: string): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url);
    if (res.status !== 429 || attempt >= 3) return res;
    const wait = Math.min(Number(res.headers.get("retry-after")) || 2 * (attempt + 1), 15);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
}

const wikiPath = (title: string) => encodeURIComponent(title.replace(/ /g, "_"));

type Summary = {
  type: string;
  title: string;
  description?: string;
  extract?: string;
  thumbnail?: { source: string; width?: number };
  originalimage?: { source: string; width?: number };
  titles?: { canonical: string };
  content_urls?: { desktop?: { page?: string } };
};

// Résumé d'un article, ou null s'il n'existe pas (404).
async function fetchSummary(lang: "fr" | "en", title: string): Promise<Summary | null> {
  const res = await politeFetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${wikiPath(title)}?redirect=true`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Wikipédia a répondu ${res.status}`);
  return res.json();
}

// Wikimedia n'accepte que des largeurs standard (… 330, 500, 960, 1280, 1920 …) : toute autre valeur donne une erreur 400.
// Agrandit une miniature Wikimedia : "/330px-Nom.jpg" -> "/1280px-Nom.jpg" (même logique que sur le site frise).
function resizeThumb(url: string, width: number): string {
  return url.replace(/\/((?:[a-z0-9]+-)*)\d+px-/i, (_m, prefix: string) => `/${prefix}${width}px-`);
}

// Variantes d'un nom de l'arbre : tel quel, puis sans article (« Les Grées » -> « Grées »), puis au singulier
// (« Néréides » -> « Néréide »), chacune avec les suffixes « (mythologie) »... Toujours validées ensuite.
function candidatesFor(lang: "fr" | "en", name: string): string[] {
  const noArticle = name.replace(/^(les?|la|l'|the)\s*/i, "");
  const base = noArticle.charAt(0).toUpperCase() + noArticle.slice(1);
  const bases = [name, base];
  if (/[sx]$/i.test(base) && base.length > 4) bases.push(base.slice(0, -1)); // singulier
  const out: string[] = [];
  for (const b of bases) out.push(b, ...LANGS[lang].suffixes.map((suffix) => b + suffix));
  return [...new Set(out)];
}

// Repli : l'adresse de l'image d'ORIGINE à partir de celle d'une miniature. Si la miniature ne se charge pas
// (service de miniatures saturé, taille refusée), la page affiche l'original au lieu d'une image cassée.
export function originalOf(url: string): string | undefined {
  const m = url.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/(wikipedia\/[^/]+)\/thumb\/([0-9a-f]\/[0-9a-f]{2}\/[^/?#]+)\/[^/?#]+/i);
  return m ? `https://upload.wikimedia.org/${m[1]}/${m[2]}` : undefined;
}

// Choisit la plus grande largeur standard qui ne dépasse NI la largeur voulue NI celle de l'image d'origine
// (Wikimedia refuse d'agrandir : une miniature plus large que l'original donne une erreur).
// Image plus étroite que 330 px : on garde l'adresse telle quelle.
const STEPS = [1280, 960, 500, 330];
function fitThumb(url: string, wanted: number, originalWidth?: number): string {
  const limit = Math.min(wanted, originalWidth ?? wanted);
  const step = STEPS.find((s) => s <= limit);
  return step ? resizeThumb(url, step) : url;
}

// Teste les titres candidats UN PAR UN (la REST est rapide et non bridée) et garde le premier qui est
// vraiment de la mythologie : ni page d'homonymie, ni homonyme hors sujet.
async function resolve(lang: "fr" | "en", candidates: string[]): Promise<Summary | null> {
  const rx = LANGS[lang].mythRegex;
  // Pages qui ne sont PAS une fiche de personnage : listes, pages d'homonymie déguisées, noms propres génériques.
  const notAProfile = /referred to by the same term|name list|^list of|set of|set index|name of (several|figures)|several|two characters|prénom|patronyme|homonym/i;
  const found: Summary[] = [];
  for (const candidate of candidates) {
    const s = await fetchSummary(lang, candidate);
    if (!s || s.type !== "standard") continue; // introuvable ou page d'homonymie : on refuse
    if (notAProfile.test(s.description ?? "")) continue;
    found.push(s);
  }
  // 1re passe : la description courte (« déesse grecque ») dit clairement que c'est de la mythologie.
  const byDescription = found.find((s) => rx.test(s.description ?? ""));
  if (byDescription) return byDescription;
  // 2e passe : à défaut, le tout début du texte doit en parler.
  return found.find((s) => rx.test((s.extract ?? "").slice(0, 300))) ?? null; // sinon : on n'invente rien
}

// ---------- Lecture de l'article complet (HTML) ----------
const REMOVE = [
  "style", "link", "script", "table", ".bandeau-container", ".hatnote", ".homonymie", ".navbox", ".mw-editsection",
  "sup.mw-ref", ".mw-ref", ".reference", ".references", ".mw-references-wrap", "ul.gallery", ".gallery", "math",
].join(",");

// Retire aussi le bouton audio de Wikipédia (« Écouter ⓘ », « Listen ») qui se glisse dans le texte.
const clean = (s: string) =>
  s.replace(/(?<!\p{L})(?:Écouter|Ecouter|Listen)(?!\p{L})\s*[\u24D8\u2139]?/gu, " ").replace(/\s+/g, " ").replace(/\s+([,.;)])/g, "$1").trim();

function extractImage(fig: Element, lang: string): WikiImage | null {
  const img = fig.querySelector("img");
  const src = img?.getAttribute("src");
  if (!img || !src) return null;
  if (img.getAttribute("data-file-type") !== "bitmap") return null; // pas de SVG, audio, vidéo
  if (Number(img.getAttribute("data-file-width") ?? 0) < 200) return null; // trop petite
  const link = fig.querySelector("a.mw-file-description")?.getAttribute("href"); // "./Fichier:Nom.jpg"
  const url = fitThumb(src.startsWith("//") ? `https:${src}` : src, 960, Number(img.getAttribute("data-file-width") ?? 0) || undefined);
  return {
    url,
    caption: clean(fig.querySelector("figcaption")?.textContent ?? ""),
    page: link ? `https://${lang}.wikipedia.org/wiki/${link.replace("./", "")}` : url,
  };
}

async function fetchArticle(lang: "fr" | "en", title: string, leadFile?: string) {
  const res = await politeFetch(`https://${lang}.wikipedia.org/api/rest_v1/page/html/${wikiPath(title)}`);
  if (!res.ok) throw new Error(`Wikipédia a répondu ${res.status}`);
  const doc = new DOMParser().parseFromString(await res.text(), "text/html");

  const ignored: readonly string[] = LANGS[lang].ignored;
  const intro: string[] = [];
  let introImage: WikiImage | undefined;
  const sections: WikiSection[] = [];
  let current: WikiSection | null = null;
  let skipLevel = 0; // > 0 pendant une section ignorée (références...) : tout ce qui est dedans est sauté

  const takeImage = (fig: Element) => {
    const image = extractImage(fig, lang);
    if (!image) return;
    if (leadFile && decodeURIComponent(image.url).includes(leadFile)) return; // déjà utilisée en bandeau
    if (current) {
      if (!current.image) current.image = image;
    } else if (!introImage) {
      introImage = image;
    }
  };

  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      const tag = child.tagName;
      if (tag === "SECTION") {
        walk(child);
      } else if (/^H[2-6]$/.test(tag)) {
        const level = Number(tag[1]);
        const text = clean(child.textContent ?? "");
        if (level === 2) {
          skipLevel = ignored.includes(text.toLowerCase()) ? 2 : 0;
          current = skipLevel ? null : { title: text, blocks: [] };
          if (current) sections.push(current);
        } else if (current && !skipLevel) {
          current.blocks.push({ kind: "title", text, level });
        }
      } else if (skipLevel) {
        continue;
      } else if (tag === "FIGURE") {
        takeImage(child);
      } else if (tag === "P" || tag === "UL" || tag === "OL") {
        const texts =
          tag === "P"
            ? [clean(child.textContent ?? "")]
            : Array.from(child.querySelectorAll(":scope > li")).map((li) => "• " + clean(li.textContent ?? ""));
        for (const text of texts) {
          if (text.length < 2) continue;
          if (current) current.blocks.push({ kind: "text", text });
          else intro.push(text);
        }
      }
    }
  };

  // On supprime le bruit (modèles, notes, tableaux...) puis on lit le texte et les figures dans l'ordre du document.
  doc.querySelectorAll(REMOVE).forEach((n) => n.remove());
  walk(doc.body);

  return {
    intro,
    introImage,
    sections: sections.filter((s) => s.blocks.some((b) => b.kind === "text")),
  };
}

async function load(name: string): Promise<WikiProfile | null> {
  const cleanName = canonicalName(name);
  const override = OVERRIDES[cleanName];
  const langs: ("fr" | "en")[] = override?.lang ? [override.lang] : ["fr", "en"];

  for (const lang of langs) {
    const candidates = override?.title ? [override.title] : candidatesFor(lang, cleanName);
    const summary = await resolve(lang, candidates);
    if (!summary) continue;

    const title = summary.titles?.canonical ?? summary.title;
    const thumb = summary.thumbnail?.source;
    const leadFile = thumb ? decodeURIComponent(thumb).split("/").slice(-2)[0] : undefined; // "Nom.jpg"
    const article = await fetchArticle(lang, title, leadFile);
    if (article.intro.length === 0 && article.sections.length === 0) continue;

    return {
      title: summary.title,
      lang,
      url: summary.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${wikiPath(title)}`,
      description: summary.description,
      intro: article.intro,
      introImage: article.introImage,
      sections: article.sections,
      leadImage: thumb ? fitThumb(thumb, 1280, summary.originalimage?.width) : undefined,
    };
  }
  return null; // introuvable : on n'invente rien
}

// Point d'entrée : une seule requête par nom, même si la page est ouverte plusieurs fois.
export function getWikiProfile(name: string): Promise<WikiProfile | null> {
  const key = canonicalName(name);
  const cached = readCache(key);
  if (cached !== undefined) return Promise.resolve(cached);
  let p = memory.get(key);
  if (!p) {
    p = load(name)
      .then((v) => {
        writeCache(key, v);
        return v;
      })
      .catch((e) => {
        memory.delete(key); // erreur réseau : on pourra réessayer, et on ne met rien en cache
        throw e;
      });
    memory.set(key, p);
  }
  return p;
}
