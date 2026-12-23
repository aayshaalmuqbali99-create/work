import { BrandItem } from "@/components/studio/settings";
import { requireAdminPage } from "@/lib/auth";
import { adminView } from "@/lib/content";
export default async function BrandPage() {
  await requireAdminPage();
  const { brand } = await adminView();
  const img = "image/png,image/jpeg,image/webp,image/svg+xml";
  return <><h1 className="t-title">Logo, font, portrait</h1><p className="mt-2 mb-8 max-w-[60ch] text-slate">Seen only by people who are signed in.</p><BrandItem slot="portrait" label="Portrait" hint="Appears inside the large diamond on the homepage. A square photo with space around the face works best." accept={img} current={brand.portrait} /><BrandItem slot="logo" label="Logo for white backgrounds" hint="Upload only if you need a different official version." accept={img} current={brand.logo} /><BrandItem slot="logoWhite" dark label="Logo for navy backgrounds" hint="The white version of the same logo." accept={img} current={brand.logoWhite} /><BrandItem slot="font" label="Official font" hint="WOFF2, WOFF, TTF or OTF. When uploaded, the whole platform uses it." accept=".woff2,.woff,.ttf,.otf" current={brand.font} /></>;
}
