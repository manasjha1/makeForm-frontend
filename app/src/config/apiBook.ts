const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const API_URLS = {
  AUTH: {
    REGISTER_EMAIL: `${BASE_URL}/auth/register`,
    VERIFY_OTP: `${BASE_URL}/auth/verify-email`,
    RESEND_OTP: `${BASE_URL}/auth/resend-verification`,
    LOGIN: `${BASE_URL}/auth/login`,
    REFRESH: `${BASE_URL}/auth/refresh`,
    FORGOT_PASSWORD: `${BASE_URL}/auth/forgot-password`,
    VERIFY_RESET_OTP: `${BASE_URL}/auth/verify-reset-otp`,
    RESET_PASSWORD: `${BASE_URL}/auth/reset-password`,
    LOGOUT: `${BASE_URL}/auth/logout`,
    ME: `${BASE_URL}/auth/me`,
  },
  FORMS: {
    BASE: `${BASE_URL}/forms`,
    STATS: `${BASE_URL}/forms/dashboard/stats`,
    DETAIL: (id: string) => `${BASE_URL}/forms/${id}`,
    PUBLISH: (id: string) => `${BASE_URL}/forms/${id}/publish`,
    CLOSE: (id: string) => `${BASE_URL}/forms/${id}/close`,
    RESPONSES: (id: string) => `${BASE_URL}/forms/${id}/responses`,
    DELETE_RESPONSE: (formId: string, responseId: string) =>
      `${BASE_URL}/forms/${formId}/responses/${responseId}`,
    UPLOAD_ASSET: (formId?: string) =>
      formId
        ? `${BASE_URL}/forms/assets/upload?formId=${encodeURIComponent(formId)}`
        : `${BASE_URL}/forms/assets/upload`,
    OWNED_UPLOAD: (formId: string, fileId: string, inline?: boolean) =>
      `${BASE_URL}/forms/${formId}/uploads/${encodeURIComponent(fileId)}${inline ? "?inline=1" : ""}`,
  },
  PUBLIC: {
    FORM: (slug: string, adminId?: string) =>
      adminId
        ? `${BASE_URL}/public/forms/${adminId}/${slug}`
        : `${BASE_URL}/public/forms/${slug}`,
    SUBMIT: (slug: string, adminId?: string) =>
      adminId
        ? `${BASE_URL}/public/forms/${adminId}/${slug}/responses`
        : `${BASE_URL}/public/forms/${slug}/responses`,
    UPLOAD: (slug: string, fieldId: string, adminId?: string) =>
      adminId
        ? `${BASE_URL}/public/forms/${adminId}/${slug}/uploads/${fieldId}`
        : `${BASE_URL}/public/forms/${slug}/uploads/${fieldId}`,
    UPLOADED_FILE: (fileId: string, previewToken?: string) =>
      `${BASE_URL}/public/uploads/${encodeURIComponent(fileId)}${
        previewToken ? `?token=${encodeURIComponent(previewToken)}` : ""
      }`,
  },
};

export default API_URLS;
