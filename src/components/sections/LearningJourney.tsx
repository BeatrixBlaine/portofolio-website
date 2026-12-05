import Chip from "../Chip";
import Icon from "../Icon";
import SectionHeader from "../SectionHeader";
import { certificates, currentlyLearning, journey } from "@/data/projects";

export default function LearningJourney() {
  return (
    <section id="journey" className="container-page section-y border-b border-dark-outline-variant">
      <SectionHeader eyebrow="03 / LEARNING JOURNEY" title="Always learning, always building." level="h3" />

      <ol className="grid grid-cols-1 gap-gutter-md md:grid-cols-5">
        {journey.map((item) => (
          <li key={item.title} className="flex">
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex w-full flex-col gap-gutter-xs rounded-md border p-gutter-md transition-colors hover:border-electric-indigo ${
                item.current
                  ? "border-electric-indigo bg-dark-surface-container-high hover:border-electric-indigo-bright"
                  : "border-dark-outline-variant bg-dark-surface-container-low"
              }`}
            >
              <span
                className={`font-mono text-mono-sm ${item.current ? "text-dark-primary" : "text-dark-on-surface-variant"}`}
              >
                {item.step}
              </span>
              <span className="font-title text-title-md text-dark-on-surface">{item.title}</span>
              <span className="font-body text-body-sm text-dark-on-surface-variant">{item.note}</span>
            </a>
          </li>
        ))}
      </ol>

      <div className="mt-gutter-xl flex flex-col gap-gutter-md">
        <span className="font-mono text-mono-sm text-dark-primary">CERTIFICATES</span>
        <ul className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
          {certificates.map((cert) => {
            const done = cert.status === "completed";
            return (
              <li
                key={cert.title}
                className={`flex flex-col justify-between gap-gutter-md rounded-md border p-gutter-md ${
                  done
                    ? "border-dark-outline-variant bg-dark-surface-container-low"
                    : "border-dashed border-electric-indigo bg-dark-surface-container-high"
                }`}
              >
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">{cert.issuer}</span>
                    <Chip variant={done ? "live" : "accent"} size="sm">
                      {done ? "COMPLETED" : "IN PROGRESS"}
                    </Chip>
                  </div>
                  <span className="font-title text-title-md text-dark-on-surface">{cert.title}</span>
                  <span className="font-body text-body-sm text-dark-on-surface-variant">{cert.detail}</span>
                </div>

                <div className="flex flex-col gap-1 md:min-h-[6.5rem] border-t border-dark-outline-variant pt-gutter-sm font-mono text-mono-sm">
                  <span className="text-dark-on-surface-variant">{cert.date}</span>
                  {cert.credentialId && (
                    <span className="break-all text-dark-on-surface-variant">ID: {cert.credentialId}</span>
                  )}
                  {cert.link && (
                    <a
                      href={cert.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 self-start text-dark-primary hover:underline"
                    >
                      <span>{cert.link.label}</span>
                      <Icon name="open_in_new" className="text-[14px]" />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-gutter-lg flex flex-wrap items-center gap-gutter-sm">
        <span className="mr-2 font-mono text-mono-sm text-dark-on-surface-variant">Currently learning:</span>
        {currentlyLearning.map((item) => (
          <Chip key={item} variant="accent">
            {item}
          </Chip>
        ))}
      </div>
    </section>
  );
}
