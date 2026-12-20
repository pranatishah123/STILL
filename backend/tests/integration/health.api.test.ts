import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../src/app";

describe("Health API", () => {
  it("returns a successful health response", async () => {
    const response = await request(app).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.service).toBe("still-backend");
    expect(response.body.status).toBe("running");
    expect(typeof response.body.timestamp).toBe("string");
    expect(Number.isNaN(Date.parse(response.body.timestamp))).toBe(false);
  });

  it("returns 404 for an unknown route", async () => {
    const response = await request(app).get("/api/v1/unknown");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      error: "NOT_FOUND"
    });
  });
});
