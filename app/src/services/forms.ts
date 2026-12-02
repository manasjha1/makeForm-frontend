import API_URLS from "../config/apiBook";
import { apiHandler } from "./httpHandler";
import {
  mapBackendTypeToFrontend,
  mapFrontendTypeToBackend as registryMapFrontendToBackend,
} from "../lib/field-registry";
import type { FormField, FormTemplate } from "../lib/form-types";
import { formTemplates } from "../data/form-templates";
import { blankForm, studioForm } from "../data/studio-form";

export interface FormStatsSummary {
  id: string;
  userId?: string;
  title: string;
  description: string | null;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED";
  fieldsCount: number;
  elementsCount?: number;
  submissionsCount: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface DashboardSubmissionAnswer {
  fieldId: string;
  label: string;
  type: string;
  value: any;
}

export interface RecentSubmission {
  id: string;
  formId: string;
  formTitle: string;
  formSlug: string;
  submittedAt: string;
  answers: DashboardSubmissionAnswer[];
}

export interface DashboardStatsResponse {
  totalForms: number;
  totalSubmissions: number;
  formsByStatus: {
    published: number;
    draft: number;
    closed: number;
  };
  forms: FormStatsSummary[];
  recentSubmissions: RecentSubmission[];
}

export interface FormResponseItem {
  id: string;
  formId: string;
  submittedAt: string;
  answers: Array<{
    id: string;
    fieldId: string;
    value: any;
    field: {
      id: string;
      label: string;
      type: string;
    };
  }>;
}

const KNOWN_TEMPLATE_IDS = new Set([
  studioForm.id,
  blankForm.id,
  "blank",
  ...formTemplates.map((t) => t.id),
]);

export function isUnsavedTemplateId(id?: string): boolean {
  if (!id) return true;
  return (
    KNOWN_TEMPLATE_IDS.has(id) ||
    id.startsWith("template-") ||
    id.startsWith("studio-") ||
    id.startsWith("blank")
  );
}

export const fetchDashboardStats = async (): Promise<DashboardStatsResponse> => {
  const response = await apiHandler<{ success: boolean; data: DashboardStatsResponse }>({
    url: API_URLS.FORMS.STATS,
    method: "GET",
  });
  return (response.data as any)?.data || response.data;
};

export const fetchFormResponses = async (
  formId: string,
  page: number = 1,
  limit: number = 20
): Promise<{
  responses: FormResponseItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> => {
  const response = await apiHandler<{
    success: boolean;
    data: FormResponseItem[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>({
    url: API_URLS.FORMS.RESPONSES(formId),
    method: "GET",
    params: { page, limit },
  });
  const data = response.data as any;
  return {
    responses: data.data || [],
    pagination: data.pagination || { page, limit, total: (data.data || []).length, totalPages: 1 },
  };
};

export const deleteFormResponse = async (formId: string, responseId: string) => {
  const response = await apiHandler({
    url: API_URLS.FORMS.DELETE_RESPONSE(formId, responseId),
    method: "DELETE",
  });
  return response.data;
};

export const publishForm = async (formId: string) => {
  const response = await apiHandler({
    url: API_URLS.FORMS.PUBLISH(formId),
    method: "POST",
  });
  return response.data;
};

export const closeForm = async (formId: string) => {
  const response = await apiHandler({
    url: API_URLS.FORMS.CLOSE(formId),
    method: "POST",
  });
  return response.data;
};

export function mapFrontendTypeToBackend(type: string): string {
  return registryMapFrontendToBackend(type);
}

export interface PublicFormDetail {
  id: string;
  userId?: string;
  title: string;
  description: string | null;
  slug: string;
  status: string;
  publishedAt: string | null;
  user?: {
    id?: string;
    name?: string;
  };
  fields: Array<{
    id: string;
    type: string;
    label: string;
    description: string | null;
    placeholder: string | null;
    required: boolean;
    position: number;
    config: any;
  }>;
}

export function unpackBackendFieldToFrontend(field: {
  id: string;
  type: string;
  label: string;
  description?: string | null;
  placeholder?: string | null;
  required: boolean;
  config?: Record<string, any> | null;
}): FormField {
  const cfg = field.config && typeof field.config === "object" ? field.config : {};
  const frontendType = mapBackendTypeToFrontend(field.type);

  const unpacked: FormField = {
    id: field.id,
    type: frontendType,
    label: field.label || "",
    required: Boolean(field.required),
    ...(field.placeholder ? { placeholder: field.placeholder } : {}),
    ...(field.description ? { helpText: field.description } : {}),
    ...(Array.isArray(cfg.options) && cfg.options.length ? { options: cfg.options } : {}),
    ...(cfg.min !== undefined ? { min: cfg.min } : {}),
    ...(cfg.max !== undefined ? { max: cfg.max } : {}),
    ...(cfg.step !== undefined ? { step: cfg.step } : {}),
    ...(cfg.defaultValue !== undefined ? { defaultValue: String(cfg.defaultValue) } : {}),
    ...(cfg.minLength !== undefined ? { minLength: cfg.minLength } : {}),
    ...(cfg.maxLength !== undefined ? { maxLength: cfg.maxLength } : {}),
    ...(cfg.errorMessage ? { errorMessage: cfg.errorMessage } : {}),
    ...(cfg.accept ? { accept: cfg.accept } : {}),
    ...(cfg.maxFileSize !== undefined ? { maxFileSize: cfg.maxFileSize } : {}),
    ...(cfg.maxFiles !== undefined ? { maxFiles: cfg.maxFiles } : {}),
    ...(cfg.characterRestriction ? { characterRestriction: cfg.characterRestriction } : {}),
    ...(cfg.rows !== undefined ? { rows: cfg.rows } : {}),
    ...(cfg.defaultCountry ? { defaultCountry: cfg.defaultCountry } : {}),
    ...(Array.isArray(cfg.allowedCountries) ? { allowedCountries: cfg.allowedCountries } : {}),
    ...(cfg.minSelections !== undefined ? { minSelections: cfg.minSelections } : {}),
    ...(cfg.maxSelections !== undefined ? { maxSelections: cfg.maxSelections } : {}),
    ...(cfg.yesLabel ? { yesLabel: cfg.yesLabel } : {}),
    ...(cfg.noLabel ? { noLabel: cfg.noLabel } : {}),
    ...(cfg.maxRating !== undefined ? { maxRating: cfg.maxRating } : {}),
    ...(cfg.ratingStyle ? { ratingStyle: cfg.ratingStyle } : {}),
    ...(cfg.minDate ? { minDate: cfg.minDate } : {}),
    ...(cfg.maxDate ? { maxDate: cfg.maxDate } : {}),
    ...(cfg.timeFormat ? { timeFormat: cfg.timeFormat } : {}),
    ...(cfg.minTime ? { minTime: cfg.minTime } : {}),
    ...(cfg.maxTime ? { maxTime: cfg.maxTime } : {}),
    ...(cfg.minDateTime ? { minDateTime: cfg.minDateTime } : {}),
    ...(cfg.maxDateTime ? { maxDateTime: cfg.maxDateTime } : {}),
    ...(cfg.addressFields ? { addressFields: cfg.addressFields } : {}),
    ...(cfg.content !== undefined ? { content: cfg.content } : {}),
    ...(cfg.headingLevel ? { headingLevel: cfg.headingLevel } : {}),
    ...(cfg.textAlign ? { textAlign: cfg.textAlign } : {}),
    ...(cfg.fontSize ? { fontSize: cfg.fontSize } : {}),
    ...(cfg.dividerStyle ? { dividerStyle: cfg.dividerStyle } : {}),
    ...(cfg.dividerThickness !== undefined ? { dividerThickness: cfg.dividerThickness } : {}),
    ...(cfg.imageUrl !== undefined ? { imageUrl: cfg.imageUrl } : {}),
    ...(cfg.imageAssetId ? { imageAssetId: cfg.imageAssetId } : {}),
    ...(cfg.altText !== undefined ? { altText: cfg.altText } : {}),
    ...(cfg.imageAlign ? { imageAlign: cfg.imageAlign } : {}),
    ...(cfg.imageWidth ? { imageWidth: cfg.imageWidth } : {}),
    ...(cfg.fieldKey ? { fieldKey: cfg.fieldKey } : {}),
    ...(cfg.allowUrlPrefill !== undefined ? { allowUrlPrefill: cfg.allowUrlPrefill } : {}),
    ...(cfg.condition ? { condition: cfg.condition } : {}),
  };

  return unpacked;
}

export function packFieldForBackend(f: FormField, i: number) {
  const cleanConfig: Record<string, any> = {};
  const configKeys: Array<keyof FormField> = [
    "options",
    "min",
    "max",
    "step",
    "defaultValue",
    "minLength",
    "maxLength",
    "errorMessage",
    "accept",
    "maxFileSize",
    "maxFiles",
    "characterRestriction",
    "rows",
    "defaultCountry",
    "allowedCountries",
    "minSelections",
    "maxSelections",
    "yesLabel",
    "noLabel",
    "maxRating",
    "ratingStyle",
    "minDate",
    "maxDate",
    "timeFormat",
    "minTime",
    "maxTime",
    "minDateTime",
    "maxDateTime",
    "addressFields",
    "content",
    "headingLevel",
    "textAlign",
    "fontSize",
    "dividerStyle",
    "dividerThickness",
    "imageUrl",
    "imageAssetId",
    "altText",
    "imageAlign",
    "imageWidth",
    "fieldKey",
    "allowUrlPrefill",
    "condition",
  ];

  for (const key of configKeys) {
    if (f[key] !== undefined && f[key] !== "") {
      cleanConfig[key] = f[key];
    }
  }
  if (!cleanConfig.options && f.options) {
    cleanConfig.options = f.options;
  }

  return {
    id: f.id,
    type: mapFrontendTypeToBackend(f.type),
    label: f.label || (f.type === "divider" ? "Divider" : "Untitled Question"),
    description: f.helpText || null,
    placeholder: f.placeholder || null,
    required: Boolean(f.required),
    position: i,
    config: cleanConfig,
  };
}

export function unpackBackendFormToTemplate(backendForm: any): FormTemplate {
  return {
    id: backendForm.id,
    userId: backendForm.userId,
    slug: backendForm.slug,
    status: backendForm.status,
    title: backendForm.title || "Untitled form",
    description: backendForm.description || "",
    category: "Business",
    fields: Array.isArray(backendForm.fields)
      ? backendForm.fields.map(unpackBackendFieldToFrontend)
      : [],
  };
}

export const fetchFormById = async (formId: string): Promise<FormTemplate> => {
  const response = await apiHandler<{ success: boolean; data: any }>({
    url: API_URLS.FORMS.DETAIL(formId),
    method: "GET",
  });
  const data = (response.data as any)?.data || response.data;
  return unpackBackendFormToTemplate(data);
};

export const fetchPublicForm = async (
  slug: string,
  adminId?: string
): Promise<PublicFormDetail> => {
  const response = await apiHandler<{ success: boolean; data: PublicFormDetail }>({
    url: API_URLS.PUBLIC.FORM(slug, adminId),
    method: "GET",
    skipAuth: true,
  });
  return (response.data as any)?.data || response.data;
};

export const submitPublicFormResponse = async (
  slug: string,
  answers: Array<{ fieldId: string; value: any }>,
  adminId?: string
) => {
  const response = await apiHandler({
    url: API_URLS.PUBLIC.SUBMIT(slug, adminId),
    method: "POST",
    skipAuth: true,
    body: { answers },
  });
  return response.data;
};

export const uploadPublicFormFile = async (
  slug: string,
  fieldId: string,
  file: File,
  adminId?: string
): Promise<{
  fileId: string;
  url: string;
  name: string;
  size: number;
  mimeType: string;
  previewToken?: string;
}> => {
  const response = await apiHandler<{
    success: boolean;
    data: {
      fileId: string;
      name: string;
      size: number;
      mimeType: string;
      previewToken?: string;
    };
  }>({
    url: API_URLS.PUBLIC.UPLOAD(slug, fieldId, adminId),
    method: "POST",
    skipAuth: true,
    body: file,
    headers: {
      "Content-Type": "application/octet-stream",
      "X-File-Name": encodeURIComponent(file.name),
      ...(file.type ? { "X-File-Type": file.type } : {}),
    },
    timeout: 60_000,
  });
  const data = (response.data as any)?.data || response.data;
  return {
    fileId: data.fileId,
    url: API_URLS.PUBLIC.UPLOADED_FILE(data.fileId, data.previewToken),
    name: data.name,
    size: data.size,
    mimeType: data.mimeType || file.type || "application/octet-stream",
    previewToken: data.previewToken,
  };
};

export const uploadFormAsset = async (
  file: File,
  formId?: string
): Promise<{
  fileId: string;
  name: string;
  size: number;
  mimeType: string;
  url: string;
}> => {
  const persistedFormId = formId && !isUnsavedTemplateId(formId) ? formId : undefined;
  const response = await apiHandler<{
    success: boolean;
    data: { fileId: string; name: string; size: number; mimeType: string; url: string };
  }>({
    url: API_URLS.FORMS.UPLOAD_ASSET(persistedFormId),
    method: "POST",
    body: file,
    headers: {
      "Content-Type": "application/octet-stream",
      "X-File-Name": encodeURIComponent(file.name),
      ...(file.type ? { "X-File-Type": file.type } : {}),
    },
    timeout: 60_000,
  });
  const data = (response.data as any)?.data || response.data;
  return {
    fileId: data.fileId,
    name: data.name,
    size: data.size,
    mimeType: data.mimeType,
    url: API_URLS.PUBLIC.UPLOADED_FILE(data.fileId),
  };
};

export const downloadAuthenticatedUpload = async (
  formId: string,
  fileId: string,
  filename: string
) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(API_URLS.FORMS.OWNED_UPLOAD(formId, fileId), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error("Unable to download file. Please verify you are signed in as the form owner.");
  }
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename || fileId;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};

async function persistForm(
  form: {
    id?: string;
    title: string;
    description?: string;
    slug?: string;
    fields: FormField[];
  },
  publish: boolean
) {
  const backendFields = form.fields.map((f, i) => packFieldForBackend(f, i));

  const payload = {
    title: form.title || "Untitled Form",
    description: form.description || undefined,
    slug: form.slug || undefined,
    publish,
    fields: backendFields,
  };

  if (form.id && !isUnsavedTemplateId(form.id)) {
    const response = await apiHandler({
      url: API_URLS.FORMS.DETAIL(form.id),
      method: "PATCH",
      body: payload,
    });
    return (response.data as any)?.data || response.data;
  }

  const response = await apiHandler({
    url: API_URLS.FORMS.BASE,
    method: "POST",
    body: payload,
  });
  return (response.data as any)?.data || response.data;
}

export const saveFormDraft = async (form: {
  id?: string;
  title: string;
  description?: string;
  slug?: string;
  fields: FormField[];
}) => {
  return persistForm(form, false);
};

export const saveAndPublishForm = async (form: {
  id?: string;
  title: string;
  description?: string;
  slug?: string;
  fields: FormField[];
}) => {
  return persistForm(form, true);
};
