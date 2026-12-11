import {
    startTransition,
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react"
import type {
    CSSProperties,
    ReactNode,
    KeyboardEvent as ReactKeyboardEvent,
    PointerEvent as ReactPointerEvent,
    RefObject,
} from "react"
import { createPortal } from "react-dom"
import { Link } from "react-router-dom"
const useIsStaticRenderer = () => false
import {
    AnimatePresence,
    motion,
    usePresence,
    useReducedMotion,
} from "framer-motion"

export type FileItem = {
    slug?: string
    video?: string
    poster?: { src: string; srcSet?: string; alt?: string }
    clip?: number
    focus?: number
    brand: string
    title: string
    role: string
    year: string
    runtime: string
    description: string
}

type Props = {
    projects?: FileItem[]
    environment?: { src: string; srcSet?: string; alt?: string }
    immersion?: boolean
    livingLight?: boolean
    realDepth?: boolean
    eyeFocus?: boolean
    moveWindow?: boolean
    accent?: string
    glass?: string
    button?: string
    buttonText?: string
    roomBase?: string
    font?: CSSProperties
    labels?: Partial<Labels>
    style?: CSSProperties
}

type Labels = {
    project: string
    of: string
    client: string
    role: string
    year: string
    runtime: string
    open: string
    next: string
}
const LABELS: Labels = {
    project: "Project",
    of: "of",
    client: "Client",
    role: "Role",
    year: "Year",
    runtime: "Runtime",
    open: "Open project",
    next: "Next project",
}

type Box = { left: number; top: number; width: number; height: number }

const SANS = 'var(--vp-font,"Geist","Inter",system-ui,sans-serif)'
const SERIF = SANS
const EASE = [0.22, 1, 0.36, 1] as const
const IOS_EASE = "cubic-bezier(.32,.72,0,1)"
const FPS = 24

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
let introSeen = false
/* Projects read on an earlier visit, so returning to Home never waits on the CMS */
let filesCache: FileItem[] = []
const pad = (v: number) => String(Math.floor(v)).padStart(2, "0")
const clipLength = (f: FileItem) => (f.clip && f.clip > 0 ? f.clip : 8)
const timecode = (s: number) =>
    `00:${pad(s / 60)}:${pad(s % 60)}:${pad((s % 1) * FPS)}`
const thumb = (src?: string) => src ?? ""
const NO_FILES: FileItem[] = []
const NO_FILE: FileItem = {
    brand: "",
    title: "",
    role: "",
    year: "",
    runtime: "",
    description: "",
}
const large = (src?: string) => src ?? ""
const toBox = (r: DOMRect): Box => ({
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
})

type IconName =
    | "expand"
    | "play"
    | "pause"
    | "prev"
    | "next"
    | "close"
    | "arrow"
    | "circle"
    | "cube"
    | "person"
    | "mail"
    | "info"
    | "list"
function Icon({ name }: { name: IconName }) {
    const line = {
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
    } as const
    return (
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            {name === "play" && (
                <path
                    d="M6 3.800c0-.8.9-1.300 1.600-.8l8 5.400c.6.4.6 1.200 0 1.600l-8 5.400c-.7.5-1.600 0-1.600-.8V3.800Z"
                    fill="currentColor"
                />
            )}
            {name === "pause" && (
                <path d="M6.500 4v12M13.500 4v12" {...line} strokeWidth={2.8} />
            )}
            {name === "prev" && (
                <path
                    d="M9.500 5.200v9.600L3 10l6.500-4.800ZM17 5.200v9.600L10.500 10 17 5.200Z"
                    fill="currentColor"
                />
            )}
            {name === "next" && (
                <path
                    d="M10.500 5.200v9.600L17 10l-6.500-4.800ZM3 5.200v9.600L9.500 10 3 5.200Z"
                    fill="currentColor"
                />
            )}
            {name === "close" && (
                <path d="m5.500 5.500 9 9M14.500 5.500l-9 9" {...line} />
            )}
            {name === "arrow" && <path d="M4 10h12M11 5l5 5-5 5" {...line} />}
            {name === "expand" && (
                <path
                    d="M7.500 3.500h-4v4M12.500 3.500h4v4M7.500 16.500h-4v-4M12.500 16.500h4v-4"
                    {...line}
                    strokeWidth={1.6}
                />
            )}
            {name === "circle" && (
                <>
                    <circle cx="10" cy="10" r="8" fill="currentColor" />
                    <path
                        d="M8.200 6.700v6.600l5.200-3.300-5.200-3.300Z"
                        fill="#55514d"
                    />
                </>
            )}
            {name === "cube" && (
                <path
                    d="M10 2.500 16.500 6v8L10 17.500 3.500 14V6L10 2.500ZM3.800 6.200 10 9.700l6.200-3.500M10 9.700v7.500"
                    {...line}
                    strokeWidth={1.5}
                />
            )}
            {name === "person" && (
                <path
                    d="M10 10a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM3.500 17c.7-3.300 3.200-5 6.500-5s5.800 1.700 6.500 5"
                    {...line}
                    strokeWidth={1.5}
                />
            )}
            {name === "mail" && (
                <path
                    d="M3 5h14v10H3V5Zm.3.3L10 11l6.700-5.700"
                    {...line}
                    strokeWidth={1.5}
                />
            )}
            {name === "info" && (
                <path
                    d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM10 9v5M10 6.200v.1"
                    {...line}
                    strokeWidth={1.6}
                />
            )}
            {name === "list" && (
                <path
                    d="M7 5.500h10M7 10h10M7 14.500h10M3.200 5.500h.1M3.200 10h.1M3.200 14.500h.1"
                    {...line}
                    strokeWidth={1.7}
                />
            )}
        </svg>
    )
}

function FileWindow({
    theme,
    labels,
    item,
    index,
    total,
    startBox,
    startRadius,
    ratio,
    sourceVideo,
    cardEl,
    startAt,
    videoRef,
    onClose,
    onLanded,
    onNext,
}: {
    theme: CSSProperties
    labels: Labels
    item: FileItem
    index: number
    total: number
    startBox: Box | null
    startRadius: number
    ratio: number
    sourceVideo: HTMLVideoElement | null
    cardEl: () => HTMLElement | null
    startAt: number
    videoRef: RefObject<HTMLVideoElement>
    onClose: () => void
    onLanded: () => void
    onNext: () => void
}) {
    const rootRef = useRef<HTMLDivElement>(null)
    const closeRef = useRef<HTMLButtonElement>(null)
    const mediaRef = useRef<HTMLDivElement>(null)
    const scrimRef = useRef<HTMLDivElement>(null)
    const snapRef = useRef<HTMLCanvasElement>(null)
    const seeked = useRef(false)
    const revealed = useRef(false)
    const firstIndex = useRef(index)
    const titleId = useId()
    const reduced = useReducedMotion()
    const [isPresent, safeToRemove] = usePresence()
    const [vp, setVp] = useState({
        w: window.innerWidth,
        h: window.innerHeight,
    })
    const clip = clipLength(item)

    const compact = vp.w < 900
    const panelW = clamp(vp.w * 0.27, 320, 400)
    const gap = 18
    const target = compact
        ? (() => {
              const height = Math.min((vp.w - 28) / ratio, vp.h * 0.5)
              const width = height * ratio
              return { left: (vp.w - width) / 2, top: 68, width, height }
          })()
        : (() => {
              const width = Math.min(
                  vp.w - 96 - panelW - gap,
                  1040,
                  (vp.h - 120) * ratio
              )
              const height = width / ratio
              return {
                  left: (vp.w - width - gap - panelW) / 2,
                  top: (vp.h - height) / 2,
                  width,
                  height,
              }
          })()
    const targetRef = useRef(target)
    targetRef.current = target
    const radius = useRef(
        (startRadius || 20) / ((startBox?.width || target.width) / target.width)
    )
    const transformFor = (b: Box) => {
        const t = targetRef.current
        return `translate3d(${(b.left - t.left).toFixed(2)}px,${(b.top - t.top).toFixed(2)}px,0) scale(${(b.width / t.width).toFixed(5)})`
    }

    const fadeSnap = () => {
        const s = snapRef.current
        if (!s || s.style.display === "none" || s.dataset.fading) return
        s.dataset.fading = "1"
        const a = s.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 200,
            easing: "ease-out",
            fill: "forwards",
        })
        a.finished
            .then(() => {
                s.style.display = "none"
            })
            .catch(() => {})
    }
    /* Before leaving for the project page: hold the current frame, so the window never goes black
       while iOS hands the video decoder to the next page */
    const freeze = () => {
        const v = videoRef.current
        const s = snapRef.current
        if (!v || !s || v.readyState < 2 || !v.videoWidth) return
        try {
            s.getAnimations().forEach((a) => a.cancel())
            delete s.dataset.fading
            const w = Math.min(v.videoWidth, 1280)
            s.width = w
            s.height = Math.round((w * v.videoHeight) / v.videoWidth)
            s.getContext("2d")?.drawImage(v, 0, 0, s.width, s.height)
            s.style.display = "block"
            s.style.opacity = "1"
        } catch {}
    }
    const reveal = (v: HTMLVideoElement) => {
        if (revealed.current) return
        if (startAt > 0.1 && Math.abs(v.currentTime - startAt) > 0.5) return
        revealed.current = true
        const anyVideo = v as any
        if (anyVideo.requestVideoFrameCallback)
            anyVideo.requestVideoFrameCallback(() => fadeSnap())
        else fadeSnap()
    }

    useLayoutEffect(() => {
        const media = mediaRef.current
        const scrim = scrimRef.current
        const snap = snapRef.current
        if (snap) {
            let drawn = false
            if (
                sourceVideo &&
                sourceVideo.readyState >= 2 &&
                sourceVideo.videoWidth
            ) {
                const w = Math.min(sourceVideo.videoWidth, 1280)
                snap.width = w
                snap.height = Math.round(
                    (w * sourceVideo.videoHeight) / sourceVideo.videoWidth
                )
                try {
                    snap.getContext("2d")?.drawImage(
                        sourceVideo,
                        0,
                        0,
                        snap.width,
                        snap.height
                    )
                    drawn = true
                } catch {}
            }
            if (!drawn) snap.style.display = "none"
        }
        if (reduced || !media || !scrim) return
        if (startBox)
            media.animate(
                [{ transform: transformFor(startBox) }, { transform: "none" }],
                { duration: 620, easing: IOS_EASE }
            )
        scrim.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 420,
            easing: "ease-out",
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        const onResize = () =>
            setVp({ w: window.innerWidth, h: window.innerHeight })
        window.addEventListener("resize", onResize)
        const previous = document.body.style.overflow
        document.body.style.overflow = "hidden"
        closeRef.current?.focus({ preventScroll: true })
        const failsafe = window.setTimeout(fadeSnap, 1400)
        return () => {
            clearTimeout(failsafe)
            window.removeEventListener("resize", onResize)
            document.body.style.overflow = previous
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        rootRef.current?.scrollTo({ top: 0, behavior: "smooth" })
        if (index !== firstIndex.current && snapRef.current)
            snapRef.current.style.display = "none"
    }, [index])

    useEffect(() => {
        if (isPresent) return
        const media = mediaRef.current
        const scrim = scrimRef.current
        const card = cardEl()
        rootRef.current?.scrollTo({ top: 0 })
        const back = card ? toBox(card.getBoundingClientRect()) : null
        let done = false
        const land = () => {
            if (done) return
            done = true
            if (card) card.style.visibility = "visible"
            onLanded()
            requestAnimationFrame(() =>
                requestAnimationFrame(() => safeToRemove?.())
            )
        }
        if (reduced || !media || !back) return land()
        scrim?.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 440,
            easing: "ease-in-out",
            fill: "forwards",
        })
        media
            .animate(
                [{ transform: "none" }, { transform: transformFor(back) }],
                { duration: 500, easing: IOS_EASE, fill: "forwards" }
            )
            .finished.then(land)
            .catch(land)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isPresent])

    const panelStyle: CSSProperties = compact
        ? {
              position: "relative",
              margin: `${target.top + target.height + 14}px 14px 40px`,
          }
        : {
              position: "absolute",
              left: target.left + target.width + gap,
              top: target.top,
              width: panelW,
              height: target.height,
          }
    const meta = [
        [labels.client, item.brand],
        [labels.role, item.role],
        [labels.year, item.year],
        [labels.runtime, item.runtime],
    ].filter(([, v]) => v)
    const reveal2 = (d: number) => ({
        initial: { opacity: 0, y: 12 },
        animate: {
            opacity: 1,
            y: 0,
            transition: { delay: 0.24 + d * 0.045, duration: 0.6, ease: EASE },
        },
        exit: { opacity: 0, transition: { duration: 0.1 } },
    })

    return (
        <div
            ref={rootRef}
            className="vp-modal"
            style={theme}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onKeyDown={(e) => {
                if (e.key !== "Tab" || !rootRef.current) return
                const nodes =
                    rootRef.current.querySelectorAll<HTMLElement>(
                        "button,a[href]"
                    )
                const first = nodes[0]
                const last = nodes[nodes.length - 1]
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault()
                    last.focus()
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault()
                    first.focus()
                }
            }}
        >
            <div ref={scrimRef} className="vp-scrim" onClick={onClose} />
            <div
                ref={mediaRef}
                className="vp-modal-media"
                style={{
                    left: target.left,
                    top: target.top,
                    width: target.width,
                    height: target.height,
                    borderRadius: radius.current,
                    transformOrigin: "0 0",
                }}
            >
                <AnimatePresence initial={false}>
                    {item.video ? (
                        <motion.video
                            ref={videoRef}
                            key={item.video ?? index}
                            src={item.video}
                            poster={
                                item.poster?.src
                                    ? large(item.poster.src)
                                    : undefined
                            }
                            crossOrigin="anonymous"
                            aria-label={item.poster?.alt ?? item.title}
                            muted
                            loop
                            playsInline
                            autoPlay={!reduced}
                            preload="auto"
                            onLoadedMetadata={(e) => {
                                if (seeked.current) return
                                seeked.current = true
                                if (
                                    index === firstIndex.current &&
                                    startAt > 0.1
                                )
                                    e.currentTarget.currentTime = startAt
                            }}
                            onPlaying={(e) => reveal(e.currentTarget)}
                            onSeeked={(e) => reveal(e.currentTarget)}
                            onTimeUpdate={(e) => {
                                if (e.currentTarget.currentTime >= clip - 0.12)
                                    e.currentTarget.currentTime = 0
                            }}
                            style={{
                                position: "absolute",
                                inset: 0,
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                objectPosition: `${item.focus ?? 50}% 50%`,
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                        />
                    ) : (
                        <motion.img
                            key={item.poster?.src ?? index}
                            src={large(item.poster?.src)}
                            alt={item.poster?.alt ?? item.title}
                            draggable={false}
                            style={{
                                position: "absolute",
                                inset: 0,
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                objectPosition: `${item.focus ?? 50}% 50%`,
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                        />
                    )}
                </AnimatePresence>
                <canvas
                    ref={snapRef}
                    className="vp-snap"
                    style={{ objectPosition: `${item.focus ?? 50}% 50%` }}
                />
            </div>

            <motion.aside
                key={index}
                className="vp-glass vp-panel"
                style={panelStyle as any}
                initial={{
                    opacity: 0,
                    x: compact ? 0 : -16,
                    y: compact ? 14 : 0,
                }}
                animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    transition: { delay: 0.16, duration: 0.55, ease: EASE },
                }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
            >
                <motion.p className="vp-label" {...reveal2(0)}>
                    {labels.project} {pad(index + 1)} {labels.of} {pad(total)}
                </motion.p>
                <h2
                    id={titleId}
                    className="vp-modal-title"
                    aria-label={item.title}
                >
                    {item.title.split(" ").map((word, w) => (
                        <span
                            key={`${word}-${w}`}
                            className="vp-word"
                            aria-hidden="true"
                        >
                            <motion.span
                                initial={{ y: "112%" }}
                                animate={{
                                    y: 0,
                                    transition: {
                                        delay: 0.26 + w * 0.06,
                                        duration: 0.7,
                                        ease: EASE,
                                    },
                                }}
                            >
                                {word}
                            </motion.span>
                        </span>
                    ))}
                </h2>
                <motion.p className="vp-copy" {...reveal2(2)}>
                    {item.description}
                </motion.p>
                <motion.dl className="vp-meta" {...reveal2(3)}>
                    {meta.map(([k, v]) => (
                        <div key={k}>
                            <dt>{k}</dt>
                            <dd>{v}</dd>
                        </div>
                    ))}
                </motion.dl>
                <motion.div className="vp-actions" {...reveal2(4)}>
                    {item.slug && (
                        <Link to={`/work/${item.slug}`} className="vp-next vp-open" onPointerDown={freeze} onClick={freeze}>
                                <span>{labels.open}</span>
                                <Icon name="arrow" />
                            </Link>
                    )}
                    {total > 1 && (
                        <button
                            type="button"
                            className="vp-next"
                            onClick={onNext}
                        >
                            <span>{labels.next}</span>
                            <Icon name="arrow" />
                        </button>
                    )}
                </motion.div>
            </motion.aside>

            <motion.div
                className="vp-ornament"
                initial={{ opacity: 0 }}
                animate={{
                    opacity: 1,
                    transition: { delay: 0.3, duration: 0.4, ease: EASE },
                }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
            >
                <button
                    ref={closeRef}
                    type="button"
                    className="vp-glass vp-close"
                    aria-label="Close project"
                    onClick={onClose}
                >
                    <Icon name="close" />
                </button>
                <span className="vp-bar" aria-hidden="true" />
            </motion.div>
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 800
 */
export default function TheCut({
    projects,
    environment,
    immersion = true,
    livingLight = true,
    realDepth = true,
    eyeFocus = true,
    moveWindow = true,
    accent = "#ff6a3d",
    glass = "rgba(92,88,84,.62)",
    button = "#f4f2ee",
    buttonText = "#17151a",
    roomBase = "#45413d",
    font,
    labels: labelProps,
    style,
}: Props) {
    const files = useMemo(() => (projects ?? NO_FILES).slice(0, 12), [projects])
    const hasSource = files.length > 0
    const n = files.length
    const isStatic = useIsStaticRenderer()
    const reduced = useReducedMotion()
    const [ready, setReady] = useState(isStatic)
    const [go, setGo] = useState(isStatic)
    const [glOn, setGlOn] = useState(false)
    const [back] = useState(() => introSeen)
    const [cur, setCur] = useState(0)
    const [playing, setPlaying] = useState(false)
    const [rate, setRate] = useState(1)
    const [openIndex, setOpenIndex] = useState<number | null>(null)
    const [menu, setMenu] = useState(false)

    const rootRef = useRef<HTMLDivElement>(null)
    const sceneRef = useRef<HTMLDivElement>(null)
    const spaceRef = useRef<HTMLDivElement>(null)
    const tracksRef = useRef<HTMLDivElement>(null)
    const headRef = useRef<HTMLDivElement>(null)
    const tcRef = useRef<HTMLSpanElement>(null)
    const startBoxRef = useRef<Box | null>(null)
    const startAtRef = useRef(0)
    const startRadiusRef = useRef(20)
    const sourceVideoRef = useRef<HTMLVideoElement | null>(null)
    const size = useRef({ cw: 0, ch: 0 })
    const ghost = useRef<number | null>(null)
    const drag = useRef({
        on: false,
        moved: false,
        x: 0,
        base: 0,
        pos: 0,
        id: -1,
    })
    const flow = useRef({
        pos: 0,
        vel: 0,
        t0: -1,
        back: false,
        px: 0,
        py: 0,
        tx: 0,
        ty: 0,
        hx: 0,
        hy: 0,
    })
    const wheelLock = useRef(0)
    const glRef = useRef<HTMLCanvasElement>(null)
    const clusterRef = useRef<HTMLDivElement>(null)
    const knobRef = useRef<HTMLDivElement>(null)
    const dialValueRef = useRef<HTMLElement>(null)
    const spatial = useRef({ imm: 0, immT: 0, peek: -1 })
    const fx = useRef({
        immersion,
        livingLight,
        realDepth,
        eyeFocus,
        moveWindow,
    })
    fx.current = { immersion, livingLight, realDepth, eyeFocus, moveWindow }
    const live = useRef({
        p: 0.0002,
        target: 0.0002,
        grab: false,
        playing: false,
        rate: 1,
        open: false,
        cur: -1,
        dirty: false,
        blocked: false,
        closing: false,
    })

    const labels = { ...LABELS, ...labelProps }
    const theme = {
        "--vp-accent": accent,
        "--vp-glass": glass,
        "--vp-surface": button,
        "--vp-on-surface": buttonText,
        "--vp-base": roomBase,
        ...(font?.fontFamily ? { "--vp-font": font.fontFamily } : {}),
    } as CSSProperties
    const { spans, total } = useMemo(() => {
        const lengths = files.map(clipLength)
        const sum = lengths.reduce((a, b) => a + b, 0) || 1
        let at = 0
        return {
            total: sum,
            spans: lengths.map((l) => {
                const span = [at / sum, (at + l) / sum] as [number, number]
                at += l
                return span
            }),
        }
    }, [files])

    useEffect(() => {
        live.current.playing = playing
        live.current.rate = rate
        live.current.open = openIndex !== null
    }, [playing, rate, openIndex])

    const jump = useCallback(
        (i: number) => {
            if (!spans.length) return
            const k = ((i % spans.length) + spans.length) % spans.length
            live.current.target = spans[k][0] + 0.00002
            live.current.dirty = true
        },
        [spans]
    )

    const step = useCallback(
        (dir: number) => {
            const k = Math.max(live.current.cur, 0)
            jump(k + dir)
        },
        [jump]
    )

    const cardAt = useCallback(
        (i: number) =>
            rootRef.current?.querySelector<HTMLElement>(`[data-card="${i}"]`) ??
            null,
        []
    )

    const openFile = useCallback(
        (i: number) => {
            const card = cardAt(i)
            const sameClip = i === live.current.cur
            const video = card?.querySelector<HTMLVideoElement>("video")
            startAtRef.current = sameClip && video ? video.currentTime : 0
            startBoxRef.current = card
                ? toBox(card.getBoundingClientRect())
                : null
            startRadiusRef.current = card
                ? parseFloat(getComputedStyle(card).borderTopLeftRadius) || 20
                : 20
            sourceVideoRef.current = sameClip ? (video ?? null) : null
            if (!sameClip) jump(i)
            ghost.current = i
            setOpenIndex(i)
        },
        [cardAt, jump]
    )

    const modalVideoRef = useRef<HTMLVideoElement>(null) as RefObject<HTMLVideoElement>
    const closeWindow = useCallback(() => {
        const l = live.current
        const v = modalVideoRef.current
        const s = spans[l.cur]
        l.closing = true
        if (v) v.pause()
        if (v && s) {
            const len = (s[1] - s[0]) * total
            const at = clamp(v.currentTime, 0, Math.max(0, len - 0.06))
            l.target = s[0] + (at / len) * (s[1] - s[0])
            l.p = l.target
            l.dirty = true
        }
        setOpenIndex(null)
    }, [spans, total])
    const onLanded = useCallback(() => {
        ghost.current = null
        live.current.closing = false
    }, [])

    /* Window size follows the free space of the scene */
    useEffect(() => {
        const scene = sceneRef.current
        const root = rootRef.current
        if (!scene || !root) return
        const measure = () => {
            const W = root.clientWidth
            const H = root.clientHeight
            if (!W || !H) return
            const compact = W < 760
            const ratio = compact ? 1.12 : 1.5
            const cw = compact
                ? Math.min(W * 0.66, H * 0.33 * ratio)
                : Math.min(H * 0.34 * ratio, W * 0.34, 560)
            const u = compact ? 1 : clamp(cw / 500, 0.8, 1.1)
            size.current = { cw, ch: cw / ratio }
            root.style.setProperty("--cw", `${cw}px`)
            root.style.setProperty("--ch", `${cw / ratio}px`)
            root.style.setProperty("--u", String(u))
            setReady(true)
        }
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(scene)
        ro.observe(root)
        return () => ro.disconnect()
    }, [])

    useEffect(() => {
        if (isStatic || !n) return
        if (reduced || !go) return
        const t = window.setTimeout(() => setPlaying(true), back ? 160 : 620)
        return () => clearTimeout(t)
    }, [isStatic, reduced, n, go, back])

    /* Opening: wait for what the first frame needs, then play one entrance */
    useEffect(() => {
        const root = rootRef.current
        if (!root || isStatic || !n) return
        let dead = false
        const launch = () => {
            if (dead || flow.current.t0 >= 0) return
            introSeen = true
            flow.current.back = back
            flow.current.t0 = performance.now()
            setGo(true)
        }
        if (back || reduced) {
            launch()
            return () => {
                dead = true
            }
        }
        const decode = (m: HTMLImageElement | null) =>
            m?.decode ? m.decode().catch(() => {}) : Promise.resolve()
        const firstVideo = root.querySelector<HTMLVideoElement>(
            '[data-card="0"] video'
        )
        const video = new Promise<void>((res) => {
            if (
                !firstVideo ||
                !firstVideo.getAttribute("src") ||
                firstVideo.readyState >= 2
            )
                return res()
            firstVideo.addEventListener("canplay", () => res(), { once: true })
            firstVideo.addEventListener("error", () => res(), { once: true })
        })
        let poll = 0
        const light = new Promise<void>((res) => {
            if (!environment?.src) return res()
            poll = window.setInterval(() => {
                if (root.classList.contains("vp-gl-on")) {
                    clearInterval(poll)
                    res()
                }
            }, 50)
        })
        const tasks: Promise<unknown>[] = [
            decode(root.querySelector<HTMLImageElement>(".vp-room")),
            ...[0, 1, n - 1].map((i) =>
                decode(
                    root.querySelector<HTMLImageElement>(
                        `[data-card="${i}"] img`
                    )
                )
            ),
            video,
            light,
            document.fonts?.ready ?? Promise.resolve(),
        ]
        let settle = 0
        Promise.all(tasks).then(() => {
            if (!dead) settle = window.setTimeout(launch, 120)
        })
        const limit = window.setTimeout(launch, 1300)
        return () => {
            dead = true
            clearInterval(poll)
            clearTimeout(settle)
            clearTimeout(limit)
        }
    }, [isStatic, n, reduced, back, environment?.src])

    /* One loop: the video is the clock, the windows follow it in 3D */
    useEffect(() => {
        const root = rootRef.current
        if (!root || !n || isStatic) return
        const l = live.current
        const f = flow.current
        const cards = Array.from(
            root.querySelectorAll<HTMLElement>("[data-card]")
        )
        const dims = cards.map((c) => c.querySelector<HTMLElement>(".vp-dim"))
        const vids = cards.map(
            (c) => c.querySelector("video") as HTMLVideoElement
        )
        const clips = Array.from(root.querySelectorAll<HTMLElement>(".vp-clip"))
        const envs = Array.from(
            root.querySelectorAll<HTMLElement>(".vp-env .vp-spill")
        )
        const specs = cards.map((c) => c.querySelector<HTMLElement>(".vp-spec"))
        const written = cards.map(() => "")
        const zs = cards.map(() => -1)
        const hover = cards.map(() => 0)
        const hoverV = cards.map(() => 0)
        const held = cards.map(() => false)
        const reveal = (m: HTMLVideoElement, idx: number) => {
            if (!m.getAttribute("src")) return
            const go = () => {
                if (l.cur !== idx) return
                m.classList.add("on")
                m.classList.remove("held")
                held[idx] = false
            }
            if (m.readyState >= 2 && !m.seeking) go()
            else {
                m.addEventListener("seeked", go, { once: true })
                m.addEventListener("canplay", go, { once: true })
            }
        }
        const fine = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        ).matches
        vids.forEach((v) => {
            v.muted = true
            v.defaultMuted = true
        })
        const play = (v: HTMLVideoElement) => {
            v.play()?.catch((err) => {
                if (err?.name === "NotAllowedError") l.blocked = true
            })
        }
        const warm = (v?: HTMLVideoElement) => {
            if (!v) return
            v.preload = "auto"
            if (v.readyState === 0 && v.networkState !== 2) v.load()
        }
        const wrap = (a: number) => ((((a + n / 2) % n) + n) % n) - n / 2
        const unblock = () => {
            l.blocked = false
        }
        const onVisibility = () => {
            if (document.hidden && l.cur >= 0) vids[l.cur]?.pause()
        }
        const onMove = (e: PointerEvent) => {
            if (!fine) return
            f.tx = (e.clientX / window.innerWidth) * 2 - 1
            f.ty = (e.clientY / window.innerHeight) * 2 - 1
        }
        window.addEventListener("pointerdown", unblock, { passive: true })
        window.addEventListener("pointermove", onMove, { passive: true })
        document.addEventListener("visibilitychange", onVisibility)
        let raf = 0
        let last = performance.now()
        let lastCode = ""
        let lastSpace = ""
        const render = (t: number) => {
            const rawDt = Math.max(0, t - last)
            const dt = Math.min(60, rawDt)
            last = t
            const ease = (ms: number, time = dt) =>
                reduced ? 1 : 1 - Math.exp(-time / ms)
            const moving =
                l.playing &&
                !l.grab &&
                !l.open &&
                !l.closing &&
                !document.hidden &&
                !l.dirty
            const forward = moving && l.rate > 0 && l.cur >= 0
            const reverse = moving && l.rate < 0
            if (forward) {
                const s = spans[l.cur]
                const len = (s[1] - s[0]) * total
                const v = vids[l.cur]
                if (v.playbackRate !== l.rate) v.playbackRate = l.rate
                const held = ((l.target - s[0]) / (s[1] - s[0])) * len
                const at = held + (Math.min(rawDt, 1200) / 1000) * l.rate
                if (v.ended) {
                    try {
                        v.currentTime = 0
                    } catch {}
                }
                if (!l.blocked && v.paused && v.currentSrc) play(v)
                if (at >= len - 0.01) {
                    if (n === 1) {
                        try {
                            v.currentTime = 0
                        } catch {}
                    }
                    l.target = spans[(l.cur + 1) % n][0] + 0.00002
                } else l.target = s[0] + (at / len) * (s[1] - s[0])
                l.p = l.target
            } else if (reverse) {
                l.target = (l.target + ((dt / 1000) * l.rate) / total + 1) % 1
                l.p = l.target
            } else if (
                Math.abs(l.target - l.p) > 0.5 ||
                (l.dirty && !l.grab) ||
                reduced
            ) {
                l.p = l.target
            } else {
                l.p += (l.target - l.p) * (l.grab ? 0.5 : 0.24)
            }
            const p = clamp(l.p, 0, 0.99999)
            let k = spans.findIndex((s) => p >= s[0] && p < s[1])
            if (k < 0) k = 0
            const changed = k !== l.cur
            if (changed) {
                if (l.cur >= 0 && vids[l.cur]) {
                    vids[l.cur].pause()
                    vids[l.cur].classList.add("held")
                    held[l.cur] = true
                }
                l.cur = k
                vids.forEach((m, j) => {
                    if (j !== k) m.classList.remove("on")
                })
                clips.forEach((c, j) => c.classList.toggle("on", j === k))
                envs.forEach((m, j) => m.classList.toggle("on", j === k))
                warm(vids[k])
                const upcoming = vids[(k + 1) % n]
                warm(upcoming)
                if (
                    n > 1 &&
                    !held[(k + 1) % n] &&
                    upcoming.readyState > 0 &&
                    upcoming.currentTime > 0.05
                ) {
                    try {
                        upcoming.currentTime = 0
                    } catch {}
                }
                startTransition(() => setCur(k))
            }
            const span = spans[k]
            const len = (span[1] - span[0]) * total
            const want = clamp(
                ((p - span[0]) / (span[1] - span[0])) * len,
                0,
                Math.max(0, len - 0.05)
            )
            const v = vids[k]
            if (!forward || changed) {
                if (!forward && !v.paused) v.pause()
                if (
                    (changed && Math.abs(v.currentTime - want) > 0.03) ||
                    (!changed &&
                        Math.abs(v.currentTime - want) > 0.045 &&
                        !v.seeking)
                ) {
                    try {
                        v.currentTime = want
                    } catch {}
                }
            }
            if (changed) reveal(v, k)
            l.dirty = false
            if (headRef.current)
                headRef.current.style.transform = `translate3d(${(p * 100).toFixed(3)}%,0,0)`
            const code = timecode(p * total)
            if (code !== lastCode) {
                lastCode = code
                if (tcRef.current) tcRef.current.textContent = code
                headRef.current?.setAttribute("aria-valuetext", code)
            }

            const d0 = drag.current
            const h = Math.min(rawDt, 100) / 1000
            if (reduced) {
                f.pos = d0.on ? d0.pos : k
                f.vel = 0
            } else if (d0.on) {
                const before = f.pos
                f.pos += (d0.pos - f.pos) * ease(42)
                if (h > 0) f.vel += ((f.pos - before) / h - f.vel) * 0.35
            } else {
                const W = 6.8
                const y = wrap(f.pos - k)
                const decay = Math.exp(-W * h)
                const c = (f.vel + W * y) * h
                f.vel = (f.vel - W * c) * decay
                f.pos = k + (y + c) * decay
                if (Math.abs(f.pos - k) < 0.00008 && Math.abs(f.vel) < 0.0008) {
                    f.pos = k
                    f.vel = 0
                }
            }
            const tiltX = clamp(f.tx * 2.7, -1, 1)
            const tiltY = clamp(f.ty * 3, -1, 1)
            f.hx += (tiltX - f.hx) * ease(150)
            f.hy += (tiltY - f.hy) * ease(150)
            const { cw } = size.current
            const sp = spatial.current
            cards.forEach((c, i) => {
                const d = wrap(i - f.pos)
                const a = Math.abs(d)
                const hide = a >= 3 || ghost.current === i || sp.imm > 0.97
                if (held[i] && i !== k && a >= 1.8) {
                    held[i] = false
                    vids[i].classList.remove("held")
                }
                const side = d < 0 ? -1 : 1
                const near = Math.min(a, 1)
                const sat = Math.sin((near * Math.PI) / 2)
                const clear = Math.sin(near * Math.PI) ** 2
                const wanted = i === sp.peek && !hide ? 1 : 0
                if (reduced) {
                    hover[i] = 0
                    hoverV[i] = 0
                } else if (wanted !== hover[i] || hoverV[i] !== 0) {
                    const HW = 10.5
                    const hy = hover[i] - wanted
                    const hd = Math.exp(-HW * h)
                    const hc = (hoverV[i] + HW * hy) * h
                    hoverV[i] = (hoverV[i] - HW * hc) * hd
                    hover[i] = wanted + (hy + hc) * hd
                    if (
                        Math.abs(hover[i] - wanted) < 0.0005 &&
                        Math.abs(hoverV[i]) < 0.002
                    ) {
                        hover[i] = wanted
                        hoverV[i] = 0
                    }
                }
                const hv = hover[i]
                const focus = 1 - near
                let x = side * cw * (a * 0.3 + sat * 0.36 + clear * 0.075)
                let ry = -side * sat * 30
                let rx = 0
                let z = -cw * (a * 0.25 + sat * 0.17)
                z += hv * cw * (0.045 * focus + 0.15 * near)
                ry *= 1 - hv * 0.26 * near
                x -= side * hv * near * cw * 0.024
                ry += hv * focus * f.hx * 3
                rx = -hv * focus * f.hy * 2.2
                const since = t - f.t0
                const lead = a < 0.5
                const wait = lead
                    ? 0
                    : (f.back ? 130 : 400) + a * (f.back ? 22 : 80)
                const q =
                    f.t0 < 0
                        ? 0
                        : reduced
                          ? 1
                          : clamp((since - wait) / (f.back ? 620 : 1160), 0, 1)
                const shown =
                    f.t0 < 0
                        ? 0
                        : reduced
                          ? 1
                          : lead
                            ? clamp(since / (f.back ? 170 : 380), 0, 1)
                            : q > 0
                              ? 1
                              : 0
                const en = 1 - (1 - q) ** 4
                x *= en
                ry *= en
                z -= (1 - en) * cw * 0.36
                const lift = (1 - en) * cw * 0.035
                const immFade =
                    a < 0.5
                        ? 1 - clamp((sp.imm - 0.72) / 0.24, 0, 1)
                        : 1 - clamp((sp.imm - 0.18) / 0.42, 0, 1)
                const travelling = clamp(Math.abs(wrap(f.pos - k)) * 8, 0, 1)
                const seam =
                    n < 6
                        ? 1 -
                          travelling * clamp((a - (n / 2 - 0.4)) / 0.4, 0, 1)
                        : 1
                const o = clamp(3 - a, 0, 1) * shown * immFade * seam
                const next = `translate3d(${x.toFixed(2)}px,${lift.toFixed(2)}px,${z.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg)|${o.toFixed(3)}|${hide ? 0 : 1}`
                if (next !== written[i]) {
                    written[i] = next
                    c.style.transform = next.split("|")[0]
                    c.style.opacity = o.toFixed(3)
                    c.style.visibility = hide ? "hidden" : "visible"
                }
                const stack = Math.round(100 - a * 10) + (i === sp.peek ? 4 : 0)
                if (stack !== zs[i]) {
                    zs[i] = stack
                    c.style.zIndex = String(stack)
                }
                const glow = specs[i]
                if (glow && hv > 0.001)
                    glow.style.transform = `translate3d(${(f.hx * 24).toFixed(2)}%,${(f.hy * 24).toFixed(2)}%,0)`
            })
            if (fine && !reduced && spaceRef.current) {
                f.px += (f.tx - f.px) * ease(320)
                f.py += (f.ty - f.py) * ease(320)
                const sp = `rotateX(${(-f.py * 0.8).toFixed(3)}deg) rotateY(${(f.px * 1.2).toFixed(3)}deg)`
                if (sp !== lastSpace) {
                    lastSpace = sp
                    spaceRef.current.style.transform = sp
                }
            }
            raf = requestAnimationFrame(render)
        }
        raf = requestAnimationFrame(render)
        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener("pointerdown", unblock)
            window.removeEventListener("pointermove", onMove)
            document.removeEventListener("visibilitychange", onVisibility)
            vids.forEach((x) => x.pause())
        }
    }, [n, spans, total, reduced, isStatic])

    const setImmersion = useCallback((value: number) => {
        const v = clamp(value, 0, 1)
        spatial.current.immT = v
        knobRef.current?.setAttribute(
            "aria-valuenow",
            String(Math.round(v * 100))
        )
        if (dialValueRef.current)
            dialValueRef.current.textContent = `${Math.round(v * 100)}%`
    }, [])

    /* Spatial layer: room depth, film light, immersion, eye focus and window movement */
    useEffect(() => {
        const root = rootRef.current
        const canvas = glRef.current
        const cluster = clusterRef.current
        const scene = sceneRef.current
        if (!root || !canvas || !cluster || !scene || isStatic || !n) return
        const sp = spatial.current
        const l = live.current
        const vids = Array.from(
            root.querySelectorAll<HTMLVideoElement>("[data-card] video")
        )
        const fine = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        ).matches
        const par = { x: 0, y: 0, tx: 0, ty: 0 }
        const win = { x: 0, y: 0, tx: 0, ty: 0, z: 0, tilt: 0 }
        const colors = {
            l: [0.5, 0.4, 0.3],
            r: [0.5, 0.4, 0.3],
            tl: [0.5, 0.4, 0.3],
            tr: [0.5, 0.4, 0.3],
        }
        const pics = Array.from(
            root.querySelectorAll<HTMLElement>("[data-card]")
        ).map((c) => c.querySelector("img"))
        const stills = new Map<number, HTMLImageElement>()
        let shownStill: HTMLImageElement | null = null
        const stillFor = (i: number) => {
            const p = pics[i]
            if (!p) return null
            let m = stills.get(i)
            if (!m) {
                m = new Image()
                m.crossOrigin = "anonymous"
                m.src = large(p.src)
                stills.set(i, m)
            }
            return m
        }
        const low = document.createElement("canvas")
        low.width = 64
        low.height = 36
        const lowCtx = low.getContext("2d", { willReadFrequently: true })
        let gl: any = null
        let U: Record<string, any> = {}
        let texF: any = null
        let texH: any = null
        let roomReady = false

        try {
            gl = canvas.getContext("webgl", {
                antialias: false,
                alpha: false,
                powerPreference: "high-performance",
            })
            if (gl && environment?.src) {
                const compile = (type: number, src: string) => {
                    const o = gl.createShader(type)
                    gl.shaderSource(o, src)
                    gl.compileShader(o)
                    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS))
                        throw new Error(gl.getShaderInfoLog(o))
                    return o
                }
                const program = gl.createProgram()
                gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
                gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
                gl.linkProgram(program)
                gl.useProgram(program)
                gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
                gl.bufferData(
                    gl.ARRAY_BUFFER,
                    new Float32Array([-1, -1, 3, -1, -1, 3]),
                    gl.STATIC_DRAW
                )
                const at = gl.getAttribLocation(program, "p")
                gl.enableVertexAttribArray(at)
                gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
                ;[
                    "R",
                    "F",
                    "H",
                    "res",
                    "par",
                    "ctr",
                    "imm",
                    "lit",
                    "dep",
                    "t",
                    "cl",
                    "cr",
                ].forEach((k) => {
                    U[k] = gl.getUniformLocation(program, k)
                })
                const make = (unit: number, uniform: any) => {
                    const t = gl.createTexture()
                    gl.activeTexture(gl.TEXTURE0 + unit)
                    gl.bindTexture(gl.TEXTURE_2D, t)
                    gl.texParameteri(
                        gl.TEXTURE_2D,
                        gl.TEXTURE_MIN_FILTER,
                        gl.LINEAR
                    )
                    gl.texParameteri(
                        gl.TEXTURE_2D,
                        gl.TEXTURE_MAG_FILTER,
                        gl.LINEAR
                    )
                    gl.texParameteri(
                        gl.TEXTURE_2D,
                        gl.TEXTURE_WRAP_S,
                        gl.CLAMP_TO_EDGE
                    )
                    gl.texParameteri(
                        gl.TEXTURE_2D,
                        gl.TEXTURE_WRAP_T,
                        gl.CLAMP_TO_EDGE
                    )
                    gl.texImage2D(
                        gl.TEXTURE_2D,
                        0,
                        gl.RGBA,
                        1,
                        1,
                        0,
                        gl.RGBA,
                        gl.UNSIGNED_BYTE,
                        new Uint8Array([40, 38, 36, 255])
                    )
                    gl.uniform1i(uniform, unit)
                    return t
                }
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
                const texR = make(0, U.R)
                texF = make(2, U.F)
                texH = make(3, U.H)
                const room = new Image()
                room.crossOrigin = "anonymous"
                room.onload = () => {
                    if (!gl) return
                    gl.activeTexture(gl.TEXTURE0)
                    gl.bindTexture(gl.TEXTURE_2D, texR)
                    gl.texImage2D(
                        gl.TEXTURE_2D,
                        0,
                        gl.RGBA,
                        gl.RGBA,
                        gl.UNSIGNED_BYTE,
                        room
                    )
                    roomReady = true
                    setGlOn(true)
                }
                room.src = environment.src
            } else gl = null
        } catch {
            gl = null
        }

        const resizeGl = () => {
            if (!gl) return
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
            const w = Math.round(root.clientWidth * dpr)
            const h = Math.round(root.clientHeight * dpr)
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w
                canvas.height = h
                gl.viewport(0, 0, w, h)
            }
        }
        const sample = () => {
            const at = Math.max(l.cur, 0)
            const clipVideo = vids[at]
            const pic = pics[at]
            const v = clipVideo?.getAttribute("src") ? clipVideo : pic
            if (!v || !lowCtx) return
            if (
                v instanceof HTMLVideoElement
                    ? v.readyState < 2
                    : !v.complete || !v.naturalWidth
            )
                return
            try {
                lowCtx.drawImage(v, 0, 0, 64, 36)
                const d = lowCtx.getImageData(0, 0, 64, 36).data
                const L = [0, 0, 0]
                const R = [0, 0, 0]
                for (let i = 0; i < d.length; i += 4) {
                    const t = (i / 4) % 64 < 32 ? L : R
                    t[0] += d[i]
                    t[1] += d[i + 1]
                    t[2] += d[i + 2]
                }
                const k = 1 / (32 * 36 * 255)
                colors.tl = L.map((x) => clamp(x * k * 1.35, 0, 1))
                colors.tr = R.map((x) => clamp(x * k * 1.35, 0, 1))
            } catch {}
        }

        const knob = knobRef.current
        const grab = root.querySelector<HTMLElement>(".vp-grabber")
        let knobDrag: { x: number; y: number; v: number } | null = null
        let grabDrag: { x: number; y: number } | null = null
        const setFromFader = (e: PointerEvent) => {
            if (!knob) return
            const r = knob.getBoundingClientRect()
            setImmersion(
                r.width > r.height
                    ? (e.clientX - r.left) / r.width
                    : 1 - (e.clientY - r.top) / r.height
            )
        }
        const knobDown = (e: PointerEvent) => {
            knobDrag = { x: e.clientX, y: e.clientY, v: sp.immT }
            knob?.setPointerCapture(e.pointerId)
            e.preventDefault()
            setFromFader(e)
        }
        const knobMove = (e: PointerEvent) => {
            if (knobDrag) setFromFader(e)
        }
        const knobUp = () => {
            knobDrag = null
        }
        const knobKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowUp" || e.key === "ArrowRight") {
                e.preventDefault()
                setImmersion(sp.immT + 0.08)
            }
            if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
                e.preventDefault()
                setImmersion(sp.immT - 0.08)
            }
        }
        const grabDown = (e: PointerEvent) => {
            if (!fx.current.moveWindow) return
            grabDrag = { x: e.clientX - win.tx, y: e.clientY - win.ty }
            grab?.setPointerCapture(e.pointerId)
            e.preventDefault()
        }
        const grabMove = (e: PointerEvent) => {
            if (!grabDrag) return
            win.tx = clamp(
                e.clientX - grabDrag.x,
                -root.clientWidth * 0.3,
                root.clientWidth * 0.3
            )
            win.ty = clamp(
                e.clientY - grabDrag.y,
                -root.clientHeight * 0.18,
                root.clientHeight * 0.18
            )
        }
        const grabUp = () => {
            grabDrag = null
        }
        const grabReset = () => {
            win.tx = 0
            win.ty = 0
        }
        const grabKey = (e: KeyboardEvent) => {
            if (!fx.current.moveWindow) return
            const m: Record<string, [number, number]> = {
                ArrowLeft: [-24, 0],
                ArrowRight: [24, 0],
                ArrowUp: [0, -20],
                ArrowDown: [0, 20],
            }
            if (m[e.key]) {
                e.preventDefault()
                e.stopPropagation()
                win.tx = clamp(
                    win.tx + m[e.key][0],
                    -root.clientWidth * 0.3,
                    root.clientWidth * 0.3
                )
                win.ty = clamp(
                    win.ty + m[e.key][1],
                    -root.clientHeight * 0.18,
                    root.clientHeight * 0.18
                )
            }
            if (e.key === "Enter") grabReset()
        }
        knob?.addEventListener("pointerdown", knobDown)
        knob?.addEventListener("pointermove", knobMove)
        knob?.addEventListener("pointerup", knobUp)
        knob?.addEventListener("pointercancel", knobUp)
        knob?.addEventListener("keydown", knobKey)
        grab?.addEventListener("pointerdown", grabDown)
        grab?.addEventListener("pointermove", grabMove)
        grab?.addEventListener("pointerup", grabUp)
        grab?.addEventListener("pointercancel", grabUp)
        grab?.addEventListener("dblclick", grabReset)
        grab?.addEventListener("keydown", grabKey)

        let box = {
            left: 0,
            top: 0,
            width: root.clientWidth || 1,
            height: root.clientHeight || 1,
        }
        let lightX = 0.5
        let lightY = 0.5
        const measureLight = () => {
            const r = root.getBoundingClientRect()
            const c = scene.getBoundingClientRect()
            box = {
                left: r.left,
                top: r.top,
                width: r.width || 1,
                height: r.height || 1,
            }
            lightX = c.left + c.width / 2 - r.left - win.x
            lightY = c.top + c.height / 2 - r.top - win.y
        }
        const stopGaze = () => {
            sp.peek = -1
        }
        const onPointer = (e: PointerEvent) => {
            par.tx = clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1)
            par.ty = clamp(((e.clientY - box.top) / box.height) * 2 - 1, -1, 1)
            if (
                e.pointerType !== "mouse" ||
                !fine ||
                reduced ||
                !fx.current.eyeFocus
            )
                return stopGaze()
            const target = e.target as Element
            if (!target?.closest || !root.contains(target) || live.current.open)
                return stopGaze()
            const card = target.closest<HTMLElement>("[data-card]")
            sp.peek = card ? Number(card.dataset.card) : -1
        }
        window.addEventListener("pointermove", onPointer, { passive: true })
        root.addEventListener("pointerleave", stopGaze)
        const ro = new ResizeObserver(() => {
            resizeGl()
            measureLight()
        })
        ro.observe(root)
        ro.observe(scene)
        resizeGl()
        measureLight()

        let raf = 0
        let last = performance.now()
        let lastSample = 0
        let tick = 0
        const render = (t: number) => {
            const dt = Math.min(60, Math.max(0, t - last))
            last = t
            const ease = (ms: number) => (reduced ? 1 : 1 - Math.exp(-dt / ms))
            const on = fx.current
            if (!on.immersion && sp.immT !== 0) setImmersion(0)
            if (!on.moveWindow) grabReset()
            sp.imm += (sp.immT - sp.imm) * ease(150)
            const depth = on.realDepth && !reduced
            if (!fine && !reduced) {
                par.tx = Math.sin(t * 0.00045) * 0.75
                par.ty = Math.cos(t * 0.00036) * 0.45
            }
            par.x += (par.tx - par.x) * ease(260)
            par.y += (par.ty - par.y) * ease(260)
            win.x += (win.tx - win.x) * ease(95)
            win.y += (win.ty - win.y) * ease(95)
            win.tilt += ((win.tx - win.x) * 0.05 - win.tilt) * ease(120)
            const far = clamp(-win.y / (box.height * 0.18), -1, 1)
            win.z += (far * -0.14 - win.z) * ease(120)
            cluster.style.transform = `translate3d(${(win.x + (depth ? par.x * -9 : 0)).toFixed(2)}px,${(win.y + (depth ? par.y * -5 : 0)).toFixed(2)}px,0) scale(${(1 + win.z).toFixed(4)}) rotateY(${clamp(win.tilt, -9, 9).toFixed(2)}deg)`
            if (knob) knob.style.setProperty("--v", sp.imm.toFixed(3))
            if (
                t - lastSample > 320 &&
                Math.abs(flow.current.vel) < 0.04 &&
                !document.hidden
            ) {
                lastSample = t
                sample()
            }
            const lk = reduced ? 1 : 1 - Math.exp(-dt / 420)
            for (let j = 0; j < 3; j++) {
                colors.l[j] += (colors.tl[j] - colors.l[j]) * lk
                colors.r[j] += (colors.tr[j] - colors.r[j]) * lk
            }
            if (gl && roomReady && !document.hidden && !l.open && !l.closing) {
                const v = vids[Math.max(l.cur, 0)]
                const isStill = !!v && !v.getAttribute("src")
                if (sp.imm > 0.002 && isStill) {
                    const still = stillFor(Math.max(l.cur, 0))
                    if (
                        still?.complete &&
                        still.naturalWidth &&
                        shownStill !== still
                    ) {
                        gl.activeTexture(gl.TEXTURE3)
                        gl.bindTexture(gl.TEXTURE_2D, texH)
                        try {
                            gl.texImage2D(
                                gl.TEXTURE_2D,
                                0,
                                gl.RGBA,
                                gl.RGBA,
                                gl.UNSIGNED_BYTE,
                                still
                            )
                            shownStill = still
                        } catch {}
                    }
                } else if (
                    sp.imm > 0.002 &&
                    v &&
                    v.readyState >= 2 &&
                    tick++ % 2 === 0
                ) {
                    shownStill = null
                    gl.activeTexture(gl.TEXTURE3)
                    gl.bindTexture(gl.TEXTURE_2D, texH)
                    try {
                        gl.texImage2D(
                            gl.TEXTURE_2D,
                            0,
                            gl.RGBA,
                            gl.RGBA,
                            gl.UNSIGNED_BYTE,
                            v
                        )
                    } catch {}
                }
                gl.uniform2f(U.res, canvas.width, canvas.height)
                gl.uniform2f(U.par, par.x, -par.y)
                gl.uniform2f(
                    U.ctr,
                    (lightX + win.x) / box.width,
                    1 - (lightY + win.y) / box.height
                )
                gl.uniform1f(U.imm, on.immersion ? sp.imm : 0)
                gl.uniform1f(U.lit, on.livingLight ? 1 : 0)
                gl.uniform1f(U.dep, depth ? 1 : 0)
                gl.uniform1f(U.t, t * 0.001)
                gl.uniform3fv(U.cl, colors.l)
                gl.uniform3fv(U.cr, colors.r)
                gl.drawArrays(gl.TRIANGLES, 0, 3)
            }
            raf = requestAnimationFrame(render)
        }
        raf = requestAnimationFrame(render)
        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            window.removeEventListener("pointermove", onPointer)
            root.removeEventListener("pointerleave", stopGaze)
            knob?.removeEventListener("pointerdown", knobDown)
            knob?.removeEventListener("pointermove", knobMove)
            knob?.removeEventListener("pointerup", knobUp)
            knob?.removeEventListener("pointercancel", knobUp)
            knob?.removeEventListener("keydown", knobKey)
            grab?.removeEventListener("pointerdown", grabDown)
            grab?.removeEventListener("pointermove", grabMove)
            grab?.removeEventListener("pointerup", grabUp)
            grab?.removeEventListener("pointercancel", grabUp)
            grab?.removeEventListener("dblclick", grabReset)
            grab?.removeEventListener("keydown", grabKey)
            setGlOn(false)
            gl?.getExtension("WEBGL_lose_context")?.loseContext()
            gl = null
        }
    }, [n, isStatic, reduced, environment?.src, setImmersion])

    /* Drag or wheel through the windows */
    useEffect(() => {
        const scene = sceneRef.current
        if (!scene || isStatic || !n) return
        const onDown = (e: PointerEvent) => {
            if (e.button) return
            const d = drag.current
            d.on = true
            d.moved = false
            d.x = e.clientX
            d.base = flow.current.pos
            d.pos = flow.current.pos
            d.id = e.pointerId
        }
        const onMove = (e: PointerEvent) => {
            const d = drag.current
            if (!d.on || e.pointerId !== d.id) return
            const dx = e.clientX - d.x
            if (Math.abs(dx) > 7) d.moved = true
            d.pos = d.base - dx / Math.max(size.current.cw * 0.72, 120)
        }
        const onUp = (e: PointerEvent) => {
            const d = drag.current
            if (!d.on || e.pointerId !== d.id) return
            d.on = false
            if (d.moved) {
                jump(
                    Math.round(d.pos + clamp(flow.current.vel * 0.2, -0.9, 0.9))
                )
                window.setTimeout(() => {
                    d.moved = false
                }, 80)
            }
        }
        const onWheel = (e: WheelEvent) => {
            if (live.current.open) return
            if ((e.target as Element)?.closest?.(".vp-knob")) {
                e.preventDefault()
                if (fx.current.immersion)
                    setImmersion(spatial.current.immT - e.deltaY * 0.0016)
                return
            }
            const delta =
                Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
            if (Math.abs(delta) < 10) return
            e.preventDefault()
            const now = Date.now()
            if (now < wheelLock.current) return
            wheelLock.current = now + 560
            step(delta > 0 ? 1 : -1)
        }
        scene.addEventListener("pointerdown", onDown)
        window.addEventListener("pointermove", onMove, { passive: true })
        window.addEventListener("pointerup", onUp)
        window.addEventListener("pointercancel", onUp)
        rootRef.current?.addEventListener("wheel", onWheel, { passive: false })
        const root = rootRef.current
        return () => {
            scene.removeEventListener("pointerdown", onDown)
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("pointerup", onUp)
            window.removeEventListener("pointercancel", onUp)
            root?.removeEventListener("wheel", onWheel)
        }
    }, [isStatic, n, jump, step, setImmersion])

    /* Editor keys: J K L, space, arrows */
    useEffect(() => {
        if (isStatic || !n) return
        const onKey = (e: KeyboardEvent) => {
            const t = e.target as HTMLElement
            if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return
            if (e.metaKey || e.ctrlKey || e.altKey) return
            if (e.key === "Escape") {
                if (live.current.open) closeWindow()
                setMenu(false)
                return
            }
            const open = openIndex !== null
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                if (t?.getAttribute?.("role") === "slider") return
                const dir = e.key === "ArrowRight" ? 1 : -1
                if (open) {
                    const next = ((openIndex as number) + dir + n) % n
                    jump(next)
                    ghost.current = next
                    setOpenIndex(next)
                } else step(dir)
                return
            }
            if (open) return
            const key = e.key.toLowerCase()
            if (key === " " && t?.tagName !== "BUTTON") {
                e.preventDefault()
                setRate(1)
                setPlaying((p) => !p)
            }
            if (key === "k") setPlaying(false)
            if (key === "l") {
                setRate((r) =>
                    live.current.playing && r > 0 ? Math.min(r * 2, 4) : 1
                )
                setPlaying(true)
            }
            if (key === "j") {
                setRate((r) =>
                    live.current.playing && r < 0 ? Math.max(r * 2, -4) : -1
                )
                setPlaying(true)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [isStatic, n, jump, step, openIndex, closeWindow])

    const seek = (clientX: number) => {
        const el = tracksRef.current
        if (!el) return
        const r = el.getBoundingClientRect()
        let q = clamp((clientX - r.left) / r.width, 0, 0.9999)
        const snap = 5 / r.width
        for (const s of spans) {
            if (Math.abs(q - s[0]) < snap) {
                q = s[0] + 0.0002
                break
            }
        }
        live.current.target = q
    }
    const onTrackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.button) return
        live.current.grab = true
        e.currentTarget.setPointerCapture(e.pointerId)
        seek(e.clientX)
    }
    const onTrackMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (live.current.grab) seek(e.clientX)
    }
    const onTrackUp = () => {
        live.current.grab = false
    }
    const onHeadKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
        e.preventDefault()
        live.current.target = clamp(
            live.current.target + (e.key === "ArrowRight" ? 0.01 : -0.01),
            0,
            0.9999
        )
        live.current.dirty = true
    }

    if (!n && !hasSource) {
        return (
            <div
                style={{
                    ...style,
                    background: "#0b0b0d",
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontFamily: SANS,
                }}
            >
                Add projects in src/content/projects.ts
            </div>
        )
    }

    const current = files[cur] ?? files[0] ?? NO_FILE
    const staticCard = (i: number): CSSProperties | undefined => {
        if (!isStatic) return undefined
        const d = ((((i + n / 2) % n) + n) % n) - n / 2
        const a = Math.abs(d)
        const side = d < 0 ? -1 : 1
        const sat = Math.sin((Math.min(a, 1) * Math.PI) / 2)
        return {
            transform: `translate3d(calc(var(--cw)*${(side * (a * 0.3 + sat * 0.36)).toFixed(3)}),0,calc(var(--cw)*${(-(a * 0.25 + sat * 0.17)).toFixed(3)})) rotateY(${(-side * sat * 30).toFixed(2)}deg)`,
            zIndex: Math.round(100 - a * 10),
            visibility: a >= 3 ? "hidden" : "visible",
        }
    }

    return (
        <div
            ref={rootRef}
            className={`vp-root${ready ? " vp-ready" : ""}${go ? " vp-go" : ""}${glOn ? " vp-gl-on" : ""}${back ? " vp-back" : ""}${isStatic ? " vp-static" : ""}${environment?.src ? " vp-has-room" : ""}`}
            style={{ ...style, ...theme, width: "100%", height: "100%" }}
        >
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div className="vp-env" aria-hidden="true">
                {environment?.src && (
                    <img
                        className="vp-room"
                        src={environment.src}
                        crossOrigin="anonymous"
                        alt=""
                        loading="eager"
                        decoding="sync"
                        draggable={false}
                    />
                )}
                {files.map((f, i) =>
                    f.poster?.src ? (
                        <img
                            key={`${f.title}-${i}`}
                            className={i === 0 ? "vp-spill on" : "vp-spill"}
                            src={thumb(f.poster.src)}
                            alt=""
                            draggable={false}
                        />
                    ) : null
                )}
                <canvas ref={glRef} className="vp-gl" />
                <span />
            </div>

            <div ref={clusterRef} className="vp-cluster">
                <div ref={sceneRef} className="vp-scene">
                    <div ref={spaceRef} className="vp-space">
                        {files.map((f, i) => (
                            <button
                                key={`${f.title}-${i}`}
                                type="button"
                                className={
                                    f.poster?.src
                                        ? "vp-card"
                                        : "vp-card vp-no-poster"
                                }
                                data-card={i}
                                style={staticCard(i)}
                                aria-label={
                                    i === cur
                                        ? `Open ${f.title}`
                                        : `Show ${f.title}`
                                }
                                onClick={() => {
                                    if (drag.current.moved) {
                                        drag.current.moved = false
                                        return
                                    }
                                    if (i === live.current.cur) openFile(i)
                                    else jump(i)
                                }}
                            >
                                {f.poster?.src && (
                                    <img
                                        src={thumb(f.poster.src)}
                                        crossOrigin="anonymous"
                                        alt={f.poster.alt ?? f.title}
                                        draggable={false}
                                        style={{
                                            objectPosition: `${f.focus ?? 50}% 50%`,
                                        }}
                                    />
                                )}
                                {!isStatic && (
                                    <video
                                        className={i === 0 ? "on" : ""}
                                        crossOrigin="anonymous"
                                        src={f.video}
                                        muted
                                        playsInline
                                        preload={
                                            i < 2 || !f.poster?.src
                                                ? "auto"
                                                : "none"
                                        }
                                        disablePictureInPicture
                                        aria-hidden="true"
                                        style={{
                                            objectPosition: `${f.focus ?? 50}% 50%`,
                                        }}
                                    />
                                )}
                                <span className="vp-dim" />
                                <span className="vp-spec" />
                                <span className="vp-rim" />
                            </button>
                        ))}
                    </div>
                </div>

                <div
                    className="vp-glass vp-deck"
                    role="group"
                    aria-label="Edit deck"
                >
                    <button
                        type="button"
                        className="vp-btn vp-play"
                        aria-label={playing ? "Pause" : "Play"}
                        onClick={() => {
                            setRate(1)
                            setPlaying((p) => !p)
                        }}
                    >
                        <Icon name={playing ? "pause" : "play"} />
                    </button>
                    <div key={cur} className="vp-deck-title">
                        <strong>{current.title}</strong>
                        <span>
                            {current.brand}, {current.year}
                        </span>
                    </div>
                    <div
                        ref={tracksRef}
                        className="vp-strip"
                        onPointerDown={onTrackDown}
                        onPointerMove={onTrackMove}
                        onPointerUp={onTrackUp}
                        onPointerCancel={onTrackUp}
                    >
                        {files.map((f, i) => (
                            <div
                                key={`${f.title}-${i}`}
                                className={i === 0 ? "vp-clip on" : "vp-clip"}
                                title={f.title}
                                style={{
                                    flex: `${clipLength(f)} 1 0`,
                                    backgroundImage: f.poster?.src
                                        ? `url("${thumb(f.poster.src)}")`
                                        : undefined,
                                    backgroundPosition: `${f.focus ?? 50}% 50%`,
                                }}
                            />
                        ))}
                        <div
                            ref={headRef}
                            className="vp-head"
                            role="slider"
                            tabIndex={0}
                            aria-label="Playhead"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            onKeyDown={onHeadKey}
                        >
                            <span />
                        </div>
                    </div>
                    <span ref={tcRef} className="vp-code">
                        00:00:00:00
                    </span>
                    <div className="vp-buttons vp-right">
                        <button
                            type="button"
                            className="vp-btn"
                            aria-label={`About ${current.title}`}
                            onClick={() => openFile(cur)}
                        >
                            <Icon name="info" />
                        </button>
                        <button
                            type="button"
                            className="vp-btn vp-opt"
                            aria-label="All files"
                            aria-expanded={menu}
                            onClick={() => setMenu((m) => !m)}
                        >
                            <Icon name="list" />
                        </button>
                        <button
                            type="button"
                            className="vp-btn vp-opt vp-speed"
                            aria-label={`Playback speed ${Math.abs(rate)}x`}
                            onClick={() => {
                                setRate((r) =>
                                    Math.abs(r) >= 4 ? 1 : Math.abs(r) * 2
                                )
                                setPlaying(true)
                            }}
                        >
                            {Math.abs(rate)}x
                        </button>
                    </div>
                    {menu && (
                        <div className="vp-glass vp-menu">
                            {files.map((f, i) => (
                                <button
                                    key={`${f.title}-${i}`}
                                    type="button"
                                    className={i === cur ? "on" : ""}
                                    onClick={() => {
                                        jump(i)
                                        setMenu(false)
                                    }}
                                >
                                    {f.poster?.src && (
                                        <img
                                            src={thumb(f.poster.src)}
                                            alt=""
                                            draggable={false}
                                        />
                                    )}
                                    <span>{f.title}</span>
                                    <small>{f.runtime}</small>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div
                    className="vp-glass vp-grabber"
                    role="button"
                    tabIndex={moveWindow ? 0 : -1}
                    aria-label="Move window. Double click to reset."
                >
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                </div>
            </div>

            {immersion && (
                <div className="vp-glass vp-dial">
                    <Icon name="expand" />
                    <div
                        ref={knobRef}
                        className="vp-knob"
                        role="slider"
                        tabIndex={0}
                        aria-label="Immersion"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={0}
                    >
                        <em />
                        <span />
                    </div>
                    <small ref={dialValueRef}>0%</small>
                </div>
            )}

            {typeof document !== "undefined" &&
                createPortal(
                    <AnimatePresence
                        onExitComplete={() => {
                            ghost.current = null
                            cardAt(live.current.cur)?.focus?.({
                                preventScroll: true,
                            })
                        }}
                    >
                        {openIndex !== null && files[openIndex] && (
                            <FileWindow
                                key="vp-window"
                                theme={theme}
                                labels={labels}
                                item={files[openIndex]}
                                index={openIndex}
                                total={n}
                                startBox={startBoxRef.current}
                                startRadius={startRadiusRef.current}
                                ratio={
                                    size.current.ch
                                        ? size.current.cw / size.current.ch
                                        : 1.5
                                }
                                sourceVideo={sourceVideoRef.current}
                                onLanded={onLanded}
                                cardEl={() => cardAt(openIndex)}
                                startAt={startAtRef.current}
                                videoRef={modalVideoRef}
                                onClose={closeWindow}
                                onNext={() => {
                                    const next = (openIndex + 1) % n
                                    jump(next)
                                    ghost.current = next
                                    setOpenIndex(next)
                                }}
                            />
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </div>
    )
}

const VERTEX =
    "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}"
const FRAGMENT = `precision highp float;varying vec2 v;uniform sampler2D R,H;uniform vec2 res,par,ctr;uniform float imm,lit,dep,t;uniform vec3 cl,cr;
vec2 cover(vec2 u,float ta){float a=res.x/res.y;vec2 s=a>ta?vec2(1.,ta/a):vec2(a/ta,1.);return(u-.5)*s+.5;}
float n(vec2 p){return sin(p.x*7.+t*.5)*sin(p.y*9.-t*.4)+.5*sin((p.x+p.y)*17.+t*.7);}
void main(){float a=res.x/res.y;vec2 b=cover(v,1.5);vec2 q=b+par*vec2(.006,.0035)*dep;q=(q-.5)*.965+.5;vec3 c=texture2D(R,q).rgb*.7;
vec2 l=(v-ctr)*vec2(a,1.);float fall=exp(-dot(l,l)*2.7);vec3 tint=mix(cl,cr,smoothstep(ctr.x-.28,ctr.x+.28,v.x));float lum=dot(c,vec3(.33));
c+=lit*tint*fall*(.14+lum*1.3)*.58;
if(imm>.001){vec2 f=cover(v,16./9.);f=(f-.5)*(1.-.07*imm)+.5+par*vec2(-.018,.01)*dep;vec3 film=texture2D(H,f).rgb;float r=length((v-ctr)*vec2(a,1.));float e=imm*imm*(max(a,1.)*1.08+.32)-.08+.05*n(v*vec2(a,1.)*1.2)*smoothstep(0.,.2,imm);float m=1.-smoothstep(e-.17,e+.03,r);vec3 edge=tint*m*(1.-m)*2.2;c=mix(c*(1.-.34*imm),film,m)+edge*.34;}
gl_FragColor=vec4(c,1.);}`

const CSS = `
.vp-root,.vp-modal{font-family:${SANS};-webkit-font-smoothing:antialiased;color:#fff}
.vp-root{--cw:min(44vw,62vh);--ch:calc(var(--cw)/1.36);position:relative;box-sizing:border-box;display:grid;grid-template-rows:minmax(0,1fr) auto auto auto;justify-items:center;gap:12px;padding:84px 20px 12px;overflow:hidden;background:#0b0b0d;user-select:none;-webkit-user-select:none;contain:layout paint}
.vp-root *,.vp-modal *{box-sizing:border-box}
.vp-env{position:absolute;inset:0;overflow:hidden;background:#0b0b0d}
.vp-env img{position:absolute;inset:-12%;width:124%;height:124%;max-width:none;object-fit:cover;filter:blur(64px) saturate(1.35) brightness(.5);opacity:0;visibility:hidden;transition:opacity 1.2s cubic-bezier(.22,1,.36,1),visibility 0s 1.2s}
.vp-env img.on{opacity:1;visibility:visible;transition:opacity 1.2s cubic-bezier(.22,1,.36,1),visibility 0s}
.vp-has-room .vp-env img.vp-spill{inset:4% 10% 18%;width:80%;height:78%;filter:blur(70px) saturate(1.5);mix-blend-mode:screen}
.vp-has-room .vp-env img.vp-spill.on{opacity:.3}
.vp-env img.vp-room{inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 72%;filter:none;opacity:1;visibility:visible;transition:none}
.vp-has-room .vp-env span{background:radial-gradient(ellipse 72% 64% at 50% 42%,transparent 0,rgba(8,8,10,.12) 62%,rgba(8,8,10,.48) 100%)}
.vp-env span{position:absolute;inset:0;background:radial-gradient(ellipse 72% 62% at 50% 42%,transparent 0,rgba(8,8,10,.34) 62%,rgba(8,8,10,.74) 100%),linear-gradient(180deg,rgba(8,8,10,.26),transparent 28%,transparent 62%,rgba(8,8,10,.56))}
.vp-scene{position:relative;z-index:1;width:100%;min-height:0;perspective:1500px;perspective-origin:50% 46%;cursor:grab;touch-action:pan-y}
.vp-scene:active{cursor:grabbing}
.vp-space{position:absolute;inset:0;perspective:1500px;perspective-origin:50% 50%;opacity:0;transition:opacity .5s}
.vp-ready .vp-space{opacity:1}
.vp-card{all:unset;box-sizing:border-box;position:absolute;left:calc(50% - var(--cw)/2);top:calc(50% - var(--ch)/2);width:var(--cw);height:var(--ch);overflow:hidden;border-radius:clamp(22px,2.600vw,38px);background:#1b1b1f;box-shadow:0 34px 80px rgba(0,0,0,.46);cursor:pointer;will-change:transform,opacity;backface-visibility:hidden;-webkit-tap-highlight-color:transparent}
.vp-card:focus-visible{outline:3px solid #fff;outline-offset:4px}
.vp-card img,.vp-card video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
.vp-card video{visibility:hidden}
.vp-card video.on{visibility:visible}
.vp-dim{position:absolute;inset:0;background:#08080a;opacity:0;pointer-events:none}
.vp-rim{position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),inset 0 1px 1px rgba(255,255,255,.34);pointer-events:none}
.vp-spec{position:absolute;inset:0;background:radial-gradient(340px circle at var(--mx,50%) var(--my,0%),rgba(255,255,255,.2),transparent 64%);opacity:0;mix-blend-mode:soft-light;transition:opacity .35s;pointer-events:none}
.vp-card:hover .vp-spec{opacity:1}

.vp-glass{position:relative;background:rgba(128,128,136,.3);-webkit-backdrop-filter:blur(34px) saturate(1.7);backdrop-filter:blur(34px) saturate(1.7);box-shadow:inset 0 1px 0 rgba(255,255,255,.26),inset 0 0 0 1px rgba(255,255,255,.08),0 22px 54px rgba(0,0,0,.34)}
.vp-caption{z-index:2;min-width:150px;max-width:calc(100vw - 40px);padding:7px 24px 8px;border-radius:20px;text-align:center;overflow:hidden}
.vp-caption-in{animation:vp-rise .55s cubic-bezier(.22,1,.36,1)}
.vp-caption strong{display:block;font-size:15px;font-weight:600;letter-spacing:-.012em;line-height:1.25;white-space:nowrap}
.vp-caption span{display:block;font-size:12.500px;font-weight:500;line-height:1.3;color:rgba(255,255,255,.66);white-space:nowrap}
@keyframes vp-rise{from{opacity:0;transform:translate3d(0,8px,0)}to{opacity:1;transform:none}}

.vp-player{z-index:2;display:flex;align-items:center;gap:14px;width:min(860px,100%);height:64px;padding:0 20px 0 10px;border-radius:32px}
.vp-buttons{display:flex;align-items:center;gap:2px;flex:none}
.vp-btn{all:unset;box-sizing:border-box;position:relative;display:grid;place-items:center;width:44px;height:44px;overflow:hidden;border-radius:50%;cursor:pointer;transition:background .22s,transform .35s cubic-bezier(.22,1,.36,1);-webkit-tap-highlight-color:transparent}
.vp-btn::after,.vp-next::after,.vp-close::after{content:"";position:absolute;inset:0;background:radial-gradient(44px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.3),transparent 72%);opacity:0;transition:opacity .25s;pointer-events:none}
.vp-btn:hover{background:rgba(255,255,255,.14);transform:scale(1.07)}
.vp-btn:hover::after,.vp-next:hover::after,.vp-close:hover::after{opacity:1}
.vp-btn:active{transform:scale(.93)}
.vp-btn:focus-visible,.vp-close:focus-visible,.vp-next:focus-visible{outline:2px solid #fff;outline-offset:2px}
.vp-track-wrap{flex:1;min-width:0;padding:6px;border-radius:14px;background:rgba(0,0,0,.2)}
.vp-strip{position:relative;display:flex;gap:2px;height:32px;cursor:ew-resize;touch-action:none}
.vp-clip{position:relative;min-width:0;overflow:hidden;border-radius:6px;background-color:#26262a;background-size:cover;background-repeat:no-repeat}
.vp-clip::after{content:"";position:absolute;inset:0;background:rgba(10,10,12,.52);transition:background .25s}
.vp-strip:hover .vp-clip::after{background:rgba(10,10,12,.36)}
.vp-clip.on::after,.vp-strip:hover .vp-clip.on::after{background:transparent;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.92);border-radius:inherit}
.vp-head{position:absolute;z-index:3;inset:-5px 0;outline:none;pointer-events:none;will-change:transform}
.vp-head span{position:absolute;left:-1.500px;top:0;bottom:0;width:3px;border-radius:3px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.4)}
.vp-head:focus-visible span{left:-2.500px;width:5px}
.vp-code{flex:none;font-size:13px;font-weight:500;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.76);white-space:nowrap}
.vp-grabber{z-index:2;display:flex;align-items:center;gap:12px;height:24px}
.vp-grabber i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.5)}
.vp-grabber b,.vp-bar{display:block;width:104px;height:6px;border-radius:6px;background:rgba(255,255,255,.5)}

.vp-modal{position:fixed;inset:0;z-index:1000;overflow-y:auto;overscroll-behavior:contain}
.vp-modal-media{position:absolute;overflow:hidden;background:#17171a;box-shadow:0 40px 110px rgba(0,0,0,.55),inset 0 0 0 1px rgba(255,255,255,.14);will-change:transform}
.vp-panel{display:flex;flex-direction:column;padding:26px;border-radius:32px;overflow:auto}
.vp-label{margin:0;font-size:12px;font-weight:500;color:rgba(255,255,255,.62)}
.vp-modal-title{margin:12px 0 0;font-family:${SERIF};font-weight:400;font-size:clamp(44px,4.400vw,68px);line-height:1;letter-spacing:-.028em}
.vp-word{display:inline-block;overflow:hidden;vertical-align:top;margin-right:.22em;padding-bottom:.08em}
.vp-word:last-child{margin-right:0}
.vp-word>span{display:inline-block}
.vp-copy{margin:16px 0 0;font-size:15px;line-height:1.55;color:rgba(255,255,255,.8);text-wrap:pretty}
.vp-meta{margin:22px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:14px 16px;padding-top:16px;border-top:1px solid rgba(255,255,255,.16)}
.vp-meta dt{font-size:12px;font-weight:500;color:rgba(255,255,255,.58)}
.vp-meta dd{margin:3px 0 0;font-size:13.500px;font-weight:500}
.vp-next{all:unset;box-sizing:border-box;position:relative;overflow:hidden;margin-top:auto;align-self:stretch;display:flex;align-items:center;justify-content:space-between;flex:none;min-height:46px;padding:0 18px;border-radius:23px;background:rgba(255,255,255,.14);font-size:14px;font-weight:600;cursor:pointer;transition:background .22s,transform .35s cubic-bezier(.22,1,.36,1)}
.vp-next:hover{background:rgba(255,255,255,.24);transform:scale(1.015)}
.vp-ornament{position:fixed;z-index:4;left:0;right:0;bottom:16px;display:flex;align-items:center;justify-content:center;gap:12px;pointer-events:none}
.vp-ornament button{pointer-events:auto}
.vp-close{all:unset;position:relative;display:grid;place-items:center;width:44px;height:44px;overflow:hidden;border-radius:50%;background:rgba(128,128,136,.42);-webkit-backdrop-filter:blur(30px);backdrop-filter:blur(30px);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 10px 26px rgba(0,0,0,.34);cursor:pointer}

@media (max-width:899px){.vp-panel{overflow:visible}.vp-next{margin-top:22px}}
@media (max-width:759px){
 .vp-root{padding:72px 12px 58px;gap:10px}
 .vp-player{display:grid;grid-template-columns:auto 1fr;grid-template-rows:44px auto;gap:2px 8px;height:auto;padding:6px 14px 10px 8px;border-radius:26px}
 .vp-track-wrap{grid-column:1/-1;grid-row:2;padding:4px}
 .vp-code{justify-self:end}
 .vp-strip{height:30px}
 .vp-grabber{display:none}
}
.vp-root{--u:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:74px 16px 8px;background:var(--vp-base,#45413d)}
.vp-env img.vp-room{object-position:50% 58%;filter:brightness(.8) saturate(.92)}
.vp-has-room .vp-env img.vp-spill.on{opacity:.06}
.vp-has-room .vp-env span{background:linear-gradient(180deg,rgba(20,18,16,.16),transparent 24%,transparent 72%,rgba(20,18,16,.2))}
.vp-root .vp-glass,.vp-modal .vp-glass{background:var(--vp-glass,rgba(92,88,84,.62));-webkit-backdrop-filter:blur(26px) saturate(1.2);backdrop-filter:blur(26px) saturate(1.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 0 0 1px rgba(255,255,255,.1),0 10px 28px rgba(20,18,16,.18)}
.vp-tabs{position:relative;z-index:3;flex:none;display:flex;align-items:center;gap:calc(4px*var(--u));height:calc(45px*var(--u));padding:0 calc(5px*var(--u));margin-bottom:calc(29px*var(--u));border-radius:999px}
.vp-tab{display:inline-flex;align-items:center;gap:calc(7px*var(--u));height:calc(35px*var(--u));padding:0 calc(15px*var(--u));border-radius:999px;color:rgba(255,255,255,.84);font-size:calc(13px*var(--u));font-weight:500;letter-spacing:-.005em;text-decoration:none;white-space:nowrap;transition:background .22s,color .22s,transform .3s cubic-bezier(.22,1,.36,1)}
.vp-tab svg{width:calc(17px*var(--u));height:calc(17px*var(--u));flex:none}
.vp-tab:hover{background:rgba(255,255,255,.1);color:#fff}
.vp-tab.on{background:rgba(0,0,0,.34);color:#fff}
.vp-tab:focus-visible{outline:2px solid #fff;outline-offset:1px}
.vp-scene{flex:none;width:100%;height:var(--cw);perspective:none;cursor:grab}
.vp-space{perspective:calc(var(--cw)*3.44);perspective-origin:50% 50%}
.vp-card{left:calc(50% - var(--cw)/2);top:0;width:var(--cw);height:var(--cw);border-radius:calc(var(--cw)*.095);box-shadow:0 14px 34px rgba(20,18,16,.24)}
.vp-rim{box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}
.vp-caption{flex:none;display:flex;align-items:center;justify-content:center;height:calc(46px*var(--u));min-width:calc(134px*var(--u));margin-top:calc(14px*var(--u));padding:0 calc(26px*var(--u));border-radius:calc(22px*var(--u))}
.vp-caption strong{font-size:calc(14px*var(--u));font-weight:500}
.vp-caption span{font-size:calc(12px*var(--u));color:rgba(255,255,255,.68)}
.vp-player{position:relative;flex:none;display:flex;grid-template-columns:none;align-items:center;gap:calc(6px*var(--u));width:min(calc(566px*var(--u)),100%);height:calc(52px*var(--u));margin-top:calc(31px*var(--u));padding:0 calc(10px*var(--u));border-radius:calc(26px*var(--u))}
.vp-btn{width:calc(36px*var(--u));height:calc(36px*var(--u));font-size:12px;font-weight:600}
.vp-now{position:relative;flex:1;min-width:0;display:flex;align-items:center;gap:calc(10px*var(--u));height:calc(40px*var(--u));padding:0 calc(14px*var(--u)) 0 calc(4px*var(--u));overflow:hidden;border-radius:calc(10px*var(--u));background:rgba(0,0,0,.26);cursor:ew-resize;touch-action:none}
.vp-now img{flex:none;width:calc(32px*var(--u));height:calc(32px*var(--u));border-radius:calc(6px*var(--u));object-fit:cover;pointer-events:none}
.vp-now-text{flex:1;min-width:0;display:block;line-height:1.2;pointer-events:none}
.vp-now-text b,.vp-now-text small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.vp-now-text b{font-size:calc(12px*var(--u));font-weight:500}
.vp-now-text small{margin-top:1px;font-size:calc(10.500px*var(--u));color:rgba(255,255,255,.62)}
.vp-time{flex:none;font-size:calc(11.500px*var(--u));font-weight:500;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.84);pointer-events:none}
.vp-segs{position:absolute;left:0;right:0;bottom:0;display:flex;gap:1px;height:2px;pointer-events:none}
.vp-segs i{display:block;background:rgba(255,255,255,.2)}
.vp-fill{position:absolute;left:0;right:0;bottom:0;height:2px;background:#fff;transform:scaleX(0);transform-origin:0 50%;outline:none;pointer-events:none;will-change:transform}
.vp-fill:focus-visible{height:4px}
.vp-menu{position:absolute;z-index:6;right:calc(8px*var(--u));bottom:calc(100% + 10px);width:250px;max-height:min(60vh,380px);overflow:auto;padding:6px;border-radius:20px}
.vp-menu button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:5px 10px 5px 5px;border-radius:12px;font-size:13px;font-weight:500;color:#fff;cursor:pointer}
.vp-menu button:hover,.vp-menu button.on{background:rgba(0,0,0,.26)}
.vp-menu button:focus-visible{outline:2px solid #fff}
.vp-menu img{width:34px;height:34px;border-radius:7px;object-fit:cover}
.vp-menu span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.vp-menu small{font-size:12px;color:rgba(255,255,255,.66);font-variant-numeric:tabular-nums}
.vp-root .vp-glass.vp-menu{background:color-mix(in srgb,var(--vp-base,#45413d) 98%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.1),0 18px 44px rgba(20,18,16,.32)}
.vp-grabber{flex:none;height:calc(16px*var(--u));margin-top:calc(16px*var(--u));gap:calc(14px*var(--u))}
.vp-grabber i{width:calc(9px*var(--u));height:calc(9px*var(--u));background:rgba(255,255,255,.62)}
.vp-grabber b{width:calc(102px*var(--u));height:calc(6px*var(--u));background:rgba(255,255,255,.62)}
@media (max-width:759px){
 .vp-root{padding:70px 12px 56px;gap:0}
 .vp-tab-name{display:none}
 .vp-tabs{margin-bottom:22px}
 .vp-player{display:flex;grid-template-rows:none;width:100%;height:56px;padding:0 6px;border-radius:28px;gap:2px}
 .vp-player .vp-opt{display:none}
 .vp-buttons .vp-btn{width:34px}
 .vp-now-text small{display:none}
 .vp-grabber{display:none}
}
.vp-gl{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .5s}
.vp-gl-on .vp-gl{opacity:1}
.vp-gl-on .vp-env img.vp-spill{display:none}
.vp-gl-on .vp-env span{display:none}
.vp-cluster{position:relative;z-index:2;width:100%;display:flex;flex-direction:column;align-items:center;will-change:transform}
.vp-grabber{width:190px;height:34px;margin-top:calc(7px*var(--u));justify-content:center;cursor:grab;touch-action:none;outline:none}
.vp-grabber:active{cursor:grabbing}
.vp-grabber:focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:12px}
.vp-grabber b{transition:background .2s,transform .3s cubic-bezier(.22,1,.36,1)}
.vp-grabber:hover b{background:#fff;transform:scaleX(1.08)}
.vp-dial{position:absolute;z-index:5;right:30px;top:50%;margin-top:-58px;display:flex;flex-direction:column;align-items:center;gap:9px}
.vp-knob{position:relative;width:68px;height:68px;border-radius:50%;cursor:ns-resize;touch-action:none;background:conic-gradient(from 20deg,#c9cbcf,#6f7277,#e9eaec,#7b7e83,#d7d9dc,#65686d,#eceded,#85888c,#c9cbcf);box-shadow:0 14px 30px rgba(10,10,12,.45),inset 0 1px 1px rgba(255,255,255,.8),inset 0 -2px 3px rgba(0,0,0,.4);outline:none}
.vp-knob:focus-visible{outline:2px solid #fff;outline-offset:3px}
.vp-knob::before{content:"";position:absolute;inset:7px;border-radius:50%;background:radial-gradient(circle at 36% 28%,#f4f4f5,#a9acb0 58%,#7f8287);box-shadow:inset 0 1px 1px rgba(255,255,255,.9),0 1px 3px rgba(0,0,0,.42)}
.vp-knob span{position:absolute;left:50%;top:9px;width:2px;height:10px;margin-left:-1px;border-radius:2px;background:var(--vp-on-surface,#17151a);transform-origin:1px 25px;transform:rotate(var(--tick,-150deg))}
.vp-dial small{padding:5px 10px;border-radius:99px;font-size:11.500px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
@media (max-width:759px){
 .vp-dial{right:auto;left:14px;top:auto;bottom:10px;margin:0;flex-direction:row}
 .vp-knob{width:42px;height:42px}
 .vp-knob::before{inset:5px}
 .vp-knob span{top:6px;height:7px;transform-origin:1px 15px}
}
.vp-root{--ch:calc(var(--cw)/1.5)}
.vp-tabs{gap:calc(2px*var(--u));height:calc(42px*var(--u));padding:0 calc(5px*var(--u));margin-bottom:calc(22px*var(--u))}
.vp-tab{height:calc(32px*var(--u));padding:0 calc(16px*var(--u))}
.vp-tab.on,.vp-tab.on:hover{background:var(--vp-surface,#f4f2ee);color:var(--vp-on-surface,#17151a)}
.vp-tab-name{margin-right:calc(8px*var(--u));font-family:${SERIF};font-size:calc(19px*var(--u));font-weight:400;letter-spacing:-.015em;color:#fff}
.vp-scene{height:var(--ch)}
.vp-space{perspective:calc(var(--cw)*2.7)}
.vp-card{height:var(--ch);border-radius:calc(var(--cw)*.042)}
.vp-deck{position:relative;z-index:3;flex:none;display:flex;align-items:center;gap:calc(12px*var(--u));width:min(calc(820px*var(--u)),100%);height:calc(68px*var(--u));margin-top:calc(22px*var(--u));padding:0 calc(10px*var(--u)) 0 calc(12px*var(--u));border-radius:calc(20px*var(--u))}
.vp-play{flex:none;width:calc(44px*var(--u));height:calc(44px*var(--u));background:var(--vp-surface,#f4f2ee);color:var(--vp-on-surface,#17151a)}
.vp-play:hover{background:#fff}
.vp-deck-title{flex:none;width:calc(132px*var(--u));min-width:0;animation:vp-rise .5s cubic-bezier(.22,1,.36,1)}
.vp-deck-title strong{display:block;overflow:hidden;font-family:${SERIF};font-size:calc(23px*var(--u));font-weight:400;line-height:1.05;letter-spacing:-.015em;white-space:nowrap;text-overflow:ellipsis}
.vp-deck-title span{display:block;overflow:hidden;margin-top:2px;font-size:calc(11px*var(--u));font-weight:500;color:rgba(255,255,255,.68);white-space:nowrap;text-overflow:ellipsis}
.vp-deck .vp-strip{flex:1;min-width:0;height:calc(44px*var(--u));touch-action:none}
.vp-deck .vp-clip{border-radius:4px}
.vp-head{inset:-6px 0}
.vp-head span{width:2px;left:-1px;background:var(--vp-accent,#ff6a3d);box-shadow:0 0 0 1px rgba(0,0,0,.2)}
.vp-head span::before{content:"";position:absolute;left:-4px;top:-1px;width:10px;height:9px;background:var(--vp-accent,#ff6a3d);clip-path:polygon(0 0,100% 0,100% 55%,50% 100%,0 55%)}
.vp-deck .vp-code{flex:none;width:calc(86px*var(--u));font-size:calc(12.500px*var(--u));text-align:right}
.vp-right{gap:0}
.vp-grabber{gap:calc(5px*var(--u))}
.vp-grabber i{width:calc(9px*var(--u));height:calc(6px*var(--u));border-radius:2px;background:rgba(255,255,255,.62);transition:background .2s}
.vp-grabber:hover i{background:#fff}
.vp-dial{right:26px;margin-top:-118px;gap:8px}
.vp-knob{width:44px;height:180px;background:none;box-shadow:none;cursor:ns-resize}
.vp-knob::before{left:19px;right:19px;top:0;bottom:0;inset:0 19px;border-radius:6px;background:rgba(40,38,36,.62);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}
.vp-knob em{position:absolute;left:19px;width:6px;bottom:0;height:calc(var(--v,0)*100%);border-radius:6px;background:var(--vp-surface,#f4f2ee)}
.vp-knob span{left:5px;top:auto;bottom:calc(var(--v,0)*(100% - 18px));width:34px;height:18px;margin:0;border-radius:5px;transform:none;background:linear-gradient(180deg,#f3f3f4,#a7aaae 48%,#7d8084 50%,#d5d6d9);box-shadow:0 5px 12px rgba(10,10,12,.42),inset 0 1px 0 rgba(255,255,255,.9)}
.vp-ornament{left:auto;right:16px;top:16px;bottom:auto}
.vp-bar{display:none}
@media (max-width:759px){
 .vp-tabs{margin-bottom:18px}
 .vp-tab-name{display:none}
 .vp-deck{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;grid-template-rows:44px 42px;gap:7px 8px;width:100%;height:auto;margin-top:18px;padding:9px 9px 10px;border-radius:20px}
 .vp-deck-title{width:auto}
 .vp-deck .vp-strip{grid-column:1/-1;grid-row:2;height:42px}
 .vp-deck .vp-code{width:auto;font-size:11.500px}
 .vp-dial{right:auto;left:14px;top:auto;bottom:10px;margin:0;flex-direction:row;gap:9px}
 .vp-knob{width:132px;height:42px}
 .vp-knob::before{inset:18px 0}
 .vp-knob em{left:0;top:18px;bottom:auto;width:calc(var(--v,0)*100%);height:6px}
 .vp-knob span{left:calc(var(--v,0)*(100% - 18px));top:7px;bottom:auto;width:18px;height:28px;background:linear-gradient(90deg,#f3f3f4,#a7aaae 48%,#7d8084 50%,#d5d6d9)}
}
@media (max-width:1100px){
 .vp-dial{right:auto;left:18px;top:auto;bottom:14px;margin:0;flex-direction:row;gap:9px}
 .vp-knob{width:150px;height:42px}
 .vp-knob::before{inset:18px 0}
 .vp-knob em{left:0;top:18px;bottom:auto;width:calc(var(--v,0)*100%);height:6px}
 .vp-knob span{left:calc(var(--v,0)*(100% - 18px));top:7px;bottom:auto;width:18px;height:28px;background:linear-gradient(90deg,#f3f3f4,#a7aaae 48%,#7d8084 50%,#d5d6d9)}
}
@media (max-width:759px){
 .vp-dial{left:14px;bottom:10px}
 .vp-knob{width:132px}
 .vp-deck .vp-speed{display:none}
}
.vp-deck{width:min(calc(760px*var(--u)),100%);height:calc(58px*var(--u));gap:calc(10px*var(--u));margin-top:calc(18px*var(--u));padding:0 calc(8px*var(--u)) 0 calc(9px*var(--u));border-radius:calc(17px*var(--u))}
.vp-tabs{height:calc(38px*var(--u));margin-bottom:calc(18px*var(--u))}
.vp-tab{height:calc(29px*var(--u));padding:0 calc(14px*var(--u));font-size:calc(12.500px*var(--u))}
.vp-tab-name{margin-right:calc(6px*var(--u));font-size:calc(13px*var(--u));font-weight:600;letter-spacing:-.015em}
.vp-play{width:calc(38px*var(--u));height:calc(38px*var(--u));min-width:32px}
.vp-deck .vp-btn:not(.vp-play){width:calc(32px*var(--u));height:calc(32px*var(--u));min-width:30px}
.vp-deck-title{width:calc(112px*var(--u))}
.vp-deck-title strong{font-size:calc(14.500px*var(--u));font-weight:600;line-height:1.2;letter-spacing:-.018em}
.vp-deck-title span{margin-top:1px;font-size:calc(10.500px*var(--u))}
.vp-deck .vp-strip{height:calc(38px*var(--u))}
.vp-deck .vp-code{width:calc(76px*var(--u));font-size:calc(11.500px*var(--u))}
.vp-grabber{height:calc(26px*var(--u));margin-top:calc(5px*var(--u))}
.vp-modal-title{font-size:clamp(32px,3.2vw,46px);font-weight:500;line-height:1.05;letter-spacing:-.035em}
.vp-word{padding-bottom:.1em}
.vp-copy{font-size:14px}
.vp-dial{right:20px;top:50%;bottom:auto;left:auto;margin:-92px 0 0;width:40px;padding:11px 0 10px;gap:7px;flex-direction:column;border-radius:20px}
.vp-dial svg{width:15px;height:15px;opacity:.86;flex:none}
.vp-dial small{padding:0;border-radius:0;font-size:10px;font-weight:600;color:rgba(255,255,255,.82)}
.vp-knob{width:30px;height:124px;border-radius:6px;background:none;box-shadow:none;cursor:ns-resize}
.vp-knob::before{inset:2px 6px;border-radius:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.3) 0 1px,transparent 1px 6px);box-shadow:none}
.vp-knob em{inset:2px 6px;width:auto;height:auto;border-radius:0;background:repeating-linear-gradient(0deg,#fff 0 1px,transparent 1px 6px);clip-path:inset(calc((1 - var(--v,0))*100%) 0 0 0)}
.vp-knob span{left:2px;right:2px;top:auto;bottom:calc(2px + var(--v,0)*(100% - 6px));width:auto;height:2px;margin:0;border-radius:2px;transform:none;background:var(--vp-accent,#ff6a3d);box-shadow:0 0 8px rgba(255,106,61,.65)}
.vp-knob:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media all{
 .vp-dial{left:16px;right:auto;top:auto;bottom:14px;margin:0;width:auto;height:40px;padding:0 12px;gap:8px;flex-direction:row;border-radius:20px}
 .vp-knob{width:112px;height:32px}
 .vp-knob::before{inset:9px 2px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.3) 0 1px,transparent 1px 6px)}
 .vp-knob em{inset:9px 2px;width:auto;height:auto;background:repeating-linear-gradient(90deg,#fff 0 1px,transparent 1px 6px);clip-path:inset(0 calc((1 - var(--v,0))*100%) 0 0)}
 .vp-knob span{left:calc(2px + var(--v,0)*(100% - 6px));right:auto;top:5px;bottom:5px;width:2px;height:auto}
 .vp-dial small{min-width:26px;text-align:right}
}
@media (max-width:759px){
 .vp-tabs{height:40px;margin-bottom:14px}
 .vp-tab{height:31px;font-size:13px}
 .vp-deck{grid-template-rows:40px 38px;width:100%;height:auto;gap:6px 6px;margin-top:14px;padding:8px;border-radius:18px}
 .vp-play{width:40px;height:40px}
 .vp-deck-title{width:auto}
 .vp-deck-title strong{font-size:14.500px}
 .vp-deck .vp-strip{height:38px}
 .vp-deck .vp-code{width:auto;font-size:11px}
 .vp-deck .vp-btn:not(.vp-play){width:36px;height:36px}
 .vp-dial{left:12px;bottom:12px}
 .vp-knob{width:96px}
}
@media (min-width:760px){
 .vp-grabber{position:relative;display:grid;grid-template-columns:repeat(3,3px);grid-auto-rows:3px;place-content:center;gap:3px;width:calc(44px*var(--u));height:calc(22px*var(--u));margin-top:calc(9px*var(--u));border-radius:99px;transition:transform .3s cubic-bezier(.22,1,.36,1)}
 .vp-grabber::after{content:"";position:absolute;inset:-8px -12px}
 .vp-grabber i{width:3px;height:3px;border-radius:50%;background:rgba(255,255,255,.82)}
 .vp-grabber:hover{transform:scale(1.1)}
 .vp-grabber:hover i{background:#fff}
}
.vp-env{background:var(--vp-base,#45413d)}
.vp-env img.vp-room{object-position:50% 50%;transform:scale(1.0363);filter:brightness(.7)}
.vp-card video{opacity:0;visibility:hidden;transition:opacity .34s cubic-bezier(.22,1,.36,1),visibility 0s .34s}
.vp-card video.on{opacity:1;visibility:visible;transition:opacity .34s cubic-bezier(.22,1,.36,1)}
@keyframes vp-in{from{opacity:0;transform:translate3d(0,14px,0)}to{opacity:1;transform:none}}
.vp-deck{animation:vp-in .85s cubic-bezier(.22,1,.36,1) .16s backwards}
.vp-grabber{animation:vp-in .85s cubic-bezier(.22,1,.36,1) .26s backwards}
.vp-dial{animation:vp-in .85s cubic-bezier(.22,1,.36,1) .34s backwards}
.vp-gl{transition:opacity .7s cubic-bezier(.22,1,.36,1)}
@media (prefers-reduced-motion:reduce){.vp-deck,.vp-grabber,.vp-dial{animation:none}.vp-card video,.vp-gl{transition:none}}
.vp-modal{background:none}
.vp-scrim{position:fixed;inset:0;background:rgba(6,6,8,.68);will-change:opacity}
.vp-modal-media{z-index:1;contain:paint;box-shadow:none;transform:translateZ(0);backface-visibility:hidden}
.vp-modal-media::after{content:"";position:absolute;z-index:3;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2);pointer-events:none}
.vp-snap{position:absolute;z-index:2;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
.vp-modal .vp-panel.vp-glass{z-index:1;background:color-mix(in srgb,var(--vp-base,#45413d) 95%,transparent);-webkit-backdrop-filter:none;backdrop-filter:none}
.vp-modal .vp-close.vp-glass{background:color-mix(in srgb,var(--vp-base,#45413d) 95%,transparent);-webkit-backdrop-filter:none;backdrop-filter:none}
.vp-ornament{z-index:4}
@media (prefers-reduced-motion:reduce){.vp-env img,.vp-space,.vp-spec,.vp-btn,.vp-next{transition:none}.vp-caption-in{animation:none}}
.vp-gl-on .vp-env img.vp-spill{display:none}
.vp-card video{opacity:0;visibility:hidden;transition:opacity .7s cubic-bezier(.22,1,.36,1),visibility 0s .7s}
.vp-card video.on{opacity:1;visibility:visible;transition:opacity .6s cubic-bezier(.22,1,.36,1)}
.vp-card{transform-origin:50% 50%}
.vp-spec{inset:-45%;background:radial-gradient(closest-side,rgba(255,255,255,.16),rgba(255,255,255,.05) 48%,transparent 74%);mix-blend-mode:normal;opacity:0;transition:opacity .55s cubic-bezier(.22,1,.36,1)}
.vp-rim{transition:opacity .5s cubic-bezier(.22,1,.36,1)}
.vp-btn,.vp-next,.vp-close{transition:background-color .38s cubic-bezier(.22,1,.36,1),transform .5s cubic-bezier(.22,1,.36,1)}
.vp-btn::after,.vp-next::after,.vp-close::after{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.2),transparent 72%);transition:opacity .42s cubic-bezier(.22,1,.36,1)}
.vp-btn:hover{transform:none}
.vp-btn svg{transition:transform .5s cubic-bezier(.22,1,.36,1)}
.vp-tab{transition:background-color .38s cubic-bezier(.22,1,.36,1),color .3s ease}
.vp-clip::after{background:rgba(10,10,12,.52);opacity:1;transition:opacity .42s cubic-bezier(.22,1,.36,1)}
.vp-clip::before{content:"";position:absolute;z-index:1;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.92);opacity:0;transition:opacity .42s cubic-bezier(.22,1,.36,1)}
.vp-strip:hover .vp-clip::after{background:rgba(10,10,12,.52);opacity:.72}
.vp-clip.on::after,.vp-strip:hover .vp-clip.on::after{background:rgba(10,10,12,.52);box-shadow:none;opacity:0}
.vp-clip.on::before{opacity:1}
.vp-grabber i{transition:background-color .38s cubic-bezier(.22,1,.36,1)}
@media (hover:hover) and (pointer:fine){
.vp-card:hover .vp-spec{opacity:1;will-change:transform,opacity}
.vp-btn:hover svg{transform:scale(1.1)}
.vp-play:hover{transform:scale(1.045)}
.vp-strip .vp-clip:hover::after{opacity:.12}
}
@media (hover:none){.vp-card:hover .vp-spec{opacity:0}.vp-btn:hover,.vp-tab:hover{background:transparent}.vp-play:hover{background:var(--vp-surface,#f4f2ee)}.vp-tab.on:hover{background:var(--vp-surface,#f4f2ee)}}
.vp-space{transition:none}
.vp-root:not(.vp-go) .vp-space{opacity:0;pointer-events:none}
.vp-root:not(.vp-go) .vp-deck,.vp-root:not(.vp-go) .vp-grabber,.vp-root:not(.vp-go) .vp-dial{opacity:0;animation:none;pointer-events:none}
.vp-go .vp-deck{animation:vp-in 1s cubic-bezier(.16,1,.3,1) .46s backwards}
.vp-go .vp-grabber{animation:vp-in 1s cubic-bezier(.16,1,.3,1) .58s backwards}
.vp-go .vp-dial{animation:vp-in 1s cubic-bezier(.16,1,.3,1) .66s backwards}
.vp-back.vp-go .vp-deck,.vp-back.vp-go .vp-grabber,.vp-back.vp-go .vp-dial{animation-duration:.6s;animation-delay:.06s}
.vp-env{animation:vp-room-in 1.5s cubic-bezier(.22,1,.36,1) backwards}
.vp-back .vp-env{animation:none}
@keyframes vp-room-in{from{opacity:0;transform:scale(1.035)}to{opacity:1;transform:none}}
.vp-gl{transition:opacity .9s cubic-bezier(.22,1,.36,1)}
@media (prefers-reduced-motion:reduce){.vp-env,.vp-go .vp-deck,.vp-go .vp-grabber,.vp-go .vp-dial{animation:none}.vp-gl{transition:none}}
.vp-btn:active,.vp-play:active{transform:scale(.95);transition-duration:.12s}
@media (prefers-reduced-motion:reduce){.vp-card video,.vp-card video.on,.vp-spec,.vp-btn,.vp-btn svg,.vp-next,.vp-close,.vp-tab,.vp-clip::after,.vp-clip::before{transition:none}}
.vp-actions{margin-top:auto;display:flex;flex-direction:column;gap:8px;align-self:stretch;flex:none}.vp-actions .vp-next{margin-top:0;box-sizing:border-box}.vp-open,.vp-open:hover{background:var(--vp-surface,#f4f2ee);color:var(--vp-on-surface,#17151a);text-decoration:none}.vp-open::after{display:none}
@supports (height:100dvh){.vp-root .vp-dial{margin-bottom:max(0px,calc(100vh - 100dvh))}}
html:has(.vp-root:not(.vp-static)),html:has(.vp-root:not(.vp-static)) body{overflow:hidden;overscroll-behavior:none}
@media (max-width:899px){.vp-modal .vp-actions{margin-top:24px}}
.vp-card img,.vp-card video{border-radius:inherit;clip-path:inset(0 round calc(var(--cw)*.042))}
.vp-card video{opacity:0;visibility:hidden;transition:opacity .5s ease,visibility 0s .5s}
.vp-card video.on,.vp-card video.held{opacity:1;visibility:visible;transition:opacity .16s linear}
@media (prefers-reduced-motion:reduce){.vp-card video,.vp-card video.on,.vp-card video.held{transition:none}}
.vp-no-poster video{opacity:1!important;visibility:visible!important}
.vp-static .vp-env,.vp-static .vp-deck,.vp-static .vp-grabber,.vp-static .vp-dial{animation:none!important}
`

