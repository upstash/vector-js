import { Command, withNamespace } from "@commands/command";
import type { QueryResult } from "@commands/types";
import type { ResumableQueryEndpointVariants, ResumableQueryPayload } from ".";

export type StartResumableQueryResult<TMetadata> = {
  uuid: string;
  scores: QueryResult<TMetadata>[];
};
export class StartResumableQueryCommand<TMetadata> extends Command<
  StartResumableQueryResult<TMetadata>
> {
  constructor(payload: ResumableQueryPayload, namespace?: string) {
    let endpoint: ResumableQueryEndpointVariants = "resumable-query";

    if (payload.data !== undefined) {
      endpoint = "resumable-query-data";
    }

    if (namespace) {
      endpoint = withNamespace(endpoint, namespace);
    }

    super(payload, endpoint);
  }
}
