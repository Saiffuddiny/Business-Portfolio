import { useState, type FormEvent } from "react"
import Room from "../components/Room"
import { site } from "../content/site"

export default function Contact() {
    const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle")
    const c = site.contact
    const send = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        if (!c.formEndpoint) {
            const body = `${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`
            location.href = `mailto:${c.email}?subject=${encodeURIComponent("New project")}&body=${encodeURIComponent(body)}`
            return
        }
        setState("sending")
        try {
            const r = await fetch(c.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
            setState(r.ok ? "sent" : "error")
        } catch { setState("error") }
    }
    return (
        <Room>
            <div className="contact">
                <section className="card">
                    <p className="muted small">Contact</p>
                    <h1>{c.headline}</h1>
                    <a className="pill" href={`mailto:${c.email}`}>{c.email}</a>
                    <p className="muted">{c.text}</p>
                </section>
                <form className="card form" onSubmit={send}>
                    <label>Name<input name="name" required placeholder="Your name" /></label>
                    <label>Email<input name="email" type="email" required placeholder="you@company.com" /></label>
                    <label>Project<textarea name="message" required rows={4} placeholder="Tell me about your business and the website you're looking to build." /></label>
                    <button className={state === "sent" ? "btn sent" : "btn light"} disabled={state === "sending"}>
                        {state === "sent" ? "Message sent" : state === "sending" ? "Sending…" : state === "error" ? "Couldn’t send. Try again" : "Send message"}
                    </button>
                </form>
            </div>
        </Room>
    )
}
