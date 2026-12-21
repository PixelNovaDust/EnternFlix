"use client";

import Image from "next/image";
import { useSocialPlatform } from "@/hooks/api/useSocialPlatform";
import Tooltip from "@/components/UI/Tooltip";
import type { SocialAccount, SocialPlatform } from "@/types/social";

interface SocialLinksProps {
  accounts: SocialAccount[];
  className?: string;
  loading?: boolean;
}

function getPlatformIcon(platform: SocialPlatform): string | null {
  if (platform.logo) {
    if (/^(data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)|https?:\/\/)/i.test(platform.logo)) {
      return platform.logo;
    }
    if (/^data:/i.test(platform.logo)) return null;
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

function formatDisplayUsername(username: string): string {
  const clean = username.trim().replace(/^@+/, "");
  return clean ? `@${clean}` : username.trim();
}

function SocialVerifiedBadge() {
  return (
    <svg
      className="h-3 w-3 shrink-0 text-sky-500"
      fill="currentColor"
      viewBox="-1.7 0 20.4 20.4"
      aria-hidden
    >
      <path d="M16.417 10.283A7.917 7.917 0 1 1 8.5 2.366a7.916 7.916 0 0 1 7.917 7.917zm-4.105-4.498a.791.791 0 0 0-1.082.29l-3.828 6.63-1.733-2.08a.791.791 0 1 0-1.216 1.014l2.459 2.952a.792.792 0 0 0 .608.285.83.83 0 0 0 .068-.003.791.791 0 0 0 .618-.393L12.6 6.866a.791.791 0 0 0-.29-1.081z" />
    </svg>
  );
}

function SocialAccountTooltipLabel({ account }: { account: SocialAccount }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span>{formatDisplayUsername(account.username)}</span>
      {account.verified ? <SocialVerifiedBadge /> : null}
    </span>
  );
}

function SocialPlatformLink({ account }: { account: SocialAccount }) {
  const platformKey =
    account.platformSlug.trim() || account.platformId?.trim() || "";
  const { data: platform, isLoading, isError } = useSocialPlatform(platformKey);
  const displayUsername = formatDisplayUsername(account.username);

  if (isLoading) {
    return (
      <span
        className="h-12 w-12 rounded-full bg-zinc-700 animate-pulse"
        aria-hidden="true"
      />
    );
  }

  if (!platform && isError) {
    return null;
  }

  if (!platform) return null;

  const href = buildProfileUrl(platform.baseUrl, account.username);
  if (!href) return null;

  const icon = getPlatformIcon(platform);

  return (
    <Tooltip
      label={<SocialAccountTooltipLabel account={account} />}
      direction="top"
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-transparent p-2 hover:bg-gray-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
        aria-label={`Open ${platform.name} profile for ${displayUsername}`}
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
    </Tooltip>
  );
}

function SocialLinksSkeleton() {
  return (
    <>
      {[0, 1, 2].map((key) => (
        <span
          key={key}
          className="h-12 w-12 rounded-full bg-zinc-700 animate-pulse"
          aria-hidden
        />
      ))}
    </>
  );
}

export default function SocialLinks({
  accounts,
  className = "",
  loading = false,
}: SocialLinksProps) {
  const availableAccounts = accounts.filter(
    (account) =>
      account.available !== false &&
      account.platformSlug.trim().length > 0 &&
      account.username.trim().length > 0,
  );

  if (!loading && availableAccounts.length === 0) return null;

  return (
    <section
      className={`flex justify-end ${className}`.trim()}
      aria-label="Social profiles"
      aria-busy={loading}
    >
      <div className="flex flex-wrap justify-end gap-3">
        {loading && availableAccounts.length === 0 ? (
          <SocialLinksSkeleton />
        ) : (
          availableAccounts.map((account) => (
            <SocialPlatformLink
              key={`${account.platformSlug}-${account.username}`}
              account={account}
            />
          ))
        )}
      </div>
    </section>
  );
}

export { buildProfileUrl, formatDisplayUsername, getPlatformIcon };