import { HOME_BATCH_LIMIT } from "@/lib/constants";
import type { BatchQuery } from "@/lib/types";

export const batchKeys = {
  all: ["batches"] as const,
  list: (query: BatchQuery) => ["batches", "list", query] as const,
  latest: [
    "batches",
    "list",
    {
      sort: "harvest-soonest",
      page: 1,
      limit: HOME_BATCH_LIMIT,
    },
  ] as const,
};
