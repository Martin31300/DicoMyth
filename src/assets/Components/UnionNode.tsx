import "./UnionNode.css";
import { createContext, useContext } from "react";
import { Handle, NodeToolbar, Position, type NodeProps } from 'reactflow';

// L'union dont la bulle est ouverte (une seule à la fois). C'est l'arbre (Arbre.tsx) qui la tient :
// clic sur une union = ouvre / referme, clic dans le vide ou Échap = referme.
export const UnionOuverte = createContext<string | null>(null);

// Union d'un couple : un petit médaillon doré avec un losange au centre ; au clic, une bulle avec le nom du couple.
// Les points d'accroche restent là (les liens s'y attachent) mais sont invisibles, voir UnionNode.css.
const UnionNode = ({ id, data }: NodeProps<{ couple?: string }>) => {
    const ouverte = useContext(UnionOuverte) === id;
    return (
        <div className={"UnionNode" + (ouverte ? " UnionNodeActif" : "")}>
            <NodeToolbar isVisible={ouverte} position={Position.Top} offset={12}>
                <div className="UnionBulle" role="status">
                    <small>Union</small>
                    <strong>{data.couple}</strong>
                </div>
            </NodeToolbar>

            <Handle type="source" position={Position.Bottom} id="bottom" />
            <Handle type="source" position={Position.Right} id="right" />
            <Handle type="source" position={Position.Left} id="left" />

            <Handle type="target" position={Position.Top} id="top" />
            {/* arrivée par le bas : partenaire placé sous l'union (Héra sous Ixion) */}
            <Handle type="target" position={Position.Bottom} id="bottom" />
            <Handle type="target" position={Position.Left} id="left" />
            <Handle type="target" position={Position.Right} id="right" />
        </div>
    );
};

export default UnionNode;
