import { WelcomeClient } from "./WelcomeClient";
import { Suspense } from "react";

export default function WelcomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl py-12 text-sm text-muted">
          Loading welcome…
        </div>
      }
    >
      <WelcomeClient />
    </Suspense>
  );
}
