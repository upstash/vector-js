import type { NAMESPACE, SparseVector } from "@commands/client/types";
import { Command, withNamespace } from "@commands/command";

type NoInfer<T> = T extends infer U ? U : never;

type VectorPayload<TMetadata> = {
  id: number | string;
  metadata?: NoInfer<TMetadata>;
} & (
  | {
      vector: number[];
      sparseVector?: SparseVector;
    }
  | {
      vector?: number[];
      sparseVector: SparseVector;
    }
  | {
      vector: number[];
      sparseVector: SparseVector;
    }
);

type DataPayload<TMetadata> = {
  id: number | string;
  data: string;
  metadata?: NoInfer<TMetadata>;
};

type Payload<TMetadata> =
  | VectorPayload<TMetadata>
  | DataPayload<TMetadata>
  | VectorPayload<TMetadata>[]
  | DataPayload<TMetadata>[];

type UpsertCommandOptions = { namespace?: string };

type UpsertEndpointVariants =
  | `upsert`
  | `upsert-data`
  | `upsert/${NAMESPACE}`
  | `upsert-data/${NAMESPACE}`;

export class UpsertCommand<TMetadata> extends Command<string> {
  constructor(payload: Payload<TMetadata>, opts?: UpsertCommandOptions) {
    let endpoint: UpsertEndpointVariants = "upsert";

    if (Array.isArray(payload)) {
      const isUpsert = payload.some((p) => isVectorPayload(p));
      endpoint = isUpsert ? "upsert" : "upsert-data";
    } else {
      endpoint = isVectorPayload(payload) ? "upsert" : "upsert-data";
    }

    if (opts?.namespace) {
      endpoint = withNamespace(endpoint, opts.namespace);
    }
    super(payload, endpoint);
  }
}

const isVectorPayload = <TMetadata>(
  payload: VectorPayload<TMetadata> | DataPayload<TMetadata>
): payload is VectorPayload<TMetadata> => {
  const { vector, sparseVector } = payload as { vector?: number[]; sparseVector?: SparseVector };
  return vector !== undefined || sparseVector !== undefined;
};
