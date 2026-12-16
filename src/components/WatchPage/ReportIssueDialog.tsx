"use client";

import { useState } from "react";
import BaseDialog from "@/components/UI/BaseDialog";
import ActionButton from "@/components/Button/ActionButton";

interface ReportIssueDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (issueType: string) => void;
  isFullscreen?: boolean;
}

const ISSUE_OPTIONS = [
  {
    value: "Video Error",
    description: "The stream is broken, buffering, or not playing correctly.",
  },
  {
    value: "Video Not Found",
    description: "The selected title could not be loaded.",
  },
  {
    value: "UX issue",
    description: "Something in the player experience feels confusing or wrong.",
  },
  {
    value: "Any other",
    description: "Any other playback-related issue.",
  },
] as const;

export default function ReportIssueDialog({
  isOpen,
  onClose,
  onSubmit,
  isFullscreen = false,
}: ReportIssueDialogProps) {
  const [selectedIssue, setSelectedIssue] = useState<string>("");

  const handleSubmit = () => {
    if (!selectedIssue) return;
    onSubmit(selectedIssue);
    setSelectedIssue("");
  };

  return (
    <BaseDialog
      isOpen={isOpen}
      onClose={() => {
        setSelectedIssue("");
        onClose();
      }}
      zIndex={11000}
      ariaLabel="Report playback issue"
      className="flex max-h-[min(92vh,36rem)] w-[min(94vw,40rem)] max-w-[40rem] flex-col overflow-hidden sm:max-h-[min(88vh,36rem)]"
      overlayClassName={isFullscreen ? "force-landscape" : ""}
      contentAlignment={isFullscreen ? "start" : "center"}
    >
      {({ handleClose }) => (
        <div className="flex max-h-[inherit] min-h-0 flex-col bg-zinc-800/95 text-white">
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4">
            <h2 className="text-base font-semibold leading-snug sm:text-lg md:text-xl">
              What&apos;s the issue?
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="shrink-0 rounded-full p-1 text-zinc-400 transition-colors hover:text-zinc-200"
              aria-label="Close report dialog"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 sm:h-6 sm:w-6"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                <path
                  d="M6 18L18 6M6 6l12 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2 sm:px-4 sm:py-3">
            <div className="space-y-1">
              {ISSUE_OPTIONS.map((option) => {
                const isSelected = selectedIssue === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSelectedIssue(option.value)}
                    className={`w-full rounded-md px-2.5 py-2 text-left transition-colors sm:px-3 sm:py-2.5 ${
                      isSelected
                        ? "bg-zinc-700 ring-1 ring-zinc-500"
                        : "bg-transparent hover:bg-zinc-700/40 active:bg-zinc-700/50"
                    }`}
                  >
                    <p className="text-sm font-semibold sm:text-base md:text-lg">
                      {option.value}
                    </p>
                    <p className="mt-0.5 text-[0.7rem] leading-snug text-zinc-300 sm:text-xs md:text-sm">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedIssue && (
            <div className="flex shrink-0 justify-end border-t border-white/10 px-3 py-2.5 sm:px-6 sm:py-4">
              <ActionButton
                variant="primary"
                label="Submit"
                ariaLabel="Submit selected issue"
                onClick={handleSubmit}
                className="!px-4 !py-1.5 !text-xs sm:!px-5 sm:!py-2 sm:!text-sm"
              />
            </div>
          )}
        </div>
      )}
    </BaseDialog>
  );
}