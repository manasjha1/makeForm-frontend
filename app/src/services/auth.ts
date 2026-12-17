import API_URLS from "../config/apiBook";
import { apiHandler } from "./httpHandler";

export const registerAccount = async ({
  register,
}: {
  register: registerType;
}) => {
  const response = await apiHandler({
    url: `${API_URLS.AUTH.REGISTER_EMAIL}`,
    method: `POST`,
    skipAuth: true,
    body: register,
  });
  return response.data;
};

export const OTP_Verify = async ({
  otp_verification,
}: {
  otp_verification: verify_otpType;
}) => {
  const response = await apiHandler({
    url: `${API_URLS.AUTH.VERIFY_OTP}`,
    method: `POST`,
    skipAuth: true,
    body: otp_verification,
  });
  return response.data;
};

export const resendOTP = async ({
  resend_otp,
}: {
  resend_otp: resend_otpType;
}) => {
  const response = await apiHandler({
    url: `${API_URLS.AUTH.RESEND_OTP}`,
    method: `POST`,
    skipAuth: true,
    body: resend_otp,
  });
  return response.data;
};

export const loginAccount = async ({
  login,
}: {
  login: loginType;
}) => {
  const response = await apiHandler({
    url: `${API_URLS.AUTH.LOGIN}`,
    method: `POST`,
    skipAuth: true,
    body: login,
  });
  return response.data;
};

export const forgotPassword = async ({ email }: forgotPasswordType) => {
  const response = await apiHandler({
    url: API_URLS.AUTH.FORGOT_PASSWORD,
    method: "POST",
    skipAuth: true,
    body: { email },
  });
  return response.data;
};

export const verifyResetOtp = async ({ email, otp }: verifyResetOtpType) => {
  const response = await apiHandler({
    url: API_URLS.AUTH.VERIFY_RESET_OTP,
    method: "POST",
    skipAuth: true,
    body: { email, otp },
  });
  return response.data;
};

export const resetPassword = async ({ email, otp, password }: resetPasswordType) => {
  const response = await apiHandler({
    url: API_URLS.AUTH.RESET_PASSWORD,
    method: "POST",
    skipAuth: true,
    body: { email, otp, password },
  });
  return response.data;
};

export const logoutAccount = async (refreshToken: string) => {
  const response = await apiHandler({
    url: API_URLS.AUTH.LOGOUT,
    method: "POST",
    skipAuth: true,
    body: { refreshToken },
  });
  return response.data;
};
