export type OnboardingStep = {
  id: string;
  label: string;
  done: boolean;
};

export type OnboardingStatus = {
  steps: OnboardingStep[];
  percent_complete: number;
  all_done: boolean;
  dismissed: boolean;
};

export async function fetchOnboardingStatus(
  base: string,
  token: string,
): Promise<OnboardingStatus | null> {
  try {
    const res = await fetch(`${base}/api/onboarding/status/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as OnboardingStatus;
  } catch {
    return null;
  }
}

export async function postSeedSample(
  base: string,
  token: string,
): Promise<{ created: boolean; project_id?: number; device_id?: number; plain_api_key?: string | null } | null> {
  try {
    const res = await fetch(`${base}/api/onboarding/seed-sample/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    return (await res.json()) as {
      created: boolean;
      project_id?: number;
      device_id?: number;
      plain_api_key?: string | null;
    };
  } catch {
    return null;
  }
}

export async function patchMeDismissOnboarding(base: string, token: string): Promise<boolean> {
  try {
    const res = await fetch(`${base}/api/auth/me/`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ onboarding_dismissed: true }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
