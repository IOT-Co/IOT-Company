import type { Metadata } from "next";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password — EnviroWatch",
  description: "Request a password reset link for your EnviroWatch account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
