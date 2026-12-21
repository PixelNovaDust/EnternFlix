import { describe, expect, it } from "vitest";
import { applyRuntimeEnv } from "./inject-runtime-env.mjs";

const env = {
  NEXT_PUBLIC_CUSTOM_API_URL: "http://localhost:8080/api/v1/public",
  NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL: "https://cdn.example.com/",
  NEXT_PUBLIC_SITE_URL: "https://app.example.com",
  NEXT_PUBLIC_IMAGE_HOSTS: "cdn.example.com,http://media.local:9000",
  NEXT_PUBLIC_APP_VERSION: "v1.0.0-65ad8e6fa",
};

const bundle = [
  'api:"https://bi8s-placeholder-api.local/v1/"',
  'cdn:"https://bi8s-placeholder-cdn.local/"',
  'site:"https://bi8s-placeholder-site.local"',
  'extraHosts:"bi8s-placeholder-images.local"',
  'version:"__NEXT_PUBLIC_APP_VERSION__"',
  'timeout:"__NEXT_PUBLIC_HTTP_TIMEOUT_MS__"',
  'refine:"__NEXT_PUBLIC_REFINE_HLS_LADDER__"',
  'proxy:"__NEXT_PUBLIC_PROXY_CDN_MEDIA__"',
].join("\n");

describe("applyRuntimeEnv", () => {
  it("replaces every placeholder in the client bundle", () => {
    const out = applyRuntimeEnv(bundle, env);
    expect(out).toContain('api:"http://localhost:8080/api/v1/public"');
    expect(out).toContain('cdn:"https://cdn.example.com/"');
    expect(out).toContain('site:"https://app.example.com"');
    expect(out).toContain(
      'extraHosts:"cdn.example.com,http://media.local:9000"',
    );
    expect(out).toContain('version:"v1.0.0-65ad8e6fa"');
    expect(out).toContain('timeout:"10000"');
    expect(out).toContain('refine:"true"');
    expect(out).toContain('proxy:"false"');
    expect(out).not.toMatch(/placeholder|__NEXT_PUBLIC_/);
  });

  it("rewrites remotePatterns and CSP origins with the right protocol and port", () => {
    const config =
      '{"remotePatterns":[' +
      '{"protocol":"https","hostname":"bi8s-placeholder-cdn.local","pathname":"/**"},' +
      '{"protocol":"https","hostname":"bi8s-placeholder-api.local","pathname":"/**"},' +
      '{"protocol":"https","hostname":"bi8s-placeholder-images.local","pathname":"/**"}],' +
      '"csp":"connect-src \'self\' https://bi8s-placeholder-api.local https://bi8s-placeholder-cdn.local https://bi8s-placeholder-images.local"}';

    const out = JSON.parse(applyRuntimeEnv(config, env)) as {
      remotePatterns: Array<Record<string, string>>;
      csp: string;
    };

    expect(out.remotePatterns).toEqual([
      { protocol: "https", hostname: "cdn.example.com", pathname: "/**" },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8080",
        pathname: "/**",
      },
      { protocol: "https", hostname: "cdn.example.com", pathname: "/**" },
      {
        protocol: "http",
        hostname: "media.local",
        port: "9000",
        pathname: "/**",
      },
    ]);
    expect(out.csp).toBe(
      "connect-src 'self' http://localhost:8080 https://cdn.example.com https://cdn.example.com http://cdn.example.com http://media.local:9000",
    );
  });

  it("does not inject comma-separated hostnames into CSP (invalid directive names)", () => {
    const csp =
      "default-src 'self'; connect-src 'self' https://bi8s-placeholder-api.local https://bi8s-placeholder-cdn.local https://bi8s-placeholder-images.local http://bi8s-placeholder-images.local";
    const productionEnv = {
      ...env,
      NEXT_PUBLIC_CUSTOM_API_URL: "https://api.emm4bi8s.dev/api/v1/public",
      NEXT_PUBLIC_CUSTOM_IMAGE_BASE_URL: "https://cdn-dev.emm4bi8s.dev/",
      NEXT_PUBLIC_IMAGE_HOSTS: "cdn-dev.emm4bi8s.dev,api.emm4bi8s.dev",
    };
    const out = applyRuntimeEnv(csp, productionEnv);
    expect(out).toContain("https://api.emm4bi8s.dev");
    expect(out).toContain("https://cdn-dev.emm4bi8s.dev");
    expect(out).not.toMatch(
      /; cdn-dev\.emm4bi8s\.dev|cdn-dev\.emm4bi8s\.dev,api/,
    );
  });

  it("keeps pretty-printed JSON valid when collapsing duplicate image-host remotePatterns", () => {
    const prettyManifest = `{
  "images": {
    "remotePatterns": [
      {
        "protocol": "https",
        "hostname": "bi8s-placeholder-cdn.local",
        "pathname": "/**"
      },
      {
        "protocol": "https",
        "hostname": "bi8s-placeholder-images.local",
        "pathname": "/**"
      },
      {
        "protocol": "http",
        "hostname": "bi8s-placeholder-images.local",
        "pathname": "/**"
      }
    ],
    "unoptimized": false
  }
}`;

    const parsed = JSON.parse(applyRuntimeEnv(prettyManifest, env)) as {
      images: {
        remotePatterns: Array<Record<string, string>>;
        unoptimized: boolean;
      };
    };

    expect(parsed.images.unoptimized).toBe(false);
    expect(parsed.images.remotePatterns).toEqual([
      { protocol: "https", hostname: "cdn.example.com", pathname: "/**" },
      { protocol: "https", hostname: "cdn.example.com", pathname: "/**" },
      {
        protocol: "http",
        hostname: "media.local",
        port: "9000",
        pathname: "/**",
      },
    ]);
  });

  it("is a no-op once placeholders are gone", () => {
    const once = applyRuntimeEnv(bundle, env);
    expect(applyRuntimeEnv(once, env)).toBe(once);
  });

  it("escapes values placed inside string literals", () => {
    const out = applyRuntimeEnv('v:"__NEXT_PUBLIC_APP_VERSION__"', {
      ...env,
      NEXT_PUBLIC_APP_VERSION: 'a"b\\c',
    });
    expect(out).toBe('v:"a\\"b\\\\c"');
  });
});
