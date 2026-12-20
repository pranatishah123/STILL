import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/ai/bedrock.client", () => ({
  invokeMemoryExtraction: vi.fn()
}));

import { invokeMemoryExtraction } from "../../src/ai/bedrock.client";
import { extractMemory } from "../../src/services/memory.service";

const mockedInvoke = vi.mocked(invokeMemoryExtraction);

const validExtraction = {
  title: "Sunday Lunch",
  tradition: "Family Sunday lunch",
  occasion: null,
  person: ["Grandmother"],
  details: [
    {
      text: "Everyone gathers for lunch.",
      source: "User memory"
    }
  ],
  uncertainties: [],
  requiresReview: false
};

describe("Memory service", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("invokes Bedrock and returns parsed memory extraction", async () => {
    mockedInvoke.mockResolvedValue(
      JSON.stringify(validExtraction)
    );

    const result = await extractMemory(
      "Every Sunday we gather for lunch."
    );

    expect(mockedInvoke).toHaveBeenCalledWith(
      "Every Sunday we gather for lunch."
    );

    expect(result.title).toBe("Sunday Lunch");
    expect(result.tradition).toBe("Family Sunday lunch");
    expect(result.person).toEqual(["Grandmother"]);
  });

  it("always marks extracted memories as requiring review", async () => {
    mockedInvoke.mockResolvedValue(
      JSON.stringify(validExtraction)
    );

    const result = await extractMemory(
      "Every Sunday we gather for lunch."
    );

    expect(result.requiresReview).toBe(true);
  });

  it("propagates Bedrock errors", async () => {
    mockedInvoke.mockRejectedValue(
      new Error("Bedrock connection failed")
    );

    await expect(
      extractMemory("A sufficiently long memory.")
    ).rejects.toThrow("Bedrock connection failed");
  });

  it("propagates parser errors for malformed AI responses", async () => {
    mockedInvoke.mockResolvedValue("not valid JSON");

    await expect(
      extractMemory("A sufficiently long memory.")
    ).rejects.toThrow("AI returned invalid JSON.");
  });
});
