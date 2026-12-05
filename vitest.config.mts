import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

//unit tests run in jsdom, a browser copy in Node
export default defineConfig({
  plugins: [react()],
  //understand the "@/..." imports, like Next does (paths in tsconfig.json)
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    //puts back the real functions after each test (vi.spyOn)
    restoreMocks: true,
  },
});
