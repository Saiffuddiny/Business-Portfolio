import Room from "../components/Room"
import { site } from "../content/site"

export default function About() {
    const a = site.about
    return (
        <Room>
            <div className="about">
                <section className="card about-main">
                    {a.portrait && <img src={a.portrait} alt={site.name} />}
                    <div>
                        <p className="muted small">About</p>
                        <h1>{a.headline}</h1>
                        <p className="lead">{a.text}</p>
                    </div>
                </section>
                <div className="services">
                    {a.services.map((s) => (
                        <section key={s.title} className="card"><h3>{s.title}</h3><p>{s.text}</p></section>
                    ))}
                </div>
            </div>
        </Room>
    )
}
