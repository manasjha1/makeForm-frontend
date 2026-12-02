import type { CanonicalFrontendFieldType } from "./field-registry";

// Keep backward-compatible "tel" alias for existing templates and drafts
export type FieldType = CanonicalFrontendFieldType | "tel";

export type FieldCondition = {
  fieldId: string;
  operator: "equals" | "notEquals" | "contains" | "notEmpty";
  value: string;
  action?: "show" | "hide";
};

export type FieldOptionObject = {
  label: string;
  value: string;
};

export type FieldOptionItem = string | FieldOptionObject;

export type AddressSubFieldSetting = {
  enabled: boolean;
  required: boolean;
  label?: string;
};

export type AddressFieldsConfig = {
  street?: AddressSubFieldSetting;
  city?: AddressSubFieldSetting;
  state?: AddressSubFieldSetting;
  postalCode?: AddressSubFieldSetting;
  country?: AddressSubFieldSetting;
};

export type FormField = {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: FieldOptionItem[];
  min?: number;
  max?: number;
  step?: number;
  helpText?: string;
  defaultValue?: string;
  minLength?: number;
  maxLength?: number;
  errorMessage?: string;
  accept?: string;
  maxFileSize?: number;
  maxFiles?: number;
  condition?: FieldCondition;

  // Type-specific settings
  characterRestriction?: "none" | "letters_only" | "numbers_only" | "alphanumeric";
  rows?: number;
  defaultCountry?: string;
  allowedCountries?: string[];
  minSelections?: number;
  maxSelections?: number;
  yesLabel?: string;
  noLabel?: string;
  maxRating?: number;
  ratingStyle?: "star" | "heart" | "thumb";
  minDate?: string;
  maxDate?: string;
  timeFormat?: "12h" | "24h";
  minTime?: string;
  maxTime?: string;
  minDateTime?: string;
  maxDateTime?: string;
  addressFields?: AddressFieldsConfig;

  // Content & Layout settings
  content?: string;
  headingLevel?: "h2" | "h3" | "h4";
  textAlign?: "left" | "center" | "right";
  fontSize?: "sm" | "base" | "lg";
  dividerStyle?: "solid" | "dashed" | "dotted";
  dividerThickness?: number;
  imageUrl?: string;
  imageAssetId?: string;
  altText?: string;
  imageAlign?: "left" | "center" | "right";
  imageWidth?: "auto" | "sm" | "md" | "full";

  // System / Hidden field settings
  fieldKey?: string;
  allowUrlPrefill?: boolean;
};

export type FormTemplate = {
  id: string;
  userId?: string;
  slug?: string;
  status?: "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED";
  title: string;
  description: string;
  category: "Business" | "Contact" | "Events" | "Feedback" | "Appointments";
  fields: FormField[];
};

// Each editable form owns its fields, so edits never mutate the catalog.
export function createForm(template: FormTemplate): FormTemplate {
  return structuredClone(template);
}
