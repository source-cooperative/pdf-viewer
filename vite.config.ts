import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import tailwindcss from "@tailwindcss/vite";
import { sveltekit } from "@sveltejs/kit/vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit(),
    viteStaticCopy({
      targets: [
        {
          src: "node_modules/pdfjs-dist/wasm",
          dest: "pdfjs",
          rename: { stripBase: 2 },
        },
        {
          src: "node_modules/pdfjs-dist/cmaps",
          dest: "pdfjs",
          rename: { stripBase: 2 },
        },
        {
          src: "node_modules/pdfjs-dist/standard_fonts",
          dest: "pdfjs",
          rename: { stripBase: 2 },
        },
        {
          src: "node_modules/pdfjs-dist/iccs",
          dest: "pdfjs",
          rename: { stripBase: 2 },
        },
      ],
    }),
  ],
  test: {
    expect: { requireAssertions: true },
    projects: [
      {
        extends: "./vite.config.ts",
        test: {
          name: "client",
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: "chromium", headless: true }],
          },
          include: ["src/**/*.svelte.{test,spec}.{js,ts}"],
          exclude: ["src/lib/server/**"],
          setupFiles: ["./src/vitest.setup.ts"],
        },
      },
      {
        extends: "./vite.config.ts",
        test: {
          name: "server",
          environment: "node",
          include: ["src/**/*.{test,spec}.{js,ts}"],
          exclude: ["src/**/*.svelte.{test,spec}.{js,ts}"],
        },
      },
    ],
  },
});
