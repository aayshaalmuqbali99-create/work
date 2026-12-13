import { getTranslations } from "next-intl/server";
import { CheckCircle2, GraduationCap, HandHeart, Landmark, MonitorPlay, ShoppingBag, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "./reveal";
import type { SectionText } from "./types";

/**
 * The platform's goals: the two Omantel Lab goals (support education; donate or sell), then the museum,
 * employee contributions and the retail-outlet screen (a proposal, labelled as such).
 */
export async function GoalsSection({ text = {} }: { text?: SectionText }) {
  const t = await getTranslations("Home");
  const goals = [
    { tag: t("goal1Tag"), title: t("goal1Title"), subtitle: t("goal1Subtitle"), desc: t("goal1Desc"), points: t("goal1Points").split("|"), icon: GraduationCap, accent: "from-[#2D13EA] to-[#FF7800]" },
    { tag: t("goal2Tag"), title: t("goal2Title"), subtitle: t("goal2Subtitle"), desc: t("goal2Desc"), points: t("goal2Points").split("|"), icon: HandHeart, accent: "from-[#2D13EA] to-[#9C94FF]", icon2: ShoppingBag },
  ];
  const heritage = [
    { tag: t("goal3Tag"), title: t("goal3Title"), desc: t("goal3Desc"), points: t("goal3Points").split("|"), icon: Landmark, href: "/museum", proposal: false },
    { tag: t("goal4Tag"), title: t("goal4Title"), desc: t("goal4Desc"), points: t("goal4Points").split("|"), icon: Users, href: "/contribute", proposal: false },
    { tag: t("goal5Tag"), title: t("goal5Title"), desc: t("goal5Desc"), points: t("goal5Points").split("|"), icon: MonitorPlay, href: "/outlets", proposal: true },
  ];
  return (
    <section aria-labelledby="goals-title" className="relative overflow-hidden py-16">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-teal-light/50 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 id="goals-title" className="text-h2 font-bold tracking-tight text-navy">{text.title || t("goalsTitle")}</h2>
        </Reveal>
        <ul className="mt-10 grid gap-6 lg:grid-cols-2">
          {goals.map((g, i) => {
            const Icon = g.icon;
            return (
              <li key={g.title}>
                <Reveal delay={i * 0.12} className="h-full">
                  <article className={`group relative h-full rounded-[26px] bg-gradient-to-br ${g.accent} p-[1.5px] shadow-xl shadow-navy/10 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl`}>
                    <div className="relative h-full overflow-hidden rounded-[25px] bg-surface p-7 sm:p-9">
                      <span aria-hidden="true" className={`absolute -end-10 -top-10 size-40 rounded-full bg-gradient-to-br ${g.accent} opacity-10 transition-transform duration-700 group-hover:scale-125`} />
                      <div className="flex items-center gap-4">
                        <span className={`grid size-14 place-items-center rounded-2xl bg-gradient-to-br ${g.accent} text-white shadow-lg`}>
                          <Icon className="size-7" aria-hidden="true" />
                        </span>
                        <span className="rounded-full bg-canvas px-3 py-1 text-xs font-bold text-navy">{g.tag}</span>
                      </div>
                      <h4 className="mt-6 text-2xl font-bold text-navy">
                        <span className="font-mono text-navy" dir="ltr">0{i + 1}</span> <span className="text-line">|</span> {g.title}
                      </h4>
                      <p className="mt-2 text-lg font-semibold text-navy">{g.subtitle}</p>
                      <p className="mt-4 leading-relaxed text-muted">{g.desc}</p>
                      <ul className="mt-6 space-y-3">
                        {g.points.map((p) => (
                          <li key={p} className="flex items-start gap-2.5 font-medium text-ink">
                            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-navy" aria-hidden="true" />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <Reveal className="mx-auto mt-14 max-w-3xl text-center">
          <h3 className="text-2xl font-bold tracking-tight text-navy">{t("goalsMoreTitle")}</h3>
        </Reveal>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {heritage.map((g, i) => {
            const Icon = g.icon;
            return (
              <li key={g.title}>
                <Reveal delay={i * 0.1} className="h-full">
                  <Link href={g.href} className={`group flex h-full flex-col rounded-[24px] border p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-7 ${g.proposal ? "border-dashed border-[#FF7800]/60 bg-[#FFF8F1]" : "border-line bg-surface"}`}>
                    <div className="flex items-center gap-3">
                      <span className={`grid size-12 place-items-center rounded-2xl text-white shadow-md ${g.proposal ? "bg-[#FF7800]" : "bg-[#121018]"}`}>
                        <Icon className="size-6" aria-hidden="true" />
                      </span>
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${g.proposal ? "bg-[#FF7800] text-white" : "bg-canvas text-navy"}`}>{g.tag}</span>
                    </div>
                    <h4 className="mt-5 text-xl font-bold text-navy">
                      <span className="font-mono" dir="ltr">0{i + 3}</span> <span className="text-line">|</span> {g.title}
                    </h4>
                    <p className="mt-3 leading-relaxed text-muted">{g.desc}</p>
                    <ul className="mt-5 space-y-2.5">
                      {g.points.map((p) => (
                        <li key={p} className="flex items-start gap-2.5 text-sm font-medium text-ink">
                          <CheckCircle2 className={`mt-0.5 size-4 shrink-0 ${g.proposal ? "text-[#E06A00]" : "text-navy"}`} aria-hidden="true" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
