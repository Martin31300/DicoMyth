import ReactFlow, { Background, Controls, MiniMap, NodeMouseHandler, ReactFlowInstance, Viewport } from 'reactflow';
import CustomNode from '../Components/CardArbre';
import UnionNode from '../Components/UnionNode';
import TitreArbre from '../Components/TitreArbre';
import LienEdge from '../Components/LienEdge';
import { useNavigate } from 'react-router-dom';
import { useMemo, useRef, useState } from 'react';
import { arbreNodes, arbreEdges } from '../../dataArbre';
import 'reactflow/dist/style.css';
import './Arbre.css';

interface NodeData {
    data: {
        heroId: string;
        id: string;
        name: string;
        image: string;
        imageProfil: string;
        description: string;
        descriptionCard: string;
    };
    id: string
}

function getPartnersLabel(node: (typeof arbreNodes)[number]): string {
    const rawTargets = (node.data as { targets?: unknown[] }).targets ?? [];
    const partners = rawTargets
        .map((t) => (typeof t === 'string' ? t : (t as { target?: string })?.target))
        .filter((target): target is string => typeof target === 'string' && target.startsWith('Union-'))
        .map((target) => target.slice('Union-'.length, target.lastIndexOf('-')))
        .filter((name, i, arr) => arr.indexOf(name) === i);
    return partners.length > 0 ? `avec ${partners.join(', ')}` : '';
}

const VIEWPORT_STORAGE_KEY = 'arbre-viewport';

function getStoredViewport(): Viewport | undefined {
    try {
        const raw = sessionStorage.getItem(VIEWPORT_STORAGE_KEY);
        return raw ? JSON.parse(raw) : undefined;
    } catch {
        return undefined
    }
}

function Arbre() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const reactFlowInstance = useRef<ReactFlowInstance | null>(null);

    const nodeTypes = useMemo(() => ({
        custom: CustomNode,
        union: UnionNode,
        titre: TitreArbre,
    }), []);

    const edgeTypes = useMemo(() => ({ lien: LienEdge }), []);

    const nodes = useMemo(
        () =>
            arbreNodes.map((node) => ({
                ...node,
                position: {
                    x: node.position.x ?? 0,
                    y: node.position.y ?? 0,
                },
            })),
        []
    );
    const edges = useMemo(() => arbreEdges, []);

    const searchResults = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return [];
        return arbreNodes
            .filter((n) => typeof n.position.x === 'number' && typeof n.position.y === 'number')
            .filter((n) => n.type !== 'union' && n.type !== 'titre')
            .filter((n) => (n.data as { name: string }).name.trim().toLowerCase().includes(term))
            .slice(0, 8);
    }, [searchTerm]);

    const focusNode = (node: (typeof arbreNodes)[number]) => {
        reactFlowInstance.current?.setCenter(node.position.x as number, node.position.y as number, {
            zoom: 1.5,
            duration: 800,
        });
        setSearchTerm('');
    };

    const onNodeClick: NodeMouseHandler = (_, node) => {
        if ((node as NodeData).data?.heroId && (node as NodeData).id !== 'Union') {
            navigate(`/profilHero/${(node as NodeData).data.heroId}`);
        }
    };

    const onMoveEnd = (_: unknown, viewport: Viewport) => {
        try {
            sessionStorage.setItem(VIEWPORT_STORAGE_KEY, JSON.stringify(viewport))
        } catch {
            // sessionStorage indisponible, on ignore
        }
    }

    return (
        <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
            <div className="arbre-search">
                <input
                    type="text"
                    placeholder="Rechercher un personnage..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchResults.length > 0 && (
                    <ul className="arbre-search-results">
                        {searchResults.map((node) => (
                            <li key={node.id} onClick={() => focusNode(node)}>
                                <span className="arbre-search-name">
                                    {(node.data as { name: string }).name.trim()}
                                </span>
                                {getPartnersLabel(node) && (
                                    <span className="arbre-search-partners">{getPartnersLabel(node)}</span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodeClick={onNodeClick}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                proOptions={{ hideAttribution: true }}
                panOnScroll
                onlyRenderVisibleElements
                minZoom={0.03}
                maxZoom={4}
                zoomActivationKeyCode="Alt"
                onInit={(instance) => { reactFlowInstance.current = instance; }}
                defaultViewport={getStoredViewport()}
                onMoveEnd={onMoveEnd}
            >
                <Background />
                <Controls />
                <MiniMap />
            </ReactFlow>
        </div>
    );
}

export default Arbre;
