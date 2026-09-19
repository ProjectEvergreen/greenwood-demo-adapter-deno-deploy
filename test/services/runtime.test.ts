/// <reference lib="deno.ns" />

import { assertEquals } from "@std/assert";
import { getRuntimeInfo } from "../../src/services/runtime.ts";

Deno.test("getRuntimeInfo reports the active Deno runtime", () => {
  assertEquals(getRuntimeInfo(), {
    runtime: "deno",
    deno: Deno.version.deno,
    v8: Deno.version.v8,
    typescript: Deno.version.typescript,
    os: Deno.build.os,
    arch: Deno.build.arch,
  });
});
