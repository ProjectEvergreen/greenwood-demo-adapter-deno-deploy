/// <reference lib="deno.ns" />

import { assertEquals } from "@std/assert";
import { getMessage } from "../../src/services/message.ts";

Deno.test("getMessage returns a personalized greeting", () => {
  assertEquals(getMessage("Deno"), "Hello Deno!");
});
