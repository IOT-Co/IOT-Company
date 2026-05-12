import type { Metadata } from "next";
import { VerifyEmailContent } from "./VerifyEmailContent";

export const metadata: Metadata = {
  title: "Verify email — EnviroWatch",
  description: "Verify your email address to activate your EnviroWatch account.",
};

export default function VerifyEmailPage() {
  return <VerifyEmailContent />;
}
