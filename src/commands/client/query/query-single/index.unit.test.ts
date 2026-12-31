import { describe, expect, test } from "bun:test";
import { QueryCommand } from ".";

describe("QueryCommand - endpoint", () => {
  test("uses query when data is explicitly undefined", () => {
    const command = new QueryCommand({ vector: [0.1, 0.2], topK: 1, data: undefined });

    expect(command.endpoint).toBe("query");
  });

  test("uses query-data when data is set", () => {
    const command = new QueryCommand({ data: "hello", topK: 1 });

    expect(command.endpoint).toBe("query-data");
  });
});
