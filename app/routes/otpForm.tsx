import { useEffect, useState } from "react";
import { remainingSeconds } from "~/src/lib/cooldown";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useLocation, useNavigate, Link } from "react-router";
import toast, { Toaster } from "react-hot-toast";
import { ArrowLeft, RefreshCwIcon, ShieldCheck } from "lucide-react";
import Header from "~/src/components/Headers";
import { Button } from "~/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/src/components/ui/card";
import { Field, FieldLabel } from "~/src/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "~/src/components/ui/input-otp";
import { useOTP_Verification, useResendOTP } from "~/src/hooks/mutation";

export function meta() {
    return [{ title: "Verify Email | makeForm" }, { name: "description", content: "Verify your makeForm email with a six-digit code." }];
}

export default function OtpForm() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState<string>("");

  const [otp, setOtp] = useState<string>("");
  const [resendAt, setResendAt] = useState(() => Date.now() + 60_000);
  const [cooldown, setCooldown] = useState<number>(60);

  const { mutate: verifyOtp, isPending: isVerifying } = useOTP_Verification();
  const { mutate: resendOtp, isPending: isResending } = useResendOTP();

  // Recompute from a deadline after background-tab timer throttling.
  useEffect(() => {
    const update = () => setCooldown(remainingSeconds(resendAt));
    update();
    const interval = setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => { clearInterval(interval); document.removeEventListener("visibilitychange", update); };
  }, [resendAt]);

  // Browser storage is only available after hydration.
  useEffect(() => {
    let storedEmail = "";
    try { storedEmail = localStorage.getItem("pending_verification_email") ?? ""; } catch { /* Route state can still supply the email. */ }
    const routeEmail: unknown = location.state?.email;
    const pendingEmail = (typeof routeEmail === "string" && routeEmail.trim() ? routeEmail : storedEmail).trim().toLowerCase();
    setEmail(pendingEmail);
    if (!pendingEmail) {
      toast.error("Please enter your details to receive an OTP first.");
      navigate("/create-account", { replace: true });
    }
  }, [location.state?.email, navigate]);

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (isVerifying || isResending) return;

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP code.");
      return;
    }

    if (!email) {
      toast.error("Missing email address. Please register again.");
      navigate("/create-account", { replace: true });
      return;
    }

    verifyOtp(
      {
        otp_verification: {
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
        },
      },
      {
        onSuccess: (response: any) => {
          const resData = response?.data || response;

          // Save authentication tokens and user profile
          if (resData?.accessToken) {
            localStorage.setItem("token", resData.accessToken);
          }
          if (resData?.refreshToken) {
            localStorage.setItem("refreshToken", resData.refreshToken);
          }
          if (resData?.user) {
            localStorage.setItem("user", JSON.stringify(resData.user));
          }

          // Clean up pending email
          localStorage.removeItem("pending_verification_email");

          toast.success(resData?.message || "Email verified successfully!");

          // 👉 Navigate directly to form-builder page
          navigate("/form-builder");
        },
        onError: (error: any) => {
          toast.error(error?.message || "Invalid or expired OTP code.");
        },
      }
    );
  };

  const handleResend = () => {
    if (cooldown > 0 || isResending || isVerifying) return;

    if (!email) {
      toast.error("No email specified. Please register first.");
      navigate("/create-account", { replace: true });
      return;
    }

    resendOtp(
      {
        resend_otp: {
          email: email.trim().toLowerCase(),
        },
      },
      {
        onSuccess: (response: any) => {
          const resData = response?.data || response;
          toast.success(resData?.message || "A new verification code has been sent!");
          setResendAt(Date.now() + 60_000);
          setCooldown(60);
          setOtp("");
        },
        onError: (error: any) => {
          toast.error(error?.message || "Failed to resend verification code.");
        },
      }
    );
  };

  return (
    <div className="otp-page min-h-screen bg-surface flex flex-col">
      <Toaster position="top-right" />
      <Header />

      <main className="flex-1 flex items-center justify-center px-3 py-6 sm:px-4 sm:py-12">
        <Card className="w-full max-w-md shadow-[0_10px_25px_-5px_rgba(25,28,29,0.08),0_4px_10px_-3px_rgba(25,28,29,0.04)] border border-surface-container-highest bg-card rounded-2xl overflow-hidden">
          {/* Top Decorative Header */}
          <div className="h-2 bg-linear-to-r from-primary-container to-[#06b6d4]" />

          <CardHeader className="text-center pt-8 pb-4">
            <div className="mx-auto w-12 h-12 bg-primary-fixed text-primary rounded-full flex items-center justify-center mb-3 border border-primary-fixed-dim shadow-xs dark:bg-primary/20 dark:text-primary-fixed-dim">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-bold text-on-surface tracking-tight font-heading">
              Verify your email
            </CardTitle>
            <CardDescription className="text-sm text-on-surface-variant mt-2 px-2">
              We sent a 6-digit verification code to: <br />
              <span className="font-semibold text-primary break-all">{email}</span>
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 py-4">
            <form onSubmit={handleVerify} id="otp-form" className="space-y-6">
              <Field className="space-y-3">
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="otp-input" className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    6-Digit Code
                  </FieldLabel>

                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={handleResend}
                    disabled={cooldown > 0 || isResending || isVerifying}
                    className="text-xs text-primary hover:text-primary-container hover:bg-primary-fixed/40 disabled:text-gray-400 gap-1.5 font-medium transition-colors"
                  >
                    <RefreshCwIcon className={`w-3.5 h-3.5 ${isResending ? "animate-spin" : ""}`} />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : isResending ? "Sending..." : "Resend Code"}
                  </Button>
                </div>

                {/* OTP Input component */}
                <div className="otp-entry flex min-w-0 justify-center py-2">
                  <InputOTP
                    containerClassName="w-full min-w-0 justify-center"
                    maxLength={6}
                    id="otp-input"
                    value={otp}
                    onChange={setOtp}
                    pattern={REGEXP_ONLY_DIGITS}
                    pasteTransformer={(value) => value.replace(/[\s-]/g, "")}
                    disabled={isVerifying || isResending}
                    autoFocus
                  >
                    <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl *:data-[slot=input-otp-slot]:font-bold *:data-[slot=input-otp-slot]:border-surface-container-highest focus-within:*:data-[slot=input-otp-slot]:border-primary-container focus-within:*:data-[slot=input-otp-slot]:ring-2 focus-within:*:data-[slot=input-otp-slot]:ring-primary-container/20">
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                    </InputOTPGroup>
                    <InputOTPSeparator className="mx-2 text-outline font-bold" />
                    <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl *:data-[slot=input-otp-slot]:font-bold *:data-[slot=input-otp-slot]:border-surface-container-highest focus-within:*:data-[slot=input-otp-slot]:border-primary-container focus-within:*:data-[slot=input-otp-slot]:ring-2 focus-within:*:data-[slot=input-otp-slot]:ring-primary-container/20">
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <p className="text-xs text-center text-on-surface-variant">
                  Use the latest code from your email. You can request another code after the resend timer ends.
                </p>
              </Field>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 px-6 pb-8 pt-2">
            <Button
              type="submit"
              form="otp-form"
              disabled={isVerifying || isResending || otp.length !== 6}
              className="w-full bg-primary hover:bg-primary-container text-white font-semibold py-2.5 rounded-lg shadow-[0_4px_14px_0_rgba(79,70,229,0.35)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifying ? "Verifying..." : "Verify & Continue"}
            </Button>

            <div className="flex flex-wrap gap-3 items-center justify-between w-full text-xs text-on-surface-variant border-t border-surface-container-low pt-4">
              <Link
                to="/create-account"
                className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Change Email
              </Link>
              <Link
                to="/sign-in"
                className="text-on-surface-variant hover:text-primary transition-colors font-medium"
              >
                Already verified? Sign In
              </Link>
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
