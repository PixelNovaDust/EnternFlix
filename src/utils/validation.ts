import { ValidationResult, ValidationError } from "@/types/validation";
import { TEXT_LIMITS } from "@/constants/common";

export function validateContentId(id: string): ValidationResult<string> {
  const errors: ValidationError[] = [];
  const trimmed = id?.trim() ?? "";

  if (!trimmed) {
    errors.push({
      field: "contentId",
      message: "Content ID is required",
      code: "REQUIRED",
    });
  } else if (trimmed.length < 3) {
    errors.push({
      field: "contentId",
      message: "Content ID must be at least 3 characters",
      code: "MIN_LENGTH",
    });
  }

  return {
    isValid: errors.length === 0,
    data: errors.length === 0 ? trimmed : undefined,
    errors,
  };
}

export function validateContentType(
  type: string,
): ValidationResult<"movie" | "tv"> {
  const errors: ValidationError[] = [];
  const validTypes = ["movie", "tv"];

  if (!validTypes.includes(type)) {
    errors.push({
      field: "contentType",
      message: `Content type must be one of: ${validTypes.join(", ")}`,
      code: "INVALID_TYPE",
    });
  }

  return {
    isValid: errors.length === 0,
    data: errors.length === 0 ? (type as "movie" | "tv") : undefined,
    errors,
  };
}

export function validateUrl(url: string): ValidationResult<string> {
  const errors: ValidationError[] = [];

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      errors.push({
        field: "url",
        message: "URL must use http or https protocol",
        code: "INVALID_URL",
      });
    }
  } catch {
    errors.push({
      field: "url",
      message: "Invalid URL format",
      code: "INVALID_URL",
    });
  }

  return {
    isValid: errors.length === 0,
    data: errors.length === 0 ? url : undefined,
    errors,
  };
}

export function validateSearchQuery(query: string): ValidationResult<string> {
  const errors: ValidationError[] = [];

  if (query && query.length > TEXT_LIMITS.SEARCH_QUERY_MAX) {
    errors.push({
      field: "query",
      message: `Search query must be less than ${TEXT_LIMITS.SEARCH_QUERY_MAX} characters`,
      code: "MAX_LENGTH",
    });
  }

  return {
    isValid: errors.length === 0,
    data: errors.length === 0 ? query : undefined,
    errors,
  };
}
