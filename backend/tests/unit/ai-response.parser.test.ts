import { describe, expect, it } from "vitest";
import { parseMemoryExtraction } from "../../src/ai/parsers/ai-response.parser";

const validExtraction = {
  title: "Family Diwali",
  tradition: "Lighting lamps together",
  occasion: "Diwali",
  person: ["Mother", "Father"],
  details: [
    {
      text: "The family lights diyas together.",
      source: "User memory"
    }
  ],
  uncertainties: ["The exact year is unknown."],
  requiresReview: false
};

describe("AI response parser", () => {
  it("parses valid JSON", () => {
    const result = parseMemoryExtraction(
      JSON.stringify(validExtraction)
    );

    expect(result).toEqual(validExtraction);
  });

  it("parses JSON wrapped in markdown code fences", () => {
    const raw = "```json\n" +
      JSON.stringify(validExtraction) +
      "\n```";

    const result = parseMemoryExtraction(raw);

    expect(result).toEqual(validExtraction);
  });

  it("parses JSON with surrounding whitespace", () => {
    const result = parseMemoryExtraction(
      "  \n" + JSON.stringify(validExtraction) + "\n  "
    );

    expect(result.title).toBe("Family Diwali");
  });

  it("accepts a null occasion", () => {
    const result = parseMemoryExtraction(
      JSON.stringify({
        ...validExtraction,
        occasion: null
      })
    );

    expect(result.occasion).toBeNull();
  });

  it("throws when the response is invalid JSON", () => {
    expect(() => parseMemoryExtraction("{invalid json}"))
      .toThrow("AI returned invalid JSON.");
  });

  it("throws when required fields are missing", () => {
    const invalid = {
      title: "Incomplete memory",
      tradition: "A tradition"
    };

    expect(() => parseMemoryExtraction(JSON.stringify(invalid)))
      .toThrow("AI response did not match the required memory structure.");
  });

  it("throws when field types are incorrect", () => {
    const invalid = {
      ...validExtraction,
      person: "Mother"
    };

    expect(() => parseMemoryExtraction(JSON.stringify(invalid)))
      .toThrow("AI response did not match the required memory structure.");
  });
});
