import Image from "next/image";
import Link from "next/link";
import BrowserFrame from "../BrowserFrame";
import Button from "../Button";
import Chip, { ChipList } from "../Chip";
import Icon from "../Icon";
import RichText from "../RichText";
import SectionHeader from "../SectionHeader";
import ServiceMap from "../ServiceMap";
import DashboardMock from "../mocks/DashboardMock";
import { blondBakery, moreWork, nawasenaHost } from "@/data/projects";

const cardHover =
  "transition-all duration-card-lift ease-card-lift hover:border-electric-indigo hover:shadow-[0_0_28px_-8px_rgba(99,102,241,0.22)]";

function NawasenaCard() {
  const p = nawasenaHost;
  return (
    <article
      className={`flex flex-col gap-gutter-xl rounded-lg border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg md:p-gutter-xl ${cardHover}`}
    >
      <div className="flex flex-col gap-gutter-lg lg:flex-row lg:items-start lg:justify-between">
        <div className="flex max-w-2xl flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="rounded-sm border border-electric-indigo bg-dark-surface-container-high px-2.5 py-1 font-mono text-mono-sm text-dark-primary">
              FLAGSHIP PLATFORM
            </span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">{p.period}</span>
          </div>
          <h3 className="font-headline text-headline-md text-dark-on-surface">{p.title}</h3>
          <p className="text-pretty font-body text-body-md text-dark-on-surface-variant">
            <RichText text={p.summary} />
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">
          <Button href={`/projects/${p.slug}`} icon="arrow_forward">
            Case study
          </Button>
          <Button href={p.primaryLink.href} variant="secondary" icon="open_in_new">
            GitHub
          </Button>
          <Button href={p.secondaryLink.href} variant="secondary">
            {p.secondaryLink.label}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-gutter-xl lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md rounded-md border border-dark-outline-variant bg-dark-surface-container p-gutter-lg lg:col-span-5">
          <h4 className="font-title text-title-md text-dark-on-surface">Core Capabilities</h4>
          <ul className="flex flex-col gap-gutter-sm text-body-md text-dark-on-surface-variant">
            {p.capabilities?.map((item) => (
              <li key={item} className="flex items-start gap-gutter-sm">
                <Icon name="check_circle" className="mt-0.5 text-[18px] text-dark-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between gap-gutter-md rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest p-gutter-lg lg:col-span-7">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">SYSTEM ARCHITECTURE</span>
            <span className="text-right font-mono text-mono-sm text-dark-primary">Eureka Service Discovery</span>
          </div>

          <ServiceMap variant="compact" />

          <Link
            href={`/projects/${p.slug}#architecture`}
            className="inline-flex items-center gap-gutter-xs self-start font-mono text-mono-sm text-dark-primary hover:underline"
          >
            <span>Explore the full map</span>
            <Icon name="arrow_forward" className="text-[16px]" />
          </Link>
        </div>
      </div>

      <DashboardMock />

      <ChipList items={p.tech} />
    </article>
  );
}

function BlondCard() {
  const p = blondBakery;
  return (
    <article
      className={`mt-gutter-xl grid grid-cols-1 items-center gap-gutter-xl rounded-lg border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg md:p-gutter-xl lg:grid-cols-12 ${cardHover}`}
    >
      <div className="flex flex-col gap-gutter-md lg:col-span-6">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <Chip variant="live">LIVE CLIENT PROJECT</Chip>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">{p.period}</span>
        </div>
        <h3 className="font-headline text-headline-md text-dark-on-surface">{p.title}</h3>
        <p className="text-pretty font-body text-body-md text-dark-on-surface-variant">{p.summary}</p>
        <ChipList items={p.tech} />
        <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
          <Button href={p.primaryLink.href} icon="open_in_new">
            {p.primaryLink.label}
          </Button>
          <Button href={p.secondaryLink.href} variant="secondary">
            GitHub
          </Button>
          <Link
            href={`/projects/${p.slug}`}
            className="inline-flex items-center gap-1 px-2 py-2.5 font-label text-label-lg text-dark-primary hover:underline"
          >
            <span>Case study</span>
            <Icon name="arrow_forward" className="text-[18px]" />
          </Link>
        </div>
      </div>

      <div className="lg:col-span-6">
        <BrowserFrame variant={p.preview.frame} url={p.preview.url} right={p.preview.frameRight}>
          <Image
            src={p.preview.image.src}
            alt={p.preview.image.alt}
            width={p.preview.image.width}
            height={p.preview.image.height}
            sizes="(min-width: 1264px) 560px, (min-width: 1024px) 45vw, 100vw"
            className="block h-auto w-full"
          />
        </BrowserFrame>
      </div>
    </article>
  );
}

function MoreWork() {
  return (
    <div className="mt-gutter-xl grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
      {moreWork.map((item) => (
        <article
          key={item.title}
          className={`flex h-full flex-col justify-between gap-gutter-md rounded-md border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg hover:-translate-y-0.5 ${cardHover}`}
        >
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-headline text-headline-sm text-dark-on-surface">{item.title}</h3>
              <Icon name={item.icon} className="text-[20px] text-dark-primary" />
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant">{item.description}</p>
            <ChipList items={item.tech} size="sm" className="gap-1.5 pt-1" />
          </div>
          <footer className="border-t border-dark-outline-variant pt-gutter-sm">
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-start gap-1.5 break-all font-mono text-mono-sm text-dark-primary hover:underline"
            >
              <span>{item.label}</span>
              <Icon name="open_in_new" className="mt-px text-[14px]" />
            </a>
          </footer>
        </article>
      ))}
    </div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="container-page section-y border-b border-dark-outline-variant">
      <SectionHeader eyebrow="02 / FEATURED PROJECT" title="Selected engineering work" />
      <NawasenaCard />
      <BlondCard />
      <MoreWork />
    </section>
  );
}
