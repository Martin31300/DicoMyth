import { createBrowserRouter } from "react-router";
import App from "./App";
import Dictionnaire from "./assets/Pages/Dictionnaire"
import Home from "./assets/Pages/Home";
import ProfilHero from "./assets/Pages/ProfilHero";
import Arbre from "./assets/Pages/Arbre";
import Auteurs from "./assets/Pages/Auteurs";
import { Navigate } from "react-router";

const Routes = createBrowserRouter([
    {
        element: <App />,
        children: [
            {
                element: <Home />,
                path: "/",
            },
            {
                element: <Dictionnaire />,
                path: "/dictionnaire",
            },
            {
                element: <ProfilHero />,
                path: "/profilHero/:id",
            },
            {
                // /arbre seul mène à l'arbre grec (voir Pages/Arbre.tsx)
                element: <Arbre />,
                path: "/arbre",
            },
            {
                element: <Arbre />,
                path: "/arbre/:mytho",
            },
            {
                element: <Auteurs />,
                path: "/auteurs",
            },
            {
                // l'ancienne page Mythes a été remplacée par Auteurs : les anciens liens y mènent
                element: <Navigate to="/auteurs" replace />,
                path: "/mythes",
            }
        ]
    }
])

export default Routes;