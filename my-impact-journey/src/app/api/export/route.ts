import { Readable } from "node:stream";
import writeXlsx, { type Row, type Sheet } from "write-excel-file/node";
import { adminRoute } from "@/lib/api";
import { exportData, exportZip } from "@/lib/backup";
import { RECORD_TYPES, TYPES, list, rows } from "@/lib/types";

export const maxDuration = 300;
export const GET = (req: Request) =>
  adminRoute(req, async () => {
    const type = new URL(req.url).searchParams.get("type");
    const day = new Date().toISOString().slice(0, 10);
    const headers = (mime: string, ext: string) => ({ "Content-Type": mime, "Content-Disposition": `attachment; filename="my-impact-journey-${day}.${ext}"`, "Cache-Control": "no-store" });
    if (type === "excel") return new Response(new Uint8Array(await workbook()), { headers: headers("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx") });
    if (type === "data") return new Response(JSON.stringify(await exportData(), null, 1), { headers: headers("application/json", "json") });
    return new Response(Readable.toWeb(await exportZip()) as never, { headers: headers("application/zip", "backup.zip") });
  });

/** One sheet per kind of record. */
async function workbook() {
  const { records, files } = await exportData();
  const sheets = RECORD_TYPES.filter((t) => records.some((r) => r.type === t)).map((t): Sheet<never> => {
    const def = TYPES[t];
    const head = [def.titleLabel, "Year", "Visible to managers", ...def.fields.map((f) => f.label), "Files"];
    return {
      sheet: def.many.slice(0, 31),
      stickyRowsCount: 1,
      columns: head.map((_, i) => ({ width: i ? 24 : 42 })),
      data: [
        head.map((value) => ({ value, fontWeight: "bold" as const, backgroundColor: "#0B1A4A", textColor: "#FFFFFF" })),
        ...records.filter((r) => r.type === t).map((r): Row => [
          r.title, r.year, r.visible ? "Yes" : "No",
          ...def.fields.map((f) => {
            const v = r.data[f.key];
            if (f.kind === "list") return list(r.data, f.key).join("\n");
            if (f.kind === "rows") return rows(r.data, f.key).map((x) => f.columns!.filter((c) => x[c.key] !== "" && x[c.key] != null && x[c.key] !== false).map((c) => `${c.label}: ${x[c.key]}`).join("; ")).join("\n");
            return typeof v === "number" ? v : v ? String(v) : null;
          }),
          files.filter((f) => f.record_id === r.id).length,
        ]),
      ],
    };
  });
  return writeXlsx(sheets.length ? sheets : [{ sheet: "Empty", data: [["No records yet"]] }]).toBuffer();
}
