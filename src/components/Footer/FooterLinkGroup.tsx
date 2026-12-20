"use client";

import { useState } from "react";
import AppLink from "@/components/UI/AppLink";
import LegalDialog from "@/components/Footer/LegalDialog";
import type { FooterLink, FooterLinkGroupProps } from "@/types/components";
import type { LegalDocumentId } from "@/constants/legalContent";

function isLegalLink(link: FooterLink): link is { label: string; legalId: LegalDocumentId } {
  return "legalId" in link;
}

const linkClassName = "hover:text-white transition text-xs sm:text-sm text-left";

export default function FooterLinkGroup({
  title,
  links,
}: FooterLinkGroupProps) {
  const [legalDocumentId, setLegalDocumentId] =
    useState<LegalDocumentId | null>(null);

  return (
    <div>
      <h3 className="text-white font-medium mb-3 sm:mb-4 text-sm sm:text-base">
        {title}
      </h3>
      <ul className="space-y-1.5 sm:space-y-2">
        {links.map((link) => (
          <li key={link.label}>
            {isLegalLink(link) ? (
              <button
                type="button"
                className={linkClassName}
                onClick={() => setLegalDocumentId(link.legalId)}
              >
                {link.label}
              </button>
            ) : link.isEmail ? (
              <a
                href={link.href}
                className={linkClassName}
                target={link.openInNewTab ? "_blank" : undefined}
                rel={link.openInNewTab ? "noopener noreferrer" : undefined}
              >
                {link.label}
              </a>
            ) : (
              <AppLink href={link.href} className={linkClassName}>
                {link.label}
              </AppLink>
            )}
          </li>
        ))}
      </ul>
      {legalDocumentId ? (
        <LegalDialog
          documentId={legalDocumentId}
          isOpen={legalDocumentId !== null}
          onClose={() => setLegalDocumentId(null)}
        />
      ) : null}
    </div>
  );
}