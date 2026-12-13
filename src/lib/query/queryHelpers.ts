import type { PaginatedResponse } from "@/types/api";

export function toPaginated<T>(items: T[]): PaginatedResponse<T> {
  return {
    results: items,
    page: 1,
    total_pages: 1,
    total_results: items.length,
  };
}
