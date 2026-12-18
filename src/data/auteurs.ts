// Auteurs et œuvres de la mythologie grecque et romaine, pour la page « Auteurs » (frise + onglets).
// Même principe que la frise (dépôt « frise ») : les ŒUVRES sont les événements (points au-dessus de l'axe),
// les AUTEURS sont les bandes (de la naissance à la mort) sur la piste du bas.
//
// Les années négatives sont avant J.-C. Beaucoup de dates antiques sont approximatives : « vers: true » le dit
// dans la fiche (« vers 700 av. J.-C. »). importance (1 à 5) décide à partir de quel zoom l'élément apparaît :
// 5 = visible tout de suite (Iliade, Métamorphoses…), 1 = seulement en zoomant beaucoup.
// wiki = titre EXACT de l'article sur fr.wikipedia.org (vérifié). Quand une œuvre n'a pas d'article à elle,
// on met celui de son auteur.

export type Role = "epique" | "lyrique" | "tragique" | "comique" | "mythographe" | "historien" | "philosophe" | "romancier";
export type Langue = "grec" | "latin";

export type Auteur = {
    id: string;
    nom: string;
    naissance: number;
    mort: number;
    vers?: boolean;      // dates de vie incertaines
    role: Role;
    langue: Langue;
    importance: 1 | 2 | 3 | 4 | 5;
    wiki: string;
};

export type Oeuvre = {
    id: string;
    titre: string;
    annee: number;       // date de composition ou de première représentation
    vers?: boolean;      // date approximative
    auteur?: string;     // id de l'auteur (absent = anonyme)
    genre: string;       // épopée, tragédie, hymnes…
    importance: 1 | 2 | 3 | 4 | 5;
    wiki: string;        // titre exact de l'article ; « en:Titre » = Wikipédia anglais (pas d'article en français)
    resume?: string;     // une phrase : de quoi ça parle (affichée sur la carte et la fiche)
};

export const ROLE_LABELS: Record<Role, string> = {
    epique: "Poète épique",
    lyrique: "Poète lyrique",
    tragique: "Tragédien",
    comique: "Comique & satirique",
    mythographe: "Mythographe",
    historien: "Historien & géographe",
    philosophe: "Philosophe",
    romancier: "Romancier",
};
export const ROLES = Object.keys(ROLE_LABELS) as Role[];

// ---------- Les auteurs (du plus ancien au plus récent) ----------
export const AUTEURS: Auteur[] = [
    { id: "homere", nom: "Homère", naissance: -800, mort: -730, vers: true, role: "epique", langue: "grec", importance: 5, wiki: "Homère" },
    { id: "hesiode", nom: "Hésiode", naissance: -750, mort: -680, vers: true, role: "epique", langue: "grec", importance: 5, wiki: "Hésiode" },
    { id: "stesichore", nom: "Stésichore", naissance: -630, mort: -555, vers: true, role: "lyrique", langue: "grec", importance: 2, wiki: "Stésichore" },
    { id: "sappho", nom: "Sappho", naissance: -630, mort: -570, vers: true, role: "lyrique", langue: "grec", importance: 3, wiki: "Sappho" },
    { id: "pindare", nom: "Pindare", naissance: -518, mort: -438, role: "lyrique", langue: "grec", importance: 4, wiki: "Pindare" },
    { id: "bacchylide", nom: "Bacchylide", naissance: -518, mort: -451, vers: true, role: "lyrique", langue: "grec", importance: 2, wiki: "Bacchylide" },
    { id: "eschyle", nom: "Eschyle", naissance: -525, mort: -456, role: "tragique", langue: "grec", importance: 5, wiki: "Eschyle" },
    { id: "sophocle", nom: "Sophocle", naissance: -495, mort: -406, role: "tragique", langue: "grec", importance: 5, wiki: "Sophocle" },
    { id: "euripide", nom: "Euripide", naissance: -480, mort: -406, role: "tragique", langue: "grec", importance: 5, wiki: "Euripide" },
    { id: "aristophane", nom: "Aristophane", naissance: -445, mort: -385, vers: true, role: "comique", langue: "grec", importance: 3, wiki: "Aristophane" },
    { id: "platon", nom: "Platon", naissance: -428, mort: -348, role: "philosophe", langue: "grec", importance: 4, wiki: "Platon" },
    { id: "lycophron", nom: "Lycophron", naissance: -320, mort: -280, vers: true, role: "lyrique", langue: "grec", importance: 1, wiki: "Lycophron" },
    { id: "theocrite", nom: "Théocrite", naissance: -310, mort: -250, vers: true, role: "lyrique", langue: "grec", importance: 2, wiki: "Théocrite" },
    { id: "callimaque", nom: "Callimaque", naissance: -305, mort: -240, vers: true, role: "lyrique", langue: "grec", importance: 3, wiki: "Callimaque de Cyrène" },
    { id: "apollonios", nom: "Apollonios de Rhodes", naissance: -295, mort: -215, vers: true, role: "epique", langue: "grec", importance: 4, wiki: "Apollonios de Rhodes" },
    { id: "eratosthene", nom: "Ératosthène", naissance: -276, mort: -194, role: "mythographe", langue: "grec", importance: 2, wiki: "Ératosthène" },
    { id: "parthenios", nom: "Parthénios de Nicée", naissance: -100, mort: -20, vers: true, role: "mythographe", langue: "grec", importance: 1, wiki: "Parthénios de Nicée" },
    { id: "diodore", nom: "Diodore de Sicile", naissance: -90, mort: -30, vers: true, role: "historien", langue: "grec", importance: 2, wiki: "Diodore de Sicile" },
    { id: "catulle", nom: "Catulle", naissance: -84, mort: -54, vers: true, role: "lyrique", langue: "latin", importance: 2, wiki: "Catulle" },
    { id: "virgile", nom: "Virgile", naissance: -70, mort: -19, role: "epique", langue: "latin", importance: 5, wiki: "Virgile" },
    { id: "hygin", nom: "Hygin", naissance: -64, mort: 17, vers: true, role: "mythographe", langue: "latin", importance: 3, wiki: "Caius Julius Hyginus" },
    { id: "ovide", nom: "Ovide", naissance: -43, mort: 17, role: "epique", langue: "latin", importance: 5, wiki: "Ovide" },
    { id: "seneque", nom: "Sénèque", naissance: -4, mort: 65, vers: true, role: "tragique", langue: "latin", importance: 4, wiki: "Sénèque" },
    { id: "valerius", nom: "Valerius Flaccus", naissance: 45, mort: 90, vers: true, role: "epique", langue: "latin", importance: 2, wiki: "Caius Valerius Flaccus" },
    { id: "stace", nom: "Stace", naissance: 45, mort: 96, vers: true, role: "epique", langue: "latin", importance: 3, wiki: "Stace" },
    { id: "plutarque", nom: "Plutarque", naissance: 46, mort: 125, vers: true, role: "historien", langue: "grec", importance: 3, wiki: "Plutarque" },
    { id: "apollodore", nom: "Pseudo-Apollodore", naissance: 100, mort: 180, vers: true, role: "mythographe", langue: "grec", importance: 4, wiki: "Pseudo-Apollodore" },
    { id: "pausanias", nom: "Pausanias", naissance: 115, mort: 180, vers: true, role: "historien", langue: "grec", importance: 3, wiki: "Pausanias le Périégète" },
    { id: "lucien", nom: "Lucien de Samosate", naissance: 120, mort: 180, vers: true, role: "comique", langue: "grec", importance: 3, wiki: "Lucien de Samosate" },
    { id: "apulee", nom: "Apulée", naissance: 125, mort: 180, vers: true, role: "romancier", langue: "latin", importance: 3, wiki: "Apulée" },
    { id: "antoninus", nom: "Antoninus Liberalis", naissance: 150, mort: 210, vers: true, role: "mythographe", langue: "grec", importance: 1, wiki: "Antoninus Liberalis" },
    { id: "tryphiodore", nom: "Tryphiodore", naissance: 250, mort: 320, vers: true, role: "epique", langue: "grec", importance: 1, wiki: "Tryphiodore" },
    { id: "quintus", nom: "Quintus de Smyrne", naissance: 300, mort: 380, vers: true, role: "epique", langue: "grec", importance: 3, wiki: "Quintus de Smyrne" },
    { id: "claudien", nom: "Claudien", naissance: 370, mort: 404, vers: true, role: "epique", langue: "latin", importance: 3, wiki: "Claudien" },
    { id: "nonnos", nom: "Nonnos de Panopolis", naissance: 400, mort: 470, vers: true, role: "epique", langue: "grec", importance: 4, wiki: "Nonnos de Panopolis" },
    { id: "fulgence", nom: "Fulgence le Mythographe", naissance: 467, mort: 532, vers: true, role: "mythographe", langue: "latin", importance: 2, wiki: "Fulgence le Mythographe" },
    { id: "coluthos", nom: "Coluthos", naissance: 470, mort: 530, vers: true, role: "epique", langue: "grec", importance: 1, wiki: "Coluthos" },
    { id: "musee", nom: "Musée le Grammairien", naissance: 470, mort: 530, vers: true, role: "epique", langue: "grec", importance: 2, wiki: "Musée le Grammairien" },
];

// ---------- Les œuvres (du plus ancien au plus récent) ----------
export const OEUVRES: Oeuvre[] = [
    // Époque archaïque
    { id: "iliade", titre: "Iliade", annee: -750, vers: true, auteur: "homere", genre: "Épopée", importance: 5, wiki: "Iliade", resume: "La colère d'Achille pendant la guerre de Troie." },
    { id: "odyssee", titre: "Odyssée", annee: -725, vers: true, auteur: "homere", genre: "Épopée", importance: 5, wiki: "Odyssée", resume: "Le long retour d'Ulysse vers Ithaque." },
    { id: "theogonie", titre: "Théogonie", annee: -700, vers: true, auteur: "hesiode", genre: "Épopée", importance: 5, wiki: "Théogonie (Hésiode)", resume: "La naissance du monde et la généalogie des dieux." },
    { id: "travaux", titre: "Les Travaux et les Jours", annee: -690, vers: true, auteur: "hesiode", genre: "Poème didactique", importance: 3, wiki: "Les Travaux et les Jours", resume: "Prométhée, Pandore et le mythe des races." },
    { id: "hymnes-homeriques", titre: "Hymnes homériques", annee: -600, vers: true, genre: "Hymnes", importance: 4, wiki: "Hymnes homériques", resume: "Trente-trois hymnes anonymes aux dieux (Déméter, Apollon, Hermès…)." },
    { id: "bouclier", titre: "Le Bouclier d'Héraclès", annee: -580, vers: true, auteur: "hesiode", genre: "Épopée", importance: 1, wiki: "Bouclier d'Héraclès", resume: "Le combat d'Héraclès contre Cycnos (attribué à Hésiode)." },
    { id: "catalogue", titre: "Catalogue des femmes", annee: -570, vers: true, auteur: "hesiode", genre: "Épopée", importance: 2, wiki: "Catalogue des femmes", resume: "Les héroïnes aimées des dieux et leurs descendants (attribué à Hésiode)." },
    { id: "geryoneide", titre: "Géryonéide", annee: -580, vers: true, auteur: "stesichore", genre: "Poésie lyrique", importance: 1, wiki: "en:Geryoneis", resume: "Héraclès contre le géant Géryon, vu du côté du monstre." },
    { id: "sappho-poemes", titre: "Poèmes de Sappho", annee: -600, vers: true, auteur: "sappho", genre: "Poésie lyrique", importance: 2, wiki: "en:Poetry of Sappho", resume: "Dont l'Hymne à Aphrodite et les noces d'Hector et Andromaque." },

    // Époque classique
    { id: "olympiques", titre: "Olympiques", annee: -476, vers: true, auteur: "pindare", genre: "Poésie lyrique", importance: 3, wiki: "Olympiques (Pindare)", resume: "Odes aux vainqueurs des jeux, pleines de mythes (Pélops, Bellérophon…)." },
    { id: "bacchylide-odes", titre: "Odes et dithyrambes", annee: -470, vers: true, auteur: "bacchylide", genre: "Poésie lyrique", importance: 1, wiki: "Bacchylide", resume: "Thésée au fond de la mer, Héraclès et Méléagre aux Enfers." },
    { id: "sept", titre: "Les Sept contre Thèbes", annee: -467, auteur: "eschyle", genre: "Tragédie", importance: 3, wiki: "Les Sept contre Thèbes", resume: "Étéocle et Polynice, les fils d'Œdipe, s'entretuent." },
    { id: "suppliantes-eschyle", titre: "Les Suppliantes", annee: -463, vers: true, auteur: "eschyle", genre: "Tragédie", importance: 2, wiki: "Les Suppliantes (Eschyle)", resume: "Les Danaïdes fuient leurs cousins et demandent asile à Argos." },
    { id: "orestie", titre: "L'Orestie", annee: -458, auteur: "eschyle", genre: "Tragédie", importance: 5, wiki: "Orestie", resume: "Trilogie : meurtre d'Agamemnon, vengeance d'Oreste, procès devant Athéna." },
    { id: "promethee", titre: "Prométhée enchaîné", annee: -450, vers: true, auteur: "eschyle", genre: "Tragédie", importance: 4, wiki: "Prométhée enchaîné", resume: "Prométhée puni par Zeus pour avoir donné le feu aux hommes (attribution discutée)." },
    { id: "ajax", titre: "Ajax", annee: -445, vers: true, auteur: "sophocle", genre: "Tragédie", importance: 2, wiki: "Ajax (Sophocle)", resume: "La folie et le suicide d'Ajax après la mort d'Achille." },
    { id: "antigone", titre: "Antigone", annee: -441, vers: true, auteur: "sophocle", genre: "Tragédie", importance: 4, wiki: "Antigone (Sophocle)", resume: "Antigone enterre son frère Polynice malgré l'interdit de Créon." },
    { id: "trachiniennes", titre: "Les Trachiniennes", annee: -435, vers: true, auteur: "sophocle", genre: "Tragédie", importance: 1, wiki: "Les Trachiniennes", resume: "Déjanire et la tunique empoisonnée qui tue Héraclès." },
    { id: "alceste", titre: "Alceste", annee: -438, auteur: "euripide", genre: "Tragédie", importance: 3, wiki: "Alceste (Euripide)", resume: "Alceste meurt à la place de son mari ; Héraclès la ramène des Enfers." },
    { id: "medee", titre: "Médée", annee: -431, auteur: "euripide", genre: "Tragédie", importance: 5, wiki: "Médée (Euripide)", resume: "Abandonnée par Jason, Médée se venge en tuant ses enfants." },
    { id: "oedipe-roi", titre: "Œdipe roi", annee: -429, vers: true, auteur: "sophocle", genre: "Tragédie", importance: 5, wiki: "Œdipe roi", resume: "Œdipe découvre qu'il a tué son père et épousé sa mère." },
    { id: "hippolyte", titre: "Hippolyte", annee: -428, auteur: "euripide", genre: "Tragédie", importance: 3, wiki: "Hippolyte (Euripide)", resume: "Phèdre aime son beau-fils Hippolyte, qui en meurt." },
    { id: "andromaque", titre: "Andromaque", annee: -425, vers: true, auteur: "euripide", genre: "Tragédie", importance: 2, wiki: "Andromaque (Euripide)", resume: "La veuve d'Hector, captive de Néoptolème." },
    { id: "hecube", titre: "Hécube", annee: -424, vers: true, auteur: "euripide", genre: "Tragédie", importance: 2, wiki: "Hécube (Euripide)", resume: "La reine de Troie, réduite en esclavage, venge son fils." },
    { id: "suppliantes-euripide", titre: "Les Suppliantes", annee: -423, vers: true, auteur: "euripide", genre: "Tragédie", importance: 1, wiki: "Les Suppliantes (Euripide)", resume: "Les mères des Sept demandent à Thésée d'enterrer leurs fils." },
    { id: "electre-euripide", titre: "Électre", annee: -420, vers: true, auteur: "euripide", genre: "Tragédie", importance: 2, wiki: "Électre (Euripide)", resume: "Électre et Oreste tuent leur mère Clytemnestre." },
    { id: "heracles", titre: "La Folie d'Héraclès", annee: -416, vers: true, auteur: "euripide", genre: "Tragédie", importance: 2, wiki: "La Folie d'Héraclès", resume: "Rendu fou par Héra, Héraclès tue sa femme et ses enfants." },
    { id: "troyennes", titre: "Les Troyennes", annee: -415, auteur: "euripide", genre: "Tragédie", importance: 3, wiki: "Les Troyennes", resume: "Le sort des femmes de Troie après la chute de la ville." },
    { id: "electre-sophocle", titre: "Électre", annee: -413, vers: true, auteur: "sophocle", genre: "Tragédie", importance: 3, wiki: "Électre (Sophocle)", resume: "Électre attend le retour d'Oreste pour venger Agamemnon." },
    { id: "iphigenie-tauride", titre: "Iphigénie en Tauride", annee: -414, vers: true, auteur: "euripide", genre: "Tragédie", importance: 2, wiki: "Iphigénie en Tauride (Euripide)", resume: "Iphigénie, prêtresse en Tauride, retrouve son frère Oreste." },
    { id: "ion", titre: "Ion", annee: -413, vers: true, auteur: "euripide", genre: "Tragédie", importance: 1, wiki: "Ion (Euripide)", resume: "Ion, fils caché d'Apollon et de Créuse, retrouve sa mère." },
    { id: "helene", titre: "Hélène", annee: -412, auteur: "euripide", genre: "Tragédie", importance: 2, wiki: "Hélène (Euripide)", resume: "La vraie Hélène était en Égypte : à Troie, ce n'était qu'un fantôme." },
    { id: "pheniciennes", titre: "Les Phéniciennes", annee: -410, vers: true, auteur: "euripide", genre: "Tragédie", importance: 1, wiki: "Les Phéniciennes", resume: "La guerre des fils d'Œdipe vue par Jocaste." },
    { id: "philoctete", titre: "Philoctète", annee: -409, auteur: "sophocle", genre: "Tragédie", importance: 2, wiki: "Philoctète (Sophocle)", resume: "Ulysse doit ramener Philoctète et l'arc d'Héraclès à Troie." },
    { id: "oreste", titre: "Oreste", annee: -408, auteur: "euripide", genre: "Tragédie", importance: 2, wiki: "Oreste (Euripide)", resume: "Oreste, poursuivi après le meurtre de sa mère." },
    { id: "cyclope", titre: "Le Cyclope", annee: -408, vers: true, auteur: "euripide", genre: "Drame satyrique", importance: 1, wiki: "Le Cyclope", resume: "Ulysse et le cyclope Polyphème, version comique avec des satyres." },
    { id: "bacchantes", titre: "Les Bacchantes", annee: -405, auteur: "euripide", genre: "Tragédie", importance: 4, wiki: "Les Bacchantes", resume: "Dionysos se venge de Penthée, roi de Thèbes, qui le rejette." },
    { id: "iphigenie-aulis", titre: "Iphigénie à Aulis", annee: -405, auteur: "euripide", genre: "Tragédie", importance: 3, wiki: "Iphigénie à Aulis", resume: "Agamemnon doit sacrifier sa fille pour que la flotte parte pour Troie." },
    { id: "grenouilles", titre: "Les Grenouilles", annee: -405, auteur: "aristophane", genre: "Comédie", importance: 3, wiki: "Les Grenouilles", resume: "Dionysos descend aux Enfers chercher un grand poète tragique." },
    { id: "oedipe-colone", titre: "Œdipe à Colone", annee: -401, auteur: "sophocle", genre: "Tragédie", importance: 3, wiki: "Œdipe à Colone", resume: "Œdipe aveugle, guidé par Antigone, vient mourir près d'Athènes." },
    { id: "banquet", titre: "Le Banquet", annee: -385, vers: true, auteur: "platon", genre: "Dialogue philosophique", importance: 3, wiki: "Le Banquet (Platon)", resume: "Discours sur l'amour, dont le mythe des androgynes d'Aristophane." },
    { id: "mythe-er", titre: "Le mythe d'Er (La République)", annee: -375, vers: true, auteur: "platon", genre: "Dialogue philosophique", importance: 2, wiki: "Mythe d'Er", resume: "Un soldat revenu de la mort raconte le sort des âmes." },
    { id: "critias", titre: "Critias", annee: -360, vers: true, auteur: "platon", genre: "Dialogue philosophique", importance: 3, wiki: "Critias (Platon)", resume: "Le récit de l'Atlantide, l'île engloutie." },

    // Époque hellénistique
    { id: "alexandra", titre: "Alexandra", annee: -280, vers: true, auteur: "lycophron", genre: "Poème", importance: 1, wiki: "Lycophron", resume: "Les prophéties obscures de Cassandre sur la chute de Troie." },
    { id: "idylles", titre: "Idylles", annee: -270, vers: true, auteur: "theocrite", genre: "Poésie bucolique", importance: 2, wiki: "Idylles (Théocrite)", resume: "Poèmes pastoraux : Polyphème amoureux, Hylas, le petit Héraclès." },
    { id: "hymnes-callimaque", titre: "Hymnes et Aitia", annee: -265, vers: true, auteur: "callimaque", genre: "Poésie", importance: 2, wiki: "en:Aetia (Callimachus)", resume: "Hymnes aux dieux et « Causes » : les origines des rites et des légendes." },
    { id: "argonautiques", titre: "Argonautiques", annee: -250, vers: true, auteur: "apollonios", genre: "Épopée", importance: 4, wiki: "Argonautiques (Apollonios de Rhodes)", resume: "Jason et les Argonautes partent conquérir la Toison d'or." },
    { id: "catasterismes", titre: "Catastérismes", annee: -220, vers: true, auteur: "eratosthene", genre: "Mythographie", importance: 2, wiki: "Catastérismes", resume: "Les mythes qui expliquent les constellations." },

    // Rome
    { id: "catulle-64", titre: "Les Noces de Pélée et Thétis", annee: -60, vers: true, auteur: "catulle", genre: "Poème", importance: 2, wiki: "en:Catullus 64", resume: "Le poème 64 : les noces des parents d'Achille et l'abandon d'Ariane." },
    { id: "passions", titre: "Passions d'amour", annee: -40, vers: true, auteur: "parthenios", genre: "Mythographie", importance: 1, wiki: "Parthénios de Nicée", resume: "Trente-six histoires d'amours malheureuses tirées des mythes." },
    { id: "bibliotheque-historique", titre: "Bibliothèque historique", annee: -30, vers: true, auteur: "diodore", genre: "Histoire", importance: 2, wiki: "Bibliothèque historique", resume: "Histoire universelle qui commence par les dieux et les héros." },
    { id: "georgiques", titre: "Géorgiques", annee: -29, auteur: "virgile", genre: "Poème didactique", importance: 2, wiki: "Géorgiques", resume: "Poème de la terre, qui se termine sur Orphée et Eurydice." },
    { id: "eneide", titre: "Énéide", annee: -19, auteur: "virgile", genre: "Épopée", importance: 5, wiki: "Énéide", resume: "Énée fuit Troie en flammes et fonde la lignée de Rome." },
    { id: "heroides", titre: "Héroïdes", annee: -15, vers: true, auteur: "ovide", genre: "Poésie", importance: 3, wiki: "Héroïdes", resume: "Lettres d'héroïnes à leurs amants absents (Pénélope, Didon, Médée…)." },
    { id: "metamorphoses", titre: "Les Métamorphoses", annee: 8, auteur: "ovide", genre: "Épopée", importance: 5, wiki: "Métamorphoses (Ovide)", resume: "Plus de 250 mythes de transformations, de la création à César." },
    { id: "fastes", titre: "Les Fastes", annee: 12, vers: true, auteur: "ovide", genre: "Poésie", importance: 2, wiki: "Fastes", resume: "Le calendrier romain et les légendes de chaque fête." },
    { id: "fables-hygin", titre: "Fables", annee: 10, vers: true, auteur: "hygin", genre: "Mythographie", importance: 3, wiki: "en:Fabulae", resume: "Près de 300 résumés de mythes, une mine pour les généalogies." },
    { id: "medee-seneque", titre: "Médée", annee: 50, vers: true, auteur: "seneque", genre: "Tragédie", importance: 3, wiki: "Médée (Sénèque)", resume: "La vengeance de Médée, en version romaine." },
    { id: "phedre-seneque", titre: "Phèdre", annee: 54, vers: true, auteur: "seneque", genre: "Tragédie", importance: 3, wiki: "Phèdre (Sénèque)", resume: "Phèdre et Hippolyte ; la pièce qu'imitera Racine." },
    { id: "oedipe-seneque", titre: "Œdipe", annee: 55, vers: true, auteur: "seneque", genre: "Tragédie", importance: 1, wiki: "Œdipe (Sénèque)", resume: "La découverte d'Œdipe, dans une Thèbes ravagée par la peste." },
    { id: "troyennes-seneque", titre: "Les Troyennes", annee: 56, vers: true, auteur: "seneque", genre: "Tragédie", importance: 1, wiki: "Les Troyennes (Sénèque)", resume: "Andromaque, Hécube et la mort d'Astyanax." },
    { id: "hercule-furieux", titre: "Hercule furieux", annee: 58, vers: true, auteur: "seneque", genre: "Tragédie", importance: 1, wiki: "Hercule furieux (Sénèque)", resume: "La folie d'Hercule, en version romaine." },
    { id: "thyeste", titre: "Thyeste", annee: 62, vers: true, auteur: "seneque", genre: "Tragédie", importance: 2, wiki: "Thyeste (Sénèque)", resume: "Atrée fait manger à son frère ses propres enfants." },
    { id: "argonautiques-vf", titre: "Argonautiques (latines)", annee: 80, vers: true, auteur: "valerius", genre: "Épopée", importance: 1, wiki: "Argonautiques (Valerius Flaccus)", resume: "L'expédition des Argonautes, réécrite en latin (inachevée)." },
    { id: "thebaide", titre: "Thébaïde", annee: 92, vers: true, auteur: "stace", genre: "Épopée", importance: 3, wiki: "Thébaïde (Stace)", resume: "La guerre des Sept contre Thèbes." },
    { id: "achilleide", titre: "Achilléide", annee: 95, vers: true, auteur: "stace", genre: "Épopée", importance: 1, wiki: "Achilléide", resume: "La jeunesse d'Achille, caché parmi les filles de Lycomède (inachevée)." },

    // Époque impériale et Antiquité tardive
    { id: "vies", titre: "Vies parallèles", annee: 100, vers: true, auteur: "plutarque", genre: "Biographies", importance: 2, wiki: "Vies parallèles", resume: "Dont les vies de Thésée et de Romulus, entre mythe et histoire." },
    { id: "bibliotheque", titre: "Bibliothèque", annee: 150, vers: true, auteur: "apollodore", genre: "Mythographie", importance: 4, wiki: "Bibliothèque (Pseudo-Apollodore)", resume: "Le grand résumé de la mythologie grecque, des dieux à Ulysse." },
    { id: "dialogues-dieux", titre: "Dialogues des dieux", annee: 165, vers: true, auteur: "lucien", genre: "Satire", importance: 2, wiki: "en:Dialogues of the Gods", resume: "Les dieux de l'Olympe se chamaillent, avec beaucoup d'humour." },
    { id: "description-grece", titre: "Description de la Grèce", annee: 170, vers: true, auteur: "pausanias", genre: "Géographie", importance: 3, wiki: "Description de la Grèce", resume: "Un guide de voyage plein de légendes locales et de sanctuaires." },
    { id: "ane-or", titre: "Les Métamorphoses (L'Âne d'or)", annee: 170, vers: true, auteur: "apulee", genre: "Roman", importance: 4, wiki: "Métamorphoses (Apulée)", resume: "Le roman de Lucius changé en âne, avec le conte d'Amour et Psyché." },
    { id: "metamorphoses-antoninus", titre: "Métamorphoses", annee: 180, vers: true, auteur: "antoninus", genre: "Mythographie", importance: 1, wiki: "Métamorphoses (Liberalis)", resume: "Quarante et un récits de transformations." },
    { id: "prise-ilion", titre: "La Prise d'Ilion", annee: 300, vers: true, auteur: "tryphiodore", genre: "Épopée", importance: 1, wiki: "Tryphiodore", resume: "Le cheval de Troie et la chute de la ville." },
    { id: "suite-homere", titre: "Suite d'Homère", annee: 360, vers: true, auteur: "quintus", genre: "Épopée", importance: 3, wiki: "Suite d'Homère", resume: "Ce qui se passe entre l'Iliade et l'Odyssée : Penthésilée, Memnon, le cheval." },
    { id: "rapt-proserpine", titre: "Le Rapt de Proserpine", annee: 397, vers: true, auteur: "claudien", genre: "Épopée", importance: 3, wiki: "Claudien", resume: "L'enlèvement de Proserpine (Perséphone) par Pluton." },
    { id: "dionysiaques", titre: "Dionysiaques", annee: 450, vers: true, auteur: "nonnos", genre: "Épopée", importance: 4, wiki: "Dionysiaques", resume: "La plus longue épopée grecque : la vie et la conquête de l'Inde par Dionysos." },
    { id: "enlevement-helene", titre: "L'Enlèvement d'Hélène", annee: 500, vers: true, auteur: "coluthos", genre: "Épopée", importance: 1, wiki: "Coluthos", resume: "Le jugement de Pâris et la fuite d'Hélène." },
    { id: "hero-leandre", titre: "Héro et Léandre", annee: 500, vers: true, auteur: "musee", genre: "Épopée", importance: 2, wiki: "Héro et Léandre", resume: "Léandre traverse l'Hellespont à la nage chaque nuit pour rejoindre Héro." },
    { id: "mythologies", titre: "Mythologies", annee: 510, vers: true, auteur: "fulgence", genre: "Mythographie", importance: 2, wiki: "Fulgence le Mythographe", resume: "Les mythes expliqués comme des allégories morales." },
];

export const auteurParId = new Map(AUTEURS.map((a) => [a.id, a]));
export const oeuvreParId = new Map(OEUVRES.map((o) => [o.id, o]));
export const oeuvresDe = (auteurId: string) => OEUVRES.filter((o) => o.auteur === auteurId).sort((a, b) => a.annee - b.annee);
// le filtre « genre » regroupe les genres précis en familles (la fiche garde le genre précis)
const FAMILLE: Record<string, string> = {
    "Épopée": "Épopée",
    "Tragédie": "Tragédie",
    "Comédie": "Comédie & satire",
    "Satire": "Comédie & satire",
    "Drame satyrique": "Comédie & satire",
    "Mythographie": "Mythographie",
    "Histoire": "Histoire & géographie",
    "Géographie": "Histoire & géographie",
    "Biographies": "Histoire & géographie",
    "Dialogue philosophique": "Philosophie",
    "Roman": "Roman",
};
export const familleGenre = (genre: string) => FAMILLE[genre] ?? "Poésie"; // hymnes, lyrique, bucolique, didactique…
export const GENRES = ["Épopée", "Tragédie", "Poésie", "Comédie & satire", "Mythographie", "Histoire & géographie", "Philosophie", "Roman"];

// la période couverte par la frise, et l'année de départ du curseur (l'âge d'or de la tragédie athénienne)
export const DEBUT = -850;
export const FIN = 560;
export const ANNEE_DEPART = -430;

// « 44 av. J.-C. » / « 8 apr. J.-C. », avec « vers » si la date est approximative
export const formatAnnee = (annee: number, vers?: boolean) =>
    `${vers ? "vers " : ""}${annee < 0 ? `${-annee} av. J.-C.` : `${annee} apr. J.-C.`}`;

export function formatPeriode(debut: number, fin: number, vers?: boolean) {
    const v = vers ? "vers " : "";
    if (debut < 0 && fin < 0) return `${v}${-debut} – ${v}${-fin} av. J.-C.`;
    if (debut > 0 && fin > 0) return `${v}${debut} – ${v}${fin} apr. J.-C.`;
    return `${formatAnnee(debut, vers)} – ${formatAnnee(fin, vers)}`;
}

// identifiant unique pour la sélection, commun aux deux types : « a:homere », « o:iliade »
export type Selection = { type: "auteur" | "oeuvre"; id: string } | null;
