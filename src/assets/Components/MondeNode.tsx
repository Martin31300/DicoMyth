import { Handle, Position, type NodeProps } from 'reactflow';
import type { Monde } from '../../data/mythologies';
import './MondeNode.css';

// Un monde du schéma d'Yggdrasil (arbre nordique) : cercle coloré (Ásgard, Midgard…), « maison » pour un lieu
// (Valhalla, Útgard) ou simple étiquette. Pas de fiche : on ne fait que lire. Les liens s'accrochent sur les 4 côtés.
const COTES = [
    { id: 'top', position: Position.Top },
    { id: 'bottom', position: Position.Bottom },
    { id: 'left', position: Position.Left },
    { id: 'right', position: Position.Right },
];

const MondeNode = ({ data }: NodeProps<Monde>) => (
    <div
        className={`MondeNode MondeNode-${data.forme}`}
        style={{ width: data.w, height: data.h, '--monde': data.couleur } as React.CSSProperties}
    >
        <strong>{data.name}</strong>
        <span>{data.description}</span>
        {COTES.map((c) => (
            <span key={c.id}>
                <Handle type="source" position={c.position} id={c.id} />
                <Handle type="target" position={c.position} id={c.id} />
            </span>
        ))}
    </div>
);

export default MondeNode;
