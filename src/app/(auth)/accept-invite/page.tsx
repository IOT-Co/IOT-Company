import type { Metadata } from "next";
import { AcceptInviteForm } from "./AcceptInviteForm";

export const metadata: Metadata = {
  title: "Accept invitation — EnviroWatch",
  description: "Accept your invitation and create a EnviroWatch account.",
};

export default function AcceptInvitePage() {
  return <AcceptInviteForm />;
}
