import { describe, expect, test } from "bun:test";
import { StartResumableQueryCommand } from "./start";

describe("StartResumableQueryCommand - endpoint", () => {
  test("uses resumable-query when data is explicitly undefined", () => {
    const command = new StartResumableQueryCommand({
      maxIdle: 60,
      topK: 1,
      vector: [0.1, 0.2],
      data: undefined,
    });

    expect(command.endpoint).toBe("resumable-query");
  });
});
