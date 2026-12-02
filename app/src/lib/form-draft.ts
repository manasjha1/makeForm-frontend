import { z } from "zod";
import type { FormTemplate } from "./form-types";
import { normalizeConditions } from "./studio-model";
import { FRONTEND_FIELD_TYPES } from "./field-registry";

const optionItemSchema = z.union([
  z.string(),
  z.object({
    label: z.string(),
    value: z.string(),
  }),
]);

const addressSubSchema = z.object({
  enabled: z.boolean(),
  required: z.boolean(),
  label: z.string().optional(),
});

const draftSchema = z.object({
  id: z.string(),
  userId: z.string().optional(),
  slug: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CLOSED", "ARCHIVED"]).optional(),
  title: z.string(),
  description: z.string(),
  category: z.enum(["Business", "Contact", "Events", "Feedback", "Appointments"]),
  fields: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string(),
        required: z.boolean(),
        type: z.enum([...FRONTEND_FIELD_TYPES, "tel"]),
        placeholder: z.string().optional(),
        options: z.array(optionItemSchema).optional(),
        min: z.number().optional(),
        max: z.number().optional(),
        step: z.number().positive().optional(),
        helpText: z.string().optional(),
        defaultValue: z.string().optional(),
        minLength: z.number().int().nonnegative().optional(),
        maxLength: z.number().int().nonnegative().optional(),
        errorMessage: z.string().optional(),
        accept: z.string().optional(),
        maxFileSize: z.number().positive().optional(),
        maxFiles: z.number().int().positive().optional(),
        characterRestriction: z
          .enum(["none", "letters_only", "numbers_only", "alphanumeric"])
          .optional(),
        rows: z.number().int().positive().optional(),
        defaultCountry: z.string().optional(),
        allowedCountries: z.array(z.string()).optional(),
        minSelections: z.number().int().nonnegative().optional(),
        maxSelections: z.number().int().positive().optional(),
        yesLabel: z.string().optional(),
        noLabel: z.string().optional(),
        maxRating: z.number().int().min(3).max(10).optional(),
        ratingStyle: z.enum(["star", "heart", "thumb"]).optional(),
        minDate: z.string().optional(),
        maxDate: z.string().optional(),
        timeFormat: z.enum(["12h", "24h"]).optional(),
        minTime: z.string().optional(),
        maxTime: z.string().optional(),
        minDateTime: z.string().optional(),
        maxDateTime: z.string().optional(),
        addressFields: z
          .object({
            street: addressSubSchema.optional(),
            city: addressSubSchema.optional(),
            state: addressSubSchema.optional(),
            postalCode: addressSubSchema.optional(),
            country: addressSubSchema.optional(),
          })
          .optional(),
        content: z.string().optional(),
        headingLevel: z.enum(["h2", "h3", "h4"]).optional(),
        textAlign: z.enum(["left", "center", "right"]).optional(),
        fontSize: z.enum(["sm", "base", "lg"]).optional(),
        dividerStyle: z.enum(["solid", "dashed", "dotted"]).optional(),
        dividerThickness: z.number().positive().optional(),
        imageUrl: z.string().optional(),
        imageAssetId: z.string().optional(),
        altText: z.string().optional(),
        imageAlign: z.enum(["left", "center", "right"]).optional(),
        imageWidth: z.enum(["auto", "sm", "md", "full"]).optional(),
        fieldKey: z.string().optional(),
        allowUrlPrefill: z.boolean().optional(),
        condition: z
          .object({
            fieldId: z.string(),
            operator: z.enum(["equals", "notEquals", "contains", "notEmpty"]),
            value: z.string(),
            action: z.enum(["show", "hide"]).optional(),
          })
          .optional(),
      })
    )
    .refine(
      (fields) =>
        new Set(fields.map((field) => field.id)).size === fields.length,
      "Field IDs must be unique"
    ),
});

const key = "makeform-template-draft-v1";

export function readDraft(): FormTemplate | null {
  try {
    const result = draftSchema.safeParse(
      JSON.parse(sessionStorage.getItem(key) || "null")
    );
    return result.success ? normalizeConditions(result.data) : null;
  } catch {
    return null;
  }
}

export function saveDraft(form: FormTemplate): boolean {
  try {
    sessionStorage.setItem(key, JSON.stringify(form));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}
