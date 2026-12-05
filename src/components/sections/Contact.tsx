import Button from "../Button";
import Icon from "../Icon";
import ContactForm from "./ContactForm";
import { site } from "@/data/site";

const contacts = [
  { icon: "mail", label: site.email, href: `mailto:${site.email}` },
  { icon: "chat", label: `WhatsApp: ${site.whatsappLabel}`, href: site.whatsappUrl },
  { icon: "code", label: site.githubLabel, href: site.github },
  { icon: "work", label: `LinkedIn / ${site.name}`, href: site.linkedin },
];

export default function Contact() {
  return (
    <section id="contact" className="container-page section-y">
      <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-5">
          <span className="font-mono text-mono-sm text-dark-primary">05 / CONTACT</span>
          <h2 className="font-headline text-headline-lg-mobile text-dark-on-surface md:text-headline-lg">
            Let&apos;s build something solid.
          </h2>
          <p className="text-pretty font-body text-body-md text-dark-on-surface-variant">
            Available for backend and full-stack engineering roles, microservices architecture, or freelance web
            projects.
          </p>

          <ul className="flex flex-col gap-gutter-sm pt-gutter-sm font-mono text-mono-sm">
            {contacts.map((c) => (
              <li key={c.href}>
                <a
                  href={c.href}
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="inline-flex items-center gap-gutter-sm break-all text-dark-on-surface hover:text-dark-primary"
                >
                  <Icon name={c.icon} className="text-[18px] text-dark-primary" />
                  <span>{c.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="pt-gutter-sm">
            <Button href={site.cv} variant="secondary" icon="download" download>
              Download CV
            </Button>
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
