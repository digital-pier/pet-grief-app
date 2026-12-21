import { describe, expect, it } from "vitest";
import {
  GIFT_CODE_ALPHABET,
  GIFT_CODE_LENGTH,
  escapeCsvCell,
  formatGiftCode,
  generateGiftCode,
  generateUniqueGiftCodes,
  isValidGiftCodeFormat,
  normalizeGiftCode,
} from "@/lib/gifts";

describe("gift code generation and formatting", () => {
  it("generates unique 8-char codes using only unambiguous characters (no 0/O/1/I)", () => {
    const count = 1000;
    const seen = new Set<string>();
    const forbidden = /[0O1I]/;

    for (let i = 0; i < count; i++) {
      const code = generateGiftCode();
      expect(code).toHaveLength(GIFT_CODE_LENGTH);
      expect(forbidden.test(code)).toBe(false);
      for (const ch of code) {
        expect(GIFT_CODE_ALPHABET).toContain(ch);
      }
      seen.add(code);
    }

    expect(seen.size).toBe(count);
  });

  it("normalizes and formats codes cleanly and rejects ambiguous characters", () => {
    expect(normalizeGiftCode(" k7m9-p2wx ")).toBe("K7M9P2WX");
    expect(formatGiftCode("k7m9p2wx")).toBe("K7M9-P2WX");
    expect(isValidGiftCodeFormat("K7M9-P2WX")).toBe(true);
    expect(isValidGiftCodeFormat("K7M9P2WX")).toBe(true);

    // Ambiguous characters rejected
    expect(isValidGiftCodeFormat("K7M0-P2WX")).toBe(false);
    expect(isValidGiftCodeFormat("K7MO-P2WX")).toBe(false);
    expect(isValidGiftCodeFormat("K7M1-P2WX")).toBe(false);
    expect(isValidGiftCodeFormat("K7MI-P2WX")).toBe(false);
    expect(isValidGiftCodeFormat("SHORT")).toBe(false);
  });

  it("retries collisions against existing database codes to guarantee uniqueness", async () => {
    const existingInDb = new Set(["AAAAAAAA", "BBBBBBBB"]);
    const scripted = [
      "AAAAAAAA", // collides with DB
      "CCCCCCCC", // ok
      "BBBBBBBB", // collides with DB
      "CCCCCCCC", // collides with batch
      "DDDDDDDD", // ok
      "EEEEEEEE", // ok
    ];
    let idx = 0;

    const result = await generateUniqueGiftCodes(
      3,
      async (candidates) => candidates.filter((c) => existingInDb.has(c)),
      () => scripted[idx++] ?? generateGiftCode(),
    );

    expect(result).toHaveLength(3);
    expect(new Set(result).size).toBe(3);
    expect(result).toEqual(["CCCCCCCC", "DDDDDDDD", "EEEEEEEE"]);
  });

  it("neutralizes spreadsheet formula injection in CSV exports", () => {
    expect(escapeCsvCell("=cmd|' /C calc'!A0")).toBe("'=cmd|' /C calc'!A0");
    expect(escapeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(escapeCsvCell("Oak Creek, Vet")).toBe('"Oak Creek, Vet"');
  });
});
