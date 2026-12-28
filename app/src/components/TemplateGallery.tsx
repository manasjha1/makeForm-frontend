import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Play, Search } from "lucide-react";
import { formTemplates } from "../data/form-templates";
import type { FormTemplate } from "../lib/form-types";
import { Button } from "./ui/button";
import { TemplateCardArt } from "./TemplateCardArt";

export default function TemplateGallery({
  onSelect,
}: {
  onSelect: (template: FormTemplate) => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const categories = [
    { value: "All", label: "All" },
    { value: "Business", label: "Business" },
    { value: "Contact", label: "Contact" },
    { value: "Events", label: "Events" },
    { value: "Feedback", label: "Feedback" },
    { value: "Appointments", label: "Appointments" },
  ];

  useEffect(() => {
    const updateIndicator = () => {
      const activeEl = tabRefs.current[category];
      if (!activeEl) return;
      setIndicator({
        left: activeEl.offsetLeft,
        top: activeEl.offsetTop,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [category]);
  const templates = formTemplates.filter(
    (template) =>
      (category === "All" || template.category === category) &&
      `${template.title} ${template.description}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );

  return (
    <section
      aria-label="Prebuilt form templates"
      className="template-gallery space-y-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full border border-zinc-200 bg-[#eef0f3] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500">
            Start with a template
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-zinc-900 sm:text-4xl">
            A head start for every form.
          </h2>
        </div>
        <label className="block w-full lg:w-80 lg:shrink-0">
          <span className="sr-only">Search templates</span>
          <div className="flex h-11 items-center gap-2.5 rounded-full border border-zinc-200/80 bg-[#eef0f3] px-4 transition-all focus-within:border-zinc-900 focus-within:bg-white focus-within:ring-2 focus-within:ring-zinc-900/10">
            <Search
              aria-hidden="true"
              className="size-4 shrink-0 text-zinc-500"
            />
            <input
              type="search"
              placeholder="Search templates…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        </label>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full max-w-full overflow-x-auto sm:w-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div
            className="relative inline-flex flex-nowrap items-center gap-1 rounded-full border border-zinc-200/80 bg-[#eef0f3] p-1"
            aria-label="Template categories"
          >
            {indicator && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 rounded-full bg-zinc-900 shadow-xs transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: `${indicator.width}px`,
                  height: `${indicator.height}px`,
                  transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
                }}
              />
            )}
            {categories.map((item) => {
              const isActive = category === item.value;
              return (
                <button
                  key={item.value}
                  ref={(el) => {
                    tabRefs.current[item.value] = el;
                  }}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setCategory(item.value)}
                  className={`relative z-10 shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? "text-white"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
        <p role="status" className="text-sm font-medium text-zinc-500 sm:pr-1">
          {templates.length} {templates.length === 1 ? "template" : "templates"}
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((template) => (
          <article
            key={template.id}
            className="group flex min-w-0 flex-col rounded-2xl border border-zinc-200/80 bg-[#eef0f3] p-3.5 transition-all hover:border-zinc-300 hover:shadow-[0_12px_28px_-12px_rgba(24,24,27,0.16)]"
          >
            <div className="mb-4 overflow-hidden rounded-xl">
              <TemplateCardArt template={template} />
            </div>
            <div className="flex flex-1 flex-col px-1 pb-1">
              <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-zinc-900">
                {template.title}
              </h3>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-full border border-zinc-400/70 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                  {template.category}
                </span>
                <span className="text-xs font-medium text-zinc-500">
                  {template.fields.length} fields
                </span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-5 text-zinc-600">
                {template.description}
              </p>
              <div className="mt-5 flex items-center gap-2">
                <Button
                  onClick={() => onSelect(template)}
                  className="h-10 flex-1 rounded-full bg-zinc-900 text-sm font-medium text-white shadow-none hover:bg-zinc-800 cursor-pointer"
                  aria-label={`Use ${template.title} template`}
                >
                  Use this template
                </Button>
                <Link
                  to={`/live-preview?template=${encodeURIComponent(template.id)}`}
                  aria-label={`Preview ${template.title} template`}
                  title="Preview template"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-900 transition-colors hover:bg-zinc-100"
                >
                  <Play className="size-4 fill-current" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      {templates.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
          <p className="mb-3 text-gray-600">No templates match your search.</p>
          <Button
            variant="outline"
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
    </section>
  );
}
