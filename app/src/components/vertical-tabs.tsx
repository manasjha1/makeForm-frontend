"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../lib/utils";
import {
  AdminDashboardSvg,
  FormBuilderMiniSvg,
  FormPreviewSvg,
  PublishModalSvg,
} from "./VerticalTabSvgs";

const SERVICES = [
  {
    id: "01",
    title: "Create your form",
    description:
      "Start with a blank canvas or choose from ready-to-use templates. Build your form easily with an intuitive drag-and-drop editor.",
    bg: "https://i.pinimg.com/736x/5a/0d/3a/5a0d3a60b71f0c23dfb3814e368da8ff.jpg",
    Svg: FormPreviewSvg,
  },
  {
    id: "02",
    title: "Customize everything",
    description:
      "Add and configure fields, personalize layouts, set validation rules, and use conditional logic to create forms that fit your needs.",
    bg: "https://i.pinimg.com/736x/db/39/d1/db39d1ea9a57224db4baef629838dbdb.jpg",
    Svg: FormBuilderMiniSvg,
  },
  {
    id: "03",
    title: "Publish your form",
    description:
      "Preview your form in real time, test its functionality, and publish it when everything looks right. Your form is ready to share.",
    bg: "https://i.pinimg.com/736x/c0/e9/96/c0e996da57937095ca628dfc15e48329.jpg",
    Svg: PublishModalSvg,
  },
  {
    id: "04",
    title: "Collect responses",
    description:
      "Receive submissions in one place, review collected information, and manage responses with ease.",
    bg: "https://i.pinimg.com/1200x/fb/0c/fc/fb0cfc24404544fb2c51ebd679665e9e.jpg",
    Svg: AdminDashboardSvg,
  },
];

export default function VerticalTabs() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const idx = Number(visible[0].target.getAttribute("data-index"));
          if (!Number.isNaN(idx)) {
            setActiveIndex(idx);
          }
        }
      },
      {
        rootMargin: "-20% 0px -45% 0px",
        threshold: [0.2, 0.5, 0.8],
      }
    );

    sectionRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (index: number) => {
    setActiveIndex(index);
    const el = sectionRefs.current[index];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="w-full border-t border-border bg-background">
      <div className="container mx-auto w-full border-x border-border">
        {/* Top Bordered Header Block */}
        <div className="border-b border-border px-6 py-16 sm:px-10 lg:px-14 lg:py-20">
          <p className="mb-4 text-xs font-medium tracking-wide text-primary">
            How makeForm works
          </p>
          <h2 className="max-w-4xl text-3xl leading-[1.15] tracking-tight sm:text-4xl lg:text-5xl">
            <span className="font-semibold text-foreground">
              One workspace for every form.{" "}
            </span>
            <span className="font-normal text-muted-foreground">
              Build with drag-and-drop fields, customize every rule, publish a
              live link, and track submissions in one place.
            </span>
          </h2>
        </div>

        {/* 2-Column Bordered Grid */}
        <div className="grid grid-cols-1 items-start lg:grid-cols-12">
          {/* Sticky Left Navigation Rail */}
          <div className="border-b border-border px-6 py-6 lg:sticky lg:top-16 lg:col-span-3 lg:border-r lg:border-b-0 lg:px-8 lg:py-14">
            <nav
              aria-label="How makeForm works"
              className="flex flex-row gap-4 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0"
            >
              {SERVICES.map((service, index) => {
                const isActive = activeIndex === index;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => scrollToSection(index)}
                    className={cn(
                      "relative shrink-0 cursor-pointer py-2.5 pl-4 text-left text-sm transition-colors duration-200 lg:py-3 lg:pl-4 lg:text-[15px]",
                      isActive
                        ? "font-medium text-foreground"
                        : "text-muted-foreground/60 hover:text-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-2 bottom-2 left-0 w-0.5 rounded-full transition-colors duration-200",
                        isActive ? "bg-primary" : "bg-transparent"
                      )}
                      aria-hidden="true"
                    />
                    {service.title}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Stacked Scroll Sections */}
          <div className="flex flex-col gap-20 px-6 py-12 sm:px-10 lg:col-span-9 lg:gap-28 lg:px-14 lg:py-14">
            {SERVICES.map((service, index) => {
              const SvgComponent = service.Svg;
              return (
                <div
                  key={service.id}
                  ref={(el) => {
                    sectionRefs.current[index] = el;
                  }}
                  data-index={index}
                  className="scroll-mt-24 space-y-8"
                >
                  <p className="max-w-3xl text-2xl leading-snug tracking-tight sm:text-3xl lg:text-[32px]">
                    <span className="font-semibold text-foreground">
                      {service.title}.{" "}
                    </span>
                    <span className="font-normal text-muted-foreground">
                      {service.description}
                    </span>
                  </p>

                  {/* Showcase Card with Background Image & SVG */}
                  <div className="relative overflow-hidden rounded-2xl border border-border/60 p-5 shadow-lg sm:p-8 lg:p-10">
                    <img
                      src={service.bg}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="relative z-10 overflow-hidden rounded-xl border border-black/10 bg-white shadow-2xl dark:bg-card">
                      <SvgComponent />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
