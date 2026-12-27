import { NextResponse } from "next/server";
import { evaluateWorkload } from "@/lib/estimate";
import { validateWorkloadInput } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        valid: false,
        error: "Malformed JSON request body.",
      },
      { status: 400 }
    );
  }

  const validation = validateWorkloadInput(body);
  if (!validation.success) {
    return NextResponse.json(
      {
        valid: false,
        error: "Workload validation failed.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const result = evaluateWorkload(validation.data);
  return NextResponse.json(result, { status: 200 });
}
