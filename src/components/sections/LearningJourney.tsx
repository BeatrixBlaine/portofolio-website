import Chip from "../Chip";
import SectionHeader from "../SectionHeader";
import { currentlyLearning, journey } from "@/data/projects";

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
