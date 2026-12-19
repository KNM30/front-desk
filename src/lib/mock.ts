import { isDeepStrictEqual } from "node:util";
import { agency, sets } from "../config/questions";
import type { Receipt } from "../types/quote";
import type { Entry, Repository } from "./intake";
const records = new Map<string, { entry: Entry; receipt: Receipt }>();
export const mock: Repository = {
  async agency() {
    return agency;
  },
  async questions(type) {
    return sets[type];
  },
  async save(entry) {
    const previous = records.get(entry.id);
    if (previous)
      return isDeepStrictEqual(previous.entry, entry)
        ? { created: false, receipt: previous.receipt }
        : null;
    const receipt = {
      reference: "FD-" + (1058 + records.size),
      submittedAt: new Date().toISOString(),
    };
    records.set(entry.id, { entry, receipt });
    return { created: true, receipt };
  },
};
