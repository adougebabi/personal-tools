export type Base64DecodeResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

const ASCII_WHITESPACE_PATTERN = /[\t\n\f\r ]/g;
const STANDARD_BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;
const BYTE_CHUNK_SIZE = 0x8000;

function bytesToBinary(bytes: Uint8Array) {
  let binary = "";

  for (let offset = 0; offset < bytes.length; offset += BYTE_CHUNK_SIZE) {
    binary += String.fromCharCode(
      ...bytes.subarray(offset, offset + BYTE_CHUNK_SIZE),
    );
  }

  return binary;
}

function binaryToBytes(binary: string) {
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

export function encodeBase64(input: string) {
  return btoa(bytesToBinary(new TextEncoder().encode(input)));
}

export function decodeBase64(input: string): Base64DecodeResult {
  const normalized = input.replace(ASCII_WHITESPACE_PATTERN, "");

  if (normalized === "") {
    return { ok: true, value: "" };
  }

  if (!STANDARD_BASE64_PATTERN.test(normalized)) {
    return {
      ok: false,
      error: "Base64 格式无效：仅支持标准字母表，填充符 = 只能出现在末尾。",
    };
  }

  const unpadded = normalized.replace(/=+$/, "");
  const hasPadding = unpadded.length !== normalized.length;

  if ((hasPadding && normalized.length % 4 !== 0) || unpadded.length % 4 === 1) {
    return {
      ok: false,
      error: "Base64 长度或填充无效，请检查内容是否完整。",
    };
  }

  const padded = unpadded + "=".repeat((4 - (unpadded.length % 4)) % 4);

  try {
    const binary = atob(padded);
    const canonical = btoa(binary).replace(/=+$/, "");

    if (canonical !== unpadded) {
      return {
        ok: false,
        error: "Base64 尾位无效，内容不是规范的标准 Base64。",
      };
    }

    try {
      return {
        ok: true,
        value: new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
          binaryToBytes(binary),
        ),
      };
    } catch {
      return {
        ok: false,
        error: "Base64 已解码，但结果不是有效的 UTF-8 文本。",
      };
    }
  } catch {
    return {
      ok: false,
      error: "Base64 格式无效，请检查字符、长度和末尾填充。",
    };
  }
}
