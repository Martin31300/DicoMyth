import "./Nav.css"
import { Link } from "react-router"
import ThemeToggle from "./ThemeToggle"

function Nav() {
    return (
        <nav className="Nav">
            <Link to="/"><img className="logo" src="/atlas-logo.svg" alt="Atlas" /></Link>

            <div className="divNav">
                <Link to="/arbre" className="linkNav">Arbre</Link>
                <Link to="/dictionnaire" className="linkNav">Dictionnaire</Link>
                <Link to="/auteurs" className="linkNav">Auteurs</Link>
                <ThemeToggle />

            </div>
        </nav>
    )
}

export default Nav