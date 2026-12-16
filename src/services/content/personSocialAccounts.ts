import type { Person } from "@/types/movie";
import type { SocialAccount } from "@/types/social";

export type PersonSocialPresenceEntry = NonNullable<
  Person["socialPresence"]
>[number] & {
  platform?: string;
};

/** Coerce API/list variants into link-ready social accounts. */
export function socialAccountsFromPerson(
  person?: { socialPresence?: PersonSocialPresenceEntry[] | null },
): SocialAccount[] {
  if (!person?.socialPresence?.length) return [];

  return person.socialPresence.flatMap((account) => {
    const platformSlug = (account.platformSlug ?? account.platform ?? "")
      .trim()
      .toLowerCase();
    const username = (account.username ?? "").trim();
    if (!platformSlug || !username) return [];

    return [
      {
        platformId:
          account.platformId != null ? String(account.platformId) : undefined,
        platformSlug,
        username,
        verified: account.verified,
        available: account.available,
      },
    ];
  });
}

export function normalizePersonSocialPresence(
  entries: PersonSocialPresenceEntry[] | undefined,
): Person["socialPresence"] {
  if (!entries?.length) return undefined;

  const normalized = entries
    .map((entry) => {
      const platformSlug = (entry.platformSlug ?? entry.platform ?? "")
        .trim()
        .toLowerCase();
      const username = (entry.username ?? "").trim();
      if (!platformSlug || !username) return null;

      return {
        platformId: entry.platformId,
        platformSlug,
        username,
        verified: Boolean(entry.verified),
        available: entry.available !== false,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return normalized.length > 0 ? normalized : undefined;
}