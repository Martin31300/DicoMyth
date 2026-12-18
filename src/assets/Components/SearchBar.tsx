import type { Dispatch, SetStateAction } from "react";

interface SearchBarProps {
	search: string;
	setSearch: Dispatch<SetStateAction<string>>;
	placeholder?: string; // texte gris du champ vide
}

// Champ de recherche du dictionnaire : loupe à gauche, croix pour effacer à droite.
function SearchBar({ search, setSearch, placeholder = "Rechercher un personnage…" }: SearchBarProps) {
    return (
        <div className="SearchBar">
            <svg className="SearchBarLoupe" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
            </svg>
            <input
                value={search}
                onInput={(event) => setSearch((event.target as HTMLInputElement).value)}
                type="search"
                placeholder={placeholder}
                aria-label={placeholder.replace("…", "")}
                autoComplete="off"
            />
            {search && (
                <button type="button" className="SearchBarEfface" onClick={() => setSearch("")} aria-label="Effacer la recherche">×</button>
            )}
        </div>
    )
}

export default SearchBar;
