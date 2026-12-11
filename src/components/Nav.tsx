import { NavLink } from "react-router-dom"
import { site } from "../content/site"

export default function Nav() {
    const cls = ({ isActive }: { isActive: boolean }) => (isActive ? "tab on" : "tab")
    return (
        <nav className="nav glass">
            <NavLink to="/" className="tab name">{site.name}</NavLink>
            <NavLink to="/" end className={cls}>Work</NavLink>
            <NavLink to="/about" className={cls}>About</NavLink>
            <NavLink to="/contact" className={cls}>Contact</NavLink>
        </nav>
    )
}
