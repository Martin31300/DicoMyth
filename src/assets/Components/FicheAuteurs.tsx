import { useEffect, useState } from "react";
import { auteurParId, formatAnnee, formatPeriode, oeuvreParId, oeuvresDe, ROLE_LABELS } from "../../data/auteurs";
import type { Selection } from "../../data/auteurs";
import { getArticle, useResume } from "../../lib/wikiAuteurs";
import type { Section } from "../../lib/wikiAuteurs";
import { couleurRole } from "./Frise";

// La fiche d'un auteur ou d'une œuvre (page Auteurs) : ce qu'on sait (dates, genre, liens auteur ↔ œuvres),
// puis le résumé et l'image de Wikipédia, et « Lire la suite » qui dévoile l'article complet section par section,
// avec un sommaire (même fonctionnement que la fiche du dépôt « frise »).

const SECTIONS_PAR_CLIC = 3;

type Props = { selection: Selection; onSelect: (s: Selection) => void; onVoirFrise?: () => void };

export default function FicheAuteurs({ selection, onSelect, onVoirFrise }: Props) {
    const oeuvre = selection?.type === "oeuvre" ? oeuvreParId.get(selection.id) : undefined;
    const auteur = selection?.type === "auteur" ? auteurParId.get(selection.id) : oeuvre?.auteur ? auteurParId.get(oeuvre.auteur) : undefined;
    const wiki = oeuvre ? oeuvre.wiki : auteur?.wiki;
    const resume = useResume(wiki);
    // une œuvre sans article à elle renvoie vers l'article de son auteur : on le dit
    const articleDeLAuteur = !!oeuvre && !!auteur && oeuvre.wiki === auteur.wiki;

    if (!selection || (!oeuvre && !auteur)) {
        return <p className="ficheVide">Clique sur une œuvre ou un auteur pour ouvrir sa fiche.</p>;
    }

    const couleur = couleurRole(auteur?.role);
    return (
        <article className="ficheA" style={{ ["--fiche-couleur" as string]: couleur }}>
            <div className="ficheATete">
                <div className="ficheATexte">
                    <p className="ficheASurtitre">
                        {oeuvre ? <>Œuvre · {oeuvre.genre}</> : <>Auteur · {ROLE_LABELS[auteur!.role]} · {auteur!.langue === "grec" ? "Grec" : "Latin"}</>}
                    </p>
                    <h2>{oeuvre ? oeuvre.titre : auteur!.nom}</h2>
                    <p className="ficheADates">{oeuvre ? formatAnnee(oeuvre.annee, oeuvre.vers) : formatPeriode(auteur!.naissance, auteur!.mort, auteur!.vers)}</p>

                    {oeuvre && (
                        <p className="ficheALien">
                            {auteur ? (
                                <>
                                    par{" "}
                                    <button type="button" className="ficheAPuce" onClick={() => onSelect({ type: "auteur", id: auteur.id })}>
                                        <i style={{ background: couleur }} />
                                        {auteur.nom}
                                    </button>
                                </>
                            ) : (
                                "Auteur anonyme"
                            )}
                        </p>
                    )}
                    {oeuvre?.resume && <p className="ficheAResume">{oeuvre.resume}</p>}

                    {auteur && !oeuvre && (
                        <div className="ficheAOeuvres">
                            <span>Œuvres</span>
                            {oeuvresDe(auteur.id).map((o) => (
                                <button type="button" key={o.id} className="ficheAPuce" onClick={() => onSelect({ type: "oeuvre", id: o.id })}>
                                    {o.titre} <small>{formatAnnee(o.annee, o.vers)}</small>
                                </button>
                            ))}
                        </div>
                    )}
                    {onVoirFrise && (
                        <button type="button" className="ficheAFrise" onClick={onVoirFrise}>
                            Voir sur la frise →
                        </button>
                    )}
                </div>
                {resume?.image && (
                    <figure className="ficheAImage">
                        <img src={resume.image} alt={resume.titre} loading="lazy" />
                    </figure>
                )}
            </div>

            <div className="ficheAWiki">
                {resume === undefined && <p className="ficheAAttente">Chargement de Wikipédia…</p>}
                {resume === null && <p className="ficheAAttente">Wikipédia ne répond pas pour le moment.</p>}
                {resume && (
                    <>
                        {articleDeLAuteur && <p className="ficheANote">Cette œuvre n'a pas d'article à elle sur Wikipédia : voici celui de {auteur!.nom}.</p>}
                        {resume.anglais && <p className="ficheANote">Cette œuvre n'a d'article que sur le Wikipédia anglais : le texte ci-dessous est en anglais.</p>}
                        {resume.description && <p className="ficheADescription">{resume.description}</p>}
                        <p className="ficheAExtrait">{resume.extrait}</p>
                        <LireLaSuite key={resume.cle} titre={resume.cle} />
                        <p className="ficheASource">
                            Source :{" "}
                            <a href={resume.url} target="_blank" rel="noreferrer">
                                Wikipédia{resume.anglais ? " (en anglais)" : ""}, « {resume.titre} »
                            </a>{" "}
                            (CC BY-SA)
                        </p>
                    </>
                )}
            </div>
        </article>
    );
}

// « Lire la suite » : l'article complet, quelques sections à chaque clic, avec un sommaire cliquable
function LireLaSuite({ titre }: { titre: string }) {
    const [ouvert, setOuvert] = useState(false);
    const [montrees, setMontrees] = useState(SECTIONS_PAR_CLIC);
    const [sections, setSections] = useState<Section[] | null | undefined>(undefined);
    const [cible, setCible] = useState<number | null>(null);

    useEffect(() => {
        if (!ouvert) return;
        let vivant = true;
        getArticle(titre).then(
            (s) => vivant && setSections(s),
            () => vivant && setSections(null),
        );
        return () => {
            vivant = false;
        };
    }, [ouvert, titre]);

    // après avoir dévoilé les sections nécessaires, on défile jusqu'à celle demandée dans le sommaire
    useEffect(() => {
        if (cible === null) return;
        document.getElementById(`ficheA-s${cible}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
        setCible(null);
    }, [cible, montrees]);

    if (!ouvert) {
        return (
            <button type="button" className="ficheASuite" onClick={() => setOuvert(true)}>
                Lire la suite ▾
            </button>
        );
    }
    if (sections === undefined) return <p className="ficheAAttente">Chargement de l'article…</p>;
    if (sections === null) return <p className="ficheAAttente">Impossible de charger l'article.</p>;
    if (sections.length === 0) return <p className="ficheAAttente">L'article n'a pas d'autre section.</p>;

    const visibles = sections.slice(0, montrees);
    return (
        <div className="ficheAArticle">
            <nav className="ficheASommaire" aria-label="Sommaire de l'article">
                {sections.map((s, i) => (
                    <button
                        type="button"
                        key={i}
                        onClick={() => {
                            if (i >= montrees) setMontrees(i + 1);
                            setCible(i);
                        }}
                    >
                        {s.titre}
                    </button>
                ))}
            </nav>
            <div>
                {visibles.map((s, i) => (
                    <section key={i} id={`ficheA-s${i}`}>
                        <h3>{s.titre}</h3>
                        {s.blocs.map((b, k) => (b.type === "titre" ? <h4 key={k}>{b.texte}</h4> : <p key={k}>{b.texte}</p>))}
                    </section>
                ))}
                {montrees < sections.length && (
                    <button type="button" className="ficheASuite" onClick={() => setMontrees((n) => n + SECTIONS_PAR_CLIC)}>
                        Lire la suite ({sections.length - montrees} section{sections.length - montrees > 1 ? "s" : ""}) ▾
                    </button>
                )}
            </div>
        </div>
    );
}
