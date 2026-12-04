import Icon from "../Icon";
import { site } from "@/data/site";

const stats = [
  { title: "10 services", note: "in one multi-tenant platform" },
  { title: "Live client site", note: "shipped for a real bakery business" },
  { title: "Java 25 + Spring Boot 4", note: "modern Spring Cloud stack" },
];

export default function About() {
  return (
    <section id="about" className="container-page section-y border-b border-dark-outline-variant">
      <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-5">
          <span className="font-mono text-mono-sm text-dark-primary">01 / ABOUT</span>
          <h2 className="font-headline text-headline-lg-mobile text-dark-on-surface md:text-headline-lg">
            {site.name}
          </h2>
          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-dark-primary hover:underline"
            >
              <span>LinkedIn</span>
              <Icon name="open_in_new" className="text-[14px]" />
            </a>
            <a
              href={`mailto:${site.email}`}
              className="break-all font-mono text-mono-sm text-dark-on-surface-variant hover:text-dark-on-surface"
            >
              {site.email}
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <p className="text-pretty font-body text-body-md text-dark-on-surface-variant md:text-body-lg">
            Backend-focused full-stack developer based in {site.location}, with strong Java and Spring Boot
            foundations. I design multi-tenant microservices, secure APIs with OAuth2 and JWT, and ship production
            web applications end to end, from database schemas and Dockerized services to responsive React
            frontends.
          </p>

          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
            {stats.map((s) => (
              <article
                key={s.title}
                className="flex flex-col gap-gutter-xs rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-md"
              >
                <span className="font-headline text-label-lg tabular-nums text-dark-primary">{s.title}</span>
                <p className="text-body-sm text-dark-on-surface-variant">{s.note}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
