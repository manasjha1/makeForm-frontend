import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "~/src/components/ui/button";
import AuthLayout from "~/src/components/AuthLayout";
import {
  Field,
  FieldDescription,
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
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useRegisterAccount } from "~/src/hooks/mutation";

const formSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(50, "Name must be at most 50 characters."),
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
  return [
    { title: "Create Account | makeForm" },
    {
      name: "description",
      content: "Create your makeForm account and verify your email.",
    },
  ];
}

export default function Register() {
  const { mutate: registerAccount, isPending } = useRegisterAccount();
  const [viewPassword, setViewPassword] = useState(false);
  const navigate = useNavigate();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    registerAccount(
      {
        register: {
          name: data.name,
          email: data.email,
          password: data.password,
        },
      },
      {
        onSuccess: (response: any) => {
          const resData = response?.data || response;
          localStorage.setItem("pending_verification_email", data.email);
          if (resData?.user) {
            localStorage.setItem("user", JSON.stringify(resData.user));
          }
          toast.success(
            resData?.message || "Verification code sent to your email!",
          );
          navigate("/verify-otp", {
            state: {
              email: data.email,
              name: data.name,
            },
          });
        },
        onError: (err: any) => {
          toast.error(err?.message || "Registration failed. Please try again.");
        },
      },
    );
  };

  return (
    <>
      <Toaster position="top-center" />
      <AuthLayout
        eyebrow="Get started"
        title="Create your account"
        description="Just a few details to get your forms up and running."
        footer={
          <>
            Already have an account?{" "}
            <Link
              to="/sign-in"
              className="font-semibold text-primary hover:text-primary-container hover:underline"
            >
              Sign in
            </Link>
          </>
        }
      >
        <form
          id="register-form"
          className="space-y-5"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup className="gap-4">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-form-name">Full name</FieldLabel>
                  <InputGroup className="rounded-xl border-surface-container-highest bg-surface-container-low/60 dark:bg-surface-container-high focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/15">
                    <InputGroupAddon className="border-l-0 border-r border-input text-on-surface-variant">
                      <User aria-hidden="true" className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      {...field}
                      id="register-form-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. Jordan Lee"
                      autoComplete="name"
                    />
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-form-email">
                    Email address
                  </FieldLabel>
                  <InputGroup className="rounded-xl border-surface-container-highest bg-surface-container-low/60 dark:bg-surface-container-high focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/15">
                    <InputGroupAddon className="border-l-0 border-r border-input text-on-surface-variant">
                      <Mail aria-hidden="true" className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      {...field}
                      id="register-form-email"
                      aria-invalid={fieldState.invalid}
                      placeholder="you@example.com"
                      type="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                    />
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
                  <FieldLabel htmlFor="register-form-password">
                    Password
                  </FieldLabel>
                  <InputGroup className="rounded-xl border-surface-container-highest bg-surface-container-low/60 dark:bg-surface-container-high focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/15">
                    <InputGroupAddon className="border-l-0 border-r border-input text-on-surface-variant">
                      <Lock aria-hidden="true" className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      type={viewPassword ? "text" : "password"}
                      {...field}
                      id="register-form-password"
                      aria-invalid={fieldState.invalid}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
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
                  <FieldDescription>
                    Use 6-50 characters. We'll email you a verification code.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <Button
            className="h-12 w-full rounded-xl bg-primary text-white shadow-[0_8px_20px_-8px_rgba(53,37,205,0.55)] hover:bg-primary-container disabled:opacity-60"
            type="submit"
            disabled={isPending}
          >
            {isPending ? "Sending verification code..." : "Create account"}
          </Button>

          <p className="text-center text-sm text-on-surface-variant">
            Already have a verification code?{" "}
            <Link
              to="/verify-otp"
              className="font-semibold text-primary hover:text-primary-container hover:underline"
            >
              Verify email
            </Link>
          </p>
        </form>
      </AuthLayout>
    </>
  );
}
