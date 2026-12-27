import { handle } from "@/db/handlers";
export function GET(request: Request) {
  return handle(request);
}
export const POST = GET;
