import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  AlignLeft,
  FileText,
  GripVertical,
  Layers,
  Lightbulb,
  Plus,
  Search,
  Type,
  X,
} from "lucide-react";
import { fieldCatalog, fieldIcon } from "./field-catalog";
import type { FieldType, FormField } from "../../lib/form-types";
import { FIELD_CATEGORIES, type FieldCategory } from "../../lib/field-registry";
import { Card } from "../ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { dropTargetIndex } from "../../lib/studio-model";

const filterCategories = ["All", ...FIELD_CATEGORIES] as const;

type LayerDropTarget = {
  id: string | null;
  position: "before" | "after";
};

export default function FieldsPalette({
  onAdd,
  formFields,
  selectedId,
  onSelect,
  onMove,
}: {
  onAdd: (type: FieldType) => void;
  formFields: FormField[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, index: number) => void;
}) {
  const searchInput = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [view, setView] = useState<"fields" | "layers">("fields");
  const [expandedCategories, setExpandedCategories] = useState<Set<FieldCategory>>(
    () => new Set(["Basic", "Choice", "Date & Time", "Advanced", "Layout & Content", "System"])
  );
  const [expandedLayers, setExpandedLayers] = useState<Set<string>>(() => new Set());
  const [expandedLayerSections, setExpandedLayerSections] = useState<Set<string>>(
    () => new Set()
  );
  const [dropTarget, setDropTarget] = useState<LayerDropTarget | null>(null);

  useEffect(() => {
    if (!selectedId) return;
    setExpandedLayers((current) => new Set(current).add(selectedId));
  }, [selectedId]);

  const query = search.trim().toLowerCase();

  const toggleCategory = (cat: FieldCategory) => {
    setExpandedCategories((current) => {
      const next = new Set(current);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const visibleCategories = FIELD_CATEGORIES.filter(
    (cat) => categoryFilter === "All" || categoryFilter === cat
  ).map((cat) => ({
    category: cat,
    items: fieldCatalog.filter(
      (field) =>
        field.category === cat &&
        `${field.label} ${field.description} ${field.category}`.toLowerCase().includes(query)
    ),
  })).filter((group) => group.items.length > 0);

  const availableFieldsCount = visibleCategories.reduce((sum, g) => sum + g.items.length, 0);

  const visibleLayers = formFields.filter((field) =>
    `${field.label} ${field.type}`.toLowerCase().includes(query)
  );

  const toggleLayer = (id: string) => {
    setExpandedLayers((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleLayerSection = (key: string) => {
    setExpandedLayerSections((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const getDropPosition = (
    event: React.DragEvent,
    targetId: string | null
  ): LayerDropTarget["position"] => {
    if (targetId === null) return "after";
    const bounds = event.currentTarget.getBoundingClientRect();
    return event.clientY < bounds.top + bounds.height / 2 ? "before" : "after";
  };

  const dragOverLayer = (event: React.DragEvent, targetId: string | null) => {
    if (!event.dataTransfer.types.includes("application/makeform-id")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const position = getDropPosition(event, targetId);
    setDropTarget({ id: targetId, position });
  };

  const dropLayer = (
    event: React.DragEvent,
    index: number,
    targetId: string | null
  ) => {
    event.preventDefault();
    event.stopPropagation();
    setDropTarget(null);
    const id = event.dataTransfer.getData("application/makeform-id");
    if (!id) return;
    const position = getDropPosition(event, targetId);
    const slot = targetId === null ? index : index + (position === "after" ? 1 : 0);
    onMove(id, dropTargetIndex(formFields, id, slot));
  };

  return (
    <aside
      id="studio-palette"
      tabIndex={-1}
      className="studio-panel studio-palette studio-palette-reference"
      aria-label={view === "fields" ? "Fields palette" : "Current form layers"}
    >
      <div className="studio-palette-header">
        <div className="studio-palette-nav" aria-label="Palette views">
          <button
            type="button"
            className="studio-palette-tab"
            aria-pressed={view === "fields"}
            onClick={() => setView("fields")}
          >
            Fields
            <span className="ml-1 rounded-full bg-primary-fixed px-1.5 py-0.5 text-[9px] font-bold text-primary">
              26
            </span>
          </button>
          <button
            type="button"
            className="studio-palette-tab"
            aria-pressed={view === "layers"}
            onClick={() => setView("layers")}
          >
            <Layers size={13} aria-hidden="true" />
            Layers
            <span className="ml-0.5 rounded-full bg-surface-container px-1.5 py-0.5 text-[9px] font-semibold text-on-surface-variant">
              {formFields.length}
            </span>
          </button>
        </div>

        {view === "fields" && (
          <div className="studio-palette-context">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger
                className="studio-palette-context-trigger"
                aria-label="Field category"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                className="studio-palette-context-content"
                align="start"
              >
                {filterCategories.map((item) => (
                  <SelectItem
                    className="studio-select-item"
                    key={item}
                    value={item}
                  >
                    {item === "All" ? "All Categories (26)" : item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="studio-palette-search">
          <Search size={14} aria-hidden="true" />
          <input
            ref={searchInput}
            type="search"
            aria-label={view === "fields" ? "Search field types" : "Search layers"}
            placeholder={view === "fields" ? "Search 26 elements..." : "Search layers..."}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearch("");
                searchInput.current?.focus();
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {view === "fields" ? (
        <>
          <div className="studio-palette-items studio-field-type-list space-y-2">
            {visibleCategories.map(({ category, items }) => {
              const isExpanded =
                Boolean(query) || categoryFilter !== "All" || expandedCategories.has(category);
              return (
                <div key={category} className="rounded-lg border border-[#ececef] bg-[#fafafb]">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleCategory(category)}
                    className="flex w-full items-center justify-between px-2.5 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface rounded-t-lg transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      <ChevronRight
                        size={13}
                        className={`transition-transform duration-150 ${isExpanded ? "rotate-90 text-primary" : "text-outline"}`}
                      />
                      {category}
                    </span>
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-outline">
                      {items.length}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="grid grid-cols-1 gap-0.5 p-1 bg-white rounded-b-lg">
                      {items.map(({ type, label, description, icon: Icon }) => (
                        <button
                          key={type}
                          type="button"
                          title={description}
                          className="studio-field-type-button active:scale-[0.99] hover:bg-primary-fixed/20 hover:text-primary"
                          draggable
                          onDragStart={(event) => {
                            event.dataTransfer.setData("application/makeform-type", type);
                            event.dataTransfer.effectAllowed = "copy";
                          }}
                          onClick={() => onAdd(type)}
                          aria-label={`Add ${label} field`}
                        >
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#f5f4ff] text-primary">
                            <Icon size={14} aria-hidden="true" />
                          </span>
                          <span className="studio-field-type-title">{label}</span>
                          <Plus
                            className="studio-field-type-add text-primary"
                            size={14}
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {!availableFieldsCount && (
              <div className="studio-empty">
                <Search size={24} className="mx-auto mb-3" />
                <p>No matching fields.</p>
                <p className="studio-muted mt-2">Try another search or category.</p>
                <button
                  className="studio-button mt-4"
                  onClick={() => {
                    setSearch("");
                    setCategoryFilter("All");
                  }}
                >
                  Show all fields
                </button>
              </div>
            )}
          </div>
          <p className="sr-only" role="status">
            {availableFieldsCount} field types available
          </p>
          <p className="studio-palette-tip">
            <Lightbulb size={15} aria-hidden="true" />
            Click or drag any element onto the canvas to configure it
          </p>
        </>
      ) : (
        <div
          className="studio-palette-items studio-layer-list"
          aria-label="Current form layers"
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null))
              setDropTarget(null);
          }}
        >
          {visibleLayers.length ? (
            visibleLayers.map((field) => {
              const Icon = fieldIcon(field.type);
              const expanded = expandedLayers.has(field.id);
              const selected = selectedId === field.id;
              const fieldIndex = formFields.findIndex((item) => item.id === field.id);
              const detailsId = `studio-layer-details-${field.id}`;
              const sections = [
                { id: "label", title: "Label", value: field.label, icon: Type },
                {
                  id: "placeholder",
                  title: "Placeholder",
                  value: field.placeholder ?? "",
                  icon: FileText,
                },
                {
                  id: "help-text",
                  title: "Help Text / Description",
                  value: field.helpText ?? "",
                  icon: AlignLeft,
                },
              ];
              return (
                <Collapsible
                  className={`studio-layer-entry ${
                    dropTarget?.id === field.id ? `drop-${dropTarget.position}` : ""
                  }`}
                  key={field.id}
                  open={expanded}
                  onOpenChange={() => toggleLayer(field.id)}
                  onDragOver={(event) => dragOverLayer(event, field.id)}
                  onDrop={(event) => dropLayer(event, fieldIndex, field.id)}
                >
                  <Card className={`studio-layer-card ${selected ? "selected" : ""}`}>
                    <div className={`studio-layer-heading ${selected ? "selected" : ""}`}>
                      <CollapsibleTrigger asChild>
                        <button
                          type="button"
                          className="studio-layer-toggle"
                          aria-label={`${expanded ? "Collapse" : "Expand"} ${field.label || "field"} details`}
                          aria-controls={detailsId}
                        >
                          <ChevronRight
                            className={expanded ? "studio-layer-chevron expanded" : "studio-layer-chevron"}
                            size={13}
                            aria-hidden="true"
                          />
                        </button>
                      </CollapsibleTrigger>
                      <button
                        type="button"
                        className="studio-layer-drag-handle"
                        draggable
                        aria-label={`Drag to reorder ${field.label || "field"}`}
                        title="Drag to reorder"
                        onClick={() => onSelect(field.id)}
                        onDragStart={(event) => {
                          event.dataTransfer.setData("application/makeform-id", field.id);
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => setDropTarget(null)}
                      >
                        <GripVertical size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="studio-palette-row"
                        aria-pressed={selected}
                        onClick={() => onSelect(field.id)}
                      >
                        <span className="studio-palette-row-icon layer">
                          <Icon size={15} aria-hidden="true" />
                        </span>
                        <span className="studio-palette-row-content">
                          <span className="studio-palette-row-title">
                            {field.label || "Untitled field"}
                          </span>
                        </span>
                      </button>
                    </div>
                    <CollapsibleContent
                      className={`studio-layer-details ${selected ? "selected" : ""}`}
                      id={detailsId}
                    >
                      {sections.map((section) => {
                        const sectionKey = `${field.id}:${section.id}`;
                        const sectionExpanded = expandedLayerSections.has(sectionKey);
                        const sectionDetailsId = `${detailsId}-${section.id}`;
                        const SectionIcon = section.icon;
                        return (
                          <Collapsible
                            className="studio-layer-section"
                            key={section.id}
                            open={sectionExpanded}
                            onOpenChange={() => toggleLayerSection(sectionKey)}
                          >
                            <CollapsibleTrigger asChild>
                              <button
                                type="button"
                                className="studio-layer-section-toggle"
                                aria-controls={sectionDetailsId}
                              >
                                <ChevronRight
                                  className={
                                    sectionExpanded
                                      ? "studio-layer-chevron expanded"
                                      : "studio-layer-chevron"
                                  }
                                  size={12}
                                  aria-hidden="true"
                                />
                                <SectionIcon
                                  className="studio-layer-section-icon"
                                  size={13}
                                  aria-hidden="true"
                                />
                                <span>{section.title}</span>
                              </button>
                            </CollapsibleTrigger>
                            <CollapsibleContent
                              className="studio-layer-section-value"
                              id={sectionDetailsId}
                            >
                              {section.id === "help-text" ? (
                                <textarea
                                  className="studio-control"
                                  aria-label={section.title}
                                  rows={2}
                                  readOnly
                                  value={section.value}
                                  placeholder="No help text set"
                                />
                              ) : (
                                <input
                                  className="studio-control"
                                  aria-label={`${section.title} value`}
                                  readOnly
                                  value={section.value}
                                  placeholder={`No ${section.title.toLowerCase()} set`}
                                />
                              )}
                            </CollapsibleContent>
                          </Collapsible>
                        );
                      })}
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              );
            })
          ) : (
            <div className="studio-empty">
              <Layers size={24} className="mx-auto mb-3" />
              <p>{formFields.length ? "No matching layers." : "No layers yet."}</p>
              <p className="studio-muted mt-2">
                {formFields.length
                  ? "Try another search."
                  : "Add fields to your form to see them here."}
              </p>
            </div>
          )}
          {visibleLayers.length > 0 && !query && (
            <div
              className={`studio-layer-drop-end ${
                dropTarget?.id === null ? "active" : ""
              }`}
              onDragOver={(event) => dragOverLayer(event, null)}
              onDrop={(event) => dropLayer(event, formFields.length, null)}
            >
              Drop at end
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
