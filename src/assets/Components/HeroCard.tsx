import { useEffect, useRef, useState } from "react";
import { cardThumb, hasPhoto } from "../../lib/thumb";
import { useResume } from "../../lib/wikiAuteurs";
import type { Entree } from "../../lib/dictionnaire";
import "./HeroCard.css"

// Carte du dictionnaire : même esprit que celles de l'arbre (fond noir, filet doré, titre en serif).
function HeroCard({ entree }: { entree: Entree }) {
    if (entree.wiki) return <CarteLivre entree={entree} />;
    const photo = hasPhoto(entree.image);
    return (
        <article className="dicoCard" title={entree.copies > 1 ? `${entree.nom} — présent ${entree.copies} fois dans l'arbre` : entree.nom}>
            <img
                className={"dicoCardImg" + (photo ? "" : " dicoCardSansPhoto")}
                src={cardThumb(entree.image)}
                alt={entree.nom}
                loading="lazy"
                decoding="async"
            />
            <span className="dicoCardFilet" />
            <div className="dicoCardTexte">
                <h3>{entree.titre}</h3>
                {entree.precision && <p className="dicoCardPrecision">{entree.precision}</p>}
                {entree.sousTitre && <p className="dicoCardSous">{entree.sousTitre}</p>}
            </div>
        </article>
    )
}

export default HeroCard

// Auteur ou œuvre : l'image vient de Wikipédia, chargée seulement quand la carte approche de l'écran
function CarteLivre({ entree }: { entree: Entree }) {
    const ref = useRef<HTMLElement>(null);
    const [vu, setVu] = useState(false);
    useEffect(() => {
        if (vu || !ref.current) return;
        const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVu(true), { rootMargin: "300px" });
        obs.observe(ref.current);
        return () => obs.disconnect();
    }, [vu]);
    const resume = useResume(vu ? entree.wiki : undefined);
    return (
        <article ref={ref} className="dicoCard" title={entree.nom}>
            {resume?.image ? (
                <img className="dicoCardImg" src={resume.image} alt={entree.nom} loading="lazy" decoding="async" />
            ) : (
                <span className="dicoCardInitiale">{entree.titre.replace(/^(les |le |la |l')/i, "").charAt(0)}</span>
            )}
            <span className="dicoCardFilet" />
            <div className="dicoCardTexte">
                <p className="dicoCardSorte">{entree.sorte === "auteur" ? "Auteur" : "Œuvre"}</p>
                <h3>{entree.titre}</h3>
                {entree.precision && <p className="dicoCardPrecision">{entree.precision}</p>}
                {entree.sousTitre && <p className="dicoCardSous">{entree.sousTitre}</p>}
            </div>
        </article>
    );
}
