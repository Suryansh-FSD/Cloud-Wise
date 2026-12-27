import { handle } from "@/db/handlers";
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return handle(request, (await context.params).id);
}
export const PATCH = GET;
export const DELETE = GET;
