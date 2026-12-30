import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const url = new URL(req.url);
    const filter = url.searchParams.get("filter") || "ALL";

    // Build the status filter according to the precise schema constraints
    let statusFilter: string | { in: string[] } | undefined = undefined;
    
    switch (filter) {
      case "OPEN":
        statusFilter = { in: ["OPEN", "MATCHING"] };
        break;
      case "NEGOTIATING":
        statusFilter = "NEGOTIATING";
        break;
      case "ACTIVE":
        statusFilter = { in: ["ACTIVE", "PENDING_REVIEW"] };
        break;
      case "COMPLETED":
        statusFilter = { in: ["COMPLETED", "CANCELLED", "DISPUTED"] };
        break;
      default:
        // ALL gets everything
        statusFilter = undefined;
    }

    // Fetch ProblemNode records owned by the user
    const bounties = await prisma.problemNode.findMany({
      where: {
        requesterId: user.id,
        ...(statusFilter ? { status: statusFilter } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        occupation: true,
        resources: true,
        requiredSkills: {
          include: {
            skillTag: true,
          },
        },
        negotiations: {
          include: {
            solver: true,
          },
          orderBy: { createdAt: "desc" },
        },
        upgradeProposals: {
          include: {
            proposer: true,
          },
          orderBy: { createdAt: "desc" },
        },
        requester: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, bounties });
  } catch (error) {
    console.error("[GET /api/bounties/manage] Failed:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
