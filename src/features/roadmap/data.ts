/**
 * Roadmap for rolling out the «أصول عُمانتل» platform inside Omantel and with outside partners.
 * One source for the control-panel tab and the downloadable HTML file (scripts/roadmap-html.ts).
 * Dates are ISO (yyyy-mm-dd). Internal teams are a proposal: edit them to match Omantel's structure.
 */
type T = { ar: string; en: string };

export type Phase = {
  id: string;
  n: number;
  title: T;
  start: string;
  end: string;
  color: string;
  goal: T;
  tasks: T[];
  who: T;
  output: T;
};
export type Gate = { date: string; after: string; title: T; what: T };

export const ROADMAP = {
  start: "2026-12-23",
  end: "2027-05-23",
  approver: { ar: "سامي الغساني", en: "Sami Al Ghassani" },
  title: { ar: "خارطة طريق تنفيذ منصة «أصول عُمانتل»", en: "Implementation roadmap for the Omantel Assets platform" },
  lead: {
    ar: "نبدأ بتسجيل كل المشاريع والأفكار في منصة «فكرة» أو «أحسنت»، ثم نعمل مع الجهات الداخلية في عُمانتل، ثم ننتقل إلى الجهات الخارجية. المدة خمسة أشهر من ٢٣ ديسمبر ٢٠٢٦ حتى اكتمال التنفيذ في ٢٣ مايو ٢٠٢٧. كل الموافقات من سامي الغساني.",
    en: "We start by registering every project and idea on the «Fikra» or «Ahsant» platform, then work with Omantel's internal teams, then move to outside partners. Five months, from 23 December 2026 to completion on 23 May 2027. All approvals come from Sami Al Ghassani.",
  },
  projects: [
    { ar: "منصة «أصول عُمانتل»", en: "Omantel Assets platform", dAr: "المنصة الجامعة التي تضم كل الأقسام بالعربي والإنجليزي.", dEn: "The umbrella platform that holds every section, in Arabic and English." },
    { ar: "لاب عُمانتل", en: "Omantel Lab", dAr: "كتالوج الأجهزة والمعدّات مع صورها ونماذج ثلاثية الأبعاد وطلبات الشراء.", dEn: "Catalogue of devices and equipment with photos, 3D models and purchase requests." },
    { ar: "متحف عُمانتل", en: "Omantel Museum", dAr: "القطع التراثية الموثّقة مع صور الاستخدام التوضيحية.", dEn: "Documented heritage pieces with illustrative usage scenes." },
    { ar: "مساهمات الموظفين", en: "Employee contributions", dAr: "بوابة يشارك فيها الموظفون بالقطع والصور والقصص.", dEn: "A portal where staff share pieces, photos and stories." },
    { ar: "مقترح الصالات", en: "Halls proposal", dAr: "فكرة صالات العرض للمتحف والأجهزة.", dEn: "The idea for exhibition halls for the museum and equipment." },
    { ar: "شاشة «إرث وطن»", en: "«Erth Watan» screen", dAr: "شاشة عرض للقطع التراثية برموز QR تفتح صفحة كل قطعة.", dEn: "A display screen for heritage pieces, with QR codes that open each piece's page." },
  ],
  phases: [
    {
      id: "register", n: 1, color: "#2D13EA",
      title: { ar: "التسجيل في «فكرة» أو «أحسنت»", en: "Register on «Fikra» or «Ahsant»" },
      start: "2026-12-23", end: "2027-01-07",
      goal: { ar: "كل مشروع وفكرة مسجّل رسمياً باسم صاحبه قبل أي خطوة ثانية.", en: "Every project and idea is formally registered under its owner before anything else." },
      tasks: [
        { ar: "تسجيل المشاريع الستة كأفكار منفصلة في «فكرة» أو «أحسنت».", en: "Register the six projects as separate ideas on «Fikra» or «Ahsant»." },
        { ar: "إرفاق وصف قصير وصور ونسخة HTML لكل مشروع.", en: "Attach a short description, photos and the HTML copy to each one." },
        { ar: "تحديد صاحب كل مشروع والفريق المشارك.", en: "Name the owner and team of each project." },
      ],
      who: { ar: "صاحبة المشروع", en: "Project owner" },
      output: { ar: "رقم تسجيل لكل فكرة.", en: "A registration number for each idea." },
    },
    {
      id: "internal", n: 2, color: "#5B3CF0",
      title: { ar: "المراجعة مع الجهات الداخلية", en: "Review with internal teams" },
      start: "2027-01-10", end: "2027-02-04",
      goal: { ar: "كل جهة داخلية تراجع الجزء الذي يخصّها، والأمن السيبراني أولاً.", en: "Each internal team reviews its part, cyber security first." },
      tasks: [
        { ar: "الأمن السيبراني: مراجعة المنصة ومكان استضافتها وصلاحيات الدخول. (الموقع موقوف حالياً حتى تنتهي المراجعة)", en: "Cyber security: review the platform, where it is hosted and who can sign in. (The site is closed until this review is done.)" },
        { ar: "جلسات مع تقنية المعلومات والاتصال المؤسسي والشؤون القانونية وإدارة الأصول والموارد البشرية.", en: "Sessions with IT, Corporate Communications, Legal, Asset Management and HR." },
        { ar: "قائمة واحدة بكل الملاحظات وخطة لمعالجتها.", en: "One list of all findings, with a plan to address them." },
      ],
      who: { ar: "الجهات الداخلية", en: "Internal teams" },
      output: { ar: "تقرير الملاحظات وخطة الاستضافة.", en: "Findings report and hosting plan." },
    },
    {
      id: "build", n: 3, color: "#FF7800",
      title: { ar: "التنفيذ والتجربة الداخلية", en: "Build and internal pilot" },
      start: "2027-02-07", end: "2027-03-18",
      goal: { ar: "المنصة جاهزة على استضافة معتمدة من عُمانتل، ومجرّبة مع الموظفين.", en: "The platform runs on Omantel-approved hosting and has been tried with staff." },
      tasks: [
        { ar: "معالجة ملاحظات الأمن السيبراني ونقل المنصة إلى الاستضافة المعتمدة.", en: "Fix the cyber security findings and move the platform to approved hosting." },
        { ar: "مراجعة بيانات اللاب والمتحف مع أصحابها.", en: "Check the Lab and Museum data with their owners." },
        { ar: "تجربة داخلية مع مجموعة من الموظفين وجمع ملاحظاتهم.", en: "Pilot with a group of staff and collect their feedback." },
      ],
      who: { ar: "فريق المشروع وتقنية المعلومات", en: "Project team and IT" },
      output: { ar: "نسخة داخلية معتمدة ونتائج التجربة.", en: "An approved internal version and pilot results." },
    },
    {
      id: "external", n: 4, color: "#0E9F6E",
      title: { ar: "الشراكات مع الجهات الخارجية", en: "Partnerships with outside bodies" },
      start: "2027-03-21", end: "2027-04-29",
      goal: { ar: "اتفاق على نطاق التعاون مع الوزارات الثلاث.", en: "Agree the scope of cooperation with the three ministries." },
      tasks: [
        { ar: "اجتماع تعريفي مع كل وزارة وعرض المنصة.", en: "An introductory meeting with each ministry, with a demo of the platform." },
        { ar: "تحديد ما تقدّمه كل جهة وما تستفيده.", en: "Set out what each body contributes and gains." },
        { ar: "مسودة اتفاق أو مذكرة تفاهم لكل جهة.", en: "A draft agreement or MoU for each body." },
      ],
      who: { ar: "فريق المشروع مع الوزارات", en: "Project team with the ministries" },
      output: { ar: "نطاق تعاون متفق عليه لكل وزارة.", en: "An agreed scope of cooperation per ministry." },
    },
    {
      id: "launch", n: 5, color: "#E11D74",
      title: { ar: "الإطلاق والتسليم", en: "Launch and handover" },
      start: "2027-05-02", end: "2027-05-23",
      goal: { ar: "إطلاق المنصة رسمياً وتسليم تشغيلها.", en: "Launch the platform officially and hand over its running." },
      tasks: [
        { ar: "الإطلاق الرسمي داخل عُمانتل ومع الشركاء.", en: "Official launch inside Omantel and with partners." },
        { ar: "تدريب الفريق الذي سيشغّل المنصة ويحدّث محتواها.", en: "Train the team that will run the platform and update its content." },
        { ar: "تسليم الوثائق وتقرير ختامي.", en: "Hand over the documents and a closing report." },
      ],
      who: { ar: "فريق المشروع", en: "Project team" },
      output: { ar: "منصة مُطلقة وتقرير ختامي.", en: "A launched platform and closing report." },
    },
  ] satisfies Phase[],
  gates: [
    { date: "2027-01-07", after: "register", title: { ar: "موافقة ١", en: "Approval 1" }, what: { ar: "اعتماد قائمة المشاريع المسجّلة وبدء المراجعة الداخلية.", en: "Approve the registered projects and start the internal review." } },
    { date: "2027-02-04", after: "internal", title: { ar: "موافقة ٢", en: "Approval 2" }, what: { ar: "اعتماد خطة التنفيذ والاستضافة بعد ملاحظات الأمن السيبراني.", en: "Approve the build and hosting plan after the cyber security findings." } },
    { date: "2027-03-18", after: "build", title: { ar: "موافقة ٣", en: "Approval 3" }, what: { ar: "اعتماد النسخة الداخلية والتواصل مع الجهات الخارجية.", en: "Approve the internal version and contact with outside bodies." } },
    { date: "2027-04-29", after: "external", title: { ar: "موافقة ٤", en: "Approval 4" }, what: { ar: "اعتماد نطاق الشراكات قبل التوقيع.", en: "Approve the partnership scope before signing." } },
    { date: "2027-05-23", after: "launch", title: { ar: "الاعتماد النهائي", en: "Final sign-off" }, what: { ar: "اعتماد اكتمال التنفيذ.", en: "Sign off that the work is complete." } },
  ] satisfies Gate[],
  internal: [
    { ar: "الأمن السيبراني", en: "Cyber Security", dAr: "المراجعة الأمنية، مكان الاستضافة، صلاحيات الدخول. أول جهة نبدأ معها.", dEn: "Security review, hosting, sign-in rights. The first team we start with." },
    { ar: "تقنية المعلومات", en: "Information Technology", dAr: "الاستضافة الداخلية والنطاق والدعم الفني.", dEn: "Internal hosting, domain and technical support." },
    { ar: "الاتصال المؤسسي", en: "Corporate Communications", dAr: "الهوية والعلامة التجارية والمحتوى والإعلان عن المنصة.", dEn: "Identity, brand, content and announcing the platform." },
    { ar: "الشؤون القانونية", en: "Legal Affairs", dAr: "حقوق الصور والخصوصية واتفاقيات الشراكة مع الوزارات.", dEn: "Photo rights, privacy and partnership agreements with the ministries." },
    { ar: "إدارة الأصول والمشتريات", en: "Asset Management & Procurement", dAr: "بيانات الأجهزة وملصقات الأصول وطلبات الشراء.", dEn: "Device data, asset labels and purchase requests." },
    { ar: "الموارد البشرية", en: "Human Resources", dAr: "مساهمات الموظفين وتقديرهم.", dEn: "Employee contributions and recognition." },
  ],
  external: [
    { ar: "وزارة التراث والسياحة", en: "Ministry of Heritage and Tourism", dAr: "توثيق القطع التراثية للمتحف، والمعارض والفعاليات.", dEn: "Documenting the museum's heritage pieces, exhibitions and events." },
    { ar: "وزارة التربية والتعليم", en: "Ministry of Education", dAr: "زيارات مدرسية ومحتوى تعليمي عن تاريخ الاتصالات في عُمان.", dEn: "School visits and learning content on the history of telecoms in Oman." },
    { ar: "وزارة التعليم العالي والبحث العلمي والابتكار", en: "Ministry of Higher Education, Research and Innovation", dAr: "الجامعات والكليات: تدريب الطلاب ومشاريعهم على أجهزة اللاب.", dEn: "Universities and colleges: student training and projects on Lab equipment." },
  ],
  notes: [
    { ar: "الجهات الداخلية مقترحة، وتُعدّل حسب هيكل عُمانتل.", en: "The internal teams are a proposal; adjust them to Omantel's structure." },
    { ar: "شهر رمضان وعيد الفطر تقريباً بين فبراير ومارس ٢٠٢٧ (تقديري)، وقد تتأخر بعض الاجتماعات.", en: "Ramadan and Eid al-Fitr fall roughly in February–March 2027 (estimated); some meetings may slip." },
    { ar: "لا يُنشر أي جزء من المنصة قبل موافقة الأمن السيبراني.", en: "No part of the platform goes public before cyber security approves it." },
  ],
};
