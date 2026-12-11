import { useRef, useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { projects } from "../content/projects"
import Room from "../components/Room"

export default function Project() {
    const { slug } = useParams()
    const i = projects.findIndex((p) => p.slug === slug)
    const video = useRef<HTMLVideoElement>(null)
    const [playing, setPlaying] = useState(true)
    if (i < 0) return <Navigate to="/" replace />
    const p = projects[i]
    const next = projects[(i + 1) % projects.length]
    const toggle = () => {
        const v = video.current
        if (!v) return
        if (v.paused) v.play(); else v.pause()
        setPlaying(!v.paused)
    }
    return (
        <Room>
            <div className="project">
                <div className="project-media">
                    {p.video ? (
                        <video key={p.slug} ref={video} src={p.video} poster={p.poster?.src} autoPlay muted loop playsInline />
                    ) : (
                        <img src={p.poster?.src} alt={p.poster?.alt ?? p.title} />
                    )}
                    {p.video && (
                        <button className="round" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
                            {playing ? "❚❚" : "▶"}
                        </button>
                    )}
                </div>
                <aside className="card project-panel">
                    <p className="muted small">{p.brand}</p>
                    <h1>{p.title}</h1>
                    <p className="lead">{p.description}</p>
                    <dl>
                        {[["Role", p.role], ["Year", p.year], ["Runtime", p.runtime]].filter(([, v]) => v).map(([k, v]) => (
                            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                        ))}
                    </dl>
                    <div className="actions">
                        {next.slug && next !== p && <Link className="btn light" to={`/work/${next.slug}`}>Next: {next.title}</Link>}
                        <Link className="btn" to="/">All work</Link>
                    </div>
                </aside>
            </div>
        </Room>
    )
}
