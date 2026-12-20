import { beforeEach, describe, expect, it, vi } from "vitest";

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

import { ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { bedrockClient } from "../../src/config/aws";
import { env } from "../../src/config/env";
import { invokeMemoryExtraction } from "../../src/ai/bedrock.client";

const mockedSend = vi.mocked(bedrockClient.send);

describe("Bedrock client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.BEDROCK_MODEL_ID = "test-model-id";
  });

  it("throws when the Bedrock model ID is missing", async () => {
    env.BEDROCK_MODEL_ID = undefined;

    await expect(
      invokeMemoryExtraction("A family memory.")
    ).rejects.toThrow("BEDROCK_MODEL_ID is not configured.");

    expect(mockedSend).not.toHaveBeenCalled();
  });

  it("sends a ConverseCommand with the configured model ID", async () => {
    mockedSend.mockResolvedValue({
      output: {
        message: {
          content: [{ text: '{"title":"Family lunch"}' }]
        }
      }
    } as never);

    await invokeMemoryExtraction("Our family gathers every Sunday.");

    expect(mockedSend).toHaveBeenCalledOnce();

    const command = mockedSend.mock.calls[0][0];

    expect(command).toBeInstanceOf(ConverseCommand);
    expect(command.input.modelId).toBe("test-model-id");
  });

  it("returns text from the Bedrock response", async () => {
    mockedSend.mockResolvedValue({
      output: {
        message: {
          content: [{ text: '{"title":"Family lunch"}' }]
        }
      }
    } as never);

    const result = await invokeMemoryExtraction(
      "Our family gathers every Sunday."
    );

    expect(result).toBe('{"title":"Family lunch"}');
  });

  it("joins multiple text content blocks", async () => {
    mockedSend.mockResolvedValue({
      output: {
        message: {
          content: [
            { text: '{"title":' },
            { text: '"Family lunch"}' }
          ]
        }
      }
    } as never);

    const result = await invokeMemoryExtraction("Family memory.");

    expect(result).toBe('{"title":\n"Family lunch"}');
  });

  it("throws when Bedrock returns an empty response", async () => {
    mockedSend.mockResolvedValue({
      output: {
        message: {
          content: []
        }
      }
    } as never);

    await expect(
      invokeMemoryExtraction("Family memory.")
    ).rejects.toThrow("Bedrock returned an empty response.");
  });

  it("propagates AWS SDK errors", async () => {
    mockedSend.mockRejectedValue(
      new Error("AWS service unavailable")
    );

    await expect(
      invokeMemoryExtraction("Family memory.")
    ).rejects.toThrow("AWS service unavailable");
  });
});
