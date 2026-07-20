import { describe, expect, it } from "vitest";
import { decodeBase64, encodeBase64 } from "@/features/base64/base64";

describe("base64 codec", () => {
  it("encodes and decodes UTF-8 text without losing Unicode characters", () => {
    const source = "\uFEFF你好, Base64! 👋";
    const encoded = encodeBase64(source);

    expect(encoded).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
    expect(decodeBase64(encoded)).toEqual({ ok: true, value: source });
  });

  it("accepts padded, unpadded, and whitespace-wrapped standard Base64", () => {
    expect(decodeBase64("Zm9v")).toEqual({ ok: true, value: "foo" });
    expect(decodeBase64("Zg==")).toEqual({ ok: true, value: "f" });
    expect(decodeBase64(" Z m 8 \n")).toEqual({ ok: true, value: "fo" });
  });

  it.each(["A", "Zg=", "Z===", "Zm9v*", "=Zm9v", "Zh=="])(
    "rejects malformed Base64: %s",
    (input) => {
      expect(decodeBase64(input).ok).toBe(false);
    },
  );

  it("rejects decoded bytes that are not valid UTF-8", () => {
    expect(decodeBase64("/w==")).toEqual({
      ok: false,
      error: "Base64 已解码，但结果不是有效的 UTF-8 文本。",
    });
  });

  it("treats empty input as valid empty content", () => {
    expect(encodeBase64("")).toBe("");
    expect(decodeBase64(" \n\t")).toEqual({ ok: true, value: "" });
  });
});
