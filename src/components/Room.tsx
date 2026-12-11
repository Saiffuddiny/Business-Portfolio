import type { ReactNode } from "react"
import { site } from "../content/site"

/* The same room image behind About, Contact and project pages */
export default function Room({ children }: { children: ReactNode }) {
    return (
        <main className="room" style={{ backgroundColor: site.roomBase }}>
            {site.room && <img className="room-bg" src={site.room} alt="" />}
            <div className="room-in">{children}</div>
        </main>
    )
}
