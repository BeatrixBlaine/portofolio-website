// Single source of truth for personal details. Edit here, the whole site updates.
export const site = {
  name: "Muhammad Irsyad Ibrahim",
  initials: "MI",
  handle: "BeatrixBlaine",
  role: "Backend / Full-Stack Developer",
  location: "Bandung, Indonesia",
  email: "muhammadirsyadibrahim21@gmail.com",
  whatsappLabel: "082127616536",
  whatsappUrl: "https://wa.me/6282127616536",
  github: "https://github.com/BeatrixBlaine",
  githubLabel: "github.com/BeatrixBlaine",
  linkedin: "https://www.linkedin.com/in/muhammad-irsyad-ibrahim-8860581b1/",
  // file lives in /public
  cv: "/Muhammad_Irsyad_Ibrahim_CV.pdf",
} as const;

export const navLinks = [
  { label: "About", id: "about" },
  { label: "Projects", id: "projects" },
  { label: "Skills", id: "skills" },
  { label: "Contact", id: "contact" },
] as const;
