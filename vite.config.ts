// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isGitHubPages = process.env["GITHUB_PAGES"] === "true";
const rawBasePath = process.env["BASE_PATH"] ?? (isGitHubPages ? "/Smartmesssystem/" : "/");
const viteBase = rawBasePath.endsWith("/") ? rawBasePath : `${rawBasePath}/`;
const routerBasepath = viteBase === "/" ? "/" : viteBase.replace(/\/+$/, "");

export default defineConfig({
  ...(isGitHubPages
    ? {
        vite: {
          base: viteBase,
        },
        nitro: false,
      }
    : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(isGitHubPages
      ? {
          router: {
            basepath: routerBasepath,
          },
          prerender: {
            enabled: true,
            crawlLinks: true,
            autoStaticPathsDiscovery: true,
            autoSubfolderIndex: true,
            failOnError: true,
          },
        }
      : {}),
  },
});
