"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Link } from "react-router";
import { Button } from "./ui/button";

export function CtaBanner() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1, 0.96]);

  return (
    <section
      ref={sectionRef}
      className="w-full overflow-hidden border-t border-b border-border bg-background"
      aria-labelledby="home-cta-title"
    >
      <div className="container mx-auto w-full border-x border-border px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
        <motion.div
          style={{ scale }}
          className="relative flex min-h-88 w-full flex-col items-center justify-center overflow-hidden rounded-3xl px-6 py-16 text-center shadow-sm sm:min-h-104 sm:px-10 lg:py-24"
        >
          {/* Soft blue-to-pink sky gradient matching reference */}
          <div
            className="absolute inset-0 bg-[radial-gradient(120%_120%_at_0%_0%,#3b82b6_0%,#6ea3d1_32%,#b7b4e8_65%,#ecc3d8_100%)] dark:bg-[radial-gradient(120%_120%_at_0%_0%,#312e81_0%,#16133d_32%,#0c0b1c_65%,#000000_100%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex max-w-2xl flex-col items-center">
            <h2
              id="home-cta-title"
              className="text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl"
            >
              Build less. Ship more.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-900/80 dark:text-white/80 sm:text-base">
              Create your first form in minutes. Free to build, customize, and
              share with your team.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                asChild
                variant="secondary"
                className="h-10 rounded-lg bg-white px-5 text-sm font-medium text-slate-950 shadow-sm hover:bg-white/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary-container"
              >
                <Link to="/templates">Browse templates</Link>
              </Button>
              <Button
                asChild
                className="h-10 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary-container"
              >
                <Link to="/form-builder">Start for free</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
