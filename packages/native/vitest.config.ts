import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const stub = (name: string) => fileURLToPath(new URL(`./test/stubs/${name}`, import.meta.url));

// The components are React Native. The tests draw them with react-native-web in jsdom, which keeps the real
// roles, labels and states, so the same accessibility checks as the web package apply.
export default defineConfig({
  esbuild: { jsx: "automatic" },
  define: { __DEV__: "true" },
  resolve: {
    alias: [
      { find: /^react-native$/, replacement: "react-native-web" },
      { find: /^react-native-safe-area-context$/, replacement: stub("safe-area.tsx") },
      { find: /^react-native-svg$/, replacement: stub("svg.tsx") },
    ],
    extensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".js", ".mjs", ".json"],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: ["test/**/*.test.{ts,tsx}"],
    server: { deps: { inline: [/react-native/, /lucide-react-native/] } },
  },
});
