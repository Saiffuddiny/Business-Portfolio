import { Navigate, Route, Routes } from "react-router-dom"
import Nav from "./components/Nav"
import Work from "./pages/Work"
import Project from "./pages/Project"
import About from "./pages/About"
import Contact from "./pages/Contact"

export default function App() {
    return (
        <>
            <Nav />
            <Routes>
                <Route path="/" element={<Work />} />
                <Route path="/work/:slug" element={<Project />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    )
}
