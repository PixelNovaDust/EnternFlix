"use client";

import { useMemo, useState } from "react";
import { twMerge } from "tailwind-merge";
import { useDropdown } from "@/hooks/ui/useDropdown";
import {
  PERSON_SORT_GROUPS,
  type PersonListSort,
} from "@/constants/personSearchSort";

interface PersonSortDropdownProps {
  sort: PersonListSort;
  onSortFieldChange: (sort: PersonListSort) => void;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

function DropdownChevron() {
  return (
    <span
      className="inline-block h-0 w-0 border-l-[4px] border-r-[4px] border-t-[5px] border-l-transparent border-r-transparent border-t-current"
      aria-hidden="true"
    />
  );
}

export default function PersonSortDropdown({
  sort,
  onSortFieldChange,
  isOpen: externalIsOpen,
  onOpenChange,
}: PersonSortDropdownProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const listboxId = "person-sort-dropdown";

  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const handleToggleOpen = () => {
    if (onOpenChange) {
      onOpenChange(!isOpen);
    } else {
      setInternalIsOpen((current) => !current);
    }
  };

  const handleCloseDropdown = () => {
    if (onOpenChange) {
      onOpenChange(false);
    } else {
      setInternalIsOpen(false);
    }
  };

  const { dropdownRef } = useDropdown(isOpen, handleCloseDropdown);

  const selectedLabel = useMemo(() => {
    return (
      PERSON_SORT_GROUPS.find((group) => group.sort === sort)?.label ?? "Name"
    );
  }, [sort]);

  return (
    <div
      className="relative inline-block min-w-[120px] max-w-[90vw]"
      ref={dropdownRef}
    >
      <button
        type="button"
        onClick={handleToggleOpen}
        className="inline-flex w-full min-w-[120px] items-center justify-between gap-2 border border-white/70 bg-black/65 px-2.5 py-1.5 text-white font-medium text-[12px] md:text-[13px] leading-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
        aria-label={`Sort pornstars by ${selectedLabel}`}
        aria-expanded={isOpen ? "true" : "false"}
        aria-haspopup="listbox"
        aria-controls={listboxId}
      >
        <span className="whitespace-nowrap">{selectedLabel}</span>
        <DropdownChevron />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Sort pornstars"
          className="absolute right-0 top-full -mt-px w-auto min-w-full max-w-[90vw] rounded-[2px] border border-zinc-700 bg-black/95 px-2 py-1 shadow-xl z-30"
        >
          <div className="grid grid-cols-1 gap-y-0">
            {PERSON_SORT_GROUPS.map((group) => {
              const isActiveGroup = sort === group.sort;

              return (
                <button
                  key={group.sort}
                  type="button"
                  role="option"
                  aria-selected={isActiveGroup ? "true" : "false"}
                  onClick={() => {
                    onSortFieldChange(group.sort);
                    handleCloseDropdown();
                  }}
                  className={twMerge(
                    "w-full text-left px-2 py-0.5 text-[12px] md:text-[13px] leading-5 transition-colors focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0",
                    isActiveGroup
                      ? "text-white"
                      : "text-white/90 hover:text-white hover:underline hover:underline-offset-4",
                  )}
                >
                  {group.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}