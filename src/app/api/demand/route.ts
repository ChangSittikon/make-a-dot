import { NextResponse } from "next/server";
import { buildDemandAnalytics } from "@/lib/demand-analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await buildDemandAnalytics({ includeAdminFields: false });
    return NextResponse.json({
      success: true,
      mode: "public",
      ...data,
    });
  } catch (error) {
    console.error("[GET /api/demand] Failed:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
