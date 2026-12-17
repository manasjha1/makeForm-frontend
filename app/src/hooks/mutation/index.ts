import { useMutation } from "@tanstack/react-query";
import API_URLS from "~/src/config/apiBook";
import {
  OTP_Verify,
  registerAccount,
  resendOTP,
  loginAccount,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "~/src/services/auth";

export const useRegisterAccount = () => {
  return useMutation({
    mutationKey: [API_URLS.AUTH.REGISTER_EMAIL],
    mutationFn: ({ register }: { register: registerType }) =>
      registerAccount({ register }),
  });
};

export const useOTP_Verification = () => {
  return useMutation({
    mutationKey: [API_URLS.AUTH.VERIFY_OTP],
    mutationFn: ({ otp_verification }: { otp_verification: verify_otpType }) =>
      OTP_Verify({ otp_verification }),
  });
};

export const useResendOTP = () => {
  return useMutation({
    mutationKey: [API_URLS.AUTH.RESEND_OTP],
    mutationFn: ({ resend_otp }: { resend_otp: resend_otpType }) =>
      resendOTP({ resend_otp }),
  });
};

export const useLoginAccount = () => {
  return useMutation({
    mutationKey: [API_URLS.AUTH.LOGIN],
    mutationFn: ({ login }: { login: loginType }) =>
      loginAccount({ login }),
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationKey: [API_URLS.AUTH.FORGOT_PASSWORD],
    mutationFn: (input: forgotPasswordType) => forgotPassword(input),
  });
};

export const useVerifyResetOtp = () => {
  return useMutation({
    mutationKey: [API_URLS.AUTH.VERIFY_RESET_OTP],
    mutationFn: (input: verifyResetOtpType) => verifyResetOtp(input),
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationKey: [API_URLS.AUTH.RESET_PASSWORD],
    mutationFn: (input: resetPasswordType) => resetPassword(input),
  });
};
