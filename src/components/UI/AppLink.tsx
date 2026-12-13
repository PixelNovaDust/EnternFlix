import Link, { type LinkProps } from "next/link";
import { shouldPrefetchHref } from "@/constants/routing";

type AppLinkProps = LinkProps &
  React.PropsWithChildren<{
    className?: string;
    "aria-current"?: React.AriaAttributes["aria-current"];
  }>;

/**
 * Next.js `Link` with prefetch disabled on heavy routes by default.
 * Pass `prefetch` explicitly to override.
 */
export default function AppLink({
  href,
  prefetch,
  children,
  ...rest
}: AppLinkProps) {
  const hrefForPrefetch =
    typeof href === "string" ? href : (href.pathname ?? "");
  const resolvedPrefetch = prefetch ?? shouldPrefetchHref(hrefForPrefetch);

  return (
    <Link href={href} prefetch={resolvedPrefetch} {...rest}>
      {children}
    </Link>
  );
}