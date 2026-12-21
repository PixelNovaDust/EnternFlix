"use client";

export interface PickerColumn {
  title: string;
  options: { id: string; label: string }[];
  selectedId: string;
  onSelect: (id: string) => void;
  disabled?: boolean;
}

interface WatchDualColumnPickerProps {
  menuId: string;
  ariaLabel: string;
  columns: [PickerColumn, PickerColumn];
}

function CheckMark({ visible }: { visible: boolean }) {
  return (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
      {visible ? (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path
            fill="currentColor"
            d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
          />
        </svg>
      ) : null}
    </span>
  );
}

function PickerColumnPanel({
  column,
}: {
  column: PickerColumn;
}) {
  const selectedIndex = column.options.findIndex(
    (o) => o.id === column.selectedId,
  );

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <h3 className="px-3 pt-3 pb-2 text-sm font-semibold text-white">
        {column.title}
      </h3>
      <div
        className="max-h-[min(280px,42vh)] overflow-y-auto overscroll-contain px-1 pb-2 scrollbar-thin scrollbar-thumb-white/20"
        role="listbox"
        aria-label={column.title}
      >
        {column.options.map((opt, index) => {
          const selected = opt.id === column.selectedId;
          const showDivider =
            selectedIndex >= 0 &&
            index === selectedIndex + 1 &&
            column.options.length > selectedIndex + 1;

          return (
            <div key={opt.id}>
              <button
                type="button"
                role="option"
                aria-selected={selected}
                disabled={column.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!column.disabled) column.onSelect(opt.id);
                }}
                className={`flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 ${
                  selected ? "text-white" : "text-white/55"
                }`}
              >
                <CheckMark visible={selected} />
                <span className="truncate">{opt.label}</span>
              </button>
              {showDivider ? (
                <div
                  className="mx-2 my-1 border-t border-white/15"
                  role="presentation"
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function WatchDualColumnPicker({
  menuId,
  ariaLabel,
  columns,
}: WatchDualColumnPickerProps) {
  return (
    <div
      id={menuId}
      role="menu"
      tabIndex={-1}
      aria-label={ariaLabel}
      className="flex w-[min(22rem,90vw)] max-w-md rounded-lg bg-zinc-900/95 shadow-2xl sm:w-[26rem]"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key !== "Escape") e.stopPropagation();
      }}
    >
      <PickerColumnPanel column={columns[0]} />
      <div className="w-px shrink-0 bg-white/12" aria-hidden />
      <PickerColumnPanel column={columns[1]} />
    </div>
  );
}