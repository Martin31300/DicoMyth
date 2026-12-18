// Titre affiché au-dessus d'un arbre (pas un personnage : pas de fiche, pas de recherche, pas de lien).
interface TitreProps {
    data: { name: string };
}

const TitreArbre = ({ data }: TitreProps) => (
    <div style={{
        width: 900,
        textAlign: 'center',
        color: 'var(--dark-color)',
        fontSize: 44,
        fontWeight: 700,
        letterSpacing: 1,
        pointerEvents: 'none',
        userSelect: 'none',
    }}>
        {data.name}
    </div>
);

export default TitreArbre;
