import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const discountFilter = searchParams.get("discount") || "all";
    const sort = searchParams.get("sort") || "createdAt_desc";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "10", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }

    if (discountFilter !== "all") {
      if (discountFilter === "pending") {
        where.hasSpun = false;
      } else {
        const discountNum = parseInt(discountFilter, 10);
        if (!isNaN(discountNum)) {
          where.discountPercentage = discountNum;
          where.hasSpun = true;
        }
      }
    }

    let orderBy: any = { createdAt: "desc" };
    if (sort === "createdAt_asc") {
      orderBy = { createdAt: "asc" };
    } else if (sort === "discount_desc") {
      orderBy = { discountPercentage: "desc" };
    } else if (sort === "discount_asc") {
      orderBy = { discountPercentage: "asc" };
    }

    const [participants, totalCount] = await Promise.all([
      db.participant.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      db.participant.count({ where }),
    ]);

    const [totalParticipants, totalSpun, spunStats] = await Promise.all([
      db.participant.count(),
      db.participant.count({ where: { hasSpun: true } }),
      db.participant.aggregate({
        where: { hasSpun: true },
        _avg: { discountPercentage: true },
        _max: { discountPercentage: true },
      }),
    ]);

    const stats = {
      totalParticipants,
      totalSpins: totalSpun,
      pendingSpins: totalParticipants - totalSpun,
      averageDiscount: spunStats._avg?.discountPercentage
        ? Math.round(spunStats._avg.discountPercentage * 10) / 10
        : 0,
      highestDiscount: spunStats._max?.discountPercentage || 0,
    };

    return NextResponse.json({
      success: true,
      data: participants,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit) || 1,
      },
      stats,
    });
  } catch (err: unknown) {
    console.error("Fetch participants error:", err);
    return NextResponse.json(
      { error: "Failed to fetch participant records." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Participant ID is required" }, { status: 400 });
    }

    const deleted = await db.participant.delete({ where: { id } });

    if (!deleted) {
      return NextResponse.json({ error: "Participant record not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Participant deleted successfully",
    });
  } catch (err: unknown) {
    console.error("Delete participant error:", err);
    return NextResponse.json(
      { error: "Failed to delete participant." },
      { status: 500 }
    );
  }
}
