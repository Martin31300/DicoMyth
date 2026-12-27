// Code couleur de l'arbre : chaque carte appartient à UNE famille (8 couleurs).
// Le classement est entièrement écrit à la main ci-dessous (aucune déduction automatique) : chaque carte de l'arbre
// (data.json, cartes « EnTrop » comprises) doit figurer dans exactement une liste.
// Pour changer la couleur d'un personnage : déplacer son nom dans la bonne liste.
// Clé = nom exact de la carte (espaces superflus ignorés, comme partout ailleurs).

export type FamilleCle = "primordiaux" | "titans" | "olympiens" | "mineurs" | "nymphes" | "heros" | "mortels" | "monstres";

export const FAMILLES: { cle: FamilleCle; label: string; detail: string; couleur: string }[] = [
    { cle: "primordiaux", label: "Dieux primordiaux", detail: "Chaos, Gaïa, Ouranos, Nyx, Éros…", couleur: "#7B5CD6" },
    { cle: "titans", label: "Titans & géants", detail: "Titans, Titanides, Géants, Cyclopes, Hécatonchires", couleur: "#D2691E" },
    { cle: "olympiens", label: "Dieux olympiens", detail: "Zeus, Héra, Athéna…", couleur: "#E0B52E" },
    { cle: "mineurs", label: "Divinités mineures", detail: "Personnifications, Muses, vents, dieux fleuves et marins…", couleur: "#4C9BD6" },
    { cle: "nymphes", label: "Nymphes", detail: "Océanides, Néréides, Naïades, Dryades, Oréades, Pléiades…", couleur: "#2FAE95" },
    { cle: "heros", label: "Héros & héroïnes", detail: "Guerriers, Argonautes, tueurs de monstres, grandes héroïnes", couleur: "#D4453A" },
    { cle: "mortels", label: "Rois & mortels", detail: "Rois, reines, princes, devins, ancêtres, familles", couleur: "#B2559E" },
    { cle: "monstres", label: "Monstres & créatures", detail: "Monstres, hybrides, centaures, animaux fabuleux", couleur: "#7E9A2A" },
];

const LISTES: Record<FamilleCle, string[]> = {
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
        "Pandia", "Phobos", "Phorcys", "Ploutos", "Polymnie", "Potamoi", "Priape", "Protée", "Tyché", "Terpsichore", "Thalatte", "Thalie", "Thanatos",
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

const normalise = (s: string) => s.replace(/\s+/g, " ").trim();

const PAR_NOM = new Map<string, FamilleCle>();
for (const [fam, noms] of Object.entries(LISTES)) for (const n of noms) PAR_NOM.set(normalise(n), fam as FamilleCle);

// carte absente des listes (personnage ajouté plus tard) : couleur des mortels, et un avertissement pour penser à la classer
export function familleDe(nom: string): FamilleCle {
    const f = PAR_NOM.get(normalise(nom));
    if (!f) {
        if (import.meta.env?.DEV) console.warn(`[familles] « ${normalise(nom)} » n'est classé dans aucune famille (lib/familles.ts)`);
        return "mortels";
    }
    return f;
}

export const couleurDe = (cle: FamilleCle) => FAMILLES.find((f) => f.cle === cle)!.couleur;

// pour la vérification (tous les noms de toutes les listes)
export const NOMS_CLASSES = Object.values(LISTES).flat();
