"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  useVirtualizer,
  useWindowVirtualizer,
} from "@tanstack/react-virtual";
import {
  type GridColumnPreset,
  estimateGridRowHeightPx,
} from "@/lib/grid/effectiveGridColumns";
import { useEffectiveGridColumns } from "@/hooks/ui/useEffectiveGridColumns";

const VIRTUALIZE_MIN_ITEMS = 24;
const ROW_OVERSCAN = 3;

const LOAD_MORE_SENTINEL_PX = 96;

function rowGapClassForPreset(preset: GridColumnPreset): string {
  return preset === "person"
    ? "pb-3 sm:pb-3.5 md:pb-4"
    : "pb-3 sm:pb-4 lg:pb-5";
}

type VirtualizedGridShellProps<T> = {
  items: T[];
  columnPreset: GridColumnPreset;
  aspectRatio: number;
  gridClassName: string;
  scrollElementRef?: React.RefObject<HTMLElement | null>;
  renderRow: (slice: T[], startIndex: number) => ReactNode;
  /** Pins the infinite-scroll sentinel to the true end of virtualized rows. */
  loadMoreRef?: React.RefObject<HTMLDivElement | null>;
  reserveLoadMoreSpace?: boolean;
};

export function shouldVirtualizeGrid(itemCount: number): boolean {
  return itemCount >= VIRTUALIZE_MIN_ITEMS;
}

function useRowMetrics(
  listRef: React.RefObject<HTMLDivElement | null>,
  columnCount: number,
  aspectRatio: number,
  columnPreset: GridColumnPreset,
  scrollElementRef?: React.RefObject<HTMLElement | null>,
) {
  const [scrollMargin, setScrollMargin] = useState(0);
  const [rowHeight, setRowHeight] = useState(180);

  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const scrollEl = scrollElementRef?.current;
      if (scrollEl) {
        const scrollRect = scrollEl.getBoundingClientRect();
        setScrollMargin(rect.top - scrollRect.top + scrollEl.scrollTop);
      } else {
        setScrollMargin(rect.top + window.scrollY);
      }
      setRowHeight(
        estimateGridRowHeightPx({
          containerWidth: el.clientWidth,
          columnCount,
          aspectRatio,
          viewportWidth: window.innerWidth,
          columnPreset,
        }),
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [listRef, columnCount, aspectRatio, columnPreset, scrollElementRef]);

  return { scrollMargin, rowHeight };
}

function VirtualizedRows<T>({
  items,
  columnCount,
  rowCount,
  gridClassName,
  rowGapClass,
  renderRow,
  virtualizer,
  loadMoreRef,
  reserveLoadMoreSpace,
}: {
  items: T[];
  columnCount: number;
  rowCount: number;
  gridClassName: string;
  rowGapClass: string;
  renderRow: (slice: T[], startIndex: number) => ReactNode;
  virtualizer: ReturnType<typeof useWindowVirtualizer>;
  loadMoreRef?: React.RefObject<HTMLDivElement | null>;
  reserveLoadMoreSpace?: boolean;
}) {
  const virtualRows = virtualizer.getVirtualItems();
  const totalSize = virtualizer.getTotalSize();
  const sentinelReserve = reserveLoadMoreSpace ? LOAD_MORE_SENTINEL_PX : 0;

  return (
    <div
      className="relative w-full"
      style={{ height: `${totalSize + sentinelReserve}px` }}
    >
      {virtualRows.map((virtualRow) => {
        const startIndex = virtualRow.index * columnCount;
        const slice = items.slice(startIndex, startIndex + columnCount);
        const isLastRow = virtualRow.index >= rowCount - 1;
        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            className={
              isLastRow
                ? "absolute left-0 top-0 w-full"
                : `absolute left-0 top-0 w-full ${rowGapClass}`
            }
            style={{
              transform: `translateY(${
                virtualRow.start - virtualizer.options.scrollMargin
              }px)`,
            }}
          >
            <div className={gridClassName}>{renderRow(slice, startIndex)}</div>
          </div>
        );
      })}
      {reserveLoadMoreSpace && loadMoreRef ? (
        <div
          ref={loadMoreRef}
          className="absolute left-0 w-full"
          style={{ top: totalSize, height: LOAD_MORE_SENTINEL_PX }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}

function WindowVirtualizedGridShell<T>(props: VirtualizedGridShellProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const columnCount = useEffectiveGridColumns(props.columnPreset);
  const rowCount = Math.ceil(props.items.length / Math.max(1, columnCount));
  const { scrollMargin, rowHeight } = useRowMetrics(
    listRef,
    columnCount,
    props.aspectRatio,
    props.columnPreset,
  );

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => rowHeight,
    overscan: ROW_OVERSCAN,
    scrollMargin,
  });

  useLayoutEffect(() => {
    virtualizer.measure();
  }, [virtualizer, columnCount]);

  return (
    <div ref={listRef} className="relative w-full">
      <VirtualizedRows
        items={props.items}
        columnCount={columnCount}
        rowCount={rowCount}
        gridClassName={props.gridClassName}
        rowGapClass={rowGapClassForPreset(props.columnPreset)}
        renderRow={props.renderRow}
        virtualizer={virtualizer}
        loadMoreRef={props.loadMoreRef}
        reserveLoadMoreSpace={props.reserveLoadMoreSpace}
      />
    </div>
  );
}

function ElementVirtualizedGridShell<T>({
  scrollElementRef,
  ...props
}: VirtualizedGridShellProps<T> & {
  scrollElementRef: React.RefObject<HTMLElement | null>;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const columnCount = useEffectiveGridColumns(props.columnPreset);
  const rowCount = Math.ceil(props.items.length / Math.max(1, columnCount));
  const { scrollMargin, rowHeight } = useRowMetrics(
    listRef,
    columnCount,
    props.aspectRatio,
    props.columnPreset,
    scrollElementRef,
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- @tanstack/react-virtual hook is intentionally unmemoizable
  const virtualizer = useVirtualizer({
    count: rowCount,
    estimateSize: () => rowHeight,
    overscan: ROW_OVERSCAN,
    scrollMargin,
    getScrollElement: () => scrollElementRef.current,
  });

  useLayoutEffect(() => {
    virtualizer.measure();
  }, [virtualizer, columnCount]);

  const totalSize = virtualizer.getTotalSize();
  const sentinelReserve = props.reserveLoadMoreSpace ? LOAD_MORE_SENTINEL_PX : 0;
  const virtualRows = virtualizer.getVirtualItems();
  const rowGapClass = rowGapClassForPreset(props.columnPreset);

  return (
    <div ref={listRef} className="relative w-full">
      <div
        className="relative w-full"
        style={{ height: `${totalSize + sentinelReserve}px` }}
      >
        {virtualRows.map((virtualRow) => {
          const startIndex = virtualRow.index * columnCount;
          const slice = props.items.slice(startIndex, startIndex + columnCount);
          const isLastRow = virtualRow.index >= rowCount - 1;
          return (
            <div
              key={virtualRow.key}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
              className={
                isLastRow
                  ? "absolute left-0 top-0 w-full"
                  : `absolute left-0 top-0 w-full ${rowGapClass}`
              }
              style={{
                transform: `translateY(${
                  virtualRow.start - virtualizer.options.scrollMargin
                }px)`,
              }}
            >
              <div className={props.gridClassName}>
                {props.renderRow(slice, startIndex)}
              </div>
            </div>
          );
        })}
        {props.reserveLoadMoreSpace && props.loadMoreRef ? (
          <div
            ref={props.loadMoreRef}
            className="absolute left-0 w-full"
            style={{ top: totalSize, height: LOAD_MORE_SENTINEL_PX }}
            aria-hidden="true"
          />
        ) : null}
      </div>
    </div>
  );
}

export default function VirtualizedGridShell<T>(
  props: VirtualizedGridShellProps<T>,
) {
  if (props.scrollElementRef) {
    return (
      <ElementVirtualizedGridShell
        {...props}
        scrollElementRef={props.scrollElementRef}
      />
    );
  }
  return <WindowVirtualizedGridShell {...props} />;
}