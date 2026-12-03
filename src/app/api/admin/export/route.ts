import ExcelJS from "exceljs";
import { db } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const STATUS_AR: Record<string, string> = { PUBLISHED: "منشور", REVIEW: "قيد المراجعة", DRAFT: "مسودة", ARCHIVED: "مؤرشف" };
const COND_AR: Record<string, string> = { UNVERIFIED: "غير محددة", NEW: "جديد", USED: "مستعمل" };

/** Excel export of every device with its current quantity and price (control panel users only). */
export async function GET(req: Request) {
  try {
    await requireUser();
  } catch (e) {
    if (e instanceof AuthError) return new Response("Unauthorized", { status: 401 });
    throw e;
  }

  const devices = await db.device.findMany({
    where: { deletedAt: null },
    include: { category: true },
    orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
  });
  const origin = new URL(req.url).origin;

  const wb = new ExcelJS.Workbook();
  wb.creator = "Omantel Assets";
  wb.created = new Date();
  const ws = wb.addWorksheet("الأجهزة", { views: [{ rightToLeft: true, state: "frozen", ySplit: 1 }] });
  ws.columns = [
    { header: "رقم البند في الإكسل", key: "item", width: 12 },
    { header: "اسم الجهاز", key: "nameAr", width: 44 },
    { header: "Device name", key: "nameEn", width: 44 },
    { header: "الشركة", key: "brand", width: 24 },
    { header: "الموديل", key: "model", width: 22 },
    { header: "القسم", key: "category", width: 18 },
    { header: "الكمية", key: "qty", width: 9 },
    { header: "الحالة", key: "condition", width: 12 },
    { header: "سعر السوق التقديري (ر.ع)", key: "price", width: 16 },
    { header: "الإجمالي (ر.ع)", key: "total", width: 14 },
    { header: "حالة النشر", key: "status", width: 14 },
    { header: "جديد (غير موجود في الإكسل)", key: "isNew", width: 14 },
    { header: "عدد المواصفات", key: "specs", width: 10 },
    { header: "رابط الجهاز", key: "link", width: 60 },
  ];

  devices.forEach((d, i) => {
    const price = d.marketPriceOMR == null ? null : Number(d.marketPriceOMR);
    const r = i + 2;
    const row = ws.addRow({
      item: d.sourceItemNos.join(" + "),
      nameAr: d.nameAr,
      nameEn: d.nameEn,
      brand: d.brand ?? "",
      model: d.model ?? "",
      category: d.category?.nameAr ?? "",
      qty: d.quantity,
      condition: COND_AR[d.condition] ?? d.condition,
      price,
      total: price == null ? null : { formula: `G${r}*I${r}`, result: price * d.quantity },
      status: STATUS_AR[d.status] ?? d.status,
      isNew: d.sourceItemNos.length === 0 ? "نعم" : "",
      specs: d.specsAr.length,
      link: d.status === "PUBLISHED" ? { text: `${origin}/ar/equipment/${d.slug}`, hyperlink: `${origin}/ar/equipment/${d.slug}` } : "",
    });
    row.getCell("price").numFmt = "#,##0.000";
    row.getCell("total").numFmt = "#,##0.000";
  });

  const last = devices.length + 1;
  const sum = ws.addRow({ nameAr: "المجموع", qty: { formula: `SUM(G2:G${last})` }, total: { formula: `SUM(J2:J${last})` } });
  sum.font = { bold: true };
  sum.getCell("total").numFmt = "#,##0.000";

  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: "FFFFFFFF" } };
  head.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B2545" } };
  head.alignment = { vertical: "middle", wrapText: true };
  head.height = 32;
  ws.autoFilter = { from: "A1", to: `N${last}` };

  const buf = await wb.xlsx.writeBuffer();
  const date = new Date().toISOString().slice(0, 10);
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="omantel-assets-${date}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
