import { useEffect, useRef, useState } from "react";
import { drag, range, scaleLinear, select, zoom, zoomIdentity } from "d3";
import type { ZoomTransform } from "d3";
import { auteurParId, DEBUT, FIN, formatAnnee, formatPeriode, ROLE_LABELS, ROLES } from "../../data/auteurs";
import type { Auteur, Oeuvre, Role, Selection } from "../../data/auteurs";
import { assignRows, layoutLevel, noeudSeul } from "../../lib/frise";

// La frise de la page Auteurs, portée depuis le dépôt « frise » (components/Timeline.tsx), au style de Dico :
//   - en haut, les ŒUVRES : un point par œuvre, plus haut si elle est plus importante ; trop serrées → bulle à ouvrir
//   - sous l'axe, la bande des ÉPOQUES, puis la piste des AUTEURS : une bande de la naissance à la mort,
//     de la couleur de leur rôle (épique, tragique…), rangée sur des étages
//   - le CURSEUR doré : on le fait glisser pour choisir une année ; les auteurs vivants à cette date s'éclairent
// Zoom : Alt + molette (ou pincement du trackpad), ou les boutons + / − ; glisser pour se déplacer.

const LARGEUR_DEFAUT = 1000;
const MARGE = 40;
const AXE_Y = 256;
const EPOQUES_Y = AXE_Y + 30;
const EPOQUE_H = 16;
const TITRE_AUTEURS_Y = AXE_Y + 72;
const AUTEURS_Y = AXE_Y + 80;
const BANDE_H = 16;
const ETAGE_H = 20;
const ETAGES_MIN = 5;   // étages affichés par défaut
const ETAGES_MAX = 20;  // quand on déplie la piste
const PASTILLE_L = 132;
const PASTILLE_H = 22;

// les grandes époques, dans une bande sous les années
const EPOQUES = [
    { nom: "Époque archaïque", debut: -850, fin: -480 },
    { nom: "Époque classique", debut: -480, fin: -323 },
    { nom: "Époque hellénistique", debut: -323, fin: -31 },
    { nom: "Haut-Empire romain", debut: -31, fin: 284 },
    { nom: "Antiquité tardive", debut: 284, fin: FIN },
];

export const couleurRole = (role?: Role) => (role ? `var(--role-${role})` : "var(--jaune-color)");

type Props = {
    oeuvres: Oeuvre[];
    auteurs: Auteur[];
    selection: Selection;
    onSelect: (s: Selection) => void;
    annee: number;
    setAnnee: (a: number) => void;
};

export default function Frise({ oeuvres, auteurs, selection, onSelect, annee, setAnnee }: Props) {
    const svgRef = useRef<SVGSVGElement>(null);
    const curseurRef = useRef<SVGGElement>(null);
    const boiteRef = useRef<HTMLDivElement>(null);
    const zoomRef = useRef<ReturnType<typeof zoom<SVGSVGElement, unknown>> | null>(null);
    const [largeur, setLargeur] = useState(LARGEUR_DEFAUT);
    const [transform, setTransform] = useState<ZoomTransform>(zoomIdentity);
    const [deplie, setDeplie] = useState(false);
    const [liste, setListe] = useState<{ ids: string[]; x: number; y: number } | null>(null);

    // le glissement du curseur est branché une seule fois : il lit le zoom et la règle à jour dans ces refs
    const transformRef = useRef<ZoomTransform>(zoomIdentity);
    const baseX = scaleLinear().domain([DEBUT, FIN]).range([MARGE, largeur - MARGE]);
    const baseXRef = useRef(baseX);
    useEffect(() => {
        transformRef.current = transform;
        baseXRef.current = baseX;
    });

    const zoomerDe = (facteur: number) => {
        if (svgRef.current && zoomRef.current) select(svgRef.current).transition().duration(200).call(zoomRef.current.scaleBy, facteur);
    };

    // ---------- la souris : zoom, glisser, défilement horizontal ----------
    useEffect(() => {
        const comportement = zoom<SVGSVGElement, unknown>()
            .scaleExtent([1, 60])
            // la molette seule fait défiler la page ; Alt/Ctrl + molette (ou pincement) zoome
            .filter((e: Event) => (e.type === "wheel" ? (e as WheelEvent).altKey || (e as WheelEvent).ctrlKey : !(e as MouseEvent).button))
            .translateExtent([[0, 0], [LARGEUR_DEFAUT, 600]])
            .on("zoom", (e) => {
                setTransform(e.transform);
                setListe(null);
            });
        const svg = svgRef.current!;
        select(svg).call(comportement);
        zoomRef.current = comportement;
        // glisser à deux doigts vers la gauche ou la droite : déplace la frise
        const molette = (e: WheelEvent) => {
            if (e.altKey || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
            e.preventDefault();
            comportement.translateBy(select(svg), -e.deltaX / transformRef.current.k, 0);
        };
        svg.addEventListener("wheel", molette, { passive: false });
        return () => svg.removeEventListener("wheel", molette);
    }, []);

    // la frise prend toute la largeur disponible
    useEffect(() => {
        const obs = new ResizeObserver(([e]) => setLargeur(Math.round(e.contentRect.width)));
        obs.observe(boiteRef.current!);
        return () => obs.disconnect();
    }, []);
    useEffect(() => {
        zoomRef.current?.translateExtent([[0, 0], [largeur, 600]]);
    }, [largeur]);

    useEffect(() => {
        const touche = (e: KeyboardEvent) => e.key === "Escape" && setListe(null);
        window.addEventListener("keydown", touche);
        return () => window.removeEventListener("keydown", touche);
    }, []);

    // glisser la pastille du curseur : pixel → année
    useEffect(() => {
        const glisser = drag<SVGGElement, unknown>()
            .container(svgRef.current!)
            .on("drag", (e) => {
                const a = Math.round(transformRef.current.rescaleX(baseXRef.current).invert(e.x));
                setAnnee(Math.min(Math.max(a === 0 ? 1 : a, DEBUT), FIN));
            });
        select(curseurRef.current!).call(glisser);
    }, [setAnnee]);

    // ---------- la règle années → pixels, et les graduations ----------
    const x = transform.rescaleX(baseX);
    const [premiere, derniere] = x.domain();
    const pxParAn = (largeur - 2 * MARGE) / (derniere - premiere);
    const graduations = pxParAn >= 50 ? range(Math.ceil(premiere), Math.floor(derniere) + 1).filter((a) => a !== 0) : x.ticks(Math.max(4, Math.floor(largeur / 120)));

    // importance minimale visible selon le zoom : ×1 → 4 et 5, ×2 → 3, ×4 → 2, ×8 → tout
    const importanceMin = Math.max(1, 4 - Math.floor(Math.log2(transform.k)));
    const selOeuvre = selection?.type === "oeuvre" ? selection.id : null;
    const selAuteur = selection?.type === "auteur" ? selection.id : null;

    // ---------- les œuvres (points et bulles) ----------
    const visibles = oeuvres.filter((o) => {
        const px = x(o.annee);
        return o.importance >= importanceMin && px > 0 && px < largeur;
    });
    const noeuds = [1, 2, 3, 4, 5].flatMap((niveau) =>
        layoutLevel(
            visibles
                .filter((o) => o.importance === niveau && o.id !== selOeuvre)
                .map((o) => ({ membre: o, titre: o.titre, importance: o.importance, x: x(o.annee) })),
        ),
    );
    // l'œuvre sélectionnée n'est jamais cachée dans une bulle
    const oeuvreSel = oeuvres.find((o) => o.id === selOeuvre);
    if (oeuvreSel && x(oeuvreSel.annee) > 0 && x(oeuvreSel.annee) < largeur) noeuds.push(noeudSeul(oeuvreSel, oeuvreSel.titre, oeuvreSel.importance, x(oeuvreSel.annee), true));
    const oeuvresListe = liste ? oeuvres.filter((o) => liste.ids.includes(o.id)).sort((a, b) => a.annee - b.annee) : [];

    // ---------- les auteurs (bandes sur des étages) ----------
    const candidats = auteurs
        .filter((a) => deplie || a.importance >= importanceMin || a.id === selAuteur)
        .flatMap((a) => {
            const x1 = Math.max(x(a.naissance), 0);
            const x2 = Math.min(x(a.mort), largeur);
            if (x2 <= x1) return [];
            const l = Math.max(x2 - x1, 4);
            const largeurNom = a.nom.length * 7;
            const dedans = l >= largeurNom + 8;
            return [{ a, x1, l, dedans, droite: dedans ? x1 + l : x1 + l + 6 + largeurNom }];
        });
    const etageDe = assignRows(candidats.map((c) => ({ gauche: c.x1, droite: c.droite, priorite: c.a.importance + (c.a.id === selAuteur ? 10 : 0) })));
    const places = candidats.map((c, i) => ({ ...c, etage: etageDe[i] }));
    const utilises = places.reduce((m, p) => Math.max(m, p.etage + 1), 0);
    const affiches = deplie ? Math.max(ETAGES_MIN, Math.min(utilises, ETAGES_MAX)) : ETAGES_MIN;
    const auteursVus = places.filter((p) => p.etage < affiches);
    const caches = places.length - auteursVus.length;
    const hauteur = AUTEURS_Y + affiches * ETAGE_H + 8;

    // légende : seulement les rôles qu'on voit (aucune couleur sans explication)
    let legendeX = MARGE + 76;
    const legende = ROLES.filter((r) => auteursVus.some((p) => p.a.role === r)).map((r) => {
        const e = { r, x: legendeX };
        legendeX += 14 + ROLE_LABELS[r].length * 6.2 + 14;
        return e;
    });

    // ---------- le curseur (collé au bord s'il sort de l'écran) ----------
    const brut = x(annee);
    const horsGauche = brut < 0;
    const horsDroite = brut > largeur;
    const curseurX = Math.min(Math.max(brut, 0), largeur);
    const pastilleX = Math.min(Math.max(curseurX - PASTILLE_L / 2, 0), largeur - PASTILLE_L);

    return (
        <div ref={boiteRef} className="frise">
            <svg
                ref={svgRef}
                width={largeur}
                height={hauteur}
                className="friseSvg"
                onClick={(e) => {
                    if (!(e.target as Element).closest("[data-bulle]")) setListe(null);
                }}
            >
                <line x1={MARGE} x2={largeur - MARGE} y1={AXE_Y} y2={AXE_Y} className="friseAxe" strokeWidth={1.5} />
                {graduations.map((t) => (
                    <g key={t} transform={`translate(${x(t)}, ${AXE_Y})`}>
                        <line y2={8} className="friseAxe" />
                        <text y={24} textAnchor="middle" className="friseGrad">
                            {t < 0 ? `${-t} av.` : t}
                        </text>
                    </g>
                ))}

                {/* les époques */}
                {EPOQUES.map((ep, i) => {
                    const x1 = Math.max(x(ep.debut), MARGE);
                    const x2 = Math.min(x(ep.fin), largeur - MARGE);
                    if (x2 <= x1) return null;
                    return (
                        <g key={ep.nom}>
                            <title>{`${ep.nom} · ${formatPeriode(ep.debut, ep.fin)}`}</title>
                            <rect x={x1} y={EPOQUES_Y} width={x2 - x1} height={EPOQUE_H} rx={4} className={`friseEpoque friseEpoque${i % 2}`} />
                            {x2 - x1 > ep.nom.length * 6.2 + 10 && (
                                <text x={(x1 + x2) / 2} y={EPOQUES_Y + 12} textAnchor="middle" className="friseEpoqueNom">
                                    {ep.nom}
                                </text>
                            )}
                        </g>
                    );
                })}

                {/* la piste des auteurs */}
                <rect x={MARGE} y={AUTEURS_Y - 2} width={largeur - 2 * MARGE} height={affiches * ETAGE_H + 2} className="frisePiste" />
                <text x={MARGE} y={TITRE_AUTEURS_Y} className="friseTitrePiste">
                    Auteurs
                </text>
                {legende.map(({ r, x: lx }) => (
                    <g key={r}>
                        <rect x={lx} y={TITRE_AUTEURS_Y - 9} width={10} height={10} rx={2} fill={couleurRole(r)} />
                        <text x={lx + 14} y={TITRE_AUTEURS_Y} className="friseLegende">
                            {ROLE_LABELS[r]}
                        </text>
                    </g>
                ))}
                {caches > 0 && !deplie && (
                    <text x={largeur - MARGE} y={TITRE_AUTEURS_Y} textAnchor="end" className="friseLien" onClick={() => setDeplie(true)}>
                        +{caches} masqué{caches > 1 ? "s" : ""} · tout afficher
                    </text>
                )}
                {deplie && (
                    <text x={largeur - MARGE} y={TITRE_AUTEURS_Y} textAnchor="end" className="friseLien" onClick={() => setDeplie(false)}>
                        Réduire ▲
                    </text>
                )}
                {auteursVus.map(({ a, x1, l, dedans, etage }) => {
                    const y = AUTEURS_Y + etage * ETAGE_H;
                    const vivant = a.naissance <= annee && annee <= a.mort;
                    const sel = a.id === selAuteur;
                    return (
                        <g key={a.id} className="friseAuteur" style={{ opacity: vivant || sel ? 1 : 0.42 }} onClick={() => onSelect({ type: "auteur", id: a.id })}>
                            <title>{`${a.nom} (${formatPeriode(a.naissance, a.mort, a.vers)}) · ${ROLE_LABELS[a.role]}`}</title>
                            <rect x={x1} y={y} width={l} height={BANDE_H} rx={4} fill={couleurRole(a.role)} fillOpacity={0.24} className={sel ? "friseSel" : undefined} />
                            <rect x={x1} y={y} width={Math.min(3, l)} height={BANDE_H} rx={1.5} fill={couleurRole(a.role)} />
                            <text x={dedans ? x1 + l / 2 : x1 + l + 6} y={y + 12} textAnchor={dedans ? "middle" : "start"} className="friseNomAuteur" pointerEvents="none">
                                {a.nom}
                            </text>
                        </g>
                    );
                })}

                {/* les œuvres */}
                {noeuds.map((n) => {
                    const premiere = n.membres[0];
                    const y = AXE_Y - 14 - premiere.importance * 36;
                    if (n.membres.length > 1) {
                        return (
                            <g
                                key={n.membres.map((o) => o.id).join("+")}
                                data-bulle
                                transform={`translate(${n.x}, ${y})`}
                                className="friseOeuvre"
                                onClick={() => setListe({ ids: n.membres.map((o) => o.id), x: n.x, y: y + n.rayon })}
                            >
                                <title>{`${n.membres.length} œuvres : clique pour voir la liste`}</title>
                                <line y2={AXE_Y - y} className="friseTrait" />
                                <circle r={n.rayon} className="friseBulle" />
                                <text y={4} textAnchor="middle" className="friseBulleNombre" pointerEvents="none">
                                    {n.membres.length}
                                </text>
                            </g>
                        );
                    }
                    const sel = premiere.id === selOeuvre;
                    const role = premiere.auteur ? auteurParId.get(premiere.auteur)?.role : undefined;
                    return (
                        <g key={premiere.id} transform={`translate(${n.x}, ${y})`} className="friseOeuvre" onClick={() => onSelect({ type: "oeuvre", id: premiere.id })}>
                            <title>{`${premiere.titre} · ${formatAnnee(premiere.annee, premiere.vers)}`}</title>
                            <line y2={AXE_Y - y} className="friseTrait" />
                            <circle r={n.rayon} fill={couleurRole(role)} className={sel ? "friseSel" : undefined} strokeWidth={3} />
                            {n.lignes.map((ligne, i) => (
                                <text key={i} y={-12 - (n.lignes.length - 1 - i) * 14} textAnchor="middle" className={sel ? "friseTitreOeuvre friseTitreSel" : "friseTitreOeuvre"}>
                                    {ligne}
                                </text>
                            ))}
                        </g>
                    );
                })}

                {/* le curseur, dessiné en dernier pour être au-dessus */}
                <line x1={curseurX} x2={curseurX} y1={PASTILLE_H + 4} y2={hauteur} className="friseCurseur" strokeDasharray={horsGauche || horsDroite ? "4 4" : undefined} pointerEvents="none" />
                <g ref={curseurRef} className="frisePastille">
                    <rect x={pastilleX} y={4} width={PASTILLE_L} height={PASTILLE_H} rx={11} />
                    <text x={pastilleX + PASTILLE_L / 2} y={19} textAnchor="middle" pointerEvents="none">
                        {`${horsGauche ? "◀ " : ""}${formatAnnee(annee)}${horsDroite ? " ▶" : ""}`}
                    </text>
                </g>
            </svg>

            {/* boutons de zoom */}
            <div className="friseZoom" onClick={(e) => e.stopPropagation()}>
                <button type="button" aria-label="Zoomer" title="Zoomer (ou Alt + molette)" onClick={() => zoomerDe(1.5)}>
                    +
                </button>
                <span />
                <button type="button" aria-label="Dézoomer" title="Dézoomer (ou Alt + molette)" onClick={() => zoomerDe(1 / 1.5)}>
                    −
                </button>
            </div>

            {/* la liste d'une bulle */}
            {liste && (
                <div className="friseListe" style={{ left: Math.min(Math.max(liste.x - 140, 8), largeur - 288), top: liste.y + 8 }}>
                    <div className="friseListeTete">
                        <span>{oeuvresListe.length} œuvres</span>
                        <button type="button" onClick={() => setListe(null)} aria-label="Fermer">
                            ✕
                        </button>
                    </div>
                    {oeuvresListe.map((o) => (
                        <button
                            type="button"
                            key={o.id}
                            onClick={() => {
                                onSelect({ type: "oeuvre", id: o.id });
                                setListe(null);
                            }}
                        >
                            <i style={{ background: couleurRole(o.auteur ? auteurParId.get(o.auteur)?.role : undefined) }} />
                            {o.titre} <span>{formatAnnee(o.annee, o.vers)}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
