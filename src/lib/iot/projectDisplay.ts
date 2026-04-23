/**
 * Resolves a project label for live API data without using mock catalogs.
 */
export function liveProjectLabel(
  projectId: string,
  displayName?: string | null,
): string {
  const d = displayName?.trim();
  if (d) return d;
  if (/^\d+$/.test(projectId)) return `Project ${projectId}`;
  return projectId;
}
