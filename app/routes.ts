import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("dashboard", "./routes/dashboard.tsx"),
  route("templates", "./routes/templates.tsx"),
  route("form-builder", "./routes/formBuilder.tsx"),
  route("live-preview", "./routes/livePreview.tsx"),
  route("form/:adminId/:slug", "./routes/publicForm.tsx", { id: "public-form-scoped" }),
  route("form/:slug", "./routes/publicForm.tsx", { id: "public-form-direct" }),
  route("create-account", "./routes/register.tsx"),
  route("sign-in", "./routes/login.tsx"),
  route("verify-otp", "./routes/otpForm.tsx"),
  route("forgot-password", "./routes/forgotPassword.tsx"),
] satisfies RouteConfig;
