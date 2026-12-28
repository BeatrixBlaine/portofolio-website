import Button from "../Button";
import Icon from "../Icon";
import { site } from "@/data/site";

// Ports match the real docker-compose / application.properties of the NawasenaHost repo.
const services = [
  { port: ":8087", name: "auth", note: "OAuth2/JWT" },
  { port: ":8084", name: "booking", note: "Locking" },
  { port: ":8086", name: "payment", note: "Refunds" },
];

export default function Hero() {
  return (
    <section id="hero" className="container-page section-y border-b border-dark-outline-variant">
      <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <div style={{ "--d": "0ms" } as React.CSSProperties} className="animate-rise inline-flex items-center gap-gutter-xs self-start rounded-full border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1 font-mono text-mono-sm text-dark-on-surface">
            <span className="pulse-dot h-2 w-2 rounded-full bg-status-emerald" aria-hidden="true" />
            <span>Java 25 · Spring Boot 4 · Microservices</span>
          </div>

          <h1 style={{ "--d": "80ms" } as React.CSSProperties} className="animate-rise text-balance font-display text-display-lg-mobile text-dark-on-surface md:text-display-lg">
            I build secure, scalable backend systems.
          </h1>

          <p style={{ "--d": "160ms" } as React.CSSProperties} className="animate-rise max-w-prose text-pretty font-body text-body-md text-dark-on-surface-variant md:text-body-lg">
            Java &amp; Spring Boot engineer focused on microservices, security and clean architecture.
          </p>

          <div style={{ "--d": "240ms" } as React.CSSProperties} className="animate-rise flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <Button href="/#projects" icon="arrow_downward" size="lg">
              View Projects
            </Button>
            <Button href={site.github} variant="secondary" icon="open_in_new" size="lg">
              GitHub
            </Button>
            <Button href={site.cv} variant="secondary" icon="download" size="lg" download>
              Download CV
            </Button>
          </div>
        </div>

        {/* Stylised service-map & terminal graphic */}
        <div style={{ "--d": "200ms" } as React.CSSProperties} className="animate-rise lg:col-span-5">
          <div className="overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest">
            <div className="flex items-center justify-between border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-3">
              <div className="flex items-center gap-gutter-xs" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-dark-outline" />
                <span className="h-2.5 w-2.5 rounded-full bg-dark-outline" />
                <span className="h-2.5 w-2.5 rounded-full bg-dark-outline" />
              </div>
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">service-mesh.topology</span>
              <span className="font-mono text-mono-sm text-status-emerald">10 services</span>
            </div>

            <div className="flex flex-col gap-gutter-lg p-gutter-lg">
              <div className="flex flex-col items-center gap-gutter-md">
                <div className="flex w-full max-w-[260px] items-center justify-between rounded border border-electric-indigo bg-dark-surface-container px-gutter-md py-3">
                  <div className="flex items-center gap-gutter-sm">
                    <Icon name="dns" className="text-[18px] text-dark-primary" />
                    <span className="font-mono text-mono-md text-dark-on-surface">api-gateway</span>
                  </div>
                  <span className="font-mono text-mono-sm text-dark-primary">:8888</span>
                </div>

                <div className="relative h-4 w-px bg-dark-outline" aria-hidden="true">
                  <span className="animate-packet absolute -left-[3px] top-0 h-[7px] w-[7px] rounded-full bg-dark-primary" />
                </div>
                <div className="h-px w-4/5 bg-dark-outline" aria-hidden="true" />

                <div className="grid w-full grid-cols-3 gap-gutter-sm">
                  {services.map((s, i) => (
                    <div
                      key={s.name}
                      style={{ "--d": `${i * 700}ms` } as React.CSSProperties}
                      className="node-glow flex flex-col gap-1 rounded border border-dark-outline-variant bg-dark-surface-container-low p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="pulse-dot h-2 w-2 rounded-full bg-status-emerald"
                          style={{ "--d": `${i * 700}ms` } as React.CSSProperties}
                          aria-hidden="true"
                        />
                        <span className="font-mono text-mono-sm text-dark-on-surface-variant">{s.port}</span>
                      </div>
                      <span className="font-mono text-mono-sm text-dark-on-surface">{s.name}</span>
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant">{s.note}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1 rounded border border-dark-outline-variant bg-dark-surface p-3 font-mono text-mono-sm">
                <div className="text-dark-on-surface-variant">$ docker compose up -d</div>
                <div className="text-status-emerald">
                  nginx → api-gateway → services via Eureka<span className="animate-blink ml-1" aria-hidden="true">▍</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
