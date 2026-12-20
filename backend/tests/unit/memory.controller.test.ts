import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

vi.mock("@aws-sdk/client-bedrock-runtime", () => ({
  ConverseCommand: class {
    constructor(public input: unknown) {}
  }
}));

vi.mock("../../src/config/aws", () => ({
  bedrockClient: {
    send: vi.fn()
  }
}));

vi.mock("../../src/config/env", () => ({
  env: {
    AWS_REGION: "ap-south-1",
    BEDROCK_MODEL_ID: "test-model-id"
  }
}));

import { bedrockClient } from "../../src/config/aws";
import { extractImageController } from "../../src/controllers/memory.controller";

const mockedSend = vi.mocked(bedrockClient.send);

const validExtraction = {
  title: "Christmas Cake",
  tradition: "Christmas cake",
  occasion: "Christmas",
  person: [],
  details: [
    {
      text: "The family makes a cake.",
      source: "User's memory"
    }
  ],
  uncertainties: [],
  requiresReview: false
};

function createResponse() {
  const response = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis()
  } as unknown as Response;

  return response;
}

describe("Image extraction controller", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockedSend.mockResolvedValue({
      output: {
        message: {
          content: [{ text: JSON.stringify(validExtraction) }]
        }
      }
    } as never);
  });

  it("extracts a valid image request through the mocked Bedrock client", async () => {
    const imageBase64 = Buffer.alloc(100).toString("base64");
    const req = {
      body: { imageBase64, mediaType: "image/png" }
    } as Request;
    const res = createResponse();

    await extractImageController(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: {
        ...validExtraction,
        requiresReview: true
      }
    });
    expect(mockedSend).toHaveBeenCalledOnce();

    const command = mockedSend.mock.calls[0][0];
    expect(command.input).toMatchObject({
      messages: [
        {
          content: [
            {
              image: {
                format: "png",
                source: {
                  bytes: Buffer.from(imageBase64, "base64")
                }
              }
            },
            { text: expect.stringContaining("Never guess unreadable words.") }
          ]
        }
      ]
    });
  });

  it("rejects an unsupported media type", async () => {
    const req = {
      body: {
        imageBase64: Buffer.alloc(100).toString("base64"),
        mediaType: "image/gif"
      }
    } as Request;
    const res = createResponse();

    await extractImageController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: "INVALID_INPUT"
      })
    );
    expect(mockedSend).not.toHaveBeenCalled();
  });

  it("rejects a request without image data", async () => {
    const req = {
      body: { mediaType: "image/jpeg" }
    } as Request;
    const res = createResponse();

    await extractImageController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: "INVALID_INPUT"
      })
    );
    expect(mockedSend).not.toHaveBeenCalled();
  });
});
