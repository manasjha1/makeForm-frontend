import { useRef, useState } from "react";
import {
    ChevronDown,
    ChevronRight,
    Layers,
    Lightbulb,
    Plus,
    Search,
    X,
} from "lucide-react";
import { fieldCatalog, fieldIcon } from "./field-catalog";
import type { FieldType, FormField } from "../../lib/form-types";

const fieldCategories = ["All", "Basic", "Choice", "Advanced"];

export default function FieldsPalette({
    onAdd,
    formFields,
    selectedId,
    onSelect,
}: {
    onAdd: (type: FieldType) => void;
    formFields: FormField[];
    selectedId: string | null;
    onSelect: (id: string) => void;
}) {
    const searchInput = useRef<HTMLInputElement>(null);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [view, setView] = useState<"fields" | "layers">("fields");
    const query = search.trim().toLowerCase();
    const availableFields = fieldCatalog.filter(
        (field) =>
            (category === "All" || field.category === category) &&
            `${field.label} ${field.description}`.toLowerCase().includes(query),
    );
    const visibleLayers = formFields.filter((field) =>
        `${field.label} ${field.type}`.toLowerCase().includes(query),
    );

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
                    </button>
                    <button
                        type="button"
                        className="studio-palette-tab"
                        aria-pressed={view === "layers"}
                        onClick={() => setView("layers")}
                    >
                        <Layers size={13} aria-hidden="true" />
                        Layers
                    </button>
                </div>
                {view === "fields" && (
                    <label className="studio-palette-context">
                        <span className="sr-only">Field category</span>
                        <select
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                        >
                            {fieldCategories.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                        <ChevronDown size={15} aria-hidden="true" />
                    </label>
                )}
                <div className="studio-palette-search">
                    <Search size={14} aria-hidden="true" />
                    <input
                        ref={searchInput}
                        type="search"
                        aria-label={view === "fields" ? "Search field types" : "Search layers"}
                        placeholder="Search..."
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
                    <div className="studio-palette-items">
                        {availableFields.map(({ type, label, category, description, icon: Icon }) => (
                            <button
                                key={type}
                                type="button"
                                className="studio-palette-row"
                                draggable
                                onDragStart={(event) => {
                                    event.dataTransfer.setData("application/makeform-type", type);
                                    event.dataTransfer.effectAllowed = "copy";
                                }}
                                onClick={() => onAdd(type)}
                                aria-label={`Add ${label} field`}
                            >
                                <ChevronRight className="studio-palette-disclosure" size={13} aria-hidden="true" />
                                <span className="studio-palette-row-icon">
                                    <Icon size={15} />
                                </span>
                                <span className="studio-palette-row-content">
                                    <span className="studio-palette-row-title">{label}</span>
                                    <span className="studio-palette-row-detail">{description}</span>
                                </span>
                                <span className="studio-palette-row-meta">{category}</span>
                                <Plus className="studio-palette-add" size={14} aria-hidden="true" />
                            </button>
                        ))}
                        {!availableFields.length && (
                            <div className="studio-empty">
                                <Search size={24} className="mx-auto mb-3" />
                                <p>No matching fields.</p>
                                <p className="studio-muted mt-2">Try another search or category.</p>
                                <button
                                    className="studio-button mt-4"
                                    onClick={() => {
                                        setSearch("");
                                        setCategory("All");
                                    }}
                                >
                                    Show all fields
                                </button>
                            </div>
                        )}
                    </div>
                    <p className="sr-only" role="status">
                        {availableFields.length} field types available
                    </p>
                    <p className="studio-palette-tip">
                        <Lightbulb size={15} aria-hidden="true" />
                        Tip: Select any card on the canvas to configure options &amp; validation
                    </p>
                </>
            ) : (
                <div className="studio-palette-items" aria-label="Current form layers">
                    {visibleLayers.length ? (
                        visibleLayers.map((field) => {
                            const Icon = fieldIcon(field.type);
                            const index = formFields.findIndex((item) => item.id === field.id);
                            return (
                                <button
                                    key={field.id}
                                    type="button"
                                    className="studio-palette-row"
                                    aria-pressed={selectedId === field.id}
                                    onClick={() => onSelect(field.id)}
                                >
                                    <ChevronRight className="studio-palette-disclosure" size={13} aria-hidden="true" />
                                    <span className="studio-palette-row-icon layer">
                                        <Icon size={15} />
                                    </span>
                                    <span className="studio-palette-row-content">
                                        <span className="studio-palette-row-title">
                                            {field.label || "Untitled field"}
                                        </span>
                                        <span className="studio-palette-row-detail">
                                            #{index + 1} · {field.type}{field.required ? " · Required" : ""}
                                        </span>
                                    </span>
                                </button>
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
                </div>
            )}
        </aside>
    );
}
