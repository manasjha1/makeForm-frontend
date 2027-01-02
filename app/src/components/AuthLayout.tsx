import type { ReactNode } from "react";
import { Link } from "react-router";

import GradientWaves from "~/components/GradientWaves";
import makeFormLogo from "~/assests/makeForm_indigo_logo.png";

type AuthLayoutProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

const highlights = [
  "Build without code",
  "Preview every change",
  "Share forms anywhere",
];

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full bg-background">
      <main className="grid min-h-screen w-full overflow-hidden bg-background md:grid-cols-[1.02fr_0.98fr]">
        <aside className="relative isolate flex min-h-62.5 flex-col justify-between overflow-hidden bg-[#312e81] p-6 text-white sm:p-8 md:min-h-screen md:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
          >
            <GradientWaves
              horizonColor="#5145dc"
              waveColor="#38bdf8"
              crestColor="#c4b5fd"
              backgroundColor="#312e81"
              quality="low"
              mouseInteraction={false}
              swellOnClick={false}
            />
          </div>

          <div className="relative z-10 mt-10 max-w-xl md:mt-auto md:pt-20">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
              Forms, made simple
            </p>
            <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[44px]">
              Your ideas deserve a better form.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/80 sm:text-base">
              Create, customize, and share polished forms—all in one place.
            </p>

            <ul
              className="mt-9 hidden gap-3 md:grid lg:grid-cols-3"
              aria-label="makeForm features"
            >
              {highlights.map((highlight, index) => (
                <li
                  key={highlight}
                  className="rounded-2xl border border-white/20 bg-white/10 p-4 text-sm leading-5 text-white/90 backdrop-blur-sm"
                >
                  <span className="mb-3 flex size-7 items-center justify-center rounded-full bg-white/20 text-xs font-semibold text-white">
                    0{index + 1}
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className="flex-1 items-center justify-center m-auto px-6 py-10 sm:px-10 md:px-12 lg:px-16">
          <Link
            to="/"
            className="relative mb-10 z-10 inline-flex w-fit rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
            aria-label="makeForm home"
          >
            <img
              className="h-auto w-32 object-contain"
              src={makeFormLogo}
              alt="makeForm"
            />
          </Link>
          <div className="w-full max-w-105">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              {eyebrow}
            </p>
            <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-on-surface-variant sm:text-base">
              {description}
            </p>
            <div className="mt-8">{children}</div>
            <p className="mt-7 text-center text-sm text-on-surface-variant">
              {footer}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
