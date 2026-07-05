import { NextRequest, NextResponse } from "next/server";
import { exportPilotCsv, PilotTable } from "@/lib/pilot-store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? request.nextUrl.searchParams.get("token");
  if (!process.env.ADMIN_EXPORT_TOKEN || token !== process.env.ADMIN_EXPORT_TOKEN) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const requested = request.nextUrl.searchParams.get("type");
  const table: PilotTable = requested === "usage" ? "usage_events" : "feedback";
  const csv = await exportPilotCsv(table);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nyayai-${table}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
