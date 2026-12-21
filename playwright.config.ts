import { defineConfig, devices } from "@playwright/test";
import { randomUUID } from "node:crypto";

const schema = "repro_e2e_" + randomUUID().replaceAll("-", "");
const baseURL = "http://127.0.0.1:3107";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  globalSetup: "./e2e/setup-database.ts",
  metadata: { schema },
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run build && npm run start -- --hostname 127.0.0.1 --port 3107",
    url: baseURL + "/sessions/new",
    env: { REPRO_DB_SCHEMA: schema },
    timeout: 240_000,
    reuseExistingServer: false,
  },
});
