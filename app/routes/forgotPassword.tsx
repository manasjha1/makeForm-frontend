import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast, { Toaster } from "react-hot-toast";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, RefreshCwIcon, ShieldCheck } from "lucide-react";
import Header from "~/src/components/Headers";
import { Button } from "~/src/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "~/src/components/ui/card";
import { Field, FieldLabel } from "~/src/components/ui/field";
import { Input } from "~/src/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "~/src/components/ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  useForgotPassword,
  useResetPassword,
  useVerifyResetOtp,
} from "~/src/hooks/mutation";

export function meta() {
  return [
    { title: "Forgot Password | makeForm" },
    { name: "description", content: "Reset your makeForm account password." },
  ];
}

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"email" | "code" | "password">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [viewPassword, setViewPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const { mutate: sendResetCode, isPending: isSending } = useForgotPassword();
  const { mutate: verifyCode, isPending: isVerifying } = useVerifyResetOtp();
  const { mutate: updatePassword, isPending: isUpdating } = useResetPassword();

  const startCooldown = () => {
    setResendCooldown(60);
    const timer = window.setInterval(() => {
      setResendCooldown((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
  };

  const sendCode = () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      toast.error("Please enter a valid registered email address.");
      return;
    }

    sendResetCode(
      { email: normalizedEmail },
      {
        onSuccess: (response: any) => {
          toast.success(response?.message || "Password reset code sent.");
          setEmail(normalizedEmail);
          setStep("code");
          startCooldown();
        },
        onError: (error: any) => toast.error(error?.message || "Could not send reset code."),
      },
    );
  };

  const handleVerifyCode = () => {
    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter the 6-digit verification code.");
      return;
    }

    verifyCode(
      { email, otp },
      {
        onSuccess: (response: any) => {
          toast.success(response?.message || "Code verified.");
          setStep("password");
        },
        onError: (error: any) => toast.error(error?.message || "Invalid or expired code."),
      },
    );
  };

  const handleResetPassword = () => {
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    updatePassword(
      { email, otp, password },
      {
        onSuccess: (response: any) => {
          toast.success(response?.message || "Password updated successfully.");
          setTimeout(() => navigate("/sign-in"), 800);
        },
        onError: (error: any) => toast.error(error?.message || "Could not update password."),
      },
    );
  };

  return (
    <div className="min-h-screen bg-surface">
      <Toaster position="top-right" />
      <Header />
      <main className="mx-auto flex max-w-xl px-3 py-10 sm:px-6 sm:py-16">
        <Card className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-surface-container-highest bg-white shadow-[0_10px_25px_-5px_rgba(25,28,29,0.08)]">
          <div className="h-2 bg-linear-to-r from-primary-container to-[#06b6d4]" />
          <CardHeader className="pt-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-primary-fixed-dim bg-primary-fixed text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <CardTitle className="font-heading text-2xl font-bold text-on-surface">
              {step === "email" ? "Forgot password?" : step === "code" ? "Enter verification code" : "Create new password"}
            </CardTitle>
            <CardDescription className="mt-2 text-sm text-on-surface-variant">
              {step === "email"
                ? "Enter your registered email to receive a reset code."
                : step === "code"
                  ? `We sent a 6-digit code to ${email}`
                  : "Choose a strong new password for your account."}
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 py-4">
            {step === "email" && (
              <Field className="space-y-2">
                <FieldLabel htmlFor="reset-email">Registered email</FieldLabel>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
                  <Input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="pl-10"
                  />
                </div>
              </Field>
            )}

            {step === "code" && (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={setOtp}
                    pattern={REGEXP_ONLY_DIGITS}
                    autoFocus
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                    </InputOTPGroup>
                    <InputOTPSeparator className="mx-2" />
                    <InputOTPGroup>
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="mx-auto flex text-xs text-primary"
                  disabled={resendCooldown > 0 || isSending}
                  onClick={sendCode}
                >
                  <RefreshCwIcon className={`mr-1.5 h-3.5 w-3.5 ${isSending ? "animate-spin" : ""}`} />
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                </Button>
              </div>
            )}

            {step === "password" && (
              <div className="space-y-4">
                <Field className="space-y-2">
                  <FieldLabel htmlFor="new-password">New password</FieldLabel>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
                    <Input
                      id="new-password"
                      type={viewPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="new-password"
                      className="pl-10 pr-10"
                      placeholder="At least 6 characters"
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setViewPassword((visible) => !visible)} aria-label={viewPassword ? "Hide password" : "Show password"}>
                      {viewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </Field>
                <Field className="space-y-2">
                  <FieldLabel htmlFor="confirm-password">Confirm new password</FieldLabel>
                  <Input
                    id="confirm-password"
                    type={viewPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="Re-enter new password"
                  />
                </Field>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-4 px-6 pb-8 pt-2">
            {step === "email" && (
              <Button type="button" className="w-full bg-primary text-white hover:bg-primary-container" onClick={sendCode} disabled={isSending}>
                {isSending ? "Sending code..." : "Send verification code"}
              </Button>
            )}
            {step === "code" && (
              <Button type="button" className="w-full bg-primary text-white hover:bg-primary-container" onClick={handleVerifyCode} disabled={isVerifying || otp.length !== 6}>
                {isVerifying ? "Verifying..." : "Verify code"}
              </Button>
            )}
            {step === "password" && (
              <Button type="button" className="w-full bg-primary text-white hover:bg-primary-container" onClick={handleResetPassword} disabled={isUpdating}>
                {isUpdating ? "Updating password..." : "Update password"}
              </Button>
            )}
            <Link to="/sign-in" className="flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-primary">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
            </Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
