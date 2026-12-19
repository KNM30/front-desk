import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { wording } from "../src/config/questions";
test("atomic consent, retry and public isolation", async () => {
  const db = new PGlite();
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls;",
  );
  for (const path of ["migrations/001_intake.sql", "seed.sql"])
    await db.exec(readFileSync("supabase/" + path, "utf8"));
  const entry = {
    id: crypto.randomUUID(),
    type: "builders-risk",
    version: 1,
    state: "OH",
    zip: "43035",
    contact: "6145550177",
    name: "Alex",
    answers: {},
    consent: wording("").text,
    grant: wording(""),
  };
  const save = (data: unknown) =>
    db.query("select save_quote($1::jsonb) as result", [JSON.stringify(data)]);
  await assert.rejects(save({ ...entry, grant: {} }));
  assert.equal((await db.query("select * from quote_requests")).rows.length, 0);
  await save(entry);
  await save(entry);
  assert.deepEqual(
    (await db.query("select wording,channels from consent_logs")).rows,
    [{ wording: entry.consent, channels: entry.grant.channels }],
  );
  await db.exec("set role anon");
  await assert.rejects(db.query("select * from quote_requests"));
  await assert.rejects(save(entry));
  await db.close();
});
