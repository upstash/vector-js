import type { Index, QueryResult } from "../../../platforms/nodejs";
import { expectTypeOf, test } from "vitest";

type Metadata = { genre: string; year: number };
const payload = { vector: [0.1], topK: 1, maxIdle: 60, includeMetadata: true };

test("fetchNext keeps the index metadata type", () => {
  const _start = (index: Index<Metadata>) => index.resumableQuery(payload);
  type Query = Awaited<ReturnType<typeof _start>>;

  expectTypeOf<Awaited<ReturnType<Query["fetchNext"]>>>().toEqualTypeOf<QueryResult<Metadata>[]>();
});

test("fetchNext keeps a namespace query's metadata override", () => {
  type Override = { director: string };
  const _start = (index: Index<Metadata>) =>
    index.namespace("films").resumableQuery<Override>(payload);
  type Query = Awaited<ReturnType<typeof _start>>;

  expectTypeOf<Awaited<ReturnType<Query["fetchNext"]>>>().toEqualTypeOf<QueryResult<Override>[]>();
});
