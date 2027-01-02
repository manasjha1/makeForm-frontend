import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "~/src/components/ui/button";
import AuthLayout from "~/src/components/AuthLayout";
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
    <>
      <Toaster position="top-center" />
      <AuthLayout
        eyebrow="Welcome back"
        title="Sign in"
        description="Pick up where you left off and keep building."
        footer={
          <>
            New to makeForm?{" "}
            <Link
              to="/create-account"
              className="font-semibold text-primary hover:text-primary-container hover:underline"
            >
              Create an account
            </Link>
          </>
        }
      >
        <form
          id="login-form"
          className="space-y-5"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup className="gap-5">
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="login-form-email">
                    Email address
                  </FieldLabel>
                  <InputGroup className="rounded-xl border-surface-container-highest bg-surface-container-low/60 dark:bg-surface-container-high focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/15">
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
                  <InputGroup className="rounded-xl border-surface-container-highest bg-surface-container-low/60 dark:bg-surface-container-high focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/15">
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
              className="h-12 w-full rounded-xl bg-primary text-white shadow-[0_8px_20px_-8px_rgba(53,37,205,0.55)] hover:bg-primary-container disabled:opacity-60"
              type="submit"
              disabled={isPending}
            >
              {isPending ? "Signing in..." : "Sign in"}
            </Button>
          </FieldGroup>
        </form>
      </AuthLayout>
    </>
  );
}
