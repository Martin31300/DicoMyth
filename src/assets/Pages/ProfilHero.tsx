import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { TOUS_LES_HEROS } from "../../data/mythologies";
import { getWikiProfile, originalOf, type WikiProfile, type WikiImage } from "../../lib/wiki";
import { getFamily, type Relative } from "../../lib/family";
import { hasPhoto } from "../../lib/thumb";
import "./ProfilHero.css";

type Hero = {
  id: string;
  name: string;
  image: string;
  imageProfil?: string;
  description?: string;
  descriptionCard: string;
};

// Le texte et les images viennent de Wikipédia / Wikimedia Commons (voir src/lib/wiki.ts),
// la famille vient de l'arbre (voir src/lib/family.ts). Plus rien à saisir à la main.
type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; profile: WikiProfile | null };

// Combien d'enfants on montre avant le bouton « Voir tout » (Zeus en a des dizaines).
const CHILDREN_SHOWN = 8;

// Une ligne de famille : « Enfants  Glaucus · Agénor · … voir les 6 autres ».
function FamilyRow({ label, people, limit }: { label: string; people: Relative[]; limit?: number }) {
  const [all, setAll] = useState(false);
  if (people.length === 0) return null;
  const shown = !limit || all ? people : people.slice(0, limit);
  return (
    <div className="familyRow">
      <div className="familyLabel">{label}</div>
      <div className="familyList">
        {shown.map((p, i) => (
          <span key={p.name}>
            {i > 0 && <span className="familySep"> · </span>}
            <Link to={`/profilHero/${p.id}`}>{p.name}</Link>
          </span>
        ))}
        {limit && !all && people.length > limit && (
          <>
            <span className="familySep"> · </span>
            <button type="button" className="familyMore" onClick={() => setAll(true)}>
              voir les {people.length - limit} autres
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// Si une miniature ne se charge pas, on passe à l'image d'origine (une seule fois).
const useOriginal = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const original = originalOf(e.currentTarget.src);
  if (original && e.currentTarget.src !== original) e.currentTarget.src = original;
};

function ProfilHero() {
  const { id } = useParams();
  const [hero, setHero] = useState<Hero | null>(null);
  const [state, setState] = useState<State>({ status: "loading" });
  const [activeSection, setActiveSection] = useState(0);
  const [leadOpen, setLeadOpen] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  useEffect(() => { setPortraitFailed(false); setLeadOpen(false); }, [id]); // nouvelle fiche : on réessaie l'image

  useEffect(() => {
    const found = TOUS_LES_HEROS.find((h) => h.id === id);
    if (
      found &&
      typeof found.name === "string" &&
      typeof found.image === "string" &&
      typeof found.descriptionCard === "string"
    ) {
      setHero(found as Hero);
    } else {
      setHero(null);
    }
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!hero) return;
    let cancelled = false; // évite d'afficher la réponse d'une ancienne page
    setState({ status: "loading" });
    setActiveSection(0);
    getWikiProfile(hero.name)
      .then((profile) => !cancelled && setState({ status: "done", profile }))
      .catch(() => !cancelled && setState({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [hero]);

  const family = useMemo(() => (hero ? getFamily(hero.name) : null), [hero]);
  const profile = state.status === "done" ? state.profile : null;
  const sections = profile?.sections ?? [];

  // Surligne dans le sommaire la section qui est en cours de lecture.
  useEffect(() => {
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveSection(Number(e.target.getAttribute("data-index")));
      },
      { rootMargin: "-90px 0px -70% 0px" },
    );
    document.querySelectorAll("[data-section]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections.length, id]);

  if (!hero) return <p>Héro non trouvé</p>;

  const name = hero.name.trim();
  // Image principale : celle de Wikipédia. L'ancienne image de l'arbre ne sert que si Wikipédia n'en a pas.
  const portrait =
    state.status === "done" ? profile?.leadImage || (hasPhoto(hero.imageProfil) ? hero.imageProfil : undefined) || (hasPhoto(hero.image) ? hero.image : undefined) : undefined;
  const hasFamily = !!family && (family.parents.length + family.partners.length + family.children.length > 0);
  const [lead, ...moreIntro] = profile?.intro ?? [];

  const goTo = (i: number) => document.getElementById(`s-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const figure = (image: WikiImage) => (
    <figure className="profilFigure">
      <a href={image.page} target="_blank" rel="noreferrer">
        <img src={image.url} alt={image.caption || `Illustration — ${name}`} loading="lazy" decoding="async" onError={useOriginal} />
      </a>
      <figcaption>{image.caption ? `${image.caption} · ` : ""}Wikimedia Commons</figcaption>
    </figure>
  );

  return (
    <main className="MainProfil">
      {/* En-tête : titre, résumé, famille, image */}
      <section className="profilTop">
        <div className="profilIntro">
          <div className="crumbs">
            <Link to="/dictionnaire">Dictionnaire</Link>
            <span>/</span>
            <span className="crumbNow">{name}</span>
          </div>
          {profile?.description && <div className="eyebrow">{profile.description}</div>}
          <h1 className="h1Profil">{name}</h1>

          {state.status === "loading" && <p className="wikiStatus">Chargement de la fiche…</p>}
          {state.status === "error" && (
            <p className="wikiStatus">Impossible de joindre Wikipédia pour le moment. Réessaie dans un instant.</p>
          )}
          {state.status === "done" && !profile && (
            <p className="wikiStatus">
              Aucune fiche Wikipédia fiable trouvée pour « {name} ». Tu peux l'indiquer dans src/wikiOverrides.json.
            </p>
          )}
          {profile?.lang === "en" && (
            <p className="wikiStatus">Aucun article en français : texte de Wikipédia en anglais.</p>
          )}
          {lead && (
            <>
              <p className={leadOpen ? "lead" : "lead leadClamp"}>{lead}</p>
              {lead.length > 260 && (
                <button type="button" className="leadToggle" onClick={() => setLeadOpen(!leadOpen)}>
                  {leadOpen ? "Réduire ↑" : "Lire la suite ↓"}
                </button>
              )}
            </>
          )}

          {hasFamily && family && (
            <section className="familyBox" aria-label="Famille">
              <FamilyRow label="Parents" people={family.parents} />
              <FamilyRow label="Conjoints" people={family.partners} />
              <FamilyRow label="Enfants" people={family.children} limit={CHILDREN_SHOWN} />
            </section>
          )}
        </div>

        {/* Cadre affiché seulement s'il y a une image (ou le temps du chargement). Sans image : aucun cadre. */}
        {(state.status === "loading" || (portrait && !portraitFailed)) && (
          <figure className="portrait">
            {portrait ? (
              <img
                src={portrait}
                alt={name}
                onError={(e) => {
                  const original = originalOf(e.currentTarget.src);
                  if (original && e.currentTarget.src !== original) e.currentTarget.src = original;
                  else setPortraitFailed(true); // l'image n'existe vraiment pas : on retire le cadre
                }}
              />
            ) : (
              <div className="portraitEmpty" aria-hidden="true" />
            )}
            {portrait && <figcaption>{name} · Wikimedia Commons</figcaption>}
          </figure>
        )}
      </section>

      {/* Corps : sommaire + article */}
      {profile && (moreIntro.length > 0 || sections.length > 0) && (
        <section className="profilBody">
          {sections.length > 0 && (
            <nav className="toc" aria-label="Sommaire">
              <div className="tocLabel">Sommaire</div>
              {sections.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  className={`tocItem ${i === activeSection ? "tocActive" : ""}`}
                  onClick={() => goTo(i)}
                >
                  {s.title}
                </button>
              ))}
            </nav>
          )}

          <article className="profilArticle">
            {moreIntro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}

            {sections.map((section, i) => {
              const firstText = section.blocks.findIndex((b) => b.kind === "text");
              return (
                <div key={i} id={`s-${i}`} data-section data-index={i} className="articleSection">
                  <h2>{section.title}</h2>
                  {section.blocks.map((b, bi) => (
                    <div key={bi} className="profilBlock">
                      {b.kind === "title" ? <h3>{b.text}</h3> : <p>{b.text}</p>}
                      {/* L'image de la section vient juste après son premier paragraphe : pas de flottant, donc pas de vide. */}
                      {bi === firstText && section.image && figure(section.image)}
                    </div>
                  ))}
                </div>
              );
            })}

            <p className="wikiSource">
              Source : <a href={profile.url} target="_blank" rel="noreferrer">Wikipédia — {profile.title}</a>, licence
              CC BY-SA 4.0. Images : Wikimedia Commons (clique sur une image pour voir son auteur et sa licence).
            </p>
          </article>
        </section>
      )}
    </main>
  );
}

export default ProfilHero;
