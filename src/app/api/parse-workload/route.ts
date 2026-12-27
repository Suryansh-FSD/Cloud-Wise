import { NextResponse } from "next/server";
import { z } from "zod";
import {
  WORKLOAD_TEMPLATES,
  type WorkloadType,
} from "@/config/cloud-config";
import type { WorkloadInput } from "@/lib/types";

const requestSchema = z.object({
  description: z.string().trim().min(8).max(1000),
});

function deterministicParse(description: string): WorkloadInput {
  const lower = description.toLowerCase();

  let workloadType: WorkloadType = "Custom Workload";
  if (lower.includes("erp") || lower.includes("attendance") || lower.includes("grading")) {
    workloadType = "College ERP";
  } else if (lower.includes("food") || lower.includes("delivery") || lower.includes("restaurant")) {
    workloadType = "Food Delivery";
  } else if (lower.includes("shop") || lower.includes("ecommerce") || lower.includes("e-commerce") || lower.includes("store")) {
    workloadType = "E-commerce";
  } else if (lower.includes("video") || lower.includes("stream") || lower.includes("media")) {
    workloadType = "Video Streaming";
  } else if (lower.includes("portal") || lower.includes("campus") || lower.includes("student")) {
    workloadType = "Campus Portal";
  }

  const template = WORKLOAD_TEMPLATES[workloadType];

  const userMatch = lower.match(/(\d[\d,]*)\s*(?:users?|students?|customers?)/);
  const users = userMatch
    ? Math.max(1, Math.min(1_000_000, Number(userMatch[1].replace(/,/g, ""))))
    : template.defaultUsers;

  const storageMatch = lower.match(/(\d[\d,]*)\s*(?:gb|tb)\s*(?:of\s*)?(?:storage|disk|data)?/);
  let storageGb = template.defaultStorageGb;
  if (storageMatch) {
    const raw = Number(storageMatch[1].replace(/,/g, ""));
    storageGb = storageMatch[0].includes("tb") ? raw * 1000 : raw;
  }

  const transferMatch = lower.match(/(\d[\d,]*)\s*(?:gb|tb)\s*(?:egress|transfer|bandwidth|out)/);
  let dataOutGb = template.defaultDataOutGb;
  if (transferMatch) {
    const raw = Number(transferMatch[1].replace(/,/g, ""));
    dataOutGb = transferMatch[0].includes("tb") ? raw * 1000 : raw;
  }

  const osControlRequired =
    lower.includes("root") ||
    lower.includes("os control") ||
    lower.includes("kernel") ||
    lower.includes("ffmpeg") ||
    lower.includes("docker") ||
    lower.includes("custom vm") ||
    template.defaultOsControlRequired;

  const campusDataRequired =
    lower.includes("on campus") ||
    lower.includes("on-campus") ||
    lower.includes("campus only") ||
    lower.includes("campus-only") ||
    lower.includes("private") ||
    lower.includes("intranet") ||
    template.defaultCampusDataRequired;

  const peakMatch = lower.match(/(\d[\d,]*)\s*(?:req\/s|rps|requests)/);
  let trafficCurve = [...template.trafficCurve];
  if (peakMatch) {
    const desiredPeak = Math.max(10, Math.min(50_000, Number(peakMatch[1].replace(/,/g, ""))));
    const currentPeak = Math.max(...trafficCurve, 1);
    const scale = desiredPeak / currentPeak;
    trafficCurve = trafficCurve.map((v) => Math.max(1, Math.round(v * scale)));
  }

  const nameWords = description
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 4)
    .join(" ");

  return {
    workloadName: nameWords.length >= 2 ? nameWords : `${workloadType} App`,
    users,
    workloadType,
    trafficCurve,
    storageGb,
    dataOutGb,
    osControlRequired,
    campusDataRequired,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a workload description (8–1000 characters)." },
      { status: 400 }
    );
  }

  // Deterministic fallback always works; if HUGGINGFACE_API_TOKEN is present,
  // we can enrich via free HF Inference API with strict timeout & fallback.
  const hfToken = process.env.HUGGINGFACE_API_TOKEN?.trim();
  if (hfToken) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const hfRes = await fetch(
        "https://api-inference.huggingface.co/models/Qwen/Qwen2.5-7B-Instruct",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${hfToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: `Extract JSON with keys workloadName, users (int), workloadType (one of: College ERP, Food Delivery, E-commerce, Video Streaming, Campus Portal, Custom Workload), storageGb (int), dataOutGb (int), osControlRequired (bool), campusDataRequired (bool) from: "${parsed.data.description}". Return ONLY valid JSON.`,
            parameters: { max_new_tokens: 200, temperature: 0.1 },
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timeout);
      if (hfRes.ok) {
        const json = await hfRes.json();
        const text = Array.isArray(json) ? json[0]?.generated_text ?? "" : "";
        const match = typeof text === "string" ? text.match(/\{[\s\S]*\}/) : null;
        if (match) {
          const candidate = JSON.parse(match[0]);
          const fallback = deterministicParse(parsed.data.description);
          return NextResponse.json({
            source: "huggingface",
            workload: {
              ...fallback,
              ...candidate,
              trafficCurve: fallback.trafficCurve,
            },
          });
        }
      }
    } catch {
      // Fall back to deterministic parser silently
    }
  }

  const workload = deterministicParse(parsed.data.description);
  return NextResponse.json({ source: "deterministic", workload }, { status: 200 });
}
