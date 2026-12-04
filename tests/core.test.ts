import test from "node:test";
import assert from "node:assert/strict";
import {
  PROVIDER_PRESETS,
  detectProviderFromKey,
  isLocalBaseUrl,
} from "../src/providers.ts";
import { sanitizeLogs, parseTracebackDynamically } from "../src/utils.ts";

test("detectProviderFromKey infers known provider prefixes", () => {
  assert.equal(detectProviderFromKey("sk-or-v1-abc123"), "openrouter");
  assert.equal(detectProviderFromKey("sk-ant-api03-xyz"), "anthropic");
  assert.equal(detectProviderFromKey("AIzaSyDummyKey123456"), "gemini");
  assert.equal(detectProviderFromKey("gsk_1234567890"), "groq");
  assert.equal(detectProviderFromKey("xai-123456"), "xai");
  assert.equal(detectProviderFromKey("sk-proj-abc"), "openai");
  assert.equal(detectProviderFromKey("custom-token-999"), null);
  assert.equal(detectProviderFromKey("   "), null);
});

test("isLocalBaseUrl identifies local loopback endpoints", () => {
  assert.equal(isLocalBaseUrl("http://localhost:11434/v1"), true);
  assert.equal(isLocalBaseUrl("http://127.0.0.1:1234/v1"), true);
  assert.equal(isLocalBaseUrl("https://api.openai.com/v1"), false);
  assert.equal(PROVIDER_PRESETS.ollama.requiresKey, false);
  assert.equal(PROVIDER_PRESETS.lmstudio.requiresKey, false);
});

test("sanitizeLogs scrubs emails, API keys, and DB credentials", () => {
  const raw = [
    "2026-12-04 ERROR user=alice@example.com failed auth",
    "Connecting to postgresql://admin:SuperSecretPass99@10.0.0.12:5432/prod",
    "Using key AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz012345678",
  ].join("\n");

  const result = sanitizeLogs(raw);
  assert.ok(!result.sanitized.includes("alice@example.com"));
  assert.ok(!result.sanitized.includes("SuperSecretPass99"));
  assert.ok(!result.sanitized.includes("AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz012345678"));
  assert.ok(result.totalMasked >= 3);
});

test("parseTracebackDynamically extracts Python traceback file and line", () => {
  const trace = `Traceback (most recent call last):
  File "backend/db.py", line 42, in connect
    raise ConnectionError("pool exhausted")
ConnectionError: pool exhausted`;

  const parsed = parseTracebackDynamically(trace);
  assert.ok(parsed !== null);
  assert.equal(parsed.error_location.file, "backend/db.py");
  assert.equal(parsed.error_location.line, "42");
  assert.equal(parsed.error_location.function_or_module, "connect");
});
