import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

vi.mock("../../src/services/memory.service", () => ({
  extractMemory: vi.fn()
}));

import app from "../../src/app";
import { extractMemory } from "../../src/services/memory.service";

const mockedExtractMemory = vi.mocked(extractMemory);

const sampleExtraction = {
  title: "Sunday family lunches",
  tradition: "Weekly family lunch",
  occasion: null,
  person: ["Grandmother"],
  details: [
    {
      text: "The family gathers every Sunday.",
      source: "User memory"
    }
  ],
  uncertainties: [],
  requiresReview: true
};

describe("Memory API", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("extracts a valid memory successfully", async () => {
    mockedExtractMemory.mockResolvedValue(sampleExtraction);

    const response = await request(app)
      .post("/api/v1/memories/extract")
      .send({
        text: "Every Sunday our family gathers for lunch at grandmother's house."
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual(sampleExtraction);
    expect(mockedExtractMemory).toHaveBeenCalledOnce();
  });

  it("rejects memory text shorter than 10 characters", async () => {
    const response = await request(app)
      .post("/api/v1/memories/extract")
      .send({ text: "Too short" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe("INVALID_INPUT");
    expect(mockedExtractMemory).not.toHaveBeenCalled();
  });

  it("rejects a request without memory text", async () => {
    const response = await request(app)
      .post("/api/v1/memories/extract")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("INVALID_INPUT");
    expect(mockedExtractMemory).not.toHaveBeenCalled();
  });

  it("returns 503 when Bedrock configuration is missing", async () => {
    mockedExtractMemory.mockRejectedValue(
      new Error("BEDROCK_MODEL_ID is not configured.")
    );

    const response = await request(app)
      .post("/api/v1/memories/extract")
      .send({
        text: "A sufficiently long memory for extraction."
      });

    expect(response.status).toBe(503);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe("BEDROCK_NOT_CONFIGURED");
  });

  it("returns 502 when memory extraction fails unexpectedly", async () => {
    mockedExtractMemory.mockRejectedValue(
      new Error("Bedrock returned an empty response.")
    );

    const response = await request(app)
      .post("/api/v1/memories/extract")
      .send({
        text: "A sufficiently long memory for extraction."
      });

    expect(response.status).toBe(502);
    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe("EXTRACTION_FAILED");
  });
});
