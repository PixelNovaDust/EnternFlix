"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";

/** Shared with sort/filter controls (`PersonSortDropdown`, `SortDropdown`). */
export const TEXT_FIELD_SHELL_CLASS =
  "rounded-[2px] border border-white/70 bg-black/65";

export const TEXT_FIELD_INPUT_CLASS =
  "min-w-0 flex-1 bg-transparent text-white text-[12px] md:text-[13px] leading-snug placeholder:text-zinc-400 focus:outline-none focus:ring-0";

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  className?: string;
  inputClassName?: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    {
      className,
      inputClassName,
      startAdornment,
      endAdornment,
      disabled,
      ...rest
    },
    ref,
  ) {
    return (
      <div
        className={twMerge(
          TEXT_FIELD_SHELL_CLASS,
          "flex items-stretch transition-colors focus-within:border-white/90",
          disabled && "opacity-50",
          className,
        )}
      >
        {startAdornment ? (
          <span className="flex shrink-0 items-center pl-2.5 text-zinc-400">
            {startAdornment}
          </span>
        ) : null}
        <input
          ref={ref}
          disabled={disabled}
          className={twMerge(
            TEXT_FIELD_INPUT_CLASS,
            startAdornment ? "pl-1.5" : "pl-2.5",
            endAdornment ? "pr-1.5" : "pr-2.5",
            "py-1.5",
            inputClassName,
          )}
          {...rest}
        />
        {endAdornment ? (
          <div className="flex shrink-0 items-stretch">{endAdornment}</div>
        ) : null}
      </div>
    );
  },
);

export default TextField;