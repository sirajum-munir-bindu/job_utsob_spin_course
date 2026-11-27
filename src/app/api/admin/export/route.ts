import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import ExcelJS from "exceljs";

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

    // Fetch all matching records sorted by newest registration
    const records = await db.participant.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: 0,
      take: 100000,
    });

    // Create Excel Workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Job Utsob Course Spin Wheel Admin";
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet("Participants", {
      views: [{ showGridLines: true }],
    });

    // Title Row
    worksheet.mergeCells("A1:G1");
    const titleCell = worksheet.getCell("A1");
    titleCell.value = "Course Discount Spin Wheel - Participant Records";
    titleCell.font = { name: "Arial", size: 16, bold: true, color: { argb: "FFFFFFFF" } };
    titleCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1E3A8A" }, // Royal Navy Blue
    };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };
    worksheet.getRow(1).height = 36;

    // Subtitle Row
    worksheet.mergeCells("A2:G2");
    const subCell = worksheet.getCell("A2");
    subCell.value = `Export Generated: ${new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })} (Asia/Dhaka) | Total Records: ${records.length}`;
    subCell.font = { name: "Arial", size: 10, italic: true, color: { argb: "FF475569" } };
    subCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF1F5F9" },
    };
    subCell.alignment = { vertical: "middle", horizontal: "center" };
    worksheet.getRow(2).height = 22;

    // Header Row
    const headers = [
      { header: "SL", key: "sl", width: 8 },
      { header: "Full Name", key: "fullName", width: 28 },
      { header: "Email Address", key: "email", width: 32 },
      { header: "Phone Number", key: "phone", width: 18 },
      { header: "Discount Percentage", key: "discountPercentage", width: 22 },
      { header: "Registration Date", key: "createdAt", width: 22 },
      { header: "Spin Date", key: "spunAt", width: 22 },
    ];

    const headerRow = worksheet.getRow(4);
    headers.forEach((col, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = col.header;
      cell.font = { name: "Arial", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF3B82F6" },
      };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "thin", color: { argb: "FFCBD5E1" } },
        bottom: { style: "medium", color: { argb: "FF1E3A8A" } },
        left: { style: "thin", color: { argb: "FFCBD5E1" } },
        right: { style: "thin", color: { argb: "FFCBD5E1" } },
      };
    });
    headerRow.height = 28;

    // Populate Data Rows
    records.forEach((record, index) => {
      const row = worksheet.getRow(5 + index);
      const isEven = index % 2 === 0;
      const rowBg = isEven ? "FFFFFFFF" : "FFF8FAFC";

      const discountDisplay = record.hasSpun && record.discountPercentage !== null
        ? `${record.discountPercentage}% OFF`
        : "Pending (Not Spun)";

      const regDate = record.createdAt
        ? new Date(record.createdAt).toLocaleString("en-US", { timeZone: "Asia/Dhaka" })
        : "N/A";

      const spinDate = record.spunAt
        ? new Date(record.spunAt).toLocaleString("en-US", { timeZone: "Asia/Dhaka" })
        : "Not Spun";

      const values = [
        index + 1,
        record.fullName,
        record.email,
        record.phone,
        discountDisplay,
        regDate,
        spinDate,
      ];

      values.forEach((val, colIdx) => {
        const cell = row.getCell(colIdx + 1);
        cell.value = val;
        cell.font = { name: "Arial", size: 10, color: { argb: "FF0F172A" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: rowBg },
        };
        cell.border = {
          top: { style: "thin", color: { argb: "FFE2E8F0" } },
          bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
          left: { style: "thin", color: { argb: "FFE2E8F0" } },
          right: { style: "thin", color: { argb: "FFE2E8F0" } },
        };

        if (colIdx === 0 || colIdx === 3 || colIdx === 4 || colIdx === 5 || colIdx === 6) {
          cell.alignment = { vertical: "middle", horizontal: "center" };
        } else {
          cell.alignment = { vertical: "middle", horizontal: "left" };
        }

        if (colIdx === 4 && record.hasSpun && record.discountPercentage) {
          if (record.discountPercentage >= 50) {
            cell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FF991B1B" } };
          }
        }
      });

      row.height = 22;
    });

    headers.forEach((col, i) => {
      worksheet.getColumn(i + 1).width = Math.max(col.width, 14);
    });

    const buffer = await workbook.xlsx.writeBuffer();

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const filename = `Course_Discount_Participants_${timestamp}.xlsx`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err: unknown) {
    console.error("Excel export error:", err);
    return NextResponse.json(
      { error: "Failed to generate Excel export." },
      { status: 500 }
    );
  }
}
