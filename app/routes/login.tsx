import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "~/src/components/ui/button";
import { Card, CardContent } from "~/src/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/src/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/src/components/ui/input-group";
import makeFormLogo from "~/assests/makeForm_indigo_logo.png";
import toast, { Toaster } from "react-hot-toast";
import { useState } from "react";
import { Eye, EyeOff, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useLoginAccount } from "~/src/hooks/mutation";

const formSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(50, "Password must be at most 50 characters."),
});

export function meta() {
  return [{ title: "Sign In | makeForm" }, { name: "description", content: "Sign in to your makeForm account." }];
}

export default function Login() {
  const [viewPassword, setViewPassword] = useState(false);
  const navigate = useNavigate();
  const { mutate: loginAccount, isPending } = useLoginAccount();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    loginAccount(
      {
        login: {
          email: data.email.trim().toLowerCase(),
          password: data.password,
        },
      },
      {
        onSuccess: (response: any) => {
          const resData = response?.data || response;

          if (resData?.accessToken) {
            localStorage.setItem("token", resData.accessToken);
          }
          if (resData?.refreshToken) {
            localStorage.setItem("refreshToken", resData.refreshToken);
          }
          if (resData?.user) {
            localStorage.setItem("user", JSON.stringify(resData.user));
          }

          toast.success("Welcome back!");
          navigate("/form-builder");
        },
        onError: (err: any) => {
          toast.error(err?.message || "Invalid email or password.");
          if (err?.message?.toLowerCase().includes("verify")) {
            localStorage.setItem("pending_verification_email", data.email);
            setTimeout(() => {
              navigate("/verify-otp", { state: { email: data.email } });
            }, 1500);
          }
        },
      }
    );
  };

  return (
    <div className="auth-page relative min-h-screen overflow-hidden bg-[#f7f8fc]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(79,70,229,0.11),transparent_55%)]"
      />
      <Toaster position="top-center" />
      <main className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-12">
        <Link
          to="/"
          className="mb-8 self-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          aria-label="makeForm home"
        >
          <img
            className="h-auto w-40 object-contain"
            src={makeFormLogo}
            alt="makeForm"
          />
        </Link>
        <Card className="w-full overflow-hidden rounded-3xl border border-white bg-white/90 shadow-[0_24px_70px_-28px_rgba(26,31,54,0.22)] backdrop-blur">
          <CardContent className="p-6 sm:p-9">
            <div className="mb-8">
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-on-surface sm:text-[28px]">
                Welcome back
              </h1>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                Sign in to continue building your forms.
              </p>
            </div>

            <form id="login-form" onSubmit={form.handleSubmit(onSubmit)}>
              <FieldGroup className="gap-5">
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="login-form-email">
                        Email address
                      </FieldLabel>
                      <InputGroup className="rounded-xl border-surface-container-highest bg-white focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/15">
                        <InputGroupInput
                          {...field}
                          id="login-form-email"
                          type="email"
                          autoCapitalize="none"
                          spellCheck={false}
                          aria-invalid={fieldState.invalid}
                          placeholder="you@example.com"
                          autoComplete="email"
                        />
                        <InputGroupAddon className="border-l-0 text-on-surface-variant">
                          <Mail aria-hidden="true" className="size-4" />
                        </InputGroupAddon>
                      </InputGroup>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="password"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="login-form-password">
                        Password
                      </FieldLabel>
                      <InputGroup className="rounded-xl border-surface-container-highest bg-white focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/15">
                        <InputGroupInput
                          type={viewPassword ? "text" : "password"}
                          {...field}
                          id="login-form-password"
                          aria-invalid={fieldState.invalid}
                          placeholder="Enter your password"
                          autoComplete="current-password"
                        />
                        <InputGroupAddon>
                          <button
                            type="button"
                            className="rounded p-1 text-on-surface-variant focus-visible:outline-2 focus-visible:outline-primary-container"
                            aria-label={
                              viewPassword ? "Hide password" : "Show password"
                            }
                            aria-pressed={viewPassword}
                            onClick={() =>
                              setViewPassword((visible) => !visible)
                            }
                          >
                            {viewPassword ? (
                              <EyeOff aria-hidden="true" className="size-4" />
                            ) : (
                              <Eye aria-hidden="true" className="size-4" />
                            )}
                          </button>
                        </InputGroupAddon>
                      </InputGroup>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <div className="-mt-1 flex justify-end">
                  <Link
                    to="/forgot-password"
                    className="text-sm font-medium text-primary hover:text-primary-container hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <Button
                  className="h-12 w-full rounded-xl bg-primary text-white shadow-[0_8px_20px_-8px_rgba(53,37,205,0.65)] hover:bg-primary-container disabled:opacity-60"
                  type="submit"
                  disabled={isPending}
                >
                  {isPending ? "Signing in..." : "Sign in"}
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
        <p className="mt-7 text-center text-sm text-on-surface-variant">
          New to makeForm?{" "}
          <Link
            to="/create-account"
            className="font-semibold text-primary hover:text-primary-container hover:underline"
          >
            Create an account
          </Link>
        </p>
      </main>
    </div>
  );
}
