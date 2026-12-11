import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePublicConfig } from "../lib/supabase/config.ts";

test("empty public environment is allowed for the neutral scaffold", () => {
  assert.equal(parsePublicConfig("", ""), null);
});
test("partial configuration fails closed", () => {
  assert.throws(() => parsePublicConfig("https://example.supabase.co", ""));
});
test("secret keys are rejected", () => {
  assert.throws(() => parsePublicConfig("https://example.supabase.co", "sb_secret_example"));
});
test("valid public config is normalized", () => {
  assert.deepEqual(parsePublicConfig("https://example.supabase.co/", "sb_publishable_example"), {
    url: "https://example.supabase.co", key: "sb_publishable_example",
  });
});
test("URLs with credentials, paths or insecure remote protocols are rejected", () => {
  for (const url of ["https://a:b@example.com", "https://example.com/path", "http://example.com"]) {
    assert.throws(() => parsePublicConfig(url, "sb_publishable_example"));
  }
});
