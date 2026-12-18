import { BaseEdge, getSmoothStepPath, EdgeProps } from 'reactflow';

// Lien de l'arbre. Même tracé « smoothstep » qu'avant, plus deux calques invisibles (la queue et la tête d'une comète)
// que le CSS (Arbre.css) n'affiche qu'au survol : le lien s'épaissit, une comète le parcourt, les autres liens s'estompent.
// pathLength=100 : la comète se règle en pourcentage du lien, quelle que soit sa longueur.
interface LienData {
    offset?: number;
    borderRadius?: number;
}

const LienEdge = ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, style }: EdgeProps<LienData>) => {
    const [chemin] = getSmoothStepPath({
        sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition,
        offset: data?.offset,
        borderRadius: data?.borderRadius,
    });
    return (
        <>
            <BaseEdge id={id} path={chemin} style={style} interactionWidth={16} />
            <path className="lienQueue" d={chemin} pathLength={100} />
            <path className="lienTete" d={chemin} pathLength={100} />
        </>
    );
};

export default LienEdge;
