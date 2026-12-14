/**
 * Server-side check that a Firebase portal session really holds an access code,
 * the same proof the CRM's firestore.rules use (portalSessions/{uid}).
 *
 * No admin credentials: we read through the Firestore REST API with the
 * caller's own ID token, so Firestore's rules decide what it may see.
 *   portalSessions/{uid}   readable only by that uid
 *   accessCodes/{code}     public get (still exists = code not rotated away)
 *   tours/{id}/portal/public   public projection: tour name, family names
 * An anonymous session that never opened a portal with a valid code has no
 * portalSessions record and is refused.
 */
const BASE = "https://firestore.googleapis.com/v1/projects/odisea-tours/databases/(default)/documents/";

type FsValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  nullValue?: null;
  mapValue?: { fields?: Record<string, FsValue> };
  arrayValue?: { values?: FsValue[] };
};

function val(v: FsValue | undefined): string | null {
  if (!v) return null;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return String(v.integerValue);
  if (v.doubleValue !== undefined) return String(v.doubleValue);
  return null;
}

async function getDoc(path: string, idToken?: string): Promise<Record<string, FsValue> | null> {
  const res = await fetch(BASE + path, {
    headers: idToken ? { Authorization: "Bearer " + idToken } : {},
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { fields?: Record<string, FsValue> };
  return json.fields || {};
}

export type PortalSession = { tourId: string; kind: "family" | "tour" | "guide"; familyId: string | null; tourName: string; familyName: string | null };

export async function verifyPortalSession(uid: string, idToken: string, tourId: string): Promise<PortalSession | null> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid) || !/^[A-Za-z0-9_-]{1,64}$/.test(tourId)) return null;
  const s = await getDoc("portalSessions/" + uid, idToken);
  if (!s) return null;
  const code = val(s.code);
  const sTour = val(s.tourId);
  const kind = val(s.kind) || "tour";
  const familyId = val(s.familyId);
  if (!code || sTour !== tourId || !["family", "tour", "guide"].includes(kind)) return null;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(code)) return null;

  // The code must still exist and still point at this tour (a rotated code is gone).
  const c = await getDoc("accessCodes/" + encodeURIComponent(code));
  if (!c || val(c.tourId) !== tourId) return null;
  if ((val(c.familyId) ?? null) !== (familyId ?? null)) return null;

  // Names come from the CRM's public projection, not from the caller.
  const pub = await getDoc("tours/" + encodeURIComponent(tourId) + "/portal/public");
  const tourName = (pub && val(pub.tourName)) || "a tour";
  let familyName: string | null = null;
  if (pub && familyId) {
    for (const f of pub.individualClients?.arrayValue?.values || []) {
      const fields = f.mapValue?.fields || {};
      if (val(fields.id) === familyId) { familyName = val(fields.name); break; }
    }
  }
  return { tourId, kind: kind as PortalSession["kind"], familyId, tourName, familyName };
}
