import "./CardArbre.css"
import { Handle, Position, useStore } from 'reactflow';
import { cardThumb, hasPhoto } from "../../lib/thumb";

export interface heroCard {
    id: string,
    name: string,
    x: number,
    y: number,
    targets: [
        {
            target: string,
            sourceHandle: string,
            targetHandle: string
        }
    ],
    image: string,
    imageProfil: string,
    description: string,
    descriptionCard: string
}

interface custumNodeProps {
    data: heroCard
}

// En dessous de ce zoom, les cartes sont illisibles : on n'affiche plus ni image ni texte (beaucoup plus fluide).
const ZOOM_DETAILS = 0.25;

// Taille de police du nom quand on est dézoomé : la plus grande possible tant que le nom tient dans la case (160x180 px,
// on garde ~140x150 px utiles). Le nom peut passer sur plusieurs lignes ; plus il est long, plus la police est petite.
function fitFontSize(name: string): number {
    const words = name.trim().split(/\s+/);
    const W = 140, H = 150, CHAR = 0.6, LINE = 1.15; // CHAR = largeur moyenne d'une lettre grasse (en "em")
    for (let size = 60; size > 8; size--) {
        const perLine = Math.floor(W / (size * CHAR));
        if (words.some((w) => w.length > perLine)) continue; // un mot ne doit jamais dépasser
        let lines = 1, cur = 0;
        for (const w of words) {
            if (cur === 0) cur = w.length;
            else if (cur + 1 + w.length <= perLine) cur += 1 + w.length;
            else { lines++; cur = w.length; }
        }
        if (lines * size * LINE <= H) return size;
    }
    return 8;
}

const CustomNode = ({ data }: custumNodeProps) => {
    // sélecteur booléen : la carte ne se redessine que quand on franchit le seuil, pas à chaque molette
    const showDetails = useStore((s) => s.transform[2] >= ZOOM_DETAILS);
    return (
        <div className="DivCardArbre" style={showDetails ? undefined : { height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {!showDetails && (
                <span style={{ fontSize: fitFontSize(data.name), fontWeight: 700, lineHeight: 1.15, padding: '0 10px', textAlign: 'center', overflowWrap: 'normal' }}>
                    {data.name.trim()}
                </span>
            )}
            {showDetails && <>
            {/* cardThumb : version réduite des images Wikimedia ; lazy + async : ne bloquent pas l'affichage */}
            <img src={cardThumb(data.image)} alt={data.name} className="ImgCardArbre" loading="lazy" decoding="async" onError={(e) => { if (hasPhoto(data.image) && e.currentTarget.src !== data.image) e.currentTarget.src = data.image; }} />
            <h3 className="TitreCardArbre">{data.name}</h3>
            <p className="DescriptionArbre">{data.descriptionCard}</p>
            </>}

            <Handle type="source" position={Position.Right} id="right" />
            <Handle type="target" position={Position.Left} id="left" />
            <Handle type="source" position={Position.Bottom} id="bottom" />
            <Handle type="target" position={Position.Top} id="top" />
            <Handle type="source" position={Position.Left} id="left" />
            <Handle type="target" position={Position.Right} id="right" />
        </div>
    );
};

export default CustomNode;