import type { Metadata } from "next";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password — EnviroWatch",
  description: "Set a new password for your EnviroWatch account.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
