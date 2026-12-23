// Code couleur des arbres : chaque carte appartient à UNE famille (8 couleurs par mythologie).
// Le classement est entièrement écrit à la main ci-dessous (aucune déduction automatique) : chaque carte d'un arbre
// (data/grecque.json, data/nordique.json…, cartes « EnTrop » comprises) doit figurer dans exactement une liste.
// Pour changer la couleur d'un personnage : déplacer son nom dans la bonne liste.
// Clé = nom exact de la carte (espaces superflus ignorés, comme partout ailleurs).

import type { MythoCle } from "../data/mythologies";

export type FamilleCle =
    | "primordiaux" | "titans" | "olympiens" | "mineurs" | "nymphes" | "heros" | "mortels" | "monstres" // grecques
    | "ases" | "vanes" | "jotnar" | "etres" // nordiques (primordiaux, héros, mortels et monstres sont partagés)
    | "enneade" | "grands" | "sacres"; // égyptiennes (avec primordiaux, mineurs, mortels et monstres)

export type Famille = { cle: FamilleCle; label: string; detail: string; couleur: string };

const FAMILLES_GRECQUES: Famille[] = [
    { cle: "primordiaux", label: "Dieux primordiaux", detail: "Chaos, Gaïa, Ouranos, Nyx, Éros…", couleur: "#7B5CD6" },
    { cle: "titans", label: "Titans & géants", detail: "Titans, Titanides, Géants, Cyclopes, Hécatonchires", couleur: "#D2691E" },
    { cle: "olympiens", label: "Dieux olympiens", detail: "Zeus, Héra, Athéna…", couleur: "#E0B52E" },
    { cle: "mineurs", label: "Divinités mineures", detail: "Personnifications, Muses, vents, dieux fleuves et marins…", couleur: "#4C9BD6" },
    { cle: "nymphes", label: "Nymphes", detail: "Océanides, Néréides, Naïades, Dryades, Oréades, Pléiades…", couleur: "#2FAE95" },
    { cle: "heros", label: "Héros & héroïnes", detail: "Guerriers, Argonautes, tueurs de monstres, grandes héroïnes", couleur: "#D4453A" },
    { cle: "mortels", label: "Rois & mortels", detail: "Rois, reines, princes, devins, ancêtres, familles", couleur: "#B2559E" },
    { cle: "monstres", label: "Monstres & créatures", detail: "Monstres, hybrides, centaures, animaux fabuleux", couleur: "#7E9A2A" },
];

// Mêmes couleurs que l'arbre grec pour les familles qui se correspondent (Ases = Olympiens, géants = Titans…).
const FAMILLES_NORDIQUES: Famille[] = [
    { cle: "primordiaux", label: "Primordiaux & astres", detail: "Ymir, Audhumla, Búri, la Nuit, le Jour, le Soleil, la Lune, la Terre", couleur: "#7B5CD6" },
    { cle: "ases", label: "Ases", detail: "Odin, Frigg, Thor, Baldr, Týr, Loki…", couleur: "#E0B52E" },
    { cle: "vanes", label: "Vanes", detail: "Njörd, Freyr, Freyja et leur famille", couleur: "#2FAE95" },
    { cle: "jotnar", label: "Géants (Jötnar)", detail: "Géants et géantes : Bestla, Skadi, Gerd, Surt, Thrym…", couleur: "#D2691E" },
    { cle: "etres", label: "Autres divinités & êtres", detail: "Hel, divinités de la mer, Nornes, Valkyries, nains…", couleur: "#4C9BD6" },
    { cle: "heros", label: "Héros & héroïnes", detail: "Sigmund, Sigurd, Brynhild, Gudrun, Gunnar…", couleur: "#D4453A" },
    { cle: "mortels", label: "Rois & mortels", detail: "Rois, reines et ancêtres des Völsungs et des Gjukungs", couleur: "#B2559E" },
    { cle: "monstres", label: "Monstres & créatures", detail: "Fenrir, Jörmungand, Sleipnir, Fafnir, les animaux d'Yggdrasil…", couleur: "#7E9A2A" },
];

const FAMILLES_EGYPTIENNES: Famille[] = [
    { cle: "primordiaux", label: "Primordiaux & Ogdoade", detail: "Noun et les huit dieux d'avant la création (Ogdoade d'Hermopolis)", couleur: "#7B5CD6" },
    { cle: "enneade", label: "Ennéade d'Héliopolis", detail: "Atoum, Shou, Tefnout, Geb, Nout, Osiris, Isis, Seth, Nephthys", couleur: "#E0B52E" },
    { cle: "grands", label: "Grands dieux", detail: "Râ, Horus, Anubis, Thot, Amon, Ptah, Hathor, Sekhmet…", couleur: "#D2691E" },
    { cle: "mineurs", label: "Divinités mineures", detail: "Enfants des grands dieux, protecteurs du foyer et des naissances, déesses des deux couronnes…", couleur: "#4C9BD6" },
    { cle: "mortels", label: "Mortels divinisés", detail: "Imhotep, Amenhotep fils de Hapou", couleur: "#B2559E" },
    { cle: "sacres", label: "Animaux sacrés", detail: "Le taureau Apis, l'oiseau Bennou", couleur: "#2FAE95" },
    { cle: "monstres", label: "Monstres & créatures", detail: "Apophis, Ammit", couleur: "#7E9A2A" },
];

export const FAMILLES_PAR_MYTHO: Record<MythoCle, Famille[]> = {
    grecque: FAMILLES_GRECQUES,
    nordique: FAMILLES_NORDIQUES,
    egyptienne: FAMILLES_EGYPTIENNES,
};

const LISTES_GRECQUES: Partial<Record<FamilleCle, string[]>> = {
    primordiaux: [
        "Chaos", "Gaïa", "Héméra", "Nyx", "Ouranos", "Ouréa", "Pontos ou Océan", "Tartare", "Thalassa", "Éros", "Érèbe", "Éther",
    ],
    titans: [
        "Alcyonée", "Argès", "Astréos", "Astéria", "Atlas", "Briarée", "Brontès", "Cottos", "Crios", "Cronos", "Cyclopes", "Céos",
        "Echidnades", "Gygès", "Géants", "Hypérion", "Hécatonchires", "Hélios", "Japet", "Léto", "Mnémosyne", "Ménétios", "Métis", "Océan",
        "Oeolyce", "Pallas", "Persès", "Phébé", "Prométhée", "Rhéa", "Stéropès", "Séléné", "Thetys", "Théia", "Thémis", "Éos", "Épiméthée",
    ],
    olympiens: [
        "Aphrodite", "Apollon", "Artémis", "Arès", "Athéna", "Dionysos", "Déméter", "Hadès", "Hermès", "Hestia", "Héphaïstos", "Héra",
        "Perséphone", "Poséidon", "Zeus",
    ],
    mineurs: [
        "50 filles", "Achélôos", "Alecto", "Apaté", "Arcé", "Aristée", "Asclépios", "Benthésicymé", "Bia", "Borée", "Calliope", "Carpo",
        "Charon", "Chioné", "Circé", "Clio", "Curètes", "Cymopolée", "Céphise", "Céto", "Dicé", "Déimos", "Eunomie", "Euros", "Eurybie",
        "Euterpe", "Glaucus", "Géras", "Harmonie", "Hermaphrodite", "Hersé", "Hespéris", "Hespéros", "Hypnos", "Hébé", "Hécate",
        "Hécatéros", "Ilithye", "Inachos", "Iris", "Kratos", "Kères", "Les Charites", "Les heures", "Les moires", "Libye", "Melpomène",
        "Momos", "Moros", "Morphée", "Mégère", "Mélinoé", "Nemesis", "Niké", "Nil", "Notos", "Néritès", "Nérée", "Oizys", "Oneiroi", "Pan",
        "Pandia", "Phobos", "Phorcys", "Ploutos", "Polymnie", "Potamoi", "Protée", "Terpsichore", "Thalatte", "Thalie", "Thanatos",
        "Thaumas", "Tisiphone", "Triton", "Uranie", "Zelos", "Zéphyr", "Éiréné", "Éléos", "Éosphoros et Hespéros", "Épiphron", "Érato",
        "Érinyes", "Éris",
    ],
    nymphes: [
        "Amphitrite", "Anchinoé", "Callirrhoé (fille de Scamandre)", "Callirrhoé (Océanide)", "Calliste", "Callisto", "Calypso", "Caïssa",
        "Chariclo", "Clymène", "Clymène (Néréide)", "Dioné", "Doris", "Dryades", "Endéis", "Euphémé", "Eurydice (Dryade)", "Eurynomé",
        "Galatée", "Hyades", "Hymine", "Héliades", "Héspérides", "Lampétie et Phaétus", "les Hécaterides", "Les Néréides", "Les Oréades",
        "Liriope", "Maïa", "Memphis", "Mélia", "Méliades", "Mérope", "Naïades", "Naïs", "Néphélé", "Néphélées", "Néère (Néréide)",
        "Ocyrhoé", "Océanides", "Orséis", "Perséis", "Phylira", "Pléiades", "Pléioné", "Pronoia", "Rhodé", "Styx", "Thoosa", "Thétis",
        "Écho", "Électre (Pléiade)", "Élèctre",
    ],
    heros: [
        "Achille", "Agamemnon", "Alceste", "Andromède", "Antigone", "Antiloque", "Atalante", "Bellérophon", "Boréades", "Cadmos",
        "Castor et Pollux", "Déiphobe", "Hector", "Hippomène", "Hélène", "Héraclès", "Iphigénie", "Jason", "Machaon", "Médée", "Ménélas",
        "Nestor", "Odysseus", "Oedipe", "Oreste", "Orion", "Orphée", "Parthénopée", "Persée", "Phaéton", "Podalaeirios", "Polynice",
        "Pâris", "Pélée", "Thésée", "Télémaque", "Électre (fille d'Agamemnon)", "Énée",
    ],
    mortels: [
        "Actéon", "Admète", "Agavé", "Agénor", "Alcidice", "Alcmène", "Alcyone", "Amphion", "Anchise", "Androgée", "Anticlée", "Antiope",
        "Antiope (Thèbes)", "Arcas", "Arcisios", "Ariane", "Assaracus", "Athamas", "Atrée", "Augias", "Autolycos", "Autonoé", "Aérope",
        "Batca", "Bélos", "Calchas", "Capys", "Cassiopée", "Catrée", "Chioné (fille de Dédalion)", "Chloris de Pylos", "Clytemnestre",
        "Cléopâtre", "Coronis", "Créon", "Créthée", "Créuse", "Cyrène", "Cécrops", "Céphale", "Céphale (époux de Procris)", "Céphée",
        "Céyx", "Danaos et Égyptos", "Danaé", "Dardanos", "Deucalion", "Doros", "Dédalion", "Eaque", "Echion", "Endymion", "Eumolpos",
        "Europe", "Eurydice", "Eurymédé", "Eurysthée", "Glaucos", "Hellen", "Hellé", "Hermione", "Hippodamie",
        "Hippolyte (fils de Thésée)", "Hyas", "Hécube", "Hémon", "Iasion", "Idmon", "Ilus", "Ino", "Io", "Ion", "Ismène", "Ixion",
        "Jocaste", "Labdacos", "Laomédon", "Laërte", "Laïos", "Les danaïdes", "Les Spartes", "Linos", "Lycaon", "Léarque", "Léda",
        "Merméros et Phérès", "Minos", "Mélicerte", "Ménécée", "Ménécée (fils de Créon)", "Narcisse", "Nicippé", "Niobides", "Niobé",
        "Niobé (fille de Tantale)", "Nélée", "Orithye", "Pandion I", "Pandion II", "Pandore", "Pasiphaé", "Penthée",
        "Persès (fils d'Hélios)", "Philammon", "Philomèle", "Phinée", "Phinée (fils de Bélos)", "Phoronée", "Phrixos", "Phèdre", "Phérès",
        "Pitthée", "Polydore", "Priam", "Procné", "Procris", "Pyrrha", "Pélasgos", "Pélias", "Pélops", "Pénélope", "Rhadamanthe",
        "Salmonée", "Sarpédon", "Schoenée", "Sisyphe", "Sthénélos", "Sémélée", "Tantale", "Teucer", "Thestor", "Thyeste", "Thémisto",
        "Tirésias", "Tros", "Tyro", "Téléphassa", "Térée", "Xouthos", "Zéthos", "Égisthe", "Égée", "Électryon", "Éole", "Épaphos",
        "Érechthée", "Érichthonios", "Érichthonios (fils de Dardanos)", "Éson", "Éthra", "Étéocle", "Évère", "Éétès", "Œagre",
    ],
    monstres: [
        "Aigle du Caucase", "Arbres des Hespérides", "Arion", "Campé", "Cerbère", "Charybde", "Chimère", "Chiron", "Chrysaor",
        "Chrysomallos", "Crotos", "Dragon de Cochilde", "Dragon de Thèbes (d'Arès)", "Euryale", "Géryon", "Hydre de Lerne", "Ladon",
        "Laie de Crommyon", "Les Centaures", "Les Grées", "Les Harpies", "Les sirènes", "Lion de Némée", "Minotaure", "Méduse", "Orthos",
        "Pholos", "Podarge", "Polyphème", "Python", "Pégase", "Renard de Temesse", "Sanglier de Calydon", "Satyres", "Scylla", "Silène",
        "Sphynx", "Sthéno", "Typhon", "Xanthos et Balios", "Échidna",
    ],
};

// Sources : Edda de Snorri, Edda poétique, saga des Ynglingar, saga des Völsungs.
const LISTES_NORDIQUES: Partial<Record<FamilleCle, string[]>> = {
    primordiaux: [
        "Audhumla", "Bor", "Búri", "Dagr", "Jörd", "Máni", "Nótt", "Sól", "Ymir",
    ],
    ases: [
        "Baldr", "Bragi", "Delling", "Forseti", "Frigg", "Fulla", "Meili", "Heimdall", "Hermód", "Höd", "Hœnir", "Idunn", "Loki", "Magni", "Mímir",
        "Módi", "Nanna", "Narfi", "Odin", "Rind", "Sif", "Sigyn", "Thor", "Thrúd", "Týr", "Ull", "Vidar", "Vili", "Váli",
        "Váli (fils de Loki)", "Vé",
    ],
    vanes: [
        "Freyja", "Freyr", "Gersemi", "Hnoss", "Kvasir", "Nerthus", "Njörd", "Ód",
    ],
    jotnar: [
        "Les Géants (Jötnar)", "Fjörgyn", "Mundilfari",
        "Angrboda", "Aurboda", "Bergelmir", "Bestla", "Bölthorn", "Býleist", "Fárbauti", "Gerd", "Gríd", "Gunnlöd", "Gymir",
        "Helblindi", "Hljód", "Hrungnir", "Hymir", "Járnsaxa", "Laufey", "Nörfi", "Skadi", "Surt", "Suttung", "Thiazi", "Thrym",
        "Thrúdgelmir", "Útgarda-Loki",
    ],
    etres: [
        "Andvari", "Hel", "Les Nains", "Les Nornes", "Les Valkyries", "Les filles d'Ægir", "Les neuf mères", "Rán", "Ægir",
    ],
    heros: [
        "Brynhild", "Gudrun", "Gunnar", "Helgi", "Högni", "Sigmund", "Signy", "Sigurd", "Sinfjötli",
    ],
    mortels: [
        "Aslaug", "Atli", "Borghild", "Budli", "Fjölnir", "Gjuki", "Grimhild", "Hjördis", "Hreidmar", "Skjöld", "Otr",
        "Regin", "Rerir", "Sigi", "Svanhild", "Völsung",
    ],
    monstres: [
        "Fafnir", "Fenrir", "Jörmungand", "Sleipnir", "Svadilfari",
        "Hugin et Munin", "Ratatosk", "Nídhögg", "Vedrfölnir", "Les quatre cerfs",
    ],
};

// Base : Ennéade d'Héliopolis, Ogdoade d'Hermopolis, triades de Memphis, Thèbes et Éléphantine.
const LISTES_EGYPTIENNES: Partial<Record<FamilleCle, string[]>> = {
    primordiaux: [
        "Amaunet", "Hauhet", "Heh", "Kauket", "Kek", "Naunet", "Noun",
    ],
    enneade: [
        "Atoum", "Geb", "Isis", "Nephthys", "Nout", "Osiris", "Seth", "Shou", "Tefnout",
    ],
    grands: [
        "Amon", "Anubis", "Bastet", "Haroëris", "Hathor", "Horus", "Khnoum", "Khonsou", "Maât", "Mout", "Neith", "Ptah", "Râ",
        "Sekhmet", "Sobek", "Thot",
    ],
    mineurs: [
        "Anoukis", "Anput", "Bès", "Heka", "Hou", "Hâpy", "Ihy", "Kebehout", "Khépri", "Les quatre fils d'Horus", "Mahès",
        "Meskhenet", "Min", "Montou", "Nekhbet", "Néfertoum", "Ouadjet", "Renenoutet", "Satis", "Serket", "Seshat", "Sia",
        "Sokaris", "Taouret",
    ],
    mortels: [
        "Amenhotep fils de Hapou", "Imhotep",
    ],
    sacres: [
        "Apis", "Bennou",
    ],
    monstres: [
        "Ammit", "Apophis",
    ],
};

const normalise = (s: string) => s.replace(/\s+/g, " ").trim();

const PAR_NOM = new Map<string, FamilleCle>();
for (const listes of [LISTES_GRECQUES, LISTES_NORDIQUES, LISTES_EGYPTIENNES])
    for (const [fam, noms] of Object.entries(listes)) for (const n of noms ?? []) PAR_NOM.set(normalise(n), fam as FamilleCle);

// carte absente des listes (personnage ajouté plus tard) : couleur des mortels, et un avertissement pour penser à la classer
export function familleDe(nom: string): FamilleCle {
    const f = PAR_NOM.get(normalise(nom));
    if (!f) {
        if (import.meta.env?.DEV) console.warn(`[familles] « ${normalise(nom)} » n'est classé dans aucune famille (lib/familles.ts)`);
        return "mortels";
    }
    return f;
}

// une même clé a la même couleur dans toutes les mythologies
const COULEURS = new Map<FamilleCle, string>();
for (const familles of Object.values(FAMILLES_PAR_MYTHO)) for (const f of familles) COULEURS.set(f.cle, f.couleur);
export const couleurDe = (cle: FamilleCle) => COULEURS.get(cle)!;

// pour la vérification (tous les noms de toutes les listes)
export const NOMS_CLASSES = [LISTES_GRECQUES, LISTES_NORDIQUES, LISTES_EGYPTIENNES].flatMap((l) => Object.values(l).flat());
