import type { NAMESPACE } from "@commands/client/types";
import { Command, withOptionalNamespace } from "@commands/command";

type ResetEndpointVariants = `reset` | `reset/${NAMESPACE}` | `reset?all`;

export type ResetCommandOptions =
  | { namespace?: string; all?: never }
  | { namespace?: never; all?: true };
export class ResetCommand extends Command<string> {
  constructor(options?: ResetCommandOptions) {
    const endpoint: ResetEndpointVariants = withOptionalNamespace("reset", options?.namespace);
    super([], endpoint === "reset" && options?.all ? "reset?all" : endpoint);
  }
}
