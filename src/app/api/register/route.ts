import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { StudentRegistrationSchema, normalizeBdPhoneNumber } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const parseResult = StudentRegistrationSchema.safeParse(body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.errors.map((e) => e.message).join(", ");
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }

    const { fullName, email, phone } = parseResult.data;
    const cleanEmail = email.toLowerCase().trim();
    const cleanPhone = normalizeBdPhoneNumber(phone);

    // Strict duplicate check: Check strictly by email
    const existingParticipant = await db.participant.findFirst({
      where: { email: cleanEmail },
    });

    if (existingParticipant) {
      // If this specific email has already spun the wheel, strictly deny any second chance
      if (existingParticipant.hasSpun) {
        return NextResponse.json(
          {
            error: `Second chance not allowed. The email (${cleanEmail}) has already spun the wheel and won a ${existingParticipant.discountPercentage}% discount.`,
            hasSpun: true,
            discountPercentage: existingParticipant.discountPercentage,
            studentName: existingParticipant.fullName,
            email: cleanEmail,
            spunAt: existingParticipant.spunAt,
          },
          { status: 409 }
        );
      }

      // If registered with this email previously but hasn't spun yet, allow them to resume their spin
      return NextResponse.json({
        success: true,
        message: "Registration retrieved. You are ready to spin!",
        participant: {
          id: existingParticipant.id,
          fullName: fullName || existingParticipant.fullName,
          email: existingParticipant.email,
          phone: cleanPhone,
          hasSpun: false,
        },
      });
    }

    // New email: create new participant record
    const newParticipant = await db.participant.create({
      data: {
        fullName,
        email: cleanEmail,
        phone: cleanPhone,
        hasSpun: false,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful! You may now spin the discount wheel.",
        participant: {
          id: newParticipant.id,
          fullName: newParticipant.fullName,
          email: newParticipant.email,
          phone: newParticipant.phone,
          hasSpun: false,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("Registration error:", err);
    const message = err instanceof Error ? err.message : "Internal server error occurred while processing registration.";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
