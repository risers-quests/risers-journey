/**
 * Staff signed in on this device (the site's staff sign-in on /staff/,
 * which saves "rj-staff-name"). Reports show the staff part only then.
 */
export function staffSignedIn(): boolean {
  try {
    return !!localStorage.getItem("rj-staff-name");
  } catch {
    return false;
  }
}

/**
 * A Riser's parents signed in (the parents' sign-in sets "rj-parent"):
 * they read their child's reports, but don't start Skill Checks.
 */
export function parentSignedIn(): boolean {
  try {
    return localStorage.getItem("rj-parent") === "1";
  } catch {
    return false;
  }
}
