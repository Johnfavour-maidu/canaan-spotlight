import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(
  "create role anon;create role authenticated;create role service_role; create schema storage; create table storage.buckets(id text,name text,public boolean,file_size_limit int, allowed_mime_types text[]);",
);
await db.exec(fs.readFileSync("schema.sql", "utf8"));
await db.exec(
  `select save_settings(jsonb_set(info,'{categories,0}','"Meals"')) from spotlight where id='settings';select count_hit('sample0',true);select throttle('test');`,
);
assert.deepEqual(
  (
    await db.query(
      "select info->>'category' as name,clicks from spotlight where id='sample0'",
    )
  ).rows[0],
  { name: "Meals", clicks: 1 },
);
assert.equal(
  (await db.query("select throttle('test') as hits")).rows[0].hits,
  2,
);
console.log("Schema and functions passed");
await db.close();
