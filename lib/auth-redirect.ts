const FALLBACK_PATH = "/dashboard";
export const SIGN_IN_FALLBACK_PATH = "/dashboard/search";
export const RETURN_PATH_HEADER = "x-threddiq-pathname";

/**
 * Return a safe internal redirect target from an untrusted `next` query value.
 * Rejects absolute URLs, protocol-relative URLs, API routes, and auth loops.
 */
export function getSafeNextPath(
  value: string | null | undefined,
  fallback: string = FALLBACK_PATH,
): string {
  if (!value) return fallback;

  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return fallback;

  const pathname = trimmed.split(/[?#]/, 1)[0];
  if (
    pathname === "/sign-in" ||
    pathname === "/sign-up" ||
    pathname.startsWith("/api/")
  ) {
    return fallback;
  }

  return trimmed;
}

/** Build a safe sign-in URL that returns the user to the requested page. */
export function buildSignInRedirectPath(currentPath: string): string {
  const safeNext = getSafeNextPath(currentPath, "");
  if (!safeNext) return "/sign-in";
  return `/sign-in?next=${encodeURIComponent(safeNext)}`;
}

export function buildSignInRedirectPathFromHeaders(headers: {
  get(name: string): string | null;
}): string {
  return buildSignInRedirectPath(headers.get(RETURN_PATH_HEADER) ?? "");
}

/** Build a link that carries a safe `next` value when present. */
export function withNextParam(path: string, rawNext: string | null): string {
  if (!rawNext) return path;
  const safeNext = getSafeNextPath(rawNext, "");
  if (!safeNext) return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}next=${encodeURIComponent(safeNext)}`;
}
