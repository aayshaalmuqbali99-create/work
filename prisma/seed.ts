/**
 * Seed / re-import. Safe to run many times:
 *  - categories are upserted by key (names refreshed),
 *  - devices are created only if their sourceKey does not exist yet — admin edits are never overwritten,
 *  - museum pieces are created (published) only if their slug does not exist yet — never overwritten or re-created,
 *  - the first ADMIN is created only when no admin exists and ADMIN_EMAIL / ADMIN_PASSWORD are set.
 *
 * Run: npm run db:seed
 */
import { PrismaClient, Prisma } from "@prisma/client";
import { hash, verify } from "@node-rs/argon2";
import curated from "../src/data/equipment.json";
import inventory from "../src/data/inventory-rows.json";
import extra from "../content/extra-devices.json";
import updates from "../content/device-updates.json";
import adminReset from "../content/admin-reset.json";
import museumPieces from "../content/museum-pieces.json";
import { slugify } from "../src/lib/slug";

const db = new PrismaClient();

const CATEGORIES = [
  { key: "electronics", nameEn: "Electronics", nameAr: "الإلكترونيات" },
  { key: "electrical", nameEn: "Electrical Engineering", nameAr: "الهندسة الكهربائية" },
  { key: "telecom", nameEn: "Telecommunications", nameAr: "الاتصالات" },
  { key: "microscopy", nameEn: "Microscopy & Inspection", nameAr: "المجاهر والفحص" },
  { key: "soldering", nameEn: "Soldering & Repair", nameAr: "اللحام والإصلاح" },
  { key: "automation", nameEn: "Automation", nameAr: "الأتمتة" },
  { key: "laboratory", nameEn: "Laboratory Equipment", nameAr: "معدات المختبرات" },
];

const keyFor = (items: number[]) => `inventory-v1:${items.join("+")}`;

async function uniqueSlug(base: string) {
  let slug = base;
  for (let i = 2; await db.device.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`;
  return slug;
}

async function main() {
  // categories
  const cat: Record<string, string> = {};
  for (const [i, c] of CATEGORIES.entries()) {
    const row = await db.category.upsert({
      where: { key: c.key },
      update: { nameEn: c.nameEn, nameAr: c.nameAr },
      create: { ...c, sortOrder: i },
    });
    cat[c.key] = row.id;
  }

  const rows = new Map(inventory.rows.map((r) => [r.itemNo, r]));
  let created = 0;
  let skipped = 0;

  // 1) curated, verified devices → PUBLISHED
  for (const [i, d] of curated.devices.entries()) {
    const sourceKey = keyFor(d.itemNos);
    if (await db.device.findUnique({ where: { sourceKey } })) { skipped++; continue; }
    await db.device.create({
      data: {
        slug: await uniqueSlug(d.slug),
        status: "PUBLISHED",
        categoryId: cat[d.category],
        archetype: d.archetype,
        brand: d.brand,
        model: d.model,
        nameEn: d.nameEn,
        nameAr: d.nameAr,
        descEn: d.descEn,
        descAr: d.descAr,
        usesEn: d.usesEn,
        usesAr: d.usesAr,
        benefitsEn: d.benefitsEn,
        benefitsAr: d.benefitsAr,
        condition: "UNVERIFIED",
        quantity: d.quantity,
        marketPriceOMR: new Prisma.Decimal(d.indicativeNewUnitPriceOMR),
        sourceItemNos: d.itemNos,
        sourceKey,
        sourceDescription: d.itemNos.map((n) => rows.get(n)?.description).join(" + "),
        sortOrder: i,
        images: { create: [{ url: d.photo.src, width: d.photo.width, height: d.photo.height, sourcePhoto: d.photo.sourcePhoto }] },
        inventory: { create: [{ type: "IMPORT", delta: d.quantity, quantityAfter: d.quantity, reason: `Workbook items ${d.itemNos.join(", ")}` }] },
      },
    });
    created++;
  }

  // 2) remaining workbook rows (photo not confirmed) → REVIEW queue, never public until approved
  const curatedItems = new Set(curated.devices.flatMap((d) => d.itemNos));
  for (const r of inventory.rows) {
    if (curatedItems.has(r.itemNo)) continue;
    const sourceKey = keyFor([r.itemNo]);
    if (await db.device.findUnique({ where: { sourceKey } })) { skipped++; continue; }
    const photo = r.suggestedPhoto ? inventory.photos[String(r.suggestedPhoto) as keyof typeof inventory.photos] : undefined;
    await db.device.create({
      data: {
        slug: await uniqueSlug(slugify(r.description)),
        status: "REVIEW",
        nameEn: r.description,
        condition: "UNVERIFIED",
        quantity: r.quantity,
        marketPriceOMR: new Prisma.Decimal(r.unitPrice),
        sourceItemNos: [r.itemNo],
        sourceKey,
        sourceDescription: r.description,
        sortOrder: 1000 + r.itemNo,
        images: photo ? { create: [{ url: photo.src, width: photo.width, height: photo.height, sourcePhoto: r.suggestedPhoto }] } : undefined,
        inventory: { create: [{ type: "IMPORT", delta: r.quantity, quantityAfter: r.quantity, reason: `Workbook item ${r.itemNo}` }] },
      },
    });
    created++;
  }

  // 3) devices added by the owner outside the workbook (created once; edited in the control panel afterwards)
  for (const [i, d] of extra.devices.entries()) {
    if (await db.device.findUnique({ where: { sourceKey: d.sourceKey } })) { skipped++; continue; }
    await db.device.create({
      data: {
        slug: await uniqueSlug(d.slug),
        status: d.status as "PUBLISHED" | "DRAFT",
        categoryId: cat[d.category] ?? null,
        archetype: d.archetype,
        brand: d.brand,
        model: d.model,
        nameEn: d.nameEn,
        nameAr: d.nameAr,
        descEn: d.descEn,
        descAr: d.descAr,
        usesEn: d.usesEn,
        usesAr: d.usesAr,
        benefitsEn: d.benefitsEn,
        benefitsAr: d.benefitsAr,
        specsEn: (d as { specsEn?: string[] }).specsEn ?? [],
        specsAr: (d as { specsAr?: string[] }).specsAr ?? [],
        condition: ((d as { condition?: "NEW" | "USED" }).condition ?? "UNVERIFIED"),
        quantity: d.quantity,
        marketPriceOMR: d.marketPriceOMR == null ? null : new Prisma.Decimal(d.marketPriceOMR),
        sourceItemNos: [],
        sourceKey: d.sourceKey,
        sortOrder: 500 + i,
        images: { create: d.images.map((im, k) => ({ ...im, sortOrder: k })) },
        inventory: d.quantity > 0 ? { create: [{ type: "ADJUSTMENT", delta: d.quantity, quantityAfter: d.quantity, reason: "Added by owner (photographed unit)" }] } : undefined,
      },
    });
    created++;
  }

  // 4) one-time updates of existing devices (photos / details provided later by the owner)
  for (const u of updates.updates) {
    if (await db.auditLog.findFirst({ where: { entity: "seed", entityId: u.id } })) continue;
    const dev = await db.device.findUnique({ where: { sourceKey: u.sourceKey } });
    if (!dev) continue;
    // Each field is optional: only what the update lists is changed.
    const upd = u as { images?: { url: string; width: number; height: number }[]; brand?: string; model?: string; nameEn?: string; nameAr?: string; descEn?: string; descAr?: string; specsAr?: string[]; specsEn?: string[]; archetype?: string; slug?: string; status?: "PUBLISHED"; category?: string; usesEn?: string[]; usesAr?: string[]; benefitsEn?: string[]; benefitsAr?: string[]; condition?: "NEW" | "USED" | "UNVERIFIED" };
    const cat = upd.category ? await db.category.findUnique({ where: { key: upd.category } }) : null;
    // Optional merge: another workbook item turned out to be the same device (its quantity moves here, it is archived).
    // Optional split: this device is part of another workbook item; its units move out of that item.
    const link = (u as { linkToItem?: { sourceKey: string; units: number } }).linkToItem;
    const owner = link ? await db.device.findUnique({ where: { sourceKey: link.sourceKey } }) : null;
    if (link && owner && owner.id !== dev.id) {
      const left = Math.max(0, owner.quantity - link.units);
      await db.$transaction([
        db.device.update({ where: { id: dev.id }, data: { sourceItemNos: [...new Set([...dev.sourceItemNos, ...owner.sourceItemNos])] } }),
        db.device.update({ where: { id: owner.id }, data: { quantity: left } }),
        db.inventoryTransaction.create({
          data: { deviceId: owner.id, type: "CORRECTION", delta: left - owner.quantity, quantityAfter: left, reason: `${link.units} unit(s) listed separately as ${dev.slug} (same workbook item)` },
        }),
      ]);
    }
    const mergeKey = (u as { mergeFrom?: string }).mergeFrom;
    const other = mergeKey ? await db.device.findUnique({ where: { sourceKey: mergeKey } }) : null;
    if (other && other.id !== dev.id && other.status !== "ARCHIVED") {
      // keepQuantity: the other device was a duplicate entry of units already counted here.
      const keep = (u as { keepQuantity?: boolean }).keepQuantity === true;
      const qty = keep ? dev.quantity : dev.quantity + other.quantity;
      await db.$transaction([
        db.device.update({
          where: { id: dev.id },
          data: { quantity: qty, sourceItemNos: [...new Set([...dev.sourceItemNos, ...other.sourceItemNos])].sort((a, b) => a - b) },
        }),
        ...(keep
          ? []
          : [db.inventoryTransaction.create({
              data: { deviceId: dev.id, type: "CORRECTION", delta: other.quantity, quantityAfter: qty, reason: `Merged workbook item(s) ${other.sourceItemNos.join(", ")} (same device)` },
            })]),
        db.device.update({ where: { id: other.id }, data: { status: "ARCHIVED", slug: `${other.slug}-merged-${other.id.slice(-6)}` } }),
        db.inventoryTransaction.create({
          data: { deviceId: other.id, type: "CORRECTION", delta: -other.quantity, quantityAfter: 0, reason: `Merged into ${dev.slug} (same device)` },
        }),
        db.device.update({ where: { id: other.id }, data: { quantity: 0 } }),
      ]);
    }
    await db.$transaction([
      ...(upd.images
        ? [
            db.deviceImage.deleteMany({ where: { deviceId: dev.id } }),
            db.deviceImage.createMany({ data: upd.images.map((im, k) => ({ deviceId: dev.id, ...im, sortOrder: k })) }),
          ]
        : []),
      db.device.update({
        where: { id: dev.id },
        data: {
          ...(upd.brand !== undefined ? { brand: upd.brand } : {}),
          ...(upd.model !== undefined ? { model: upd.model } : {}),
          ...(upd.nameEn ? { nameEn: upd.nameEn } : {}),
          ...(upd.nameAr ? { nameAr: upd.nameAr } : {}),
          ...(upd.descEn ? { descEn: upd.descEn } : {}),
          ...(upd.descAr ? { descAr: upd.descAr } : {}),
          ...(upd.specsAr ? { specsAr: upd.specsAr } : {}),
          ...(upd.specsEn ? { specsEn: upd.specsEn } : {}),
          ...(upd.archetype ? { archetype: upd.archetype } : {}),
          ...(upd.slug ? { slug: upd.slug } : {}),
          ...(upd.status ? { status: upd.status } : {}),
          ...(cat ? { categoryId: cat.id } : {}),
          ...(upd.usesEn ? { usesEn: upd.usesEn } : {}),
          ...(upd.usesAr ? { usesAr: upd.usesAr } : {}),
          ...(upd.benefitsEn ? { benefitsEn: upd.benefitsEn } : {}),
          ...(upd.benefitsAr ? { benefitsAr: upd.benefitsAr } : {}),
          ...(upd.condition ? { condition: upd.condition } : {}),
        },
      }),
      db.auditLog.create({ data: { action: "seed.update", entity: "seed", entityId: u.id, after: { device: dev.slug } } }),
    ]);
    console.log(`Applied update ${u.id} to ${dev.slug}`);
  }

  // 4b) optional password reset: set ADMIN_RESET_PASSWORD (12+ chars) in the host's env and redeploy.
  //     The first administrator gets that password and all its sessions are signed out. Remove the variable afterwards.
  const reset = process.env.ADMIN_RESET_PASSWORD;
  if (reset) {
    const admin = await db.user.findFirst({ where: { role: "ADMIN", active: true }, orderBy: { createdAt: "asc" } });
    if (reset.length < 12) console.warn("ADMIN_RESET_PASSWORD ignored: use 12 or more characters.");
    else if (admin && !(await verify(admin.passwordHash, reset).catch(() => false))) {
      await db.$transaction([
        db.user.update({ where: { id: admin.id }, data: { passwordHash: await hash(reset) } }),
        db.session.deleteMany({ where: { userId: admin.id } }),
        db.auditLog.create({ data: { action: "auth.password_reset", entity: "user", entityId: admin.id, after: { via: "ADMIN_RESET_PASSWORD" } } }),
      ]);
      console.log("Administrator password reset from ADMIN_RESET_PASSWORD.");
    }
  }

  // 4c) one-time administrator password reset shipped with the code (only an Argon2 hash is stored).
  if (adminReset.passwordHash && !(await db.auditLog.findFirst({ where: { entity: "seed", entityId: adminReset.id } }))) {
    const admin = await db.user.findFirst({ where: { role: "ADMIN", active: true }, orderBy: { createdAt: "asc" } });
    if (admin) {
      await db.$transaction([
        db.user.update({ where: { id: admin.id }, data: { passwordHash: adminReset.passwordHash } }),
        db.session.deleteMany({ where: { userId: admin.id } }),
        db.auditLog.create({ data: { action: "auth.password_reset", entity: "seed", entityId: adminReset.id, after: { user: admin.id } } }),
      ]);
      console.log("Administrator password reset (one-time).");
    }
  }

  // 4c) Omantel Museum starter pieces (create-only; later edits and deletions in the control panel are kept)
  let museumCreated = 0;
  for (const { images, sections, references, ...p } of museumPieces) {
    if (await db.museumItem.findUnique({ where: { slug: p.slug }, select: { id: true } })) continue;
    await db.museumItem.create({
      data: {
        ...p,
        kind: p.kind as "OBJECT" | "PHOTO" | "DOCUMENT",
        status: "PUBLISHED",
        sections: sections as Prisma.InputJsonValue,
        references: references as Prisma.InputJsonValue,
        images: { create: images.map((im, i) => ({ ...im, sortOrder: i })) },
      },
    });
    museumCreated++;
  }
  if (museumCreated) console.log(`Museum pieces created: ${museumCreated}`);

  // 4d) One-time: add the AI usage illustrations ("-scene" images) to museum pieces that existed before them.
  //     Only missing image URLs are added; nothing else on the piece is touched, and it never runs twice,
  //     so an illustration removed later in the control panel stays removed.
  const SCENES_RUN = "museum-usage-scenes-v1";
  if (!(await db.auditLog.findFirst({ where: { entity: "seed", entityId: SCENES_RUN } }))) {
    let scenesAdded = 0;
    for (const piece of museumPieces) {
      const scenes = piece.images.filter((im) => im.url.includes("-scene."));
      if (!scenes.length) continue;
      const item = await db.museumItem.findUnique({
        where: { slug: piece.slug },
        select: { id: true, images: { select: { url: true, sortOrder: true } } },
      });
      if (!item) continue;
      const have = new Set(item.images.map((im) => im.url));
      let next = Math.max(-1, ...item.images.map((im) => im.sortOrder)) + 1;
      for (const im of scenes) {
        if (have.has(im.url)) continue;
        await db.museumImage.create({ data: { ...im, itemId: item.id, sortOrder: next++ } });
        scenesAdded++;
      }
    }
    await db.auditLog.create({ data: { action: "museum.scenes_added", entity: "seed", entityId: SCENES_RUN, after: { added: scenesAdded } } });
    console.log(`Museum usage illustrations added: ${scenesAdded}`);
  }

  // 5) first administrator
  const admins = await db.user.count({ where: { role: "ADMIN" } });
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (admins === 0) {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
      console.warn("No admin created: set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars) in .env and run the seed again.");
    } else {
      await db.user.create({
        data: { email: ADMIN_EMAIL.toLowerCase(), name: ADMIN_NAME || "المسؤول", role: "ADMIN", passwordHash: await hash(ADMIN_PASSWORD) },
      });
      console.log(`Admin created: ${ADMIN_EMAIL}`);
    }
  }

  const [published, review, units] = await Promise.all([
    db.device.count({ where: { status: "PUBLISHED" } }),
    db.device.count({ where: { status: "REVIEW" } }),
    db.device.aggregate({ _sum: { quantity: true } }),
  ]);
  console.log(`Devices created: ${created}, already present: ${skipped}. Published: ${published}, review queue: ${review}, total units: ${units._sum.quantity}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
