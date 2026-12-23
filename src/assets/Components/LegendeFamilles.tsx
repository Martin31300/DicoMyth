import type { Famille } from "../../lib/familles";
import "./LegendeFamilles.css";

// Légende du code couleur de l'arbre. Un clic sur une famille met ses cartes en avant (les autres s'estompent) ;
// un second clic, ou « Tout afficher », remet tout. L'estompage se fait en CSS pur (règle générée ici) : aucune carte ne se redessine.
function LegendeFamilles({ familles, focus, onChange }: { familles: Famille[]; focus: string | null; onChange: (cle: string | null) => void }) {
    return (
        <div className="LegendeFamilles" role="group" aria-label="Légende des couleurs">
            {focus && (
                <style>{`.react-flow__node .DivCardArbre:not([data-famille="${focus}"]) { opacity: 0.12; }`}</style>
            )}
            {familles.map((f) => (
                <button
                    key={f.cle}
                    type="button"
                    className={"LegendeLigne" + (focus === f.cle ? " LegendeActive" : "")}
                    onClick={() => onChange(focus === f.cle ? null : f.cle)}
                    title={f.detail}
                    aria-pressed={focus === f.cle}
                >
                    <span className="LegendePastille" style={{ background: f.couleur }} />
                    {f.label}
                </button>
            ))}
            {focus && (
                <button type="button" className="LegendeReset" onClick={() => onChange(null)}>Tout afficher</button>
            )}
        </div>
    );
}

export default LegendeFamilles;
