import TheCut from "../components/TheCut"
import { projects } from "../content/projects"
import { site } from "../content/site"

export default function Work() {
    return (
        <div style={{ position: "fixed", inset: 0 }}>
            <TheCut
                projects={projects}
                environment={site.room ? { src: site.room } : undefined}
                roomBase={site.roomBase}
                accent={site.accent}
            />
        </div>
    )
}
