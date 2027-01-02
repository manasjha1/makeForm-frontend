import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import type { ReactNode } from "react";
import type { FieldOptionItem } from "../../lib/form-types";
import { getOptionLabel, getOptionValue } from "../../lib/field-options";

export interface CustomSelectProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: FieldOptionItem[];
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  required?: boolean;
  describedBy?: string;
  leadingIcon?: ReactNode;
}

export default function CustomSelect({
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Choose an option",
  disabled = false,
  error = false,
  className = "",
  required = false,
  describedBy,
  leadingIcon,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const matchedOption = options.find((opt) => getOptionValue(opt) === value);
  const selectedDisplay = matchedOption ? getOptionLabel(matchedOption) : value || "";

  return (
    <div ref={containerRef} className={`relative w-full text-left font-sans ${className}`}>
      {name && <input type="hidden" name={name} value={value} required={required} />}

      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-invalid={error}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`relative flex w-full min-h-12 items-center justify-between gap-2 rounded-lg border bg-card py-3 pr-4 ${leadingIcon ? "pl-11" : "px-4"} text-sm sm:text-base transition-all duration-150 focus:outline-none focus:ring-3 ${
          isOpen
            ? "border-primary ring-3 ring-primary/15 shadow-xs"
            : error
              ? "border-error focus:ring-error/20"
              : "border-border hover:border-outline-variant focus:border-primary focus:ring-primary/15"
        } ${disabled ? "cursor-not-allowed opacity-60 bg-surface-container-low" : "cursor-pointer"}`}
      >
        {leadingIcon && <span className="pointer-events-none absolute left-4">{leadingIcon}</span>}
        <span
          className={`truncate font-normal ${
            selectedDisplay ? "text-on-surface font-medium" : "text-on-surface-variant"
          }`}
        >
          {selectedDisplay || placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-on-surface-variant transition-transform duration-200 ${
            isOpen ? "rotate-180 text-primary-container" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          tabIndex={-1}
          className="absolute left-0 top-full z-50 mt-1.5 max-h-60 w-full min-w-45 overflow-y-auto rounded-xl border border-surface-container-highest bg-card p-1.5 shadow-[0_10px_25px_-5px_rgba(25,28,29,0.1),0_4px_10px_-3px_rgba(25,28,29,0.05)] ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95 duration-150"
        >
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onClick={() => handleSelect("")}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors ${
              !value
                ? "bg-primary-fixed/60 text-on-primary-fixed font-semibold dark:bg-primary/20 dark:text-primary-fixed-dim"
                : "text-on-surface-variant hover:bg-surface hover:text-on-surface"
            }`}
          >
            <span className="italic">{placeholder}</span>
            {!value && <Check size={14} className="text-primary" />}
          </button>

          {options.length > 0 && <div className="my-1 border-t border-border" />}

          {options.map((option, index) => {
            const optLabel = getOptionLabel(option);
            const optVal = getOptionValue(option);
            const isSelected = value === optVal;
            return (
              <button
                key={index}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(optVal)}
                className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-all ${
                  isSelected
                    ? "bg-primary-fixed/60 text-on-primary-fixed font-semibold shadow-2xs dark:bg-primary/20 dark:text-primary-fixed-dim"
                    : "text-on-surface hover:bg-primary-fixed/25 hover:text-on-primary-fixed"
                }`}
              >
                <span className="truncate">{optLabel}</span>
                {isSelected && (
                  <Check size={16} className="shrink-0 text-primary animate-in zoom-in-50" />
                )}
              </button>
            );
          })}

          {options.length === 0 && (
            <p className="px-3 py-3 text-center text-xs text-on-surface-variant">No options available</p>
          )}
        </div>
      )}
    </div>
  );
}
