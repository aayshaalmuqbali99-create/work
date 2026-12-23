import path from "node:path";
import { Document, Font, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { currentUser } from "@/lib/auth";
import { fail } from "@/lib/api";
import { view } from "@/lib/content";
import { buildSummary } from "@/lib/summary";

export const maxDuration = 60;
Font.registerHyphenationCallback((w) => [w]);
Font.register({ family: "Kufi", src: path.resolve("public/brand/noto-kufi-arabic.ttf") });
const NAVY = "#0B1A4A", SLATE = "#525E80", LINE = "#DCE1EE", ORANGE = "#FF7A00";
const c = StyleSheet.create({
  page: { paddingHorizontal: 40, paddingTop: 34, paddingBottom: 30, fontFamily: ["Helvetica", "Kufi"], fontSize: 8.6, color: NAVY, lineHeight: 1.35 },
  h2: { fontFamily: ["Helvetica-Bold", "Kufi"], fontSize: 10.5, marginBottom: 4 },
  row: { flexDirection: "row", borderBottomWidth: 0.7, borderBottomColor: LINE, paddingVertical: 4 },
  bold: { fontFamily: ["Helvetica-Bold", "Kufi"] },
});
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const Bullet = ({ children }: { children: string }) => <View style={{ flexDirection: "row", marginBottom: 1.8 }}><View style={{ width: 3.4, height: 3.4, backgroundColor: ORANGE, marginTop: 3.4, marginRight: 5, transform: "rotate(45deg)" }} /><Text style={{ flex: 1 }}>{children}</Text></View>;

export async function GET(_: Request, { params }: { params: Promise<{ year: string }> }) {
  if (!(await currentUser())) return fail(401, "Sign in first.");
  const n = Number((await params).year);
  const { years, records, copy } = await view();
  const y = years.find((x) => x.year === n);
  if (!y) return fail(404, "This year isn't available.");
  const s = buildSummary(y, records, copy);
  // Content is trimmed step by step until the summary fits on one page.
  for (const per of [6, 5, 4, 3, 2]) {
    let pages = 0;
    const full = s.sections.filter((x) => x.items.length);
    const cols = [full.filter((_, i) => i % 2 === 0), full.filter((_, i) => i % 2 === 1)];
    const doc = (
      <Document title={`${copy.name}, ${copy.summaryTitle} ${n}`} author={copy.name}>
        <Page size="A4" style={c.page} wrap>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- PDF image element has no alt */}
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><Image src={path.resolve("public/brand/omantel-en.png")} style={{ width: 86 }} /><Text style={{ color: SLATE }}>{copy.platform}</Text></View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottomWidth: 2.5, borderBottomColor: NAVY, paddingBottom: 10, marginBottom: 12 }}>
            <View style={{ flex: 1, paddingRight: 20 }}><Text style={{ ...c.bold, fontSize: 25, lineHeight: 1.1 }}>{copy.name}</Text><Text style={{ marginTop: 6, fontSize: 10 }}>{copy.summaryTitle} {n}. {copy.department}, {copy.organisation}</Text></View>
            {s.result !== null && <View style={{ alignItems: "flex-end" }}><Text style={{ ...c.bold, fontSize: 38, lineHeight: 1 }}>{s.result}%</Text><Text style={{ marginTop: 3 }}>KPI achievement</Text></View>}
          </View>
          <Text style={c.h2}>Official KPI achievement</Text>
          {!s.kpis.length && <Text>{s.kpiEmpty}</Text>}
          {s.kpis.slice(0, 10).map((k) => <View key={k.id} style={c.row}><Text style={{ flex: 1 }}>{cut(k.title, 90)}</Text><Text style={{ width: 80, textAlign: "right", color: SLATE }}>{k.weight === null ? "" : `Weight ${k.weight}%`}</Text><Text style={{ ...c.bold, width: 60, textAlign: "right" }}>{k.achievement === null ? "–" : `${k.achievement}%`}</Text></View>)}
          {!!s.note && <Text style={{ color: SLATE, marginTop: 4, fontSize: 7.8 }}>{s.note}</Text>}
          <View style={{ flexDirection: "row", gap: 24, marginTop: 13 }}>{cols.map((col, i) => <View key={i} style={{ flex: 1 }}>{col.map((x) => <View key={x.title} style={{ marginBottom: 9 }}><Text style={c.h2}>{x.title}</Text>{x.items.slice(0, per).map((t, k) => <Bullet key={k}>{cut(t, 60 + per * 22)}</Bullet>)}{x.items.length > per && <Text style={{ color: SLATE }}>and {x.items.length - per} more</Text>}</View>)}</View>)}</View>
          {!!s.pillars.length && <View style={{ borderTopWidth: 1, borderTopColor: NAVY, paddingTop: 9, marginTop: 3 }}><Text style={{ ...c.h2, fontSize: 13, marginBottom: 8 }}>{copy.beyondTitle}</Text><View style={{ flexDirection: "row", flexWrap: "wrap" }}>{s.pillars.map((p) => <View key={p.id} style={{ width: "50%", paddingRight: 14, marginBottom: 5 }}><Text style={c.bold}>{p.title}</Text><Text style={{ color: SLATE }}>{cut(p.statement || p.evidence.map((e) => e.title).join(", ") || "Evidence to be added", 40 + per * 16)}</Text></View>)}</View></View>}
          <Text style={{ color: SLATE, fontSize: 7.8, marginTop: 6 }}>{copy.ratingNote}</Text>
          <Text style={{ ...c.bold, fontSize: 11, marginTop: 9 }}>{copy.closing}</Text>
          <Text fixed style={{ position: "absolute", bottom: -20 }} render={({ totalPages }) => { pages = totalPages; return ""; }} />
        </Page>
      </Document>
    );
    const pdf = await renderToBuffer(doc);
    if (pages <= 1 || per === 2) return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="executive-summary-${n}.pdf"`, "Cache-Control": "no-store" } });
  }
}
