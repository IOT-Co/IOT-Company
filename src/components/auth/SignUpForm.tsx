"use client";

import { PasswordInput } from "@/components/auth/PasswordInput";
import { RolePicker } from "@/components/auth/RolePicker";
import {
  authFieldDenseClass,
  authLabelDenseClass,
} from "@/components/auth/authFieldStyles";
import { Button } from "@/components/ui/Button";
import {
  passwordStrengthLabel,
  passwordStrengthScore,
} from "@/lib/auth/passwordStrength";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const ROLES = [
  { id: "owner", label: "Owner / Executive", shortLabel: "Owner" },
  { id: "engineer", label: "Engineer", shortLabel: "Engineer" },
  { id: "viewer", label: "Viewer", shortLabel: "Viewer" },
  { id: "admin", label: "Program admin", shortLabel: "Admin" },
] as const;

export function SignUpForm() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [role, setRole] = useState<string>(ROLES[0].id);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [debouncedPassword, setDebouncedPassword] = useState("");

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedPassword(password), 200);
    return () => window.clearTimeout(t);
  }, [password]);

  const strengthScore = passwordStrengthScore(debouncedPassword);
  const strengthText = passwordStrengthLabel(strengthScore);

  const confirmTouched = confirm.length > 0;
  const confirmMatch = password === confirm;
  const confirmHintId = "signup-confirm-hint";
  const minHintId = "signup-password-minhint";
  const strengthLiveId = "signup-password-strength-live";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      queueMicrotask(() => confirmRef.current?.focus());
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      queueMicrotask(() => passwordRef.current?.focus());
      return;
    }
    setPending(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          name: name.trim() || undefined,
          company: company.trim() || undefined,
          role: role || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Registration failed.");
        setPending(false);
        queueMicrotask(() => emailRef.current?.focus());
        return;
      }
      const sign = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
        callbackUrl: "/dashboard",
      });
      if (sign == null || sign.error || !sign.ok) {
        setError("Account created. Please sign in.");
        setPending(false);
        router.push("/sign-in");
        return;
      }
      window.location.assign("/dashboard/welcome?new=1");
    } catch {
      setError("Something went wrong. Please try again.");
      setPending(false);
      queueMicrotask(() => emailRef.current?.focus());
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-2.5"
      aria-busy={pending}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="signup-name" className={authLabelDenseClass}>
            Name
          </label>
          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={pending}
            className={authFieldDenseClass}
          />
        </div>
        <div>
          <label htmlFor="signup-company" className={authLabelDenseClass}>
            Company
          </label>
          <input
            id="signup-company"
            name="company"
            type="text"
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            disabled={pending}
            className={authFieldDenseClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="signup-email" className={authLabelDenseClass}>
          Email
        </label>
        <input
          ref={emailRef}
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={pending}
          className={authFieldDenseClass}
        />
      </div>
      <RolePicker
        name="signup-role"
        groupLabel="Role"
        options={ROLES}
        value={role}
        onChange={setRole}
        disabled={pending}
        compact
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <PasswordInput
            ref={passwordRef}
            dense
            label="Password"
            inputId="signup-password"
            name="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={pending}
            aria-describedby={`${minHintId} ${strengthLiveId}`}
          />
        </div>
        <div>
          <PasswordInput
            ref={confirmRef}
            dense
            label="Confirm"
            inputId="signup-confirm"
            name="confirm"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={pending}
            aria-describedby={confirmTouched ? confirmHintId : undefined}
            aria-invalid={confirmTouched ? !confirmMatch : undefined}
          />
          {confirmTouched ? (
            <p
              id={confirmHintId}
              className={`mt-1 text-[11px] ${
                confirmMatch ? "text-success" : "text-danger"
              }`}
            >
              {confirmMatch ? "Match" : "No match"}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <span id={minHintId} className="sr-only">
          Minimum 8 characters required.
        </span>
        <div className="flex max-w-[7rem] flex-1 gap-0.5" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1 min-w-[14px] flex-1 rounded-full transition-colors duration-200 ${
                i < strengthScore ? "bg-[#2563eb]" : "bg-[#0f172a]/12"
              }`}
            />
          ))}
        </div>
        <p
          id={strengthLiveId}
          className="text-[11px] text-[#0f172a]/50"
          aria-live="polite"
        >
          8+ chars · {strengthText}
        </p>
      </div>
      {error ? (
        <p
          className="rounded-xl border border-red-200/90 bg-red-50/95 px-3.5 py-2.5 text-sm text-red-800 shadow-sm"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <div className="!mt-3 border-t border-[#0f172a]/[0.06] pt-3">
        <Button
          type="submit"
          variant="primary"
          disabled={pending}
          className="w-full min-w-0 !border-0 !bg-[#2563eb] !text-white !shadow-[0_4px_16px_-2px_rgba(37,99,235,0.35)] hover:!bg-[#1d4ed8] hover:!shadow-[0_6px_22px_-2px_rgba(37,99,235,0.45)]"
        >
          {pending ? (
            <span className="inline-flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
              Creating account…
            </span>
          ) : (
            "Create account"
          )}
        </Button>
      </div>
    </form>
  );
}
