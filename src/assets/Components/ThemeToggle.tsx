import { useEffect, useState } from "react";

type Theme = "light" | "dark";

// Bouton soleil / lune du menu. Le thème est posé sur <html data-theme="..."> (le script d'index.html le fait déjà au
// chargement) et mémorisé dans le navigateur.
function themeActuel(): Theme {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function ThemeToggle() {
    const [theme, setTheme] = useState<Theme>(themeActuel);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try { localStorage.setItem("dico-theme", theme); } catch { /* stockage indisponible : on ignore */ }
    }, [theme]);

    const versSombre = theme === "light";
    return (
        <button
            type="button"
            className="themeToggle"
            onClick={() => setTheme(versSombre ? "dark" : "light")}
            aria-label={versSombre ? "Activer le mode sombre" : "Activer le mode clair"}
            title={versSombre ? "Mode sombre" : "Mode clair"}
        >
            {versSombre ? (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
                </svg>
            ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
            )}
        </button>
    );
}

export default ThemeToggle;
