import type { FileItem } from "../components/TheCut"

/*
  Your projects, in the order they appear (max 12).
  Put files in public/media/ and reference them as "/media/<file>".
  - slug: the project page URL (/work/<slug>)
  - poster: cover image (also used for the timeline thumbnails)
  - video: preview clip (optional; MP4/H.264, muted, ideally under ~8 MB)
  - clip: seconds of the preview to play before moving on (default 8)
  - focus: horizontal crop focus 0–100 (default 50)
*/
export const projects: FileItem[] = [
    {
        slug: "apex-online-university",
        title: "Apex University",
        brand: "Concept · Online university",
        role: "Design, development",
        year: "2026",
        runtime: "Courses, enrollment",
        description: "An online university site that makes programs easy to browse, compare and apply to, built to turn visitors into enrolled students.",
        poster: { src: "/media/Academic Portfolio.png", alt: "Sunlight through a pine forest" },
        video: "/media/university portfolio.mp4",
        clip: 8,
    },
    {
        slug: "slice-and-stack",
        title: "Slice & Stack",
        brand: "Concept · Pizza and burgers",
        role: "Design, development",
        year: "2026",
        runtime: "Dynamic menu",
        description: "A bold fast-food site with a menu that's quick to browse and easy to update, plus offers and combos that push customers to order.",
        poster: { src: "/media/Fast food.png" },
        video: "/media/Fastfood.mp4",
    },
    {
        slug: "kaito-sushi",
        title: "Kaito Sushi",
        brand: "Concept · Sushi restaurant",
        role: "Design, development",
        year: "2026",
        runtime: "Dynamic menu",
        description: "A refined sushi site with a clean, filterable menu, strong food photography and reservations that feel as polished as the dining room.",
        poster: { src: "/media/Sushi.png" },
        video: "/media/Sushi.mp4",
    },
    {
        slug: "player-two-lounge",
        title: "Player Two",
        brand: "Concept · PlayStation café",
        role: "Design, development",
        year: "2026",
        runtime: "Games, pricing",
        description: "A neon, gamer-first site for a PlayStation café, showing the game library, room pricing and a simple way to book a session.",
        poster: { src: "/media/Cafe and pleasure.png" }, // image-only project: no video needed
    },
    {
        slug: "maison-noir",
        title: "Maison Noir",
        brand: "Concept · Fine dining",
        role: "Design, development",
        year: "2026",
        runtime: "Tasting menu",
        description: "An elegant fine-dining site built around atmosphere: a tasting menu presented like a printed card, and a calm, premium reservation flow.",
        poster: { src: "/media/Fine Dining.png" },
        video: "/media/Fine Dining.mp4",
    },
    {
        slug: "iron-peak-gym",
        title: "Iron Peak",
        brand: "Concept · Gym",
        role: "Design, development",
        year: "2026",
        runtime: "Plans, schedule",
        description: "A high-energy gym site that sells memberships, shows the weekly class schedule and turns visitors into free-trial sign-ups.",
        poster: { src: "/media/Gym.avif" },
        video: "/media/GYM.mp4",
    },
    {
        slug: "uncharted",
        title: "Uncharted",
        brand: "Concept · Travel agency",
        role: "Design, development",
        year: "2026",
        runtime: "Trip plans",
        description: "A travel agency site that showcases ready-made trip plans with itineraries and prices, and makes it easy to request a custom trip.",
        poster: { src: "/media/unc.avif" },
        video: "/media/Traveling website.mp4",
    }
]
