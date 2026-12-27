import { it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

it("isolates owners, grants link-only reads and revokes them", async () => {
  const db = new PGlite();
  try {
    const a = crypto.randomUUID(),
      b = crypto.randomUUID(),
      link = crypto.randomUUID();
    await db.exec(`create schema auth;create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');`);
    await db.exec(
      readFileSync("supabase/migrations/001_cloudwise.sql", "utf8"),
    );
    await db.exec(`set role cloudwise_app;set cloudwise.owner='${a}';
 insert into cloudwise.scenarios(owner_id, name,workload_name,users,workload_type,traffic_curve,storage_gb,data_out_gb,os_control_required,campus_data_required,recommendation,cost_breakdown,elasticity_results)
 values ('${a}','Private','ERP',10,'College ERP',to_jsonb(array_fill(1,array[24])),1.25,2,false,false,'{}','{}','{}')`);
    const rows = async () =>
      (await db.query("select name from cloudwise.scenarios")).rows;
    expect(await rows()).toHaveLength(1);
    await db.exec(`set cloudwise.owner='${b}';`);
    expect(await rows()).toHaveLength(0);
    expect(
      (await db.query("delete from cloudwise.scenarios returning id")).rows,
    ).toHaveLength(0);
    await db.exec(
      `set cloudwise.owner='${a}';update cloudwise.scenarios set share_id='${link}';set cloudwise.owner='';set cloudwise.link='${link}';`,
    );
    expect(await rows()).toHaveLength(1);
    expect(
      (
        await db.query(
          "update cloudwise.scenarios set name='Other' returning id",
        )
      ).rows,
    ).toHaveLength(0);
    await db.exec(
      `set cloudwise.owner='${a}';update cloudwise.scenarios set share_id=null;set cloudwise.owner='';`,
    );
    expect(await rows()).toHaveLength(0);
  } finally {
    await db.close();
  }
}, 20000);
