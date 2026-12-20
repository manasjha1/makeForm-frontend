import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import makeFormLogo from "~/assests/makeForm_indigo_logo.png";

export default function StudioFooter({
  onTemplates,
  onPreview,
}: {
  onTemplates?: () => void;
  onPreview?: () => void;
}) {
  return (
    <footer className="w-full border-t border-border bg-white">
      <div className="container mx-auto w-full overflow-hidden border-x border-border">
        {/* Top Row: Brand + 3 Link Columns */}
        <div className="grid grid-cols-1 gap-12 px-6 pt-16 pb-10 sm:px-10 lg:grid-cols-12 lg:px-14 lg:pt-20">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <Link
              to="/"
              className="inline-block w-fit shrink-0"
              aria-label="makeForm home"
            >
              <img
                className="h-12 w-auto object-contain"
                src={makeFormLogo}
                alt="makeForm"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#687177]">
              Build thoughtful forms with a visual workspace. Shape every
              question, fine-tune the details, and test the experience.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-on-surface">
              <span
                className="size-1.5 rounded-full bg-primary"
                aria-hidden="true"
              />
              Local draft workspace
            </div>
          </div>

          {/* 3 Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold text-on-surface">Product</h3>
              <Link
                to="/"
                className="text-sm text-[#687177] transition-colors hover:text-on-surface"
              >
                Landing Page
              </Link>
              {onTemplates ? (
                <button
                  type="button"
                  onClick={onTemplates}
                  className="w-fit cursor-pointer text-left text-sm text-[#687177] transition-colors hover:text-on-surface"
                >
                  Form Templates
                </button>
              ) : (
                <Link
                  to="/templates"
                  className="text-sm text-[#687177] transition-colors hover:text-on-surface"
                >
                  Form Templates
                </Link>
              )}
              {onPreview ? (
                <button
                  type="button"
                  onClick={onPreview}
                  className="w-fit cursor-pointer text-left text-sm text-[#687177] transition-colors hover:text-on-surface"
                >
                  Live Preview
                </button>
              ) : (
                <Link
                  to="/live-preview"
                  className="text-sm text-[#687177] transition-colors hover:text-on-surface"
                >
                  Live Preview
                </Link>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold text-on-surface">
                Developer Resources
              </h3>
              <a
                href="https://github.com/manasjha1/makeForm-frontend/blob/main/docs/form-studio.md"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm text-[#687177] transition-colors hover:text-on-surface"
              >
                Studio Guide <ArrowUpRight size={12} className="inline" />
              </a>
              <a
                href="https://github.com/manasjha1/makeForm-frontend"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm text-[#687177] transition-colors hover:text-on-surface"
              >
                Source Code <ArrowUpRight size={12} className="inline" />
              </a>
              <a
                href="https://github.com/manasjha1/makeForm-frontend/issues"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm text-[#687177] transition-colors hover:text-on-surface"
              >
                Report an Issue <ArrowUpRight size={12} className="inline" />
              </a>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold text-on-surface">Connect</h3>
              <a
                href="https://github.com/manasjha1"
                target="_blank"
                rel="noreferrer"
                className="text-sm text-[#687177] transition-colors hover:text-on-surface"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/manas-jha-0310mk/"
                target="_blank"
                rel="noreferrer"
                className="text-sm text-[#687177] transition-colors hover:text-on-surface"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        {/* Giant Watermark Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none overflow-hidden px-4 pt-6 pb-2 text-center sm:px-8 lg:px-12"
        >
          <p className="text-[clamp(4.5rem,18vw,15rem)] font-bold leading-[0.82] tracking-[-0.04em] text-[#eef0f3]">
            makeForm
          </p>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-border px-6 py-5 text-xs text-[#687177] sm:flex-row sm:px-10 lg:px-14">
          <span>
            © {new Date().getFullYear()} makeForm. Build forms with clarity.
          </span>
          <span>Made for teams that build forms</span>
        </div>
      </div>
    </footer>
  );
}
