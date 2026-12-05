import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookingSimulator from "@/components/BookingSimulator";
import FeignJwtSimulator from "@/components/FeignJwtSimulator";
import BrowserFrame from "@/components/BrowserFrame";
import Button from "@/components/Button";
import Chip, { ChipList } from "@/components/Chip";
import Icon from "@/components/Icon";
import RichText from "@/components/RichText";
import { caseStudies, getCaseStudy } from "@/data/projects";

// Only the slugs below exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getCaseStudy(slug);
  if (!project) return {};
  return { title: project.title, description: project.intro };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getCaseStudy(slug);
  if (!project) notFound();

  const other = caseStudies.find((p) => p.slug !== project.slug);
  const isLive = project.slug === "blond-bakery";

  return (
    <>
      {/* Header */}
      <section className="container-page border-b border-dark-outline-variant pb-section-sm pt-gutter-xl">
        <div className="flex flex-col gap-gutter-lg">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-gutter-xs self-start font-mono text-mono-sm text-dark-primary hover:underline"
          >
            <Icon name="arrow_back" className="text-[16px]" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="flex flex-col gap-gutter-lg lg:flex-row lg:items-end lg:justify-between">
            <div className="flex max-w-3xl flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Chip variant={isLive ? "live" : "accent"}>{project.caseLabel}</Chip>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">{project.period}</span>
                <span
                  className={`font-mono text-mono-sm ${
                    project.meta.tone === "emerald" ? "text-status-emerald" : "text-dark-primary"
                  }`}
                >
                  {project.meta.text}
                </span>
              </div>
              <h1 className="text-balance font-headline text-headline-lg-mobile text-dark-on-surface md:text-headline-lg">
                {project.title}
              </h1>
              <p className="text-pretty font-body text-body-md text-dark-on-surface-variant md:text-body-lg">
                {project.intro}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">
              <Button
                href={project.primaryLink.href}
                icon="open_in_new"
                size="lg"
              >
                {project.primaryLink.label}
              </Button>
              <Button href={project.secondaryLink.href} variant="secondary" size="lg">
                {project.secondaryLink.label}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Product preview */}
      <section className="container-page border-b border-dark-outline-variant py-section-sm">
        <div className="mb-gutter-md flex flex-col justify-between gap-gutter-sm sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-dark-primary">{project.preview.eyebrow}</span>
            <h2 className="font-headline text-headline-md text-dark-on-surface">{project.preview.title}</h2>
          </div>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">{project.preview.note}</span>
        </div>

        <BrowserFrame variant={project.preview.frame} url={project.preview.url} right={project.preview.frameRight}>
          <Image
            src={project.preview.image.src}
            alt={project.preview.image.alt}
            width={project.preview.image.width}
            height={project.preview.image.height}
            sizes="(min-width: 1264px) 1136px, 100vw"
            className="h-auto w-full"
            priority
          />
        </BrowserFrame>
      </section>

      {/* Request simulator (NawasenaHost only) */}
      {project.slug === "nawasenahost" && (
        <section className="container-page border-b border-dark-outline-variant py-section-sm">
          <BookingSimulator />
        </section>
      )}
      {project.slug === "nawasenahost" && (
        <section className="container-page border-b border-dark-outline-variant py-section-sm">
          <FeignJwtSimulator />
        </section>
      )}

      {/* Engineering highlights */}
      <section className="container-page border-b border-dark-outline-variant py-section-sm">
        <div className="grid grid-cols-1 gap-gutter-xl lg:grid-cols-12">
          {project.highlights.map((h) => (
            <article
              key={h.title}
              className="flex flex-col gap-gutter-md rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg lg:col-span-6"
            >
              <span className="font-mono text-mono-sm text-dark-primary">{h.eyebrow}</span>
              <h3 className="font-headline text-headline-sm text-dark-on-surface">{h.title}</h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                <RichText text={h.body} />
              </p>
            </article>
          ))}
        </div>

        {project.topology && (
          <div className="mt-gutter-xl flex flex-col gap-gutter-md rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest p-gutter-lg">
            <div className="flex flex-col justify-between gap-gutter-xs sm:flex-row sm:items-center">
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">{project.topology.caption}</span>
              <span className="font-mono text-mono-sm text-dark-primary">{project.topology.flow}</span>
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3 lg:grid-cols-5">
              {project.topology.nodes.map((node) => (
                <div
                  key={node.name}
                  className={`rounded border p-3 text-center font-mono text-mono-sm ${
                    node.primary
                      ? "border-electric-indigo bg-dark-surface-container text-dark-primary"
                      : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface"
                  }`}
                >
                  {node.name}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Tech stack */}
      <section className="container-page py-section-sm">
        <h2 className="mb-gutter-md font-headline text-headline-sm text-dark-on-surface">Technology Stack</h2>
        <ChipList items={project.detailTech} />
      </section>

      {/* Next project */}
      {other && (
        <section className="container-page border-t border-dark-outline-variant py-section-sm">
          <Link
            href={`/projects/${other.slug}`}
            className="group flex flex-col gap-gutter-xs rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg transition-colors duration-card-lift hover:border-electric-indigo"
          >
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">NEXT PROJECT</span>
            <span className="flex items-center justify-between gap-gutter-md font-headline text-headline-sm text-dark-on-surface">
              {other.title}
              <Icon
                name="arrow_forward"
                className="text-[20px] text-dark-primary transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        </section>
      )}
    </>
  );
}
