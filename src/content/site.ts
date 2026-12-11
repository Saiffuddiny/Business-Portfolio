/* Everything on the site that isn't a project. Put images in public/media/ and reference them as "/media/file.jpg". */
export const site = {
    name: "Tayrin",
    room: "/media/room.jpg", // background room, 3:2, 1536px or wider
    roomBase: "#45413d", // shown before the room loads; match the image
    accent: "#ff6a3d", // playhead colour
    about: {
        portrait: "/media/portrait.png",
        headline: "I build digital experiences that help businesses grow.",
        text: "I'm a full-stack developer passionate about combining design and technology to create impactful digital experiences. I build modern, responsive websites that help businesses establish their online presence, connect with customers, and stand out.",
        services: [
            { title: "Business Websites", text: "Professional websites that showcase your business, services, and identity." },
            { title: "Modern Design", text: "Clean layouts, thoughtful details, and responsive experiences." },
            { title: "Development", text: "Modern technologies, reliable functionality, and performance-focused builds." },
        ],
    },
    contact: {
        headline: "Ready to elevate your business?",
        email: "saifaddinraafat@gmail.com",
        text: "Have a project in mind? Tell me about it. I'd love to hear from you.",
        formEndpoint: "", // e.g. a Formspree URL; empty opens the visitor's email app instead
    },
}
