import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { and, desc, eq, or as sqlOr } from "drizzle-orm";
import { z } from "zod";
import { scoped } from "./index";
import { scenarios as s, type ScenarioRow } from "./schema";
import { saveScenarioSchema, updateScenarioSchema } from "@/lib/validation";
import { evaluateWorkload } from "@/lib/estimate";
import type { WorkloadInput } from "@/lib/types";

const patch = updateScenarioSchema
  .extend({ shared: z.boolean().optional() })
  .strict();
const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const missing = () =>
  json({ error: "Scenario unavailable or link revoked." }, 404);
function snapshot(workload: WorkloadInput) {
  const result = evaluateWorkload(workload);
  return {
    ...workload,
    recommendation: result.recommendation,
    costBreakdown: result.costComparison,
    elasticityResults: result.elasticity,
  };
}
function dto(row: ScenarioRow, viewer: string) {
  const { ownerId, shareId, ...rest } = row;
  const editable = ownerId === viewer;
  return { ...rest, editable, shareId: editable ? shareId : null };
}
export async function handle(request: Request, id?: string) {
  const method = request.method;
  if (id !== undefined && !z.uuid().safeParse(id).success)
    return json({ error: "Invalid ID" }, 400);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !process.env.DATABASE_URL)
    return json(
      {
        error:
          "Scenario storage needs Supabase setup. Estimates remain available.",
      },
      503,
    );
  const origin = request.headers.get("origin");
  if (method !== "GET" && origin && origin !== new URL(request.url).origin)
    return json({ error: "Wrong origin" }, 403);
  try {
    const jar = await cookies();
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (updates) =>
          updates.forEach(({ name, value, options }) =>
            jar.set(name, value, options),
          ),
      },
    });
    const owner = (await supabase.auth.getUser()).data.user?.id ?? "";
    if (!owner && !(method === "GET" && id))
      return json(
        { error: "Sign in under Account to use private scenarios." },
        401,
      );
    if (method === "POST") {
      const parsed = saveScenarioSchema.safeParse(
        await request.json().catch(() => null),
      );
      if (!parsed.success)
        return json(
          { error: "Invalid scenario", errors: parsed.error.issues },
          400,
        );
      const { workload, name } = parsed.data;
      const [saved] = await scoped(owner, "", (tx) =>
        tx
          .insert(s)
          .values({ name, ownerId: owner, ...snapshot(workload) })
          .returning(),
      );
      return json({ scenario: dto(saved, owner) }, 201);
    }
    if (!id) {
      const rows = await scoped(owner, "", (tx) =>
        tx
          .select()
          .from(s)
          .where(eq(s.ownerId, owner))
          .orderBy(desc(s.createdAt)),
      );
      return json({ scenarios: rows.map((r) => dto(r, owner)) });
    }
    const mine = and(eq(s.id, id), eq(s.ownerId, owner));
    if (method === "GET") {
      const [row] = await scoped(owner, id, (tx) =>
        tx
          .select()
          .from(s)
          .where(
            owner
              ? sqlOr(
                  and(eq(s.id, id), eq(s.ownerId, owner)),
                  eq(s.shareId, id),
                )
              : eq(s.shareId, id),
          )
          .limit(1),
      );
      return row ? json({ scenario: dto(row, owner) }) : missing();
    }
    if (method === "DELETE") {
      const deleted = await scoped(owner, "", (tx) =>
        tx.delete(s).where(mine).returning({ id: s.id }),
      );
      return deleted.length ? json({ deleted: true, id }) : missing();
    }
    const parsed = patch.safeParse(await request.json().catch(() => null));
    if (!parsed.success || !Object.keys(parsed.data).length)
      return json({ error: "Invalid update" }, 400);
    const { name, workload, shared } = parsed.data;
    const [updated] = await scoped(owner, "", (tx) =>
      tx
        .update(s)
        .set({
          name,
          ...(workload ? snapshot(workload) : {}),
          ...(shared === undefined
            ? {}
            : { shareId: shared ? crypto.randomUUID() : null }),
          updatedAt: new Date(),
        })
        .where(mine)
        .returning(),
    );
    return updated ? json({ scenario: dto(updated, owner) }) : missing();
  } catch {
    return json(
      { error: "Scenario service unavailable. Try again shortly." },
      503,
    );
  }
}
