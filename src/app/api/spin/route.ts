import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { SpinRequestSchema } from "@/lib/validation";
import { selectWinningDiscount, DISCOUNT_SEGMENTS } from "@/config/discounts";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const parseResult = SpinRequestSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Invalid spin request: participant ID is required." },
        { status: 400 }
      );
    }

    const { participantId } = parseResult.data;

    // Verify participant exists
    const participant = await db.participant.findUnique({
      where: { id: participantId },
    });

    if (!participant) {
      return NextResponse.json(
        { error: "Participant record not found." },
        { status: 404 }
      );
    }

    // STRICT CHECK: Has this participant/email already spun?
    if (participant.hasSpun) {
      return NextResponse.json(
        {
          error: `Second chance not allowed. This email (${participant.email}) has already spun the wheel and received a ${participant.discountPercentage}% discount.`,
          hasSpun: true,
          discountPercentage: participant.discountPercentage,
          studentName: participant.fullName,
          spunAt: participant.spunAt,
        },
        { status: 403 }
      );
    }

    // Securely determine the winning discount on the backend
    const winningSegment = selectWinningDiscount();
    const winningDiscount = winningSegment.discountPercentage;
    const now = new Date();

    // Concurrency-safe atomic database update:
    // Requires `hasSpun === false` at the moment of update.
    // If two requests hit simultaneously, only one will succeed (count === 1).
    const updateResult = await db.participant.updateMany({
      where: {
        id: participantId,
        hasSpun: false,
      },
      data: {
        hasSpun: true,
        discountPercentage: winningDiscount,
        spunAt: now,
      },
    });

    if (updateResult.count === 0) {
      return NextResponse.json(
        { error: "Second chance not allowed. This participant has already completed their spin." },
        { status: 409 }
      );
    }

    // Geometry calculation for the wheel
    const segmentIndex = DISCOUNT_SEGMENTS.findIndex(
      (s) => s.discountPercentage === winningDiscount
    );
    const degreesPerSegment = 360 / DISCOUNT_SEGMENTS.length;
    const segmentCenter = segmentIndex * degreesPerSegment + degreesPerSegment / 2;

    const fullSpins = 5 + Math.floor(Math.random() * 2);
    const naturalOffset = (Math.random() - 0.5) * 14;
    
    let baseAngle = (360 - segmentCenter) % 360;
    if (baseAngle < 0) baseAngle += 360;

    const targetRotation = fullSpins * 360 + baseAngle + naturalOffset;

    return NextResponse.json({
      success: true,
      winningDiscount,
      segmentId: winningSegment.id,
      segmentLabel: winningSegment.label,
      targetRotation,
      studentName: participant.fullName,
      spunAt: now.toISOString(),
      message: `CONGRATULATIONS! You Have Won ${winningDiscount}% OFF!`,
    });
  } catch (err: unknown) {
    console.error("Spin execution error:", err);
    const message = err instanceof Error ? err.message : "An unexpected error occurred while spinning the wheel.";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
