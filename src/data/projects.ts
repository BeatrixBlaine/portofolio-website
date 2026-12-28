// Project content. Text wrapped in `backticks` is rendered in monospace by <RichText />.

export interface Highlight {
  eyebrow: string;
  title: string;
  body: string;
}

export interface Preview {
  eyebrow: string;
  title: string;
  note: string;
  frame: "app" | "bakery";
  url: string;
  frameRight: string;
  image: { src: string; alt: string; width: number; height: number };
}

export interface CaseStudy {
  slug: "nawasenahost" | "blond-bakery";
  name: string;
  title: string;
  caseLabel: string;
  period: string;
  meta: { text: string; tone: "emerald" | "primary" };
  /** short description used on the home page card */
  summary: string;
  /** longer description used on the detail page header */
  intro: string;
  primaryLink: { label: string; href: string };
  secondaryLink: { label: string; href: string };
  /** chips on the home page card */
  tech: string[];
  /** chips on the detail page */
  detailTech: string[];
  highlights: Highlight[];
  preview: Preview;
  /** extra screenshots shown under the main preview */
  morePreviews?: Preview[];
  capabilities?: string[];
}

export const nawasenaHost: CaseStudy = {
  slug: "nawasenahost",
  name: "NawasenaHost",
  title: "NawasenaHost: Multi-Hotel Management Platform",
  caseLabel: "CASE STUDY · 01",
  period: "Aug 2026 – Present",
  meta: { text: "10 services", tone: "emerald" },
  summary:
    "A multi-tenant hotel management system where one installation serves many hotels. Supports role-based access (`ADMIN`, `MANAGER` and `STAFF`) with strict tenant isolation per hotel.",
  intro:
    "A multi-tenant hotel management platform where a single deployment serves multiple independent hotels, with tenant isolation per hotel, role-based access control and concurrency-safe bookings.",
  primaryLink: { label: "View on GitHub", href: "https://github.com/BeatrixBlaine/NawasenaHost" },
  secondaryLink: { label: "Read Docs", href: "https://github.com/BeatrixBlaine/NawasenaHost#readme" },
  tech: [
    "Java 25",
    "Spring Boot 4",
    "Spring Security",
    "OAuth2",
    "JWT",
    "Spring Cloud Gateway",
    "OpenFeign",
    "Eureka",
    "MySQL",
    "Docker Compose",
    "nginx",
    "Thymeleaf",
    "Tailwind CSS",
    "Chart.js",
  ],
  detailTech: [
    "Java 25",
    "Spring Boot 4",
    "Spring Security",
    "OAuth2",
    "JWT",
    "Spring Cloud Gateway",
    "OpenFeign",
    "Eureka",
    "MySQL",
    "Docker Compose",
    "nginx",
    "Thymeleaf",
    "Tailwind CSS",
    "Chart.js",
  ],
  capabilities: [
    "Dashboard with revenue, occupancy and charts",
    "Room, availability and booking management",
    "Payments with automatic refunds",
    "Audit logs & per-hotel tenant isolation",
    "Optimistic & pessimistic locking for concurrency",
    "nginx load balancer & OTA-ready booking model",
  ],
  highlights: [
    {
      eyebrow: "01 / MULTI-TENANCY & SECURITY",
      title: "Role-Based Tenant Isolation",
      body: "Services are secured with OAuth2 Client Credentials and JWT. Users are limited by role (`ADMIN`, `MANAGER`, `STAFF`) and by hotel, so each tenant only sees its own data, and an audit log keeps a trail of administrative activity.",
    },
    {
      eyebrow: "02 / CONCURRENCY & PAYMENTS",
      title: "Protection Against Double Bookings",
      body: "Availability and booking combine optimistic locking (`@Version`), pessimistic row locks and unique keys in MySQL, so two guests can never take the same room on the same date. Cancelling a paid booking triggers an automatic refund through an OpenFeign call to the payment service.",
    },
  ],
  preview: {
    eyebrow: "ADMIN PANEL PREVIEW",
    title: "Hotel Dashboard",
    note: "Thymeleaf · Tailwind CSS · Chart.js",
    frame: "app",
    url: "admin.nawasenahost.local/dashboard",
    frameRight: "Admin",
    image: {
      src: "/images/nawasenahost-dashboard.png",
      alt: "NawasenaHost admin dashboard showing revenue, bookings, occupancy, arrivals and departures cards, plus revenue per day and occupancy charts.",
      width: 1600,
      height: 762,
    },
  },
};

export const blondBakery: CaseStudy = {
  slug: "blond-bakery",
  name: "Blond the Bakery",
  title: "Blond the Bakery Website",
  caseLabel: "LIVE CLIENT PROJECT · 02",
  period: "Jul 2026 – Sep 2026",
  meta: { text: "Production", tone: "primary" },
  summary:
    "A responsive pre-order website for a neighbourhood bakery with a menu, a cart with automatic subtotal and tax, pickup date and time selection, WhatsApp order integration and Google Maps.",
  intro:
    "A responsive, mobile-first pre-order website built for a neighbourhood bakery, with a live menu, a cart with automatic subtotal and 10% tax, H-1 pickup date and time validation, WhatsApp order integration and Google Maps.",
  primaryLink: { label: "Live Site", href: "https://blondthebakery.com" },
  secondaryLink: { label: "View on GitHub", href: "https://github.com/BeatrixBlaine/Blond-Website" },
  tech: ["React", "TypeScript", "Vite", "Tailwind CSS", "React Router"],
  detailTech: ["React", "TypeScript", "Vite", "Tailwind CSS", "React Router", "WhatsApp Deep Links", "Google Maps"],
  highlights: [
    {
      eyebrow: "01 / VALIDATION & CART STATE",
      title: "H-1 Lead Time & Tax Calculation",
      body: "The cart computes line subtotals and 10% tax automatically, while the pickup selector requires orders at least one day ahead (H-1) and only offers pickup hours once a date has been chosen.",
    },
    {
      eyebrow: "02 / ZERO-FRICTION OPERATIONS",
      title: "WhatsApp Checkout & Google Maps",
      body: "Instead of forcing a small bakery to run a separate admin portal, orders are sent as a structured WhatsApp message with the customer name, pickup slot, items and total, alongside Google Maps directions to the bakery.",
    },
  ],
  preview: {
    eyebrow: "LIVE HOMEPAGE",
    title: "Live Production UI: The Homepage",
    note: "blondthebakery.com",
    frame: "bakery",
    url: "blondthebakery.com",
    frameRight: "PRE-ORDER",
    image: {
      src: "/images/blond-home.png",
      alt: "Blond the Bakery homepage: the BLOND wordmark centred on a cream background, the tagline \"A small neighbourhood bakery.\" and three buttons: Our Story, Our Menu and Pre-Order.",
      width: 1600,
      height: 771,
    },
  },
  morePreviews: [
    {
      eyebrow: "PRE-ORDER CHECKOUT FLOW",
      title: "Live Production UI: Your Order",
      note: "blondthebakery.com",
      frame: "bakery",
      url: "blondthebakery.com",
      frameRight: "PRE-ORDER",
      image: {
        src: "/images/blond-checkout.png",
        alt: "Blond the Bakery pre-order page showing pickup details, two cart items and an order summary with a Send Order via WhatsApp button.",
        width: 1600,
        height: 768,
      },
    },
  ],
};

export const caseStudies: CaseStudy[] = [nawasenaHost, blondBakery];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((p) => p.slug === slug);
}

export interface SmallProject {
  title: string;
  icon: string;
  description: string;
  tech: string[];
  href: string;
  label: string;
}

export const moreWork: SmallProject[] = [
  {
    title: "Student Management REST API",
    icon: "api",
    description:
      "Layered Spring Boot API (controller, service, repository) with student, course and enrollment management, validation, global exception handling, Swagger/OpenAPI docs and Actuator.",
    tech: ["Java", "Spring Boot", "JPA", "MySQL", "OpenAPI"],
    href: "https://github.com/BeatrixBlaine/Student-Management-RestAPI",
    label: "github.com/BeatrixBlaine/Student-Management-RestAPI",
  },
  {
    title: "Spring Security Banking API",
    icon: "shield",
    description:
      "Bank-style API built to learn Spring Security from the inside: custom authentication providers, authority-based access, CSRF cookie and CORS, custom filters, stateless JWT (issued and validated by my own filters), method-level security and custom 401/403 handlers.",
    tech: ["Java 25", "Spring Boot 4", "Spring Security", "JWT", "MySQL"],
    href: "https://github.com/BeatrixBlaine/SpringSecurity",
    label: "github.com/BeatrixBlaine/SpringSecurity",
  },
  {
    title: "OAuth2 Login Demo",
    icon: "login",
    description:
      "Small Spring Boot app for learning social login: OAuth2 Authorization Code flow with GitHub and Facebook next to a classic form login, one protected route and a controller that tells the two kinds of principal apart.",
    tech: ["Java 25", "Spring Boot 4", "Spring Security", "OAuth2 Client", "Maven"],
    href: "https://github.com/BeatrixBlaine/OAuth2LoginDemo",
    label: "github.com/BeatrixBlaine/OAuth2LoginDemo",
  },
  {
    title: "Django E-commerce",
    icon: "shopping_bag",
    description:
      "Full-stack practice store with product catalog management, shopping cart, order processing and Stripe payments integration.",
    tech: ["Python", "Django", "Stripe"],
    href: "https://github.com/BeatrixBlaine/DjangoEcommerce",
    label: "github.com/BeatrixBlaine/DjangoEcommerce",
  },
];

export const journey = [
  {
    step: "STEP 01",
    title: "Java Fundamentals",
    note: "OOP + 40+ algorithm exercises",
    href: "https://github.com/BeatrixBlaine/JavaFundamentals",
  },
  {
    step: "STEP 02",
    title: "Spring Boot Lab",
    note: "MVC, JPA, validation, AOP, security",
    href: "https://github.com/BeatrixBlaine/SpringBoot",
  },
  {
    step: "STEP 03",
    title: "Student Management API",
    note: "Layered REST API",
    href: "https://github.com/BeatrixBlaine/Student-Management-RestAPI",
  },
  {
    step: "STEP 04",
    title: "Spring Security",
    note: "Custom filters, CSRF, JWT, method security",
    href: "https://github.com/BeatrixBlaine/SpringSecurity",
  },
  {
    step: "STEP 05",
    title: "NawasenaHost",
    note: "Microservices platform",
    href: "https://github.com/BeatrixBlaine/NawasenaHost",
  },
  {
    step: "STEP 06 · CURRENT",
    title: "OAuth2 Login Demo",
    note: "GitHub and Facebook social login",
    href: "https://github.com/BeatrixBlaine/OAuth2LoginDemo",
    current: true,
  },
] as { step: string; title: string; note: string; href: string; current?: boolean }[];

export interface Certificate {
  title: string;
  issuer: string;
  date: string;
  detail: string;
  status: "completed" | "in-progress";
  credentialId?: string;
  link?: { label: string; href: string };
}

// Oldest first, same order as the learning journey above it.
export const certificates: Certificate[] = [
  {
    title: "Java Fundamentals",
    issuer: "Coddy",
    date: "Jun 2026",
    detail: "Completed the Java Fundamentals section",
    status: "completed",
    credentialId: "FU2Vmn-java-jx1zAL",
    link: { label: "View certificate (PDF)", href: "/certificates/coddy-java-fundamentals.pdf" },
  },
  {
    title: "Spring Boot 4, Spring 7 & Hibernate",
    issuer: "Udemy",
    date: "Oct 2026",
    detail: "35.5 hours, instructor Chad Darby",
    status: "completed",
    link: { label: "View certificate", href: "https://ude.my/UC-ece9d8f7-05be-4ede-b94f-5d28e359ae0c" },
  },
  {
    title: "Spring Security",
    issuer: "Udemy",
    date: "In progress",
    detail: "Course not finished yet",
    status: "in-progress",
  },
];

export const currentlyLearning = ["Microservices", "Docker", "OAuth2", "Spring Security", "Cloud Deployment"];

export const skillGroups = [
  {
    title: "Backend",
    items: [
      "Java",
      "Spring Boot",
      "Spring Security",
      "Spring Cloud",
      "Spring Data JPA",
      "Hibernate",
      "REST APIs",
      "Microservices",
      "OAuth2 / JWT",
    ],
  },
  { title: "Data & DevOps", items: ["MySQL", "Docker", "nginx", "Maven", "Git / GitHub", "Postman"] },
  { title: "Frontend", items: ["React", "TypeScript", "Tailwind CSS", "Thymeleaf"] },
  { title: "Other", items: ["Python", "Django", "FastAPI", "Flask"] },
];
