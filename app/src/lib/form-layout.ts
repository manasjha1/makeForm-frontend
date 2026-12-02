import { isContentType, normalizeFrontendType } from "./field-registry";

export type FormLayoutTier = "small" | "medium" | "large";

export interface FormFieldLike {
  type?: string;
  options?: any[];
  config?: {
    options?: any[];
  };
}

export interface FormLayoutConfig {
  tier: FormLayoutTier;
  fieldsCount: number;
  distinctTypesCount: number;
  hasWideFields: boolean;
  containerClass: string;
  brandBarClass: string;
  gridClass: string;
  cardClass: string;
  isFullScreen: boolean;
  badgeLabel: string;
  getFieldSpanClass: (field: FormFieldLike) => string;
}

/**
 * Inspects a form's fields to determine its optimal responsive layout.
 * Content/layout elements do not inflate respondent field counts and span cleanly across grid columns.
 */
export function inspectFormLayout(fields: FormFieldLike[] = []): FormLayoutConfig {
  const inputFields = fields.filter((f) => {
    const t = normalizeFrontendType(f.type);
    return !isContentType(t) && t !== "hidden";
  });
  const fieldsCount = inputFields.length > 0 || fields.length === 0 ? inputFields.length : fields.length;

  const normalizedTypes = inputFields.map((f) => normalizeFrontendType(f.type));
  const distinctTypes = new Set(normalizedTypes.filter(Boolean));
  const distinctTypesCount = distinctTypes.size;

  const hasWideFields = fields.some((f) => {
    const t = normalizeFrontendType(f.type);
    const opts = f.options || f.config?.options;
    const hasManyOptions = Array.isArray(opts) && opts.length > 2;
    return (
      t === "textarea" ||
      t === "file" ||
      t === "image_upload" ||
      t === "signature" ||
      t === "address" ||
      t === "date_range" ||
      ((t === "radio" || t === "checkbox") && hasManyOptions)
    );
  });

  const tier: FormLayoutTier =
    fieldsCount < 5 ? "small" : fieldsCount > 8 ? "large" : "medium";

  const computeSpan = (field: FormFieldLike, maxCols: 2 | 3) => {
    const t = normalizeFrontendType(field.type);
    const opts = field.options || field.config?.options;
    const optionsCount = Array.isArray(opts) ? opts.length : 0;

    if (t === "hidden") return "hidden";
    if (isContentType(t) || t === "address" || t === "signature") {
      return "col-span-full";
    }
    if (t === "date_range" || t === "image_upload") {
      return maxCols === 3 ? "col-span-1 md:col-span-2 lg:col-span-2" : "col-span-1 md:col-span-2";
    }
    if (t === "textarea" || t === "file") {
      return "col-span-1";
    }
    if ((t === "radio" || t === "checkbox") && optionsCount >= 3) {
      return maxCols === 3 ? "col-span-1 md:col-span-2 lg:col-span-2" : "col-span-1 md:col-span-2";
    }
    return "col-span-1";
  };

  if (tier === "small") {
    return {
      tier,
      fieldsCount,
      distinctTypesCount,
      hasWideFields,
      containerClass: "mx-auto w-full max-w-xl transition-all duration-300",
      brandBarClass: "mx-auto flex max-w-xl items-center justify-between transition-all duration-300",
      gridClass: "grid min-w-0 grid-cols-1 gap-y-5",
      cardClass: "mx-auto w-full max-w-xl",
      isFullScreen: false,
      badgeLabel: "Compact Layout",
      getFieldSpanClass: (field) => (normalizeFrontendType(field.type) === "hidden" ? "hidden" : "col-span-1"),
    };
  }

  if (tier === "large") {
    return {
      tier,
      fieldsCount,
      distinctTypesCount,
      hasWideFields,
      containerClass:
        "mx-auto w-full max-w-7xl xl:max-w-screen-2xl px-2 sm:px-4 lg:px-6 transition-all duration-300",
      brandBarClass:
        "mx-auto flex w-full max-w-7xl xl:max-w-screen-2xl items-center justify-between px-2 sm:px-4 lg:px-6 transition-all duration-300",
      gridClass:
        "grid min-w-0 grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3",
      cardClass: "mx-auto w-full max-w-7xl xl:max-w-screen-2xl",
      isFullScreen: true,
      badgeLabel: "Full-Width Layout",
      getFieldSpanClass: (field) => computeSpan(field, 3),
    };
  }

  return {
    tier,
    fieldsCount,
    distinctTypesCount,
    hasWideFields,
    containerClass: "mx-auto w-full max-w-4xl transition-all duration-300",
    brandBarClass: "mx-auto flex max-w-4xl items-center justify-between transition-all duration-300",
    gridClass: "grid min-w-0 grid-cols-1 gap-x-6 gap-y-5 sm:gap-y-6 md:grid-cols-2",
    cardClass: "mx-auto w-full max-w-4xl",
    isFullScreen: false,
    badgeLabel: "Standard Layout",
    getFieldSpanClass: (field) => computeSpan(field, 2),
  };
}
