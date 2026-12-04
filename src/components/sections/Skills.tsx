import { ChipList } from "../Chip";
import SectionHeader from "../SectionHeader";
import { skillGroups } from "@/data/projects";

export default function Skills() {
  return (
    <section id="skills" className="container-page section-y border-b border-dark-outline-variant">
      <SectionHeader eyebrow="04 / SKILLS" title="Technical Stack" />

      <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((group) => (
          <div
            key={group.title}
            className="flex flex-col gap-gutter-md rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg"
          >
            <h3 className="font-headline text-headline-sm text-dark-on-surface">{group.title}</h3>
            <ChipList items={group.items} variant="bright" />
          </div>
        ))}
      </div>
    </section>
  );
}
