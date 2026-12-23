// Entrées du dictionnaire : UNE carte par personnage.
// Dans l'arbre (data.json), un personnage peut être copié plusieurs fois (« Zeus » x9) ; ces copies ont la même fiche.
// Ici on les regroupe (même règle que family.ts : noms sans espaces superflus), on choisit la copie la mieux
// renseignée (photo, sous-titre) pour l'affichage, et on prépare le tri par lettre et la recherche sans accents.

import { MYTHOLOGIES, type MythoCle } from "../data/mythologies";
import { hasPhoto } from "./thumb";
import { AUTEURS, OEUVRES, auteurParId, formatAnnee, formatPeriode, ROLE_LABELS } from "../data/auteurs";

type Raw = { id: string; name: string; type?: string; image?: string; descriptionCard?: string };

export type Entree = {
    id: string;            // page à ouvrir (n'importe quelle copie mène à la même fiche)
    nom: string;           // nom complet, espaces nettoyés
    titre: string;         // nom sans la précision entre parenthèses : « Hippolyte »
    precision: string;     // la précision seule : « fils de Thésée » (vide s'il n'y en a pas)
    sousTitre: string;     // « Dieu de la mer »…
    image: string;
    copies: number;        // combien de fois le personnage apparaît dans l'arbre
    categories: string[];  // clés de CATEGORIES (déduites du sous-titre, voir plus bas) ; [] = « Autres »
    lettre: string;        // A–Z, ou « # » pour les noms qui ne commencent pas par une lettre
    cleRecherche: string;  // texte en minuscules sans accents, pour la recherche (le nom seulement : « héros » dans un sous-titre ne doit pas remonter pour « eros »)
    sorte: "personnage" | "auteur" | "oeuvre"; // les auteurs et œuvres viennent de data/auteurs.ts (page Auteurs)
    lien: string;          // page ouverte au clic
    wiki?: string;         // auteurs et œuvres : article Wikipédia d'où vient l'image
    mytho?: MythoCle;      // personnages : mythologie de l'arbre d'où vient la carte
};

// Catégories pour les filtres. data.json n'a pas de champ « catégorie » : on les DÉDUIT des mots du sous-titre
// (« Dieu de la mer » -> dieux). Un personnage peut être dans plusieurs (« Roi et héros »), ou aucune (-> « Autres »).
// Pour ajuster le classement, il suffit de changer les mots-clés ci-dessous (écrits sans accents, en minuscules).
export const CATEGORIES: { cle: string; label: string; mots: string[] }[] = [
    { cle: "dieux", label: "Dieux & déesses", mots: ["dieu", "deesse", "divinite", "personnification", "primordial", "primordiale", "vent", "tempete", "foudre", "tonnerre", "neige", "vague", "aurore", "nuit", "lune", "soleil", "mer", "fleuve", "constellation", "potamoi", "force", "medecine", "divinites", "tromperie", "automne", "justice", "paix", "poesie", "musique", "histoire", "eloquence", "discorde", "vieillesse", "jeunesse", "rosee", "violence", "lumiere", "etoile", "etoiles", "heure", "amour", "vengeance", "reflechit"] },
    { cle: "titans", label: "Titans & géants", mots: ["titan", "titanide", "geant", "geante", "geants", "cyclope", "cyclopes", "hecatonchire", "hecatonchires"] },
    { cle: "nymphes", label: "Nymphes", mots: ["nymphe", "nymphes", "oceanide", "nereide", "naiade", "pleiade", "hesperide", "dryade", "muse", "muses"] },
    { cle: "rois", label: "Rois & reines", mots: ["roi", "reine", "prince", "princesse", "fondateur", "fondatrice", "souverain", "tyran", "epouse", "epoux"] },
    { cle: "heros", label: "Héros & mortels", mots: ["heros", "heroine", "argonaute", "devin", "devine", "magicienne", "magicien", "pretresse", "pretre", "guerrier", "chasseur", "chasseresse", "passeur", "forgerons", "porteur", "mortelle", "mortel", "survivant", "pecheur", "juges", "juge", "protecteur", "ancetre"] },
    { cle: "famille", label: "Enfants & famille", mots: ["fils", "fille", "frere", "soeur", "pere", "mere", "descendant", "descendante", "petit", "petite", "nes", "jumeaux", "dioscures"] },
    { cle: "monstres", label: "Monstres & créatures", mots: ["monstre", "gorgone", "gorgones", "erinye", "erinyes", "centaure", "harpie", "harpies", "sirene", "serpent", "dragon", "chimere", "sphinx", "hydre", "creature", "satyre", "ogre", "monstrueux", "belier", "cheval", "chevaux", "aigle", "lion", "sanglier", "laie", "renard", "taureau", "chien", "chienne", "griffon", "cyclope", "cyclopes"] },
];
export const AUTRES = { cle: "autres", label: "Autres" };
// filtres des auteurs et des œuvres (pas de mots-clés : leur catégorie est posée directement, voir construire())
export const CATEGORIES_LIVRES = [
    { cle: "auteurs", label: "Auteurs" },
    { cle: "oeuvres", label: "Œuvres" },
];

// Classement à la main, prioritaire sur les mots-clés : pour les personnages sans sous-titre (Cerbère, Hydre de Lerne…)
// ou dont le sous-titre trompe (« Atlas | Le porteur du ciel » n'est pas un héros, c'est un Titan).
// Clé = nom exact de la carte (espaces nettoyés) ; valeur = ses catégories.
const CLASSEMENT: Record<string, string[]> = {
    // --- Monstres & créatures ---
    "Aigle du Caucase": ["monstres"],
    "Arion": ["monstres"],
    "Campé": ["monstres"],
    "Céto": ["dieux", "monstres"],
    "Cerbère": ["monstres"],
    "Charybde": ["monstres"],
    "Chimère": ["monstres"],
    "Chiron": ["monstres"],
    "Chrysaor": ["titans", "monstres"],
    "Chrysomallos": ["monstres"],
    "Dragon de Cochilde": ["monstres"],
    "Dragon de Thèbes (d'Arès)": ["monstres"],
    "Échidna": ["monstres"],
    "Euryale": ["monstres"],
    "Géryon": ["titans", "monstres"],
    "Hydre de Lerne": ["monstres"],
    "Kères": ["dieux", "monstres"],
    "Ladon": ["monstres"],
    "Laie de Crommyon": ["monstres"],
    "Les Grées": ["monstres"],
    "Les Harpies": ["monstres"],
    "Les sirènes": ["monstres"],
    "Lion de Némée": ["monstres"],
    "Méduse": ["monstres"],
    "Minotaure": ["monstres"],
    "Orthos": ["monstres"],
    "Pégase": ["monstres"],
    "Pholos": ["monstres"],
    "Phorcys": ["dieux", "monstres"],
    "Podarge": ["monstres"],
    "Polyphème": ["titans", "monstres"],
    "Python": ["monstres"],
    "Renard de Temesse": ["monstres"],
    "Sanglier de Calydon": ["monstres"],
    "Satyres": ["monstres"],
    "Scylla": ["monstres"],
    "Silène": ["monstres"],
    "Sphynx": ["monstres"],
    "Sthéno": ["monstres"],
    "Typhon": ["titans", "monstres"],
    "Xanthos et Balios": ["monstres"],
    "Érinyes": ["dieux", "monstres"],
    "Alecto": ["dieux", "monstres"],
    "Mégère": ["dieux", "monstres"],
    "Tisiphone": ["dieux", "monstres"],
    // cyclopes et géants : Titans & géants + créatures
    "Cyclopes": ["titans", "monstres"],
    "Argès": ["titans", "monstres"],
    "Brontès": ["titans", "monstres"],
    "Stéropès": ["titans", "monstres"],
    "Hécatonchires": ["titans", "monstres"],
    "Briarée": ["titans", "monstres"],
    "Cottos": ["titans", "monstres"],
    "Gygès": ["titans", "monstres"],
    "Géants": ["titans"],
    "Echidnades": ["titans"],

    // --- Titans ---
    "Atlas": ["titans"],
    "Cronos": ["titans"],
    "Rhéa": ["titans"],
    "Océan": ["titans"],
    "Théia": ["titans"],
    "Mnémosyne": ["titans"],
    "Thémis": ["titans", "dieux"],
    "Thetys": ["titans"],
    "Prométhée": ["titans"],
    "Épiméthée": ["titans"],
    "Hypérion": ["titans"],
    "Éos": ["titans", "dieux"],
    "Hélios": ["titans", "dieux"],
    "Séléné": ["titans", "dieux"],

    // --- Dieux (primordiaux, personnifications, divinités mineures) ---
    "Zeus": ["dieux"],
    "Héraclès": ["heros", "dieux"],
    "Ouranos": ["dieux"],
    "Ouréa": ["dieux"],
    "Pontos ou Océan": ["dieux"],
    "Hypnos": ["dieux"],
    "Thanatos": ["dieux"],
    "Moros": ["dieux"],
    "Kratos": ["dieux"],
    "Niké": ["dieux"],
    "Métis": ["titans", "dieux"],
    "Momos": ["dieux"],
    "Oizys": ["dieux"],
    "Ploutos": ["dieux"],
    "Zelos": ["dieux"],
    "Iris": ["dieux"],
    "Ilithye": ["dieux"],
    "Les moires": ["dieux"],
    "Les heures": ["dieux"],
    "Les Charites": ["dieux"],
    "Oneiroi": ["dieux"],
    "Morphée": ["dieux"],
    "Potamoi": ["dieux"],
    "Protée": ["dieux"],
    "Triton": ["dieux"],
    "Charon": ["dieux"],
    "Nérée": ["dieux"],
    "Thalatte": ["dieux"],
    "Curètes": ["dieux"],
    // les Muses
    "Calliope": ["dieux"],
    "Clio": ["dieux"],
    "Érato": ["dieux"],
    "Euterpe": ["dieux"],
    "Melpomène": ["dieux"],
    "Polymnie": ["dieux"],
    "Terpsichore": ["dieux"],
    "Thalie": ["dieux"],
    "Uranie": ["dieux"],

    // --- Nymphes ---
    "Écho": ["nymphes"],
    "Maïa": ["nymphes"],
    "Mérope": ["nymphes"],
    "Dioné": ["nymphes"],
    "Galatée": ["nymphes"],
    "Calypso": ["nymphes"],
    "Styx": ["nymphes", "dieux"],
    "les Hécaterides": ["nymphes"],
    "Arcé": ["dieux"],

    // --- Héros & mortels ---
    "Achille": ["heros"],
    "Jason": ["heros"],
    "Persée": ["heros"],
    "Thésée": ["heros", "rois"],
    "Odysseus": ["heros", "rois"],
    "Hector": ["heros"],
    "Pâris": ["heros"],
    "Oedipe": ["heros", "rois"],
    "Orphée": ["heros"],
    "Orion": ["heros", "titans"],
    "Castor et Pollux": ["heros"],
    "Andromède": ["heros"],
    "Antigone": ["heros"],
    "Pandore": ["heros"],
    "Iphigénie": ["heros"],
    "Narcisse": ["heros"],
    "Endymion": ["heros"],
    "Pyrrha": ["heros"],
    "Actéon": ["heros"],
    "Alceste": ["heros", "rois"],
    "Linos": ["heros"],
    "Machaon": ["heros"],
    "Podalaeirios": ["heros"],
    "Parthénopée": ["heros"],
    "Philammon": ["heros"],
    "Hellé": ["heros"],
    "Phrixos": ["heros"],
    "Les Spartes": ["heros"],
    "Echion": ["heros"],
    "Hélène": ["heros", "rois"],
    "Pélops": ["heros", "rois"],
    "Ion": ["heros"],
    "Eumolpos": ["heros", "rois"],
    "Atalante": ["heros"],
    "Sisyphe": ["rois", "heros"],
    "Tantale": ["rois", "heros"],
    "Cassiopée": ["rois"],

    // --- Rois & reines sans sous-titre ---
    "Priam": ["rois"],
    "Hécube": ["rois"],
    "Laomédon": ["rois"],
    "Cécrops": ["rois"],
    "Érechthée": ["rois"],
    "Pandion II": ["rois"],
    "Assaracus": ["rois"],
    "Capys": ["rois"],
    "Ilus": ["rois"],
    "Teucer": ["rois"],
    "Penthée": ["rois"],
    "Térée": ["rois"],
    "Polynice": ["heros"],
    "Étéocle": ["rois"],
    "Athamas": ["rois"],
    "Agavé": ["rois"],
    "Autonoé": ["rois"],
    "Ino": ["rois", "dieux"],
    "Sémélée": ["rois"],
    "Europe": ["rois"],
    "Déiphobe": ["rois", "heros"],
    "Procné": ["rois"],
    "Philomèle": ["rois"],
    "Procris": ["rois"],
    "Niobé (fille de Tantale)": ["rois"],

    // --- derniers sans catégorie ---
    "Harmonie": ["dieux"],
    "Aristée": ["dieux"],
    "Mélicerte": ["dieux"],
    "Céphise": ["dieux"],
    "Iasion": ["heros"],
    "Ismène": ["heros"],
    "Batca": ["nymphes"],
    "Calliste": ["nymphes"],
    "Lampétie et Phaétus": ["nymphes"],
    "Léarque": ["famille"],
    "Niobides": ["famille"],
    "50 filles": ["famille"],

    // --- relecture complète (mots-clés trompeurs, rois et héros oubliés) ---
    "Héphaïstos": ["dieux"],
    "Gaïa": ["dieux"],
    "Thétis": ["nymphes", "dieux"],
    "Phaéton": ["heros", "famille"],
    "Calchas": ["heros"],
    "Thestor": ["heros"],
    "Les danaïdes": ["famille"],
    "Circé": ["dieux"],
    "Autolycos": ["heros"],
    "Évère": ["heros"],
    "Hippomène": ["heros"],
    "Alcmène": ["heros"],
    "Antiope (Thèbes)": ["heros"],
    "Chioné (fille de Dédalion)": ["heros"],
    "Héliades": ["nymphes"],
    "Rhodé": ["nymphes", "dieux"],
    "Phinée": ["heros", "rois"],
    "Crotos": ["monstres"],
    "Léto": ["titans", "dieux"],
    "Médée": ["heros", "rois"],
    "Jocaste": ["rois"],
    "Pasiphaé": ["rois"],
    "Phèdre": ["rois", "famille"],
    "Thyeste": ["rois", "famille"],
    "Égisthe": ["rois"],
    "Danaos et Égyptos": ["rois"],
    "Amphion": ["rois", "famille"],
    "Zéthos": ["rois", "famille"],
    "Cadmos": ["heros", "rois"],
    "Oreste": ["heros", "famille"],
    "Télémaque": ["heros", "famille"],
    "Antiloque": ["heros", "famille"],
    "Hippolyte (fils de Thésée)": ["heros", "famille"],
    "Ariane": ["rois", "famille"],
    "Les Centaures": ["monstres"],
    "Ixion": ["rois"],
};

// Mythologie nordique : chaque personnage est classé à la main (les mots-clés se trompent : « tueur du dragon »
// rangeait Sigurd parmi les monstres). « famille » = enfant ou parent connu surtout par sa parenté.
const CLASSEMENT_NORDIQUE: Record<string, string[]> = {
    // primordiaux & astres
    "Ymir": ["titans"], "Audhumla": ["dieux", "monstres"], "Búri": ["dieux"], "Bor": ["dieux", "famille"],
    "Nótt": ["dieux"], "Dagr": ["dieux", "famille"], "Jörd": ["dieux"], "Sól": ["dieux"], "Máni": ["dieux"],
    // Ases
    "Odin": ["dieux"], "Vili": ["dieux", "famille"], "Vé": ["dieux", "famille"], "Frigg": ["dieux"], "Thor": ["dieux"],
    "Baldr": ["dieux"], "Höd": ["dieux"], "Hermód": ["dieux"], "Týr": ["dieux"], "Bragi": ["dieux"], "Idunn": ["dieux"],
    "Vidar": ["dieux"], "Váli": ["dieux"], "Rind": ["dieux"], "Forseti": ["dieux"], "Nanna": ["dieux"], "Sif": ["dieux"],
    "Ull": ["dieux"], "Thrúd": ["dieux", "famille"], "Magni": ["dieux"], "Módi": ["dieux"], "Heimdall": ["dieux"],
    "Hœnir": ["dieux"], "Mímir": ["dieux"], "Delling": ["dieux"], "Loki": ["dieux"], "Sigyn": ["dieux"],
    "Narfi": ["dieux", "famille"], "Váli (fils de Loki)": ["dieux", "famille"],
    // Vanes
    "Njörd": ["dieux"], "Nerthus": ["dieux"], "Freyr": ["dieux"], "Freyja": ["dieux"], "Ód": ["dieux"],
    "Hnoss": ["dieux", "famille"], "Gersemi": ["dieux", "famille"], "Kvasir": ["dieux"],
    // géants
    "Thrúdgelmir": ["titans", "famille"], "Bergelmir": ["titans"], "Bestla": ["titans"], "Bölthorn": ["titans"],
    "Gríd": ["titans"], "Járnsaxa": ["titans"], "Fárbauti": ["titans"], "Laufey": ["titans"], "Helblindi": ["titans", "famille"],
    "Býleist": ["titans", "famille"], "Angrboda": ["titans"], "Skadi": ["titans"], "Thiazi": ["titans"], "Gerd": ["titans"],
    "Gymir": ["titans"], "Aurboda": ["titans"], "Nörfi": ["titans"], "Suttung": ["titans"], "Gunnlöd": ["titans"],
    "Surt": ["titans"], "Hrungnir": ["titans"], "Thrym": ["titans", "rois"], "Útgarda-Loki": ["titans", "rois"], "Hymir": ["titans"],
    "Hljód": ["titans"],
    // autres divinités & êtres
    "Hel": ["dieux"], "Ægir": ["titans", "dieux"], "Rán": ["dieux"], "Les filles d'Ægir": ["dieux", "famille"],
    "Les neuf mères": ["dieux"], "Les Nornes": ["dieux"], "Les Valkyries": ["dieux"], "Les Nains": ["monstres"], "Andvari": ["monstres"],
    // héros & héroïnes
    "Sigmund": ["heros"], "Signy": ["heros"], "Sinfjötli": ["heros", "famille"], "Helgi": ["heros"], "Sigurd": ["heros"],
    "Brynhild": ["heros"], "Gudrun": ["heros", "rois"], "Gunnar": ["heros", "rois"], "Högni": ["heros"],
    // rois & mortels
    "Sigi": ["rois"], "Rerir": ["rois"], "Völsung": ["rois"], "Borghild": ["rois"], "Hjördis": ["rois"], "Aslaug": ["rois", "famille"],
    "Svanhild": ["heros", "famille"], "Gjuki": ["rois"], "Grimhild": ["rois"], "Budli": ["rois"], "Atli": ["rois"],
    "Hreidmar": ["rois"], "Otr": ["heros", "famille"], "Regin": ["heros"], "Mundilfari": ["titans"], "Fjölnir": ["rois"],
    "Skjöld": ["rois", "famille"],
    // ajoutés avec le schéma Ymir -> géants
    "Les Géants (Jötnar)": ["titans"], "Fjörgyn": ["titans"], "Fulla": ["dieux"], "Meili": ["dieux", "famille"],
    "Hugin et Munin": ["monstres"], "Ratatosk": ["monstres"], "Nídhögg": ["monstres"], "Vedrfölnir": ["monstres"],
    "Les quatre cerfs": ["monstres"],
    // monstres
    "Fenrir": ["monstres"], "Jörmungand": ["monstres"], "Sleipnir": ["monstres"], "Svadilfari": ["monstres"], "Fafnir": ["monstres"],
};

// Mythologie égyptienne : classée à la main elle aussi.
const CLASSEMENT_EGYPTIEN: Record<string, string[]> = {
    // primordiaux, Ennéade et grands dieux
    "Noun": ["dieux"], "Naunet": ["dieux"], "Amaunet": ["dieux"], "Heh": ["dieux"], "Hauhet": ["dieux"], "Kek": ["dieux"],
    "Kauket": ["dieux"], "Atoum": ["dieux"], "Shou": ["dieux"], "Tefnout": ["dieux"], "Geb": ["dieux"], "Nout": ["dieux"],
    "Osiris": ["dieux"], "Isis": ["dieux"], "Seth": ["dieux"], "Nephthys": ["dieux"], "Haroëris": ["dieux"], "Horus": ["dieux"],
    "Anubis": ["dieux"], "Râ": ["dieux"], "Hathor": ["dieux"], "Sekhmet": ["dieux"], "Bastet": ["dieux"], "Maât": ["dieux"],
    "Thot": ["dieux"], "Ptah": ["dieux"], "Amon": ["dieux"], "Mout": ["dieux"], "Khonsou": ["dieux", "famille"],
    "Neith": ["dieux"], "Sobek": ["dieux"], "Khnoum": ["dieux"],
    // divinités mineures
    "Anput": ["dieux"], "Kebehout": ["dieux", "famille"], "Ihy": ["dieux", "famille"], "Les quatre fils d'Horus": ["dieux", "famille"],
    "Néfertoum": ["dieux", "famille"], "Mahès": ["dieux", "famille"], "Hou": ["dieux"], "Sia": ["dieux"], "Satis": ["dieux"],
    "Anoukis": ["dieux", "famille"], "Seshat": ["dieux"], "Serket": ["dieux"], "Ouadjet": ["dieux"], "Nekhbet": ["dieux"],
    "Hâpy": ["dieux"], "Min": ["dieux"], "Bès": ["dieux"], "Taouret": ["dieux"], "Khépri": ["dieux"], "Montou": ["dieux"],
    "Heka": ["dieux"], "Meskhenet": ["dieux"], "Renenoutet": ["dieux"], "Sokaris": ["dieux"],
    // mortels divinisés
    "Imhotep": ["heros"], "Amenhotep fils de Hapou": ["heros"],
    // animaux sacrés et monstres
    "Apis": ["monstres"], "Bennou": ["monstres"], "Apophis": ["monstres"], "Ammit": ["monstres"],
};

// nom d'abord (listes ci-dessus), sinon les mots du sous-titre
function categoriesDe(nom: string, texte: string): string[] {
    if (CLASSEMENT[nom]) return CLASSEMENT[nom];
    if (CLASSEMENT_NORDIQUE[nom]) return CLASSEMENT_NORDIQUE[nom];
    if (CLASSEMENT_EGYPTIEN[nom]) return CLASSEMENT_EGYPTIEN[nom];
    const mots = new Set(sansAccents(texte).split(/[^a-z0-9]+/).filter(Boolean));
    return CATEGORIES.filter((c) => c.mots.some((m) => mots.has(m))).map((c) => c.cle);
}

const canon = (s: string) => s.replace(/\s+/g, " ").trim();

// minuscules et sans accents : « Éros » -> « eros », « Œdipe » -> « oedipe »
export const sansAccents = (s: string) =>
    s
        .replace(/œ/gi, "oe")
        .replace(/æ/gi, "ae")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase();

function lettreDe(nom: string): string {
    const l = sansAccents(nom).charAt(0).toUpperCase();
    return l >= "A" && l <= "Z" ? l : "#";
}

// plus le score est haut, plus la copie est utile à afficher
const score = (h: Raw) => (hasPhoto(h.image) ? 2 : 0) + (h.descriptionCard ? 1 : 0);

function construire(): Entree[] {
    const groupes = new Map<string, Raw[]>();
    const mythoDe = new Map<string, MythoCle>();
    for (const m of MYTHOLOGIES) {
        for (const h of m.heroes as Raw[]) {
            if (h.type === "union" || h.type === "EnTrop") continue;
            const nom = canon(h.name);
            const liste = groupes.get(nom) ?? [];
            liste.push(h);
            groupes.set(nom, liste);
            mythoDe.set(nom, m.cle);
        }
    }

    const entrees: Entree[] = [];
    for (const [nom, copies] of groupes) {
        // la mieux renseignée d'abord (à égalité, l'ordre du fichier est conservé)
        const meilleures = [...copies].sort((a, b) => score(b) - score(a));
        const rep = meilleures[0];
        const sousTitre = meilleures.map((c) => canon(c.descriptionCard ?? "")).find(Boolean) ?? "";
        const m = nom.match(/^(.*?)\s*\((.*)\)\s*$/);
        const titre = m ? m[1] : nom;
        const precision = m ? m[2] : "";
        entrees.push({
            id: rep.id,
            nom,
            titre,
            precision,
            sousTitre,
            image: rep.image ?? "",
            copies: copies.length,
            categories: categoriesDe(nom, sousTitre),
            lettre: lettreDe(nom),
            cleRecherche: sansAccents(nom),
            sorte: "personnage",
            lien: `/profilHero/${rep.id}`,
            mytho: mythoDe.get(nom),
        });
    }

    // les auteurs et les œuvres de la page Auteurs ; leur carte ouvre leur fiche là-bas
    for (const a of AUTEURS) {
        entrees.push({
            id: a.id, nom: a.nom, titre: a.nom, precision: "",
            sousTitre: `${ROLE_LABELS[a.role]} · ${formatPeriode(a.naissance, a.mort, a.vers)}`,
            image: "", copies: 1, categories: ["auteurs"], lettre: lettreDe(a.nom), cleRecherche: sansAccents(a.nom),
            sorte: "auteur", lien: `/auteurs?onglet=auteurs&fiche=a:${a.id}`, wiki: a.wiki,
        });
    }
    for (const o of OEUVRES) {
        const auteur = o.auteur ? auteurParId.get(o.auteur)!.nom : "Anonyme";
        entrees.push({
            id: o.id, nom: o.titre, titre: o.titre, precision: auteur,
            sousTitre: `${o.genre} · ${formatAnnee(o.annee, o.vers)}`,
            image: "", copies: 1, categories: ["oeuvres"], lettre: lettreDe(o.titre), cleRecherche: sansAccents(o.titre),
            sorte: "oeuvre", lien: `/auteurs?onglet=oeuvres&fiche=o:${o.id}`, wiki: o.wiki,
        });
    }

    // tri sans accents : Éros se range avec les E ; les « # » (ex. « 50 filles ») passent à la fin
    return entrees.sort((a, b) => {
        if ((a.lettre === "#") !== (b.lettre === "#")) return a.lettre === "#" ? 1 : -1;
        return sansAccents(a.nom).localeCompare(sansAccents(b.nom), "fr");
    });
}

export const entrees: Entree[] = construire();
export const LETTRES = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"];
