import { useState } from "react";
import { Link } from "react-router";
import { Eye, Play, Search } from "lucide-react";
import { formTemplates } from "../data/form-templates";
import type { FormTemplate } from "../lib/form-types";
import { Button } from "./ui/button";
import { formControlClass } from "./FormPreview";

function TemplatePreviewSvg({ template }: { template: FormTemplate }) {
  const accentByCategory: Record<FormTemplate["category"], string> = {
    Business: "#4f46e5",
    Contact: "#0891b2",
    Events: "#e11d48",
    Feedback: "#16a34a",
    Appointments: "#d97706",
  };
  const accent = accentByCategory[template.category];

  return (
    <svg
      viewBox="0 0 320 150"
      className="block h-36 w-full"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="320" height="150" rx="12" fill="#f5f4ff" />
      <rect x="18" y="16" width="32" height="32" rx="9" fill={accent} />
      <path
        d="M28 25h12M28 31h12M28 37h8"
        fill="none"
        stroke="white"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <text
        x="60"
        y="29"
        fill="#252436"
        fontFamily="sans-serif"
        fontSize="11"
        fontWeight="600"
      >
        {template.title.length > 30
          ? `${template.title.slice(0, 27)}...`
          : template.title}
      </text>
      <rect x="60" y="36" width="74" height="4" rx="2" fill={accent} opacity=".45" />
      {template.fields.slice(0, 3).map((field, index) => {
        const y = 62 + index * 27;
        const isLongAnswer = field.type === "textarea";
        const isChoice = ["select", "radio", "checkbox"].includes(field.type);

        return (
          <g key={field.id}>
            <rect x="18" y={y - 7} width="284" height="21" rx="5" fill="white" />
            <rect x="27" y={y - 1} width={Math.min(field.label.length * 4, 92)} height="3" rx="1.5" fill="#8b8a98" />
            {isLongAnswer ? (
              <rect x="190" y={y - 3} width="99" height="13" rx="3" fill="#f4f3f8" />
            ) : isChoice ? (
              <>
                <circle cx="205" cy={y + 3} r="4" fill="white" stroke={accent} strokeWidth="1.5" />
                <rect x="214" y={y + 1} width="26" height="3" rx="1.5" fill="#d3d1dc" />
                <circle cx="253" cy={y + 3} r="4" fill="white" stroke="#c7c5d0" strokeWidth="1.5" />
                <rect x="262" y={y + 1} width="26" height="3" rx="1.5" fill="#d3d1dc" />
              </>
            ) : (
              <rect x="190" y={y - 3} width="99" height="13" rx="3" fill="#f4f3f8" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function TemplateGallery({
  onSelect,
}: {
  onSelect: (template: FormTemplate) => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const categories = [
    { value: "All", label: "All" },
    { value: "Business", label: "Business" },
    { value: "Contact", label: "Contact" },
    { value: "Events", label: "Events" },
    { value: "Feedback", label: "Feedback" },
    { value: "Appointments", label: "Appointments" },
  ];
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
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">
            Start with a template
          </p>
          <h2 className="mt-1 text-3xl font-bold text-on-surface">
            A head start for every form.
          </h2>
        </div>
        <label className="">
          <span className="sr-only">Search templates</span>
          <div className={`${formControlClass} flex items-center gap-1 bg-amber-500 relative w-full lg:w-72 lg:shrink-0`}>
            <Search
              aria-hidden="true"
              className="size-6 text-gray-400"
            />
            <input
              // className={`${formControlClass} pl-9`}
              type="search"
              placeholder="Search templates…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </label>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Template categories">
        {categories.map((item) => (
          <Button
            key={item.value}
            variant={category === item.value ? "default" : "outline"}
            aria-pressed={category === item.value}
            onClick={() => setCategory(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <p role="status" className="text-sm text-gray-500">
        {templates.length} {templates.length === 1 ? "template" : "templates"}
      </p>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((template) => (
          <article
            key={template.id}
            className="flex min-w-0 flex-col rounded-xl border border-surface-container-highest bg-white p-4 sm:p-6 shadow-DEFAULT hover:shadow-[0_10px_20px_-3px_rgba(25,28,29,0.08)] transition-all"
          >
            <div className="mb-5 overflow-hidden rounded-xl border border-surface-container-highest">
              <TemplatePreviewSvg template={template} />
            </div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded-full border border-surface-container-highest">
                {template.category}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-on-surface">
              {template.title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-on-surface-variant">
              {template.description}
            </p>
            <p className="mt-5 text-xs text-outline">
              {template.fields.length} fields · Fully customizable
            </p>
            <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <Link to={`/live-preview?template=${encodeURIComponent(template.id)}`}>

                <Button
                  variant="outline"
                  className="flex-1 border-surface-container-highest text-on-surface hover:bg-surface-container-low shadow-2xs font-medium cursor-pointer"
                >
                  <Play className="size-4" />
                  Preview
                </Button>
              </Link>

              <Button
                onClick={() => onSelect(template)}
                className="flex-1 bg-primary text-white hover:bg-primary-container shadow-xs font-semibold cursor-pointer"
                aria-label={`Use ${template.title} template`}
              >
                Use template
              </Button>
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
