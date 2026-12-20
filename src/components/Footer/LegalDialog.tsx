"use client";

import BaseDialog from "@/components/UI/BaseDialog";
import { DynamicDialogHeader as DialogHeader } from "@/utils/dynamicImports";
import {
  legalDocuments,
  type LegalDocumentId,
} from "@/constants/legalContent";

interface LegalDialogProps {
  documentId: LegalDocumentId;
  isOpen: boolean;
  onClose: () => void;
}

export default function LegalDialog({
  documentId,
  isOpen,
  onClose,
}: LegalDialogProps) {
  const doc = legalDocuments[documentId];

  return (
    <BaseDialog
      isOpen={isOpen}
      onClose={onClose}
      zIndex={10050}
      ariaLabel={doc.title}
      contentAlignment="start"
      className="w-[98vw] sm:w-[96vw] md:w-[94vw] lg:w-[88vw] max-w-3xl relative my-auto"
    >
      {({ handleClose }) => (
        <div className="relative flex flex-col">
          <DialogHeader
            title={doc.title}
            onClose={handleClose}
            variant="default"
          />
          <article className="px-6 sm:px-10 md:px-12 pb-10 text-zinc-300 text-sm sm:text-base leading-relaxed">
            <p className="text-zinc-400 text-xs sm:text-sm mb-1">
              Last updated: {doc.lastUpdated}
            </p>
            <p className="text-zinc-200 mb-8">{doc.summary}</p>
            <div className="space-y-8">
              {doc.sections.map((section) => (
                <section key={section.heading}>
                  <h3 className="text-white font-semibold text-base sm:text-lg mb-3">
                    {section.heading}
                  </h3>
                  {section.paragraphs.map((paragraph, index) => (
                    <p
                      key={`${section.heading}-${index}`}
                      className={index > 0 ? "mt-3" : undefined}
                    >
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </article>
        </div>
      )}
    </BaseDialog>
  );
}