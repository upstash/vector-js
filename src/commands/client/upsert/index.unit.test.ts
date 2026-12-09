import { describe, expect, test } from "bun:test";
import { UpsertCommand } from ".";

describe("UpsertCommand - endpoint", () => {
  test("uses upsert-data when vector and sparseVector are explicitly undefined", () => {
    const payload = { id: "a", data: "hello", vector: undefined, sparseVector: undefined };

    expect(new UpsertCommand(payload).endpoint).toBe("upsert-data");
    expect(new UpsertCommand([payload]).endpoint).toBe("upsert-data");
  });

  test("uses upsert when a vector is set", () => {
    expect(new UpsertCommand({ id: "a", vector: [0.1] }).endpoint).toBe("upsert");
  });
});
