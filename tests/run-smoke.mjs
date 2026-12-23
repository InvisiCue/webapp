// Builds the site with the made-up settings, then runs the smoke test.
import { spawnSync } from "node:child_process";
import { env } from "./smoke-env.mjs";
const run = (args) => {
  const r = spawnSync(process.execPath, args, { stdio: "inherit", env: { ...process.env, ...env } });
  if (r.status) process.exit(r.status);
};
run(["node_modules/next/dist/bin/next", "build"]);
run(["--test", "tests/smoke.mjs"]);
