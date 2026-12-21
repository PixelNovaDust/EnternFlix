"use client";

import {
  forwardRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type MouseEvent,
} from "react";
import { twMerge } from "tailwind-merge";
import TextField, {
  TEXT_FIELD_INPUT_CLASS,
  TEXT_FIELD_SHELL_CLASS,
} from "@/components/UI/TextField";

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      aria-hidden
      className={className}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-1.38 7.03a9 9 0 1 1 1.41-1.41l5.68 5.67-1.42 1.42z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ClearIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
      className={className}
    >
      <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

export interface SearchFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  className?: string;
  inputClassName?: string;
  onSearchClick?: () => void;
  searchButtonLabel?: string;
  showClearButton?: boolean;
  /** When set, the search submit control stays disabled until the trimmed value is long enough. */
  minSearchLength?: number;
}

const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  function SearchField(
    {
      className,
      inputClassName,
      onSearchClick,
      searchButtonLabel = "Search",
      showClearButton = true,
      minSearchLength,
      value,
      onChange,
      ...rest
    },
    ref,
  ) {
    const hasValue =
      typeof value === "string"
        ? value.length > 0
        : value != null && String(value).length > 0;
    const trimmedLength =
      typeof value === "string"
        ? value.trim().length
        : String(value ?? "").trim().length;
    const canSubmitSearch =
      minSearchLength == null || trimmedLength >= minSearchLength;

    const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      if (!onChange) return;
      onChange({
        target: { value: "" },
        currentTarget: { value: "" },
      } as ChangeEvent<HTMLInputElement>);
      requestAnimationFrame(() => {
        if (typeof ref === "function") return;
        ref?.current?.focus();
      });
    };

    return (
      <TextField
        ref={ref}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={onChange}
        className={twMerge(
          "gap-0 border border-white/25 py-0 pl-0 pr-0 focus-within:!border-white/45",
          className,
        )}
        inputClassName={twMerge(
          "py-2 pl-2.5 pr-0.5 text-sm md:text-[14px] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
          inputClassName,
        )}
        endAdornment={
          <div className="flex items-stretch">
            {showClearButton && hasValue ? (
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center px-1.5 text-zinc-400 transition-colors hover:text-white focus:outline-none focus-visible:text-white"
                aria-label="Clear search"
              >
                <ClearIcon />
              </button>
            ) : null}
            <button
              type="submit"
              disabled={!canSubmitSearch}
              onClick={onSearchClick}
              className="flex items-center px-2 py-2 text-zinc-400 transition-colors hover:text-white focus:outline-none focus-visible:text-white disabled:pointer-events-none disabled:opacity-40 md:px-2.5"
              aria-label={searchButtonLabel}
              aria-disabled={!canSubmitSearch}
            >
              <SearchIcon className="h-4 w-4 md:h-[17px] md:w-[17px]" />
            </button>
          </div>
        }
        {...rest}
      />
    );
  },
);

export { TEXT_FIELD_SHELL_CLASS, TEXT_FIELD_INPUT_CLASS, SearchIcon };
export default SearchField;