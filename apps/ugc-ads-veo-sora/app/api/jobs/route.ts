import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getClient } from "@/lib/clients";
import { listJobs } from "@/lib/store";

export async function GET(request: NextRequest) {
  const clientId = request.nextUrl.searchParams.get("client") ?? "";
  if (!getClient(clientId)) {
    return NextResponse.json({ error: "Unknown client." }, { status: 400 });
  }
  const jobs = await listJobs(clientId);
  return NextResponse.json({ jobs });
}
