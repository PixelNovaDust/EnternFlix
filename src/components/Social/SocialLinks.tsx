"use client";

import Image from "next/image";
import { useSocialPlatform } from "@/hooks/api/useSocialPlatform";
import type { SocialAccount, SocialPlatform } from "@/types/social";

interface SocialLinksProps {
  accounts: SocialAccount[];
  className?: string;
}

function getPlatformIcon(platform: SocialPlatform): string | null {
  if (platform.logo) {
    if (/^(data:|https?:\/\/)/.test(platform.logo)) return platform.logo;
    return `data:image/png;base64,${platform.logo}`;
  }
  if (platform.svg) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(platform.svg)}`;
  }
  return null;
}

function buildProfileUrl(baseUrl: string, username: string): string | null {
  try {
    const url = new URL(baseUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;

    const cleanUsername = username.trim().replace(/^@+/, "");
    if (!cleanUsername) return null;

    const basePath = url.pathname.replace(/\/+$/, "");
    url.pathname = `${basePath}/${encodeURIComponent(cleanUsername)}`;
    return url.toString();
  } catch {
    return null;
  }
}

function SocialPlatformLink({ account }: { account: SocialAccount }) {
  const { data: platform, isLoading } = useSocialPlatform(
    account.platformId ?? "",
  );

  if (isLoading) {
    return (
      <span className="h-12 w-12 rounded-full bg-zinc-700" aria-hidden="true" />
    );
  }

  if (!platform) return null;

  const href = buildProfileUrl(platform.baseUrl, account.username);
  if (!href) return null;

  const icon = getPlatformIcon(platform);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-transparent p-2 hover:bg-gray-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
      aria-label={`Open ${platform.name} profile for ${account.username}`}
      title={`${platform.name}: @${account.username.replace(/^@+/, "")}`}
    >
      {icon ? (
        <Image
          src={icon}
          alt=""
          width={32}
          height={32}
          unoptimized
          className={`h-8 w-8 object-contain ${
            account.platformSlug === "x" ? "invert opacity-80" : ""
          }`}
        />
      ) : (
        <span className="text-lg font-semibold text-gray-400">
          {platform.name.charAt(0).toUpperCase()}
        </span>
      )}
    </a>
  );
}

export default function SocialLinks({
  accounts,
  className = "",
}: SocialLinksProps) {
  const availableAccounts = accounts.filter(
    (account) =>
      account.available !== false &&
      !!account.platformId &&
      account.platformSlug.trim().length > 0 &&
      account.username.trim().length > 0,
  );

  if (availableAccounts.length === 0) return null;

  return (
    <section
      className={`flex justify-end ${className}`.trim()}
      aria-label="Social profiles"
    >
      <div className="flex flex-wrap justify-end gap-3">
        {availableAccounts.map((account) => (
          <SocialPlatformLink
            key={`${account.platformSlug}-${account.username}`}
            account={account}
          />
        ))}
      </div>
    </section>
  );
}

export { buildProfileUrl, getPlatformIcon };
