/** 0–4 score for UI meter (higher is stronger). */
export function passwordStrengthScore(password: string): number {
  if (password.length === 0) return 0;
  let s = 0;
  if (password.length >= 8) s += 1;
  if (/[a-z]/.test(password)) s += 1;
  if (/[A-Z]/.test(password)) s += 1;
  if (/[0-9]/.test(password) || /[^a-zA-Z0-9\s]/.test(password)) s += 1;
  return Math.min(4, s);
}

export function passwordStrengthLabel(score: number): string {
  const labels = ["Enter a password", "Weak", "Fair", "Good", "Strong"];
  return labels[score] ?? "Weak";
}
