import ReactFlow, { Background, Controls, MiniMap, NodeMouseHandler, ReactFlowInstance, Viewport } from 'reactflow';
import CustomNode from '../Components/CardArbre';
import UnionNode, { UnionOuverte } from '../Components/UnionNode';
import TitreArbre from '../Components/TitreArbre';
import MondeNode from '../Components/MondeNode';
import LienEdge from '../Components/LienEdge';
import LegendeFamilles from '../Components/LegendeFamilles';
import { Navigate, NavLink, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { arbreDe } from '../../dataArbre';
import { MYTHOLOGIES, mythologie, type MythoCle } from '../../data/mythologies';
import { FAMILLES_PAR_MYTHO } from '../../lib/familles';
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

type ArbreNode = ReturnType<typeof arbreDe>['arbreNodes'][number];

function getPartnersLabel(node: ArbreNode): string {
    const rawTargets = (node.data as { targets?: unknown[] }).targets ?? [];
    const partners = rawTargets
        .map((t) => (typeof t === 'string' ? t : (t as { target?: string })?.target))
        .filter((target): target is string => typeof target === 'string' && target.startsWith('Union-'))
        .map((target) => target.slice('Union-'.length, target.lastIndexOf('-')))
        .filter((name, i, arr) => arr.indexOf(name) === i);
    return partners.length > 0 ? `avec ${partners.join(', ')}` : '';
}

// une position mémorisée par arbre (l'arbre grec garde l'ancienne clé pour ne pas perdre la position des visiteurs)
const cleVue = (mytho: MythoCle) => (mytho === 'grecque' ? 'arbre-viewport' : `arbre-viewport-${mytho}`);

function getStoredViewport(mytho: MythoCle): Viewport | undefined {
    try {
        const raw = sessionStorage.getItem(cleVue(mytho));
        return raw ? JSON.parse(raw) : undefined;
    } catch {
        return undefined
    }
}

// /arbre/:mytho : une adresse inconnue (ou /arbre seul) mène à l'arbre grec. La clé remonte tout l'arbre quand on
// change d'onglet : recherche, légende, bulle et position repartent de zéro.
function Arbre() {
    const { mytho } = useParams();
    if (!mythologie(mytho)) return <Navigate to="/arbre/grecque" replace />;
    return <ArbreMytho key={mytho} mytho={mytho as MythoCle} />;
}

function ArbreMytho({ mytho }: { mytho: MythoCle }) {
    const { arbreNodes, arbreEdges } = arbreDe(mytho);
    const vueMemorisee = useMemo(() => getStoredViewport(mytho), [mytho]);
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const reactFlowInstance = useRef<ReactFlowInstance | null>(null);
    const [familleFocus, setFamilleFocus] = useState<string | null>(null); // famille mise en avant par la légende (les autres cartes s'estompent)
    const [unionOuverte, setUnionOuverte] = useState<string | null>(null); // bulle du couple (voir UnionNode)

    useEffect(() => {
        if (!unionOuverte) return;
        const touche = (e: KeyboardEvent) => e.key === 'Escape' && setUnionOuverte(null);
        window.addEventListener('keydown', touche);
        return () => window.removeEventListener('keydown', touche);
    }, [unionOuverte]);

    const nodeTypes = useMemo(() => ({
        custom: CustomNode,
        union: UnionNode,
        titre: TitreArbre,
        monde: MondeNode,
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
        [arbreNodes]
    );
    // survol d'une union : ses liens (parents et enfants) prennent l'effet du survol d'un lien (classe lienAllume, Arbre.css)
    const [unionSurvolee, setUnionSurvolee] = useState<string | null>(null);
    const edges = useMemo(
        () =>
            unionSurvolee
                ? arbreEdges.map((e) => (e.source === unionSurvolee || e.target === unionSurvolee ? { ...e, className: 'lienAllume' } : e))
                : arbreEdges,
        [unionSurvolee, arbreEdges]
    );

    const searchResults = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return [];
        return arbreNodes
            .filter((n) => typeof n.position.x === 'number' && typeof n.position.y === 'number')
            .filter((n) => n.type === 'custom') // personnages seulement (pas les unions, titres ni mondes)
            .filter((n) => (n.data as { name: string }).name.trim().toLowerCase().includes(term))
            .slice(0, 8);
    }, [searchTerm, arbreNodes]);

    const focusNode = (node: ArbreNode) => {
        reactFlowInstance.current?.setCenter(node.position.x as number, node.position.y as number, {
            zoom: 1.5,
            duration: 800,
        });
        setSearchTerm('');
    };

    const onNodeClick: NodeMouseHandler = (_, node) => {
        if (node.type === 'union') {
            // une union n'a pas de page : son clic ouvre (ou referme) la bulle avec le nom du couple
            setUnionOuverte((u) => (u === node.id ? null : node.id));
            return;
        }
        if ((node as NodeData).data?.heroId) {
            navigate(`/profilHero/${(node as NodeData).data.heroId}`);
        }
    };

    const onMoveEnd = (_: unknown, viewport: Viewport) => {
        try {
            sessionStorage.setItem(cleVue(mytho), JSON.stringify(viewport))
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
            <nav className="arbre-onglets" aria-label="Choisir une mythologie">
                {MYTHOLOGIES.map((m) => (
                    <NavLink key={m.cle} to={`/arbre/${m.cle}`} className={({ isActive }) => (isActive ? 'actif' : '')}>
                        {m.label}
                    </NavLink>
                ))}
            </nav>
            <LegendeFamilles familles={FAMILLES_PAR_MYTHO[mytho]} focus={familleFocus} onChange={setFamilleFocus} />
            <UnionOuverte.Provider value={unionOuverte}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodeClick={onNodeClick}
                onPaneClick={() => setUnionOuverte(null)}
                onNodeMouseEnter={(_, node) => node.type === 'union' && setUnionSurvolee(node.id)}
                onNodeMouseLeave={(_, node) => node.type === 'union' && setUnionSurvolee(null)}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                proOptions={{ hideAttribution: true }}
                panOnScroll
                onlyRenderVisibleElements
                minZoom={0.03}
                maxZoom={4}
                zoomActivationKeyCode="Alt"
                onInit={(instance) => { reactFlowInstance.current = instance; }}
                defaultViewport={vueMemorisee}
                fitView={!vueMemorisee && mytho !== 'grecque' /* 1re visite d'un nouvel arbre : on le montre en entier */}
                onMoveEnd={onMoveEnd}
            >
                <Background />
                <Controls />
                <MiniMap />
            </ReactFlow>
            </UnionOuverte.Provider>
        </div>
    );
}

export default Arbre;
