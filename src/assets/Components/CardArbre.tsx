import "./CardArbre.css"
import { useEffect, useState } from "react";
import { Handle, Position, useStore } from 'reactflow';
import { cardThumb, hasPhoto } from "../../lib/thumb";
import { familleDe, couleurDe } from "../../lib/familles";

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
// MIS DE CÔTÉ (test) : à 0 les cartes gardent toujours leur image, le mode « nom seul » ne s'active plus jamais.
// Pour le remettre : ZOOM_DETAILS = 0.18 (dernier réglage choisi ; à l'origine 0,25).
const ZOOM_DETAILS = 0;

// Qualité des images selon le zoom (« niveau de détail ») : de loin une carte fait 40 à 80 px à l'écran, inutile de
// télécharger et décoder une image de 500 px. Paliers : zoom < 0,45 -> 120 px ; < 0,9 -> 330 px ; < 2 -> 500 px ; au-delà 960 px.
// (largeurs standard de Wikimedia ; les images des autres sites restent telles quelles)
const PALIERS_ZOOM = [0.45, 0.9, 2];
const LARGEURS_ZOOM = [120, 330, 500, 960];

// En dessous de ce zoom, on coupe les effets qu'on ne voit pas de loin (ombre floue, filtre, projecteur) : plus fluide.
const ZOOM_EFFETS = 0.6;


// Image d'une carte. Elle ne fait que MONTER en qualité : en dézoomant, une carte déjà chargée en grand garde son image
// (pas de nouveau téléchargement). En zoomant, la petite image reste affichée jusqu'à ce que la grande soit prête : pas de flash.
function useImageCarte(image: string, palier: number) {
    const [max, setMax] = useState(palier);
    const voulu = Math.max(max, palier);
    const cible = cardThumb(image, LARGEURS_ZOOM[voulu]);
    const [src, setSrc] = useState(cible);
    useEffect(() => {
        if (palier > max) setMax(palier);
    }, [palier, max]);
    useEffect(() => {
        if (!cible || cible === src) return;
        const img = new Image();
        img.onload = () => setSrc(cible);
        // grande version refusée (image d'origine plus petite que la largeur demandée) : on garde celle qu'on a
        img.src = cible;
        return () => { img.onload = null; };
    }, [cible, src]);
    return src;
}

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

// Projecteur doré qui suit la souris : on mémorise la position du curseur (en % de la carte) dans deux variables CSS.
// Le calcul se fait en pourcentage, donc il reste juste quel que soit le zoom de l'arbre.
function suivreSouris(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
}

const CustomNode = ({ data }: custumNodeProps) => {
    // sélecteur booléen : la carte ne se redessine que quand on franchit le seuil, pas à chaque molette
    const showDetails = useStore((s) => s.transform[2] >= ZOOM_DETAILS);
    const palier = useStore((s) => PALIERS_ZOOM.filter((z) => s.transform[2] >= z).length); // 0 à 3
    const leger = useStore((s) => s.transform[2] < ZOOM_EFFETS);
    const src = useImageCarte(data.image, palier);
    // code couleur : la famille du personnage (lib/familles.ts) donne --famille, couleur de l'ombre derrière la carte (CardArbre.css)
    const famille = familleDe(data.name);
    const style = { '--famille': couleurDe(famille), ...(showDetails ? {} : { height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }) } as React.CSSProperties;
    return (
        <div className={"DivCardArbre" + (showDetails ? "" : " CardDezoom") + (leger ? " CardLegere" : "")} data-famille={famille} onMouseMove={suivreSouris} style={style}>
            {!showDetails && (
                <span style={{ fontSize: fitFontSize(data.name), fontWeight: 700, lineHeight: 1.15, padding: '0 10px', textAlign: 'center', overflowWrap: 'normal', color: 'var(--dark-color)' }}>
                    {data.name.trim()}
                </span>
            )}
            {showDetails && <>
            {/* version réduite des images Wikimedia, à la taille du zoom (useImageCarte) ; lazy + async : ne bloquent pas l'affichage */}
            <img src={src} alt={data.name} className={"ImgCardArbre" + (hasPhoto(data.image) ? "" : " ImgSansPhoto")} loading="lazy" decoding="async" onError={(e) => { if (hasPhoto(data.image) && e.currentTarget.src !== data.image) e.currentTarget.src = data.image; }} />
            <span className="ProjecteurCardArbre" />
            <span className="FiletCardArbre" />
            {/* panneau de verre dépoli posé sur le bas de l'image */}
            <div className="BarreCardArbre">
                <h3 className="TitreCardArbre">{data.name}</h3>
                {data.descriptionCard && <p className="DescriptionArbre">{data.descriptionCard}</p>}
            </div>
            </>}

            <Handle type="source" position={Position.Right} id="right" />
            <Handle type="target" position={Position.Left} id="left" />
            <Handle type="source" position={Position.Bottom} id="bottom" />
            <Handle type="target" position={Position.Top} id="top" />
            {/* départ par le haut : carte reliée à une union placée au-dessus d'elle (Héra -> Ixion) */}
            <Handle type="source" position={Position.Top} id="top" />
            <Handle type="source" position={Position.Left} id="left" />
            <Handle type="target" position={Position.Right} id="right" />
        </div>
    );
};

export default CustomNode;