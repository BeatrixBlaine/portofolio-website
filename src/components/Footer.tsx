import Icon, { GithubIcon } from "./Icon";
import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-dark-outline-variant bg-dark-surface-container-lowest">
      <div className="container-page flex flex-col items-center justify-between gap-gutter-md py-gutter-lg sm:flex-row">
        <p className="text-center font-mono text-mono-sm text-dark-on-surface-variant sm:text-left">
          © {new Date().getFullYear()} {site.name}. Built with Next.js, Tailwind CSS and Spring Boot precision.
        </p>
        <div className="flex items-center gap-gutter-md">
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-dark-on-surface-variant transition-colors hover:text-dark-primary"
          >
            <GithubIcon />
          </a>
          <a
            href="#top"
            className="inline-flex items-center gap-1 font-mono text-mono-sm text-dark-on-surface-variant transition-colors hover:text-dark-primary"
          >
            <span>Back to top</span>
            <Icon name="arrow_upward" className="text-[16px]" />
          </a>
        </div>
      </div>
    </footer>
  );
}
