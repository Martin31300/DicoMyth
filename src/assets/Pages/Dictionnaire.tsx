import { useMemo, useState } from "react";
import { Link } from "react-router";
import "./Dictionnaire.css";
import HeroCard from "../Components/HeroCard";
import SearchBar from "../Components/SearchBar";
import { entrees, LETTRES, CATEGORIES, CATEGORIES_LIVRES, AUTRES, sansAccents, type Entree } from "../../lib/dictionnaire";
import { MYTHOLOGIES } from "../../data/mythologies";

// Dictionnaire : une carte par personnage (les copies de l'arbre sont regroupées, voir lib/dictionnaire.ts),
// rangées par lettre, avec recherche sans accents et index des lettres.
function Dictionnaire() {
    const [search, setSearch] = useState("");

    const [categorie, setCategorie] = useState("tous"); // "tous", une clé de CATEGORIES ou "autres"
    const [mytho, setMytho] = useState("toutes"); // "toutes" ou une mythologie : n'affiche que ses personnages

    // la mythologie et la recherche d'abord ; les compteurs des filtres se calculent sur ce résultat (« 5 » = 5 de plus si je clique)
    const trouves = useMemo(() => {
        const q = sansAccents(search).trim();
        const parMytho = mytho === "toutes" ? entrees : entrees.filter((e) => e.mytho === mytho);
        return q ? parMytho.filter((e) => e.cleRecherche.includes(q)) : parMytho;
    }, [search, mytho]);

    const compteurs = useMemo(() => {
        const n: Record<string, number> = { tous: trouves.length, autres: 0 };
        for (const e of trouves) {
            if (!e.categories.length) n.autres++;
            for (const c of e.categories) n[c] = (n[c] ?? 0) + 1;
        }
        return n;
    }, [trouves]);

    const resultats = useMemo(() => {
        if (categorie === "tous") return trouves;
        if (categorie === "autres") return trouves.filter((e) => !e.categories.length);
        return trouves.filter((e) => e.categories.includes(categorie));
    }, [trouves, categorie]);

    const filtres = [{ cle: "tous", label: "Tous" }, ...CATEGORIES, AUTRES, ...CATEGORIES_LIVRES];

    // déjà triées : il suffit de les ranger dans leur lettre
    const parLettre = useMemo(() => {
        const m = new Map<string, Entree[]>();
        for (const e of resultats) m.set(e.lettre, [...(m.get(e.lettre) ?? []), e]);
        return m;
    }, [resultats]);

    // défile jusqu'à la lettre, en s'arrêtant juste sous la barre des lettres (sa hauteur varie : 1 ou 2 lignes)
    const allerALettre = (lettre: string) => {
        const cible = document.getElementById(`lettre-${lettre}`);
        if (!cible) return;
        const barre = document.querySelector(".dicoIndex");
        const colle = barre && getComputedStyle(barre).position === "sticky";
        const menu = document.querySelector(".Nav")?.getBoundingClientRect().height ?? 0;
        const haut = menu + (colle ? barre.getBoundingClientRect().height : 0); // une fois collée, la barre sera sous le menu
        window.scrollTo({ top: window.scrollY + cible.getBoundingClientRect().top - haut - 12, behavior: "smooth" });
    };

    return (
        <main className="mainDico">
            <article className="heroDico">
                <h1 className="h1Dictionnaire">Dictionnaire</h1>
                <SearchBar search={search} setSearch={setSearch} placeholder="Rechercher un personnage, un auteur, une œuvre…" />
                <p className="dicoCompteur" aria-live="polite">
                    {resultats.length === 0
                        ? "Aucun résultat"
                        : `${resultats.length} ${categorie === "auteurs" ? "auteur" : categorie === "oeuvres" ? "œuvre" : "entrée"}${resultats.length > 1 ? "s" : ""}`}
                </p>
            </article>

            <div className="dicoFiltres dicoMythos" role="group" aria-label="Filtrer par mythologie">
                {[{ cle: "toutes", label: "Toutes les mythologies" }, ...MYTHOLOGIES].map((m) => (
                    <button
                        key={m.cle}
                        type="button"
                        className={mytho === m.cle ? "actif" : ""}
                        aria-pressed={mytho === m.cle}
                        onClick={() => setMytho(m.cle)}
                    >
                        {m.cle === "toutes" ? m.label : `Mythologie ${m.label.toLowerCase()}`}
                    </button>
                ))}
            </div>

            <div className="dicoFiltres" role="group" aria-label="Filtrer par catégorie">
                {filtres.map((f) => (
                    <button
                        key={f.cle}
                        type="button"
                        className={categorie === f.cle ? "actif" : ""}
                        aria-pressed={categorie === f.cle}
                        disabled={f.cle !== "tous" && !compteurs[f.cle] && categorie !== f.cle} /* la catégorie active reste cliquable */
                        onClick={() => setCategorie(f.cle)}
                    >
                        {f.label} <span>{compteurs[f.cle] ?? 0}</span>
                    </button>
                ))}
            </div>

            {/* index : les lettres sans personnage sont grisées */}
            <nav className="dicoIndex" aria-label="Aller à la lettre">
                {LETTRES.map((l) => (
                    <button key={l} type="button" disabled={!parLettre.has(l)} onClick={() => allerALettre(l)}>
                        {l}
                    </button>
                ))}
            </nav>

            {resultats.length === 0 && (
                <div className="dicoVide">
                    <p>Rien ne correspond{search ? <> à « {search} »</> : ""}{categorie !== "tous" ? " dans cette catégorie" : ""}.</p>
                    <button type="button" onClick={() => { setSearch(""); setCategorie("tous"); setMytho("toutes"); }}>Tout réafficher</button>
                </div>
            )}

            {LETTRES.filter((l) => parLettre.has(l)).map((lettre) => (
                <section key={lettre} id={`lettre-${lettre}`} className="lettreSection">
                    <h2 className="lettreTitre">
                        <span>{lettre}</span>
                        <small>{parLettre.get(lettre)!.length}</small>
                    </h2>
                    <div className="tabHeroes">
                        {parLettre.get(lettre)!.map((e) => (
                            <Link className="lienHeroCard" key={`${e.sorte}-${e.id}`} to={e.lien}>
                                <HeroCard entree={e} />
                            </Link>
                        ))}
                    </div>
                </section>
            ))}
        </main>
    );
}

export default Dictionnaire;
