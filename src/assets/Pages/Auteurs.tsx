import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import "./Auteurs.css";
import Frise, { couleurRole } from "../Components/Frise";
import FicheAuteurs from "../Components/FicheAuteurs";
import SearchBar from "../Components/SearchBar";
import { ANNEE_DEPART, AUTEURS, auteurParId, familleGenre, formatAnnee, formatPeriode, GENRES, OEUVRES, oeuvreParId, oeuvresDe, ROLE_LABELS, ROLES } from "../../data/auteurs";
import type { Auteur, Langue, Oeuvre, Role, Selection } from "../../data/auteurs";
import { useResume } from "../../lib/wikiAuteurs";
import { sansAccents } from "../../lib/dictionnaire";

// Page « Auteurs » : les auteurs et les œuvres de la mythologie grecque et romaine, en trois onglets.
//   Frise   : la frise du temps (œuvres en haut, auteurs en bandes), la fiche s'ouvre dessous
//   Œuvres  : toutes les œuvres en cartes, avec recherche et filtre par genre
//   Auteurs : tous les auteurs en cartes
// Les filtres de rôle (épique, tragique…) et de langue valent pour les trois onglets.
// L'onglet et l'élément ouvert sont dans l'adresse (?onglet=oeuvres&fiche=o:iliade) : on peut partager le lien.

type Onglet = "frise" | "oeuvres" | "auteurs";
const ONGLETS: { cle: Onglet; label: string }[] = [
    { cle: "frise", label: "Frise" },
    { cle: "oeuvres", label: "Œuvres" },
    { cle: "auteurs", label: "Auteurs" },
];

const lireFiche = (v: string | null): Selection => {
    const m = v?.match(/^([ao]):(.+)$/);
    if (!m) return null;
    const type = m[1] === "a" ? "auteur" : "oeuvre";
    return (type === "auteur" ? auteurParId.has(m[2]) : oeuvreParId.has(m[2])) ? { type, id: m[2] } : null;
};

export default function Auteurs() {
    const [params, setParams] = useSearchParams();
    const onglet: Onglet = (["frise", "oeuvres", "auteurs"] as const).find((o) => o === params.get("onglet")) ?? "frise";
    const selection = lireFiche(params.get("fiche"));

    const [annee, setAnnee] = useState(ANNEE_DEPART);
    const [roles, setRoles] = useState<Role[]>(ROLES);
    const [langue, setLangue] = useState<Langue | "toutes">("toutes");
    const [recherche, setRecherche] = useState("");
    const [genre, setGenre] = useState("tous");
    const ficheRef = useRef<HTMLDivElement>(null);
    const [nbSelections, setNbSelections] = useState(0);

    const changer = useCallback(
        (o: Onglet, s: Selection) => {
            const p = new URLSearchParams();
            if (o !== "frise") p.set("onglet", o);
            if (s) p.set("fiche", `${s.type === "auteur" ? "a" : "o"}:${s.id}`);
            setParams(p, { replace: true });
        },
        [setParams],
    );
    const choisir = (s: Selection) => {
        changer(onglet, s);
        setNbSelections((n) => n + 1);
    };
    // depuis une grille : « Voir sur la frise » place le curseur sur l'élément
    const voirSurFrise = () => {
        if (selection?.type === "oeuvre") setAnnee(oeuvreParId.get(selection.id)!.annee);
        if (selection?.type === "auteur") {
            const a = auteurParId.get(selection.id)!;
            setAnnee(Math.round((a.naissance + a.mort) / 2) || 1);
        }
        changer("frise", selection);
        setNbSelections((n) => n + 1);
    };

    // ---------- filtres communs ----------
    // une œuvre anonyme (les Hymnes homériques) compte comme grecque et épique
    const auteurOk = (a?: Auteur) => (a ? roles.includes(a.role) && (langue === "toutes" || a.langue === langue) : roles.includes("epique") && langue !== "latin");
    const auteursFiltres = useMemo(() => AUTEURS.filter((a) => auteurOk(a)), [roles, langue]); // eslint-disable-line react-hooks/exhaustive-deps
    const oeuvresFiltrees = useMemo(
        () => OEUVRES.filter((o) => auteurOk(o.auteur ? auteurParId.get(o.auteur) : undefined)),
        [roles, langue], // eslint-disable-line react-hooks/exhaustive-deps
    );
    const toggleRole = (r: Role) => setRoles((rs) => (rs.length === ROLES.length ? [r] : rs.includes(r) ? (rs.length === 1 ? ROLES : rs.filter((x) => x !== r)) : [...rs, r]));

    // ---------- onglet Frise : la fiche est dessous ; on y descend à chaque choix (si elle n'est pas déjà visible) ----------
    useEffect(() => {
        if (onglet !== "frise" || nbSelections === 0) return;
        const haut = ficheRef.current?.getBoundingClientRect().top ?? 0;
        if (haut > window.innerHeight - 160) window.scrollTo({ top: haut + window.scrollY - 100, behavior: "smooth" });
    }, [nbSelections, onglet]);

    // ---------- onglets en cartes : la fiche s'ouvre dans un panneau à droite ; Échap le ferme ----------
    const panneauOuvert = onglet !== "frise" && !!selection;
    useEffect(() => {
        if (!panneauOuvert) return;
        const touche = (e: KeyboardEvent) => e.key === "Escape" && changer(onglet, null);
        window.addEventListener("keydown", touche);
        document.body.style.overflow = "hidden";
        return () => {
            window.removeEventListener("keydown", touche);
            document.body.style.overflow = "";
        };
    }, [panneauOuvert, onglet, changer]);

    const q = sansAccents(recherche).trim();
    const oeuvresGrille = oeuvresFiltrees.filter(
        (o) => (genre === "tous" || familleGenre(o.genre) === genre) && (!q || sansAccents(`${o.titre} ${o.auteur ? auteurParId.get(o.auteur)!.nom : ""}`).includes(q)),
    );
    const auteursGrille = auteursFiltres.filter((a) => !q || sansAccents(a.nom).includes(q));
    const vivants = auteursFiltres.filter((a) => a.naissance <= annee && annee <= a.mort);

    return (
        <main className="mainAuteurs">
            <header className="auteursTete">
                <h1>Auteurs</h1>
                <p>Les poètes, dramaturges et mythographes qui nous ont transmis les mythes, d'Homère à la fin de l'Antiquité.</p>
                <div className="auteursOnglets" role="tablist" aria-label="Vue">
                    {ONGLETS.map((o) => (
                        <button key={o.cle} type="button" role="tab" aria-selected={onglet === o.cle} className={onglet === o.cle ? "actif" : ""} onClick={() => changer(o.cle, onglet === "frise" || o.cle === "frise" ? selection : null)}>
                            {o.label}
                            <span>{o.cle === "oeuvres" ? oeuvresFiltrees.length : o.cle === "auteurs" ? auteursFiltres.length : ""}</span>
                        </button>
                    ))}
                </div>
            </header>

            {/* filtres communs aux trois onglets */}
            <div className="auteursFiltres">
                <div className="auteursRoles" role="group" aria-label="Filtrer par rôle">
                    {ROLES.map((r) => {
                        const actif = roles.includes(r) && roles.length < ROLES.length;
                        return (
                            <button key={r} type="button" aria-pressed={roles.includes(r)} className={actif ? "actif" : roles.includes(r) ? "" : "eteint"} onClick={() => toggleRole(r)}>
                                <i style={{ background: couleurRole(r) }} />
                                {ROLE_LABELS[r]}
                            </button>
                        );
                    })}
                    {roles.length < ROLES.length && (
                        <button type="button" className="auteursTous" onClick={() => setRoles(ROLES)}>
                            Tout afficher
                        </button>
                    )}
                </div>
                <div className="auteursLangue" role="group" aria-label="Langue">
                    {(["toutes", "grec", "latin"] as const).map((l) => (
                        <button key={l} type="button" aria-pressed={langue === l} className={langue === l ? "actif" : ""} onClick={() => setLangue(l)}>
                            {l === "toutes" ? "Grec & latin" : l === "grec" ? "Grec" : "Latin"}
                        </button>
                    ))}
                </div>
            </div>

            {onglet === "frise" && (
                <>
                    <p className="auteursAnnee">
                        <strong>{formatAnnee(annee)}</strong>
                        {vivants.length ? <> · en vie : {vivants.map((a) => a.nom).join(", ")}</> : <> · aucun auteur en vie à cette date</>}
                    </p>
                    <Frise oeuvres={oeuvresFiltrees} auteurs={auteursFiltres} selection={selection} onSelect={choisir} annee={annee} setAnnee={setAnnee} />
                    <p className="auteursAide">Glisse la pastille dorée pour changer d'année · Alt + molette ou + / − pour zoomer · glisse la frise pour te déplacer</p>
                    <div ref={ficheRef} className="auteursFiche">
                        <FicheAuteurs selection={selection} onSelect={choisir} />
                    </div>
                </>
            )}

            {onglet !== "frise" && (
                <section className="auteursGrilleZone">
                    <div className="auteursRecherche">
                        <SearchBar search={recherche} setSearch={setRecherche} placeholder={onglet === "oeuvres" ? "Rechercher une œuvre ou un auteur…" : "Rechercher un auteur…"} />
                    </div>
                    {onglet === "oeuvres" && (
                        <div className="auteursGenres" role="group" aria-label="Filtrer par genre">
                            {["tous", ...GENRES].map((g) => (
                                <button key={g} type="button" className={genre === g ? "actif" : ""} aria-pressed={genre === g} onClick={() => setGenre(g)}>
                                    {g === "tous" ? "Tous les genres" : g}
                                </button>
                            ))}
                        </div>
                    )}
                    <p className="auteursCompte">
                        {onglet === "oeuvres" ? `${oeuvresGrille.length} œuvre${oeuvresGrille.length > 1 ? "s" : ""}` : `${auteursGrille.length} auteur${auteursGrille.length > 1 ? "s" : ""}`}
                    </p>
                    <div className="auteursGrille">
                        {onglet === "oeuvres"
                            ? oeuvresGrille.map((o) => <CarteOeuvre key={o.id} o={o} onClick={() => choisir({ type: "oeuvre", id: o.id })} />)
                            : auteursGrille.map((a) => <CarteAuteur key={a.id} a={a} onClick={() => choisir({ type: "auteur", id: a.id })} />)}
                    </div>
                    {(onglet === "oeuvres" ? oeuvresGrille : auteursGrille).length === 0 && <p className="auteursVide">Rien ne correspond à ces filtres.</p>}
                </section>
            )}

            {panneauOuvert && (
                <div className="auteursPanneauFond" onClick={() => changer(onglet, null)}>
                    <aside className="auteursPanneau" role="dialog" aria-modal="true" aria-label="Fiche" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="auteursFermer" onClick={() => changer(onglet, null)} aria-label="Fermer la fiche">
                            ✕
                        </button>
                        <FicheAuteurs selection={selection} onSelect={choisir} onVoirFrise={voirSurFrise} />
                    </aside>
                </div>
            )}
        </main>
    );
}

// ---------- cartes (même style que le dictionnaire) ; l'image vient de Wikipédia, chargée quand la carte arrive à l'écran ----------
function useVisible<T extends Element>() {
    const ref = useRef<T>(null);
    const [vu, setVu] = useState(false);
    useEffect(() => {
        if (vu || !ref.current) return;
        const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVu(true), { rootMargin: "300px" });
        obs.observe(ref.current);
        return () => obs.disconnect();
    }, [vu]);
    return [ref, vu] as const;
}

function CarteOeuvre({ o, onClick }: { o: Oeuvre; onClick: () => void }) {
    const [ref, vu] = useVisible<HTMLButtonElement>();
    const resume = useResume(vu ? o.wiki : undefined);
    const auteur = o.auteur ? auteurParId.get(o.auteur) : undefined;
    return (
        <button ref={ref} type="button" className="carteA" onClick={onClick} style={{ ["--fiche-couleur" as string]: couleurRole(auteur?.role) }}>
            {resume?.image ? <img src={resume.image} alt="" loading="lazy" /> : <span className="carteAVide">{o.titre.charAt(0)}</span>}
            <span className="carteAFilet" />
            <span className="carteATexte">
                <small>{o.genre} · {formatAnnee(o.annee, o.vers)}</small>
                <strong>{o.titre}</strong>
                <em>{auteur ? auteur.nom : "Anonyme"}</em>
            </span>
        </button>
    );
}

function CarteAuteur({ a, onClick }: { a: Auteur; onClick: () => void }) {
    const [ref, vu] = useVisible<HTMLButtonElement>();
    const resume = useResume(vu ? a.wiki : undefined);
    const n = oeuvresDe(a.id).length;
    return (
        <button ref={ref} type="button" className="carteA" onClick={onClick} style={{ ["--fiche-couleur" as string]: couleurRole(a.role) }}>
            {resume?.image ? <img src={resume.image} alt="" loading="lazy" /> : <span className="carteAVide">{a.nom.charAt(0)}</span>}
            <span className="carteAFilet" />
            <span className="carteATexte">
                <small>{ROLE_LABELS[a.role]} · {a.langue === "grec" ? "Grec" : "Latin"}</small>
                <strong>{a.nom}</strong>
                <em>
                    {formatPeriode(a.naissance, a.mort, a.vers)} · {n} œuvre{n > 1 ? "s" : ""}
                </em>
            </span>
        </button>
    );
}
