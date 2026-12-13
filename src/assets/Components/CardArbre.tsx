import "./CardArbre.css"
import { Handle, Position } from 'reactflow';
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

const CustomNode = ({ data }: custumNodeProps) => {
    return (
        <div className="DivCardArbre">
            {/* cardThumb : version réduite des images Wikimedia ; lazy + async : ne bloquent pas l'affichage */}
            <img src={cardThumb(data.image)} alt={data.name} className="ImgCardArbre" loading="lazy" decoding="async" onError={(e) => { if (hasPhoto(data.image) && e.currentTarget.src !== data.image) e.currentTarget.src = data.image; }} />
            <h3 className="TitreCardArbre">{data.name}</h3>
            <p className="DescriptionArbre">{data.descriptionCard}</p>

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