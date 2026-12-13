import { describe, expect, it } from "vitest";
import {
  getHttpErrorStatus,
  HttpResponseError,
  shouldShowApiErrorPage,
  toHttpResponseError,
} from "./httpError";

describe("httpError", () => {
  it("reads status from axios-like errors", () => {
    expect(getHttpErrorStatus({ response: { status: 502 } })).toBe(502);
  });

  it("reads status from HttpResponseError", () => {
    expect(getHttpErrorStatus(new HttpResponseError("x", 503))).toBe(503);
  });

  it("normalizes axios errors", () => {
    const err = toHttpResponseError({ response: { status: 500 } });
    expect(err).toBeInstanceOf(HttpResponseError);
    expect(err.status).toBe(500);
  });

  it("treats HTTP and network failures as page-worthy", () => {
    expect(shouldShowApiErrorPage({ response: { status: 404 } })).toBe(true);
    expect(shouldShowApiErrorPage(new Error("Network Error"))).toBe(true);
    expect(shouldShowApiErrorPage(new Error("parse failed"))).toBe(false);
  });
});