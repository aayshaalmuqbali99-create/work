/**
 * Illustrative 3D models — one per TYPE of device, built from simple shapes.
 *
 * IMPORTANT: these show the typical components of a device type for teaching purposes.
 * They are NOT scans or CAD models of the actual inventory units, and the UI always labels them
 * "Illustrative model". A verified GLB model of the real unit can replace them later (Phase 6).
 *
 * Coordinates: y is up, the front of the device faces +z.
 */
import type { Archetype, MeshSpec, PartSpec, V3 } from "./types";
import { C, box, cone, cyl, grid, torus } from "./shapes";

/* ---------- shared building blocks for bench instruments ---------- */

function benchShell(w: number, h: number, d: number): PartSpec[] {
  return [
    {
      id: "cover", en: "Outer cover", ar: "الغطاء الخارجي",
      fnEn: "Metal U-shaped cover that protects the internal circuits and shields them from interference.",
      fnAr: "غطاء معدني على شكل U يحمي الدوائر الداخلية ويعزلها عن التداخل.",
      meshes: [
        box([w, 0.05, d], [0, h / 2, 0], C.case, { metal: 0.3 }),
        box([0.05, h, d], [-w / 2, 0, 0], C.case, { metal: 0.3 }),
        box([0.05, h, d], [w / 2, 0, 0], C.case, { metal: 0.3 }),
      ],
      explode: [0, 1.6, 0],
    },
    {
      id: "chassis", en: "Chassis and rear panel", ar: "الهيكل واللوحة الخلفية",
      fnEn: "Internal frame that holds all parts in place; the rear panel carries the mains inlet and fuse.",
      fnAr: "الإطار الداخلي الذي يثبت جميع الأجزاء؛ وتحمل اللوحة الخلفية مدخل الكهرباء والمصهر.",
      meshes: [
        box([w - 0.1, 0.05, d], [0, -h / 2, 0], C.metal, { metal: 0.6 }),
        box([w - 0.1, h - 0.1, 0.05], [0, 0, -d / 2], C.metal, { metal: 0.6 }),
        box([0.3, 0.2, 0.06], [w / 2 - 0.4, -h / 2 + 0.25, -d / 2 - 0.04], C.black),
      ],
      explode: [0, -1.3, -0.4],
    },
  ];
}

function frontPanel(w: number, h: number, d: number, color: string = C.panel): PartSpec {
  return {
    id: "front-panel", en: "Front panel", ar: "اللوحة الأمامية",
    fnEn: "Holds the display, controls and connectors that the user operates.",
    fnAr: "تحمل الشاشة وأزرار التحكم والموصلات التي يستخدمها المستخدم.",
    meshes: [box([w, h, 0.07], [0, 0, d / 2 + 0.035], color)],
    explode: [0, 0, 1.3],
  };
}

const knob = (p: V3, r = 0.13): MeshSpec => cyl(r, 0.14, p, C.dark, "z");

function mainBoard(w: number, h: number, d: number, en = "Main circuit board", ar = "اللوحة الإلكترونية الرئيسية"): PartSpec {
  const y = -h / 2 + 0.12;
  return {
    id: "main-board", en, ar,
    fnEn: "Printed circuit board carrying the electronic components that generate, process or measure the signals.",
    fnAr: "لوحة دوائر مطبوعة تحمل المكونات الإلكترونية التي تولّد الإشارات أو تعالجها أو تقيسها.",
    meshes: [
      box([w * 0.55, 0.04, d * 0.7], [w * 0.15, y, 0], C.pcb),
      ...grid(3, 2, [w * 0.15 - 0.35, y + 0.06, -0.3], [0.35, 0.5], "xz", (p) => box([0.22, 0.06, 0.16], p, C.chip)),
      cyl(0.07, 0.2, [w * 0.15 + 0.45, y + 0.12, 0.35], C.blue),
    ],
    explode: [0.9, 0.9, 0],
  };
}

function powerUnit(w: number, h: number, d: number): PartSpec {
  const x = -w / 2 + 0.55;
  return {
    id: "power-unit", en: "Power supply section", ar: "قسم مزود الطاقة",
    fnEn: "Transformer and regulator that convert mains electricity into the low voltages the circuits need.",
    fnAr: "المحول والمنظم اللذان يحوّلان كهرباء الشبكة إلى الجهود المنخفضة التي تحتاجها الدوائر.",
    meshes: [
      box([0.6, 0.55, 0.5], [x, -h / 2 + 0.33, -d / 2 + 0.5], C.metal, { metal: 0.7 }),
      cyl(0.24, 0.42, [x, -h / 2 + 0.33, -d / 2 + 0.5], C.copper, "x", { metal: 0.6 }),
    ],
    explode: [-1.3, 0.5, -0.3],
  };
}

/* ---------- device types ---------- */

const W = 3, H = 1.3, D = 2.4;

const powerSupply: Archetype = {
  key: "power-supply", en: "Bench power supply", ar: "مزود طاقة مختبري", size: 3.4,
  parts: [
    ...benchShell(W, H, D),
    frontPanel(W, H, D),
    {
      id: "meters", en: "Voltage & current displays", ar: "شاشات الجهد والتيار",
      fnEn: "Show the output voltage and current so the user can set and monitor them.",
      fnAr: "تعرض جهد وتيار الخرج ليتمكن المستخدم من ضبطهما ومراقبتهما.",
      meshes: [
        box([0.8, 0.38, 0.06], [-0.75, 0.3, D / 2 + 0.1], C.screen, { emissive: "#7a1d14" }),
        box([0.8, 0.38, 0.06], [0.45, 0.3, D / 2 + 0.1], C.screen, { emissive: "#7a1d14" }),
      ],
      explode: [0, 0.3, 2.1], parent: "front-panel",
    },
    {
      id: "controls", en: "Voltage & current controls", ar: "مقابض ضبط الجهد والتيار",
      fnEn: "Rotary knobs that adjust the output voltage and the current limit.",
      fnAr: "مقابض دوارة لضبط جهد الخرج وحد التيار.",
      meshes: [knob([-1.0, -0.25, D / 2 + 0.11]), knob([-0.5, -0.25, D / 2 + 0.11]), knob([0.2, -0.25, D / 2 + 0.11]), knob([0.7, -0.25, D / 2 + 0.11])],
      explode: [0, -0.1, 2.6], parent: "front-panel",
    },
    {
      id: "terminals", en: "Output terminals", ar: "أطراف الخرج",
      fnEn: "Red (+) and black (−) binding posts where the circuit under test is connected.",
      fnAr: "أطراف توصيل حمراء (+) وسوداء (−) تُوصل بها الدائرة المراد تغذيتها.",
      meshes: [cyl(0.07, 0.18, [1.15, -0.25, D / 2 + 0.12], C.red, "z"), cyl(0.07, 0.18, [1.35, -0.25, D / 2 + 0.12], C.black, "z"), cyl(0.07, 0.18, [1.15, 0.25, D / 2 + 0.12], C.red, "z"), cyl(0.07, 0.18, [1.35, 0.25, D / 2 + 0.12], C.black, "z")],
      explode: [0.6, -0.4, 2.3], parent: "front-panel",
    },
    {
      id: "transformer", en: "Mains transformer", ar: "محوّل الشبكة",
      fnEn: "Steps the mains voltage down and isolates the output from the mains supply.",
      fnAr: "يخفض جهد الشبكة ويعزل الخرج عن مصدر الكهرباء الرئيسي.",
      meshes: [box([0.75, 0.7, 0.6], [-0.85, -0.25, -0.35], C.metal, { metal: 0.7 }), cyl(0.3, 0.5, [-0.85, -0.25, -0.35], C.copper, "x", { metal: 0.6 })],
      explode: [-1.5, 0.6, -0.3],
    },
    {
      id: "regulator-board", en: "Regulator circuit board", ar: "لوحة دائرة التنظيم",
      fnEn: "Rectifies, smooths and regulates the voltage so the output stays stable under load.",
      fnAr: "تقوم بتقويم الجهد وتنعيمه وتنظيمه ليبقى الخرج مستقراً مع تغير الحمل.",
      meshes: [box([1.3, 0.04, 1.4], [0.6, -0.5, -0.1], C.pcb), cyl(0.12, 0.3, [0.3, -0.33, -0.3], C.blue), cyl(0.12, 0.3, [0.65, -0.33, -0.3], C.blue), box([0.25, 0.08, 0.2], [0.9, -0.44, 0.2], C.chip)],
      explode: [1.3, 0.8, 0],
    },
    {
      id: "heatsink", en: "Heatsink", ar: "المشتت الحراري",
      fnEn: "Aluminium fins that remove heat from the power transistors.",
      fnAr: "زعانف ألمنيوم تبدد الحرارة الناتجة عن ترانزستورات القدرة.",
      meshes: grid(6, 1, [0.3, 0, -D / 2 - 0.1], [0.14, 0], "xy", (p) => box([0.05, 0.9, 0.2], p, C.metal, { metal: 0.8 })),
      explode: [0, 0, -1.5],
    },
  ],
};

const oscilloscope: Archetype = {
  key: "oscilloscope", en: "Analogue oscilloscope", ar: "راسم إشارة تناظري", size: 3.6,
  parts: [
    ...benchShell(W, 1.6, 2.8),
    frontPanel(W, 1.6, 2.8),
    {
      id: "crt", en: "Cathode-ray tube (CRT) and screen", ar: "أنبوب الأشعة المهبطية (CRT) والشاشة",
      fnEn: "An electron beam draws the signal on the phosphor screen; the graticule grid is used to measure it.",
      fnAr: "يرسم شعاع الإلكترونات الإشارة على الشاشة الفسفورية، وتُستخدم الشبكة المدرّجة لقياسها.",
      meshes: [box([1.1, 0.85, 0.05], [-0.7, 0.2, 1.46], C.screen, { emissive: "#0f3b3a" }), cone(0.5, 0.12, 1.9, [-0.7, 0.2, 0.4], "#26343c", "z")],
      explode: [-0.6, 0.3, 2.4], parent: "front-panel",
    },
    {
      id: "controls", en: "Time-base & volts/div controls", ar: "مقابض قاعدة الزمن وفولت/قسم",
      fnEn: "Set the vertical scale (volts per division) and horizontal scale (time per division).",
      fnAr: "تضبط المقياس الرأسي (فولت لكل قسم) والمقياس الأفقي (زمن لكل قسم).",
      meshes: grid(3, 2, [0.3, 0.45, 1.5], [0.38, 0.45], "xy", (p) => knob(p, 0.12)),
      explode: [0.5, 0.2, 2.6], parent: "front-panel",
    },
    {
      id: "inputs", en: "BNC input connectors", ar: "موصلات الإدخال BNC",
      fnEn: "Probe connectors for channel 1, channel 2 and external trigger.",
      fnAr: "موصلات المجسّات للقناة 1 والقناة 2 والقدح الخارجي.",
      meshes: [cyl(0.08, 0.16, [0.3, -0.55, 1.5], C.metal, "z", { metal: 0.9 }), cyl(0.08, 0.16, [0.75, -0.55, 1.5], C.metal, "z", { metal: 0.9 }), cyl(0.08, 0.16, [1.2, -0.55, 1.5], C.metal, "z", { metal: 0.9 })],
      explode: [0.6, -0.6, 2.4], parent: "front-panel",
    },
    mainBoard(W, 1.6, 2.8, "Vertical & horizontal amplifier board", "لوحة المكبر الرأسي والأفقي"),
    powerUnit(W, 1.6, 2.8),
  ],
};

const benchInstrument: Archetype = {
  key: "bench-instrument", en: "Bench test instrument", ar: "جهاز قياس واختبار مختبري", size: 3.4,
  parts: [
    ...benchShell(W, H, D),
    frontPanel(W, H, D),
    {
      id: "display", en: "Display / meter", ar: "الشاشة / المؤشر",
      fnEn: "Shows the measured value or the generated signal settings.",
      fnAr: "تعرض القيمة المقاسة أو إعدادات الإشارة المولّدة.",
      meshes: [box([1.2, 0.5, 0.05], [-0.65, 0.22, D / 2 + 0.1], C.screen, { emissive: "#0f3b3a" })],
      explode: [-0.4, 0.4, 2.2], parent: "front-panel",
    },
    {
      id: "controls", en: "Keypad and control knobs", ar: "لوحة المفاتيح ومقابض التحكم",
      fnEn: "Used to select ranges, frequency, level and functions.",
      fnAr: "تُستخدم لاختيار النطاقات والتردد والمستوى والوظائف.",
      meshes: [...grid(3, 3, [0.35, 0.38, D / 2 + 0.09], [0.22, 0.2], "xy", (p) => box([0.15, 0.13, 0.06], p, C.dark)), knob([1.15, 0.2, D / 2 + 0.11], 0.18)],
      explode: [0.6, 0.3, 2.6], parent: "front-panel",
    },
    {
      id: "connectors", en: "Signal connectors", ar: "موصلات الإشارة",
      fnEn: "BNC sockets for signal inputs and outputs.",
      fnAr: "مقابس BNC لدخل وخرج الإشارة.",
      meshes: [cyl(0.08, 0.16, [-1.0, -0.38, D / 2 + 0.12], C.metal, "z", { metal: 0.9 }), cyl(0.08, 0.16, [-0.55, -0.38, D / 2 + 0.12], C.metal, "z", { metal: 0.9 }), cyl(0.08, 0.16, [0.9, -0.38, D / 2 + 0.12], C.metal, "z", { metal: 0.9 })],
      explode: [0, -0.6, 2.4], parent: "front-panel",
    },
    mainBoard(W, H, D),
    powerUnit(W, H, D),
  ],
};

/**
 * Training module in a clear acrylic case (layered like a real educational trainer):
 * printed front panel with controls on top, circuit board in the middle, acrylic case and base below.
 */
const PW = 3.0, PD = 2.2;
const trainingBoard: Archetype = {
  key: "training-board", en: "Training module / trainer board", ar: "وحدة / لوحة تدريبية", size: 3.4,
  parts: [
    {
      id: "front-panel", en: "Front panel (printed circuit diagram)", ar: "اللوحة الأمامية (مخطط الدائرة المطبوع)",
      fnEn: "Shows the circuit diagram so students can see what each socket, knob and test point connects to.",
      fnAr: "تعرض مخطط الدائرة ليعرف الطالب ما يتصل به كل مقبس ومقبض ونقطة اختبار.",
      meshes: [box([PW, 0.04, PD], [0, 0.42, 0], C.panel, { texture: "panel" }), box([0.9, 0.006, 0.5], [0.9, 0.443, -0.75], C.white, { texture: "label" })],
      explode: [0, 1.5, 0],
    },
    {
      id: "meter", en: "Analogue meter", ar: "مؤشر القياس التناظري",
      fnEn: "Shows a measured value (for example the output current) with a needle, so students can watch it change.",
      fnAr: "يعرض قيمة مقاسة (مثل تيار الخرج) بإبرة، ليرى الطالب تغيّرها مباشرة.",
      meshes: [box([0.75, 0.12, 0.55], [0.95, 0.5, 0.45], C.dark), box([0.66, 0.01, 0.46], [0.95, 0.565, 0.45], C.white, { texture: "meter" })],
      explode: [0.5, 2.6, 0.4], parent: "front-panel",
    },
    {
      id: "controls", en: "Knobs, variable resistor and switches", ar: "المقابض والمقاومة المتغيرة والمفاتيح",
      fnEn: "Adjust the circuit (frequency, level) and switch it on or off during experiments.",
      fnAr: "لضبط الدائرة (التردد والمستوى) وتشغيلها أو إطفاؤها أثناء التجارب.",
      meshes: [
        cyl(0.11, 0.12, [-1.05, 0.5, -0.35], C.dark), cyl(0.11, 0.12, [-0.2, 0.5, -0.35], C.dark),
        box([0.14, 0.1, 0.14], [-1.25, 0.49, 0.25], C.blue), box([0.07, 0.04, 0.07], [-1.25, 0.555, 0.25], C.white),
        box([0.34, 0.12, 0.2], [-0.95, 0.5, 0.85], C.black), box([0.12, 0.08, 0.12], [-0.3, 0.48, 0.55], C.dark), cyl(0.04, 0.04, [-0.3, 0.53, 0.55], C.red),
      ],
      explode: [-0.6, 2.4, 0.3], parent: "front-panel",
    },
    {
      id: "sockets", en: "4 mm sockets and test points", ar: "مقابس 4 مم ونقاط الاختبار",
      fnEn: "Where students plug leads to connect circuit stages, power and measuring instruments.",
      fnAr: "يوصل فيها الطلاب الأسلاك لربط مراحل الدائرة والتغذية وأجهزة القياس.",
      meshes: grid(7, 2, [-1.25, 0.47, -0.85], [0.33, 1.15], "xz", (p, i) => cyl(0.05, 0.08, p, [C.red, C.black, C.yellow, C.blue][i % 4])),
      explode: [0, 2.9, -0.2], parent: "front-panel",
    },
    {
      id: "connectors", en: "Antenna (BNC) and audio input", ar: "موصل الهوائي (BNC) ومدخل الصوت",
      fnEn: "Connect an antenna or test equipment, and feed an audio signal into the circuit.",
      fnAr: "لتوصيل هوائي أو أجهزة اختبار، وإدخال إشارة صوتية إلى الدائرة.",
      meshes: [cyl(0.08, 0.16, [1.25, 0.52, -0.25], C.metal, "y", { metal: 0.9, rough: 0.2 }), cyl(0.05, 0.06, [1.25, 0.62, -0.25], C.yellow, "y", { metal: 0.8 }), cyl(0.06, 0.1, [0.35, 0.49, 0.9], C.metal, "y", { metal: 0.9 })],
      explode: [1.0, 2.2, -0.3], parent: "front-panel",
    },
    {
      id: "speaker-grille", en: "Speaker grille", ar: "شبكة السماعة",
      fnEn: "Lets the sound from the loudspeaker underneath come out of the panel.",
      fnAr: "تسمح بخروج الصوت من السماعة الموجودة أسفل اللوحة.",
      meshes: [cyl(0.32, 0.03, [0.15, 0.455, -0.2], C.dark, "y", { texture: "grille" })],
      explode: [0.2, 2.0, -0.1], parent: "front-panel",
    },
    {
      id: "pcb", en: "Main circuit board (PCB)", ar: "اللوحة الإلكترونية الرئيسية (PCB)",
      fnEn: "The real circuit: copper tracks connect the soldered components that make the device work.",
      fnAr: "الدائرة الفعلية: مسارات نحاسية تربط المكونات الملحومة التي تُشغّل الجهاز.",
      meshes: [box([2.85, 0.035, 2.05], [0, 0.06, 0], C.pcb, { texture: "pcb" })],
      explode: [0, 0.45, 0],
    },
    {
      id: "components", en: "Electronic components (ICs, transistors, capacitors)", ar: "المكونات الإلكترونية (دوائر متكاملة، ترانزستورات، مكثفات)",
      fnEn: "Amplify, oscillate, filter and switch the signals — each one matches a symbol on the front panel.",
      fnAr: "تقوم بالتكبير والتذبذب والترشيح والتبديل — كل منها يقابل رمزاً على اللوحة الأمامية.",
      meshes: [
        ...grid(3, 2, [-1.0, 0.11, -0.65], [0.45, 0.5], "xz", (p) => box([0.3, 0.06, 0.14], p, C.chip)),
        ...grid(4, 2, [0.1, 0.14, 0.45], [0.22, 0.3], "xz", (p, i) => cyl(0.06, 0.13, p, i % 2 ? C.blue : "#1f3e8a")),
        ...grid(5, 1, [-1.1, 0.1, 0.75], [0.16, 0], "xz", () => box([0.1, 0.06, 0.04], [0, 0, 0], C.yellow)).map((m, i) => ({ ...m, pos: [-1.1 + i * 0.16, 0.1, 0.75] as V3 })),
        box([0.18, 0.12, 0.12], [-0.35, 0.14, -0.1], C.black), box([0.18, 0.12, 0.12], [-0.05, 0.14, -0.1], C.black),
      ],
      explode: [0, 0.95, 0.15], parent: "pcb",
    },
    {
      id: "heatsink", en: "Heat sink", ar: "المشتت الحراري",
      fnEn: "Aluminium fins that carry heat away from the output transistor.",
      fnAr: "زعانف ألمنيوم تبدد الحرارة الناتجة عن ترانزستور الخرج.",
      meshes: grid(8, 1, [0.55, 0.2, -0.55], [0.07, 0], "xz", (p) => box([0.035, 0.24, 0.5], p, C.metal, { metal: 0.85, rough: 0.3 })),
      explode: [0.7, 1.2, -0.5], parent: "pcb",
    },
    {
      id: "loudspeaker", en: "Loudspeaker", ar: "السماعة",
      fnEn: "Turns the electrical audio signal into sound so students can hear the result.",
      fnAr: "تحوّل الإشارة الصوتية الكهربائية إلى صوت ليسمع الطالب النتيجة.",
      meshes: [cyl(0.3, 0.12, [0.15, 0.16, -0.2], C.black), cone(0.26, 0.08, 0.06, [0.15, 0.24, -0.2], "#c9b27a"), cyl(0.06, 0.04, [0.15, 0.27, -0.2], C.dark)],
      explode: [-0.2, 1.05, -0.9], parent: "pcb",
    },
    {
      id: "acrylic-case", en: "Clear acrylic case", ar: "الصندوق الأكريليك الشفاف",
      fnEn: "Protects the circuit while keeping it visible, so students can see the real components inside.",
      fnAr: "يحمي الدائرة مع إبقائها ظاهرة، ليرى الطلاب المكونات الحقيقية بداخلها.",
      meshes: [
        box([PW, 0.03, PD], [0, -0.3, 0], C.glass, { glass: true }),
        box([PW, 0.7, 0.03], [0, 0.05, PD / 2], C.glass, { glass: true }), box([PW, 0.7, 0.03], [0, 0.05, -PD / 2], C.glass, { glass: true }),
        box([0.03, 0.7, PD], [PW / 2, 0.05, 0], C.glass, { glass: true }), box([0.03, 0.7, PD], [-PW / 2, 0.05, 0], C.glass, { glass: true }),
      ],
      explode: [0, -1.0, 0],
    },
    {
      id: "standoffs", en: "Standoffs and rubber feet", ar: "الأعمدة الفاصلة والأقدام المطاطية",
      fnEn: "Hold the board at a safe distance from the case and keep the unit stable on the bench.",
      fnAr: "تثبت اللوحة على مسافة آمنة من الصندوق وتحافظ على ثبات الجهاز على الطاولة.",
      meshes: [
        ...[[-1.3, -0.95], [1.3, -0.95], [-1.3, 0.95], [1.3, 0.95]].map(([x, z]) => cyl(0.04, 0.72, [x, 0.06, z], C.metal, "y", { metal: 0.9, rough: 0.25 })),
        ...[[-1.3, -0.95], [1.3, -0.95], [-1.3, 0.95], [1.3, 0.95]].map(([x, z]) => cyl(0.1, 0.06, [x, -0.35, z], C.black)),
      ],
      explode: [0, -1.6, 0],
    },
  ],
};

const telephone: Archetype = {
  key: "telephone", en: "Desktop telephone", ar: "هاتف مكتبي", size: 2.6,
  parts: [
    {
      id: "base", en: "Base housing", ar: "الهيكل الأساسي",
      fnEn: "Plastic body that holds the keypad, electronics and the handset cradle.",
      fnAr: "الهيكل البلاستيكي الذي يحمل لوحة الأرقام والإلكترونيات ومهد السماعة.",
      meshes: [box([2.0, 0.35, 1.6], [0, 0, 0], C.dark, { rot: [0.18, 0, 0] })],
      explode: [0, -1, 0],
    },
    {
      id: "handset", en: "Handset", ar: "السماعة",
      fnEn: "Contains the earpiece speaker and the microphone used during a call.",
      fnAr: "تحتوي على سماعة الأذن والميكروفون المستخدمَين أثناء المكالمة.",
      meshes: [box([0.35, 0.22, 1.5], [-0.75, 0.32, 0], C.dark), box([0.42, 0.26, 0.38], [-0.75, 0.32, 0.6], C.dark), box([0.42, 0.26, 0.38], [-0.75, 0.32, -0.6], C.dark)],
      explode: [-1.2, 1.2, 0],
    },
    {
      id: "keypad", en: "Keypad and feature keys", ar: "لوحة الأرقام ومفاتيح الميزات",
      fnEn: "Dialling keys plus programmable keys for transfer, hold and extensions.",
      fnAr: "مفاتيح الاتصال إضافة إلى مفاتيح قابلة للبرمجة للتحويل والانتظار والتحويلات الداخلية.",
      meshes: grid(3, 4, [0.0, 0.25, -0.1], [0.22, 0.22], "xz", (p) => box([0.16, 0.06, 0.16], p, C.panel)),
      explode: [0.3, 1.0, 0.5],
    },
    {
      id: "display", en: "Display", ar: "الشاشة",
      fnEn: "Shows the number dialled, caller information and menus.",
      fnAr: "تعرض الرقم المطلوب ومعلومات المتصل والقوائم.",
      meshes: [box([0.8, 0.04, 0.32], [0.35, 0.24, -0.55], C.screen, { emissive: "#0f3b3a", rot: [0.18, 0, 0] })],
      explode: [0.4, 1.3, -0.6],
    },
    {
      id: "main-board", en: "Telephone circuit board", ar: "لوحة دائرة الهاتف",
      fnEn: "Handles line signalling, speech circuits and the keypad.",
      fnAr: "تتولى إشارات الخط ودوائر الصوت ولوحة الأرقام.",
      meshes: [box([1.6, 0.03, 1.2], [0.1, -0.08, 0], C.pcb), box([0.3, 0.06, 0.3], [0.4, -0.04, 0.1], C.chip)],
      explode: [1.3, 0.2, 0],
    },
  ],
};

const networkUnit: Archetype = {
  key: "network-unit", en: "Telecom / power electronics unit", ar: "وحدة اتصالات / إلكترونيات قدرة", size: 3.2,
  parts: [
    {
      id: "enclosure", en: "Metal enclosure", ar: "الهيكل المعدني",
      fnEn: "Protects the electronics and allows mounting in a cabinet or rack.",
      fnAr: "يحمي الإلكترونيات ويسمح بتركيب الوحدة في خزانة أو حامل.",
      meshes: [box([3, 0.05, 2], [0, 0.5, 0], C.case, { metal: 0.4 }), box([0.05, 1, 2], [-1.5, 0, 0], C.case), box([0.05, 1, 2], [1.5, 0, 0], C.case)],
      explode: [0, 1.4, 0],
    },
    {
      id: "front-panel", en: "Front panel with ports", ar: "اللوحة الأمامية والمنافذ",
      fnEn: "Line ports, indicators and connectors for external equipment.",
      fnAr: "منافذ الخطوط والمؤشرات الضوئية والموصلات للأجهزة الخارجية.",
      meshes: [box([3, 1, 0.06], [0, 0, 1.03], C.panel), ...grid(8, 2, [-1.1, 0.15, 1.08], [0.24, 0.3], "xy", (p) => box([0.16, 0.13, 0.04], p, C.black)), cyl(0.04, 0.04, [1.2, 0.3, 1.08], "#2ecc71", "z", { emissive: "#2ecc71" })],
      explode: [0, 0, 1.3],
    },
    {
      id: "main-board", en: "Control / processing board", ar: "لوحة التحكم والمعالجة",
      fnEn: "Processor and interface circuits that switch calls or convert power.",
      fnAr: "المعالج ودوائر الواجهة التي تقوم بتحويل المكالمات أو تحويل الطاقة.",
      meshes: [box([2.6, 0.03, 1.7], [0, -0.42, 0], C.pcb), ...grid(4, 2, [-0.9, -0.36, -0.4], [0.6, 0.7], "xz", (p) => box([0.3, 0.07, 0.25], p, C.chip))],
      explode: [0, 0.6, 0.2],
    },
    {
      id: "heatsink", en: "Heatsink fins", ar: "زعانف التبريد",
      fnEn: "Carry heat away from power components to keep them within safe temperature.",
      fnAr: "تنقل الحرارة بعيداً عن مكونات القدرة لإبقائها ضمن درجة حرارة آمنة.",
      meshes: grid(8, 1, [-0.95, 0, -1.1], [0.27, 0], "xy", (p) => box([0.05, 0.8, 0.25], p, C.metal, { metal: 0.8 })),
      explode: [0, 0, -1.4],
    },
    {
      id: "base", en: "Base plate", ar: "القاعدة",
      fnEn: "Bottom plate that supports the boards.",
      fnAr: "الصفيحة السفلية التي تحمل اللوحات.",
      meshes: [box([3, 0.05, 2], [0, -0.5, 0], C.metal, { metal: 0.6 })],
      explode: [0, -1.1, 0],
    },
  ],
};

const solderingStation: Archetype = {
  key: "soldering-station", en: "Soldering / rework station", ar: "محطة لحام / إعادة عمل", size: 3.2,
  parts: [
    {
      id: "housing", en: "Station housing", ar: "هيكل المحطة",
      fnEn: "Body of the control unit that contains the transformer and control electronics.",
      fnAr: "جسم وحدة التحكم الذي يحتوي على المحول وإلكترونيات التحكم.",
      meshes: [box([1.4, 0.05, 1.6], [-0.6, 0.55, 0], C.dark), box([0.05, 1.1, 1.6], [-1.3, 0, 0], C.dark), box([0.05, 1.1, 1.6], [0.1, 0, 0], C.dark), box([1.4, 0.05, 1.6], [-0.6, -0.55, 0], C.dark)],
      explode: [0, 1.4, 0],
    },
    {
      id: "front-panel", en: "Front panel and temperature knob", ar: "اللوحة الأمامية ومقبض الحرارة",
      fnEn: "The knob sets the tip temperature; the indicator shows when the heater is on.",
      fnAr: "يضبط المقبض درجة حرارة الرأس، ويبين المؤشر الضوئي عمل السخان.",
      meshes: [box([1.4, 1.1, 0.06], [-0.6, 0, 0.83], C.black), cyl(0.25, 0.16, [-0.6, 0.05, 0.92], C.dark, "z"), cyl(0.04, 0.04, [-1.0, 0.4, 0.88], C.red, "z", { emissive: C.red })],
      explode: [0, 0, 1.3],
    },
    {
      id: "transformer", en: "Transformer", ar: "المحول",
      fnEn: "Reduces mains voltage to a safe low voltage for the heating element.",
      fnAr: "يخفض جهد الشبكة إلى جهد منخفض آمن لعنصر التسخين.",
      meshes: [box([0.6, 0.55, 0.55], [-0.7, -0.22, -0.3], C.metal, { metal: 0.7 }), cyl(0.22, 0.45, [-0.7, -0.22, -0.3], C.copper, "x", { metal: 0.6 })],
      explode: [-1.3, 0.3, -0.4],
    },
    {
      id: "control-board", en: "Temperature control board", ar: "لوحة التحكم في الحرارة",
      fnEn: "Reads the tip sensor and switches the heater to hold the set temperature.",
      fnAr: "تقرأ حساس الرأس وتشغّل السخان وتطفئه للحفاظ على درجة الحرارة المضبوطة.",
      meshes: [box([1.1, 0.03, 0.8], [-0.6, -0.48, 0.35], C.pcb), box([0.25, 0.06, 0.2], [-0.4, -0.44, 0.35], C.chip)],
      explode: [-0.4, -0.9, 0.9],
    },
    {
      id: "handpiece", en: "Iron / hot-air handpiece", ar: "قلم اللحام / مقبض الهواء الساخن",
      fnEn: "Contains the heating element and sensor; the tip or nozzle delivers heat to the joint.",
      fnAr: "يحتوي على عنصر التسخين والحساس، ويوصل الرأس أو الفوهة الحرارة إلى نقطة اللحام.",
      meshes: [cyl(0.1, 1.1, [1.0, 0.15, 0.1], C.dark, "x"), cone(0.06, 0.015, 0.45, [1.75, 0.15, 0.1], C.metal, "x")],
      explode: [1.1, 0.7, 0.3],
    },
    {
      id: "holder", en: "Iron holder and sponge", ar: "حامل القلم والإسفنجة",
      fnEn: "Safe resting place for the hot tool; the sponge cleans the tip.",
      fnAr: "مكان آمن لوضع الأداة الساخنة، وتُستخدم الإسفنجة لتنظيف الرأس.",
      meshes: [box([0.9, 0.12, 0.7], [1.0, -0.5, -0.3], C.black), box([0.4, 0.06, 0.3], [0.8, -0.41, -0.3], C.yellow), torus(0.14, 0.03, [1.25, -0.25, -0.3], C.metal, [0, Math.PI / 2, 0], { metal: 0.8 })],
      explode: [1.2, -0.7, -0.6],
    },
  ],
};

const solderingGun: Archetype = {
  key: "soldering-gun", en: "Soldering gun", ar: "مسدس لحام", size: 2.6,
  parts: [
    {
      id: "housing", en: "Pistol housing", ar: "هيكل المسدس",
      fnEn: "Insulated body that the user holds.",
      fnAr: "الجسم المعزول الذي يمسكه المستخدم.",
      meshes: [box([1.4, 0.6, 0.5], [0, 0.3, 0], C.white), box([0.45, 1.0, 0.45], [-0.35, -0.4, 0], C.white, { rot: [0, 0, -0.2] })],
      explode: [0, -1, -0.8],
    },
    {
      id: "trigger", en: "Trigger switch", ar: "زناد التشغيل",
      fnEn: "Turns the heating on only while pressed.",
      fnAr: "يشغّل التسخين فقط أثناء الضغط عليه.",
      meshes: [box([0.14, 0.35, 0.18], [0.0, -0.15, 0], C.red)],
      explode: [0.3, -0.9, 0.6],
    },
    {
      id: "transformer", en: "Internal transformer", ar: "المحول الداخلي",
      fnEn: "Delivers a very high current at low voltage through the tip, which heats it quickly.",
      fnAr: "يمرر تياراً عالياً جداً بجهد منخفض عبر الرأس فيسخن بسرعة.",
      meshes: [box([0.55, 0.45, 0.35], [0.05, 0.3, 0], C.metal, { metal: 0.7 }), cyl(0.17, 0.32, [0.05, 0.3, 0], C.copper, "x", { metal: 0.6 })],
      explode: [0, 1.1, 0],
    },
    {
      id: "tip", en: "Copper loop tip", ar: "رأس النحاس الحلقي",
      fnEn: "The current-carrying copper loop that becomes hot and melts the solder.",
      fnAr: "حلقة النحاس التي يمر بها التيار فتسخن وتذيب القصدير.",
      meshes: [cyl(0.03, 0.9, [1.1, 0.4, 0.08], C.copper, "x", { metal: 0.8 }), cyl(0.03, 0.9, [1.1, 0.2, -0.08], C.copper, "x", { metal: 0.8 })],
      explode: [1.0, 0.3, 0],
    },
    {
      id: "cable", en: "Power cable", ar: "سلك الكهرباء",
      fnEn: "Connects the tool to the mains supply.",
      fnAr: "يوصل الأداة بمصدر الكهرباء.",
      meshes: [cyl(0.05, 0.8, [-0.55, -1.1, 0], C.black)],
      explode: [-0.6, -0.8, 0],
    },
  ],
};

const microscope: Archetype = {
  key: "microscope", en: "Optical microscope", ar: "مجهر ضوئي", size: 3,
  parts: [
    {
      id: "base", en: "Base", ar: "القاعدة",
      fnEn: "Heavy base that keeps the microscope stable.",
      fnAr: "قاعدة ثقيلة تحافظ على ثبات المجهر.",
      meshes: [box([1.6, 0.2, 1.4], [0, -1.2, 0.1], C.white)],
      explode: [0, -1, 0],
    },
    {
      id: "light", en: "Illumination", ar: "الإضاءة",
      fnEn: "Lamp that lights the sample from below or above.",
      fnAr: "مصباح يضيء العينة من الأسفل أو الأعلى.",
      meshes: [cyl(0.18, 0.08, [0, -1.05, 0.3], C.glass, "y", { emissive: "#fff3c4" })],
      explode: [0.9, -0.6, 0.6], parent: "base",
    },
    {
      id: "arm", en: "Arm and pillar", ar: "الذراع والعمود",
      fnEn: "Supports the optical head and carries the focusing mechanism.",
      fnAr: "يحمل الرأس البصري وآلية الضبط البؤري.",
      meshes: [box([0.3, 1.8, 0.3], [0, -0.2, -0.45], C.white)],
      explode: [0, 0, -1],
    },
    {
      id: "focus", en: "Focus knobs", ar: "مقابض الضبط البؤري",
      fnEn: "Move the optics up and down to bring the sample into sharp focus.",
      fnAr: "تحرك العدسات للأعلى والأسفل لتوضيح صورة العينة.",
      meshes: [cyl(0.2, 0.12, [0.25, -0.1, -0.45], C.dark, "x"), cyl(0.2, 0.12, [-0.25, -0.1, -0.45], C.dark, "x")],
      explode: [1.1, 0, -0.6], parent: "arm",
    },
    {
      id: "stage", en: "Stage", ar: "المنصة",
      fnEn: "Flat table where the sample or circuit board is placed.",
      fnAr: "سطح مستوٍ توضع عليه العينة أو اللوحة الإلكترونية.",
      meshes: [box([1.1, 0.06, 0.9], [0, -0.75, 0.25], C.black)],
      explode: [0, -0.3, 1.1],
    },
    {
      id: "objective", en: "Objective lens", ar: "العدسة الشيئية",
      fnEn: "The lens closest to the sample; it creates the magnified image.",
      fnAr: "العدسة الأقرب إلى العينة، وهي التي تكوّن الصورة المكبرة.",
      meshes: [cyl(0.16, 0.45, [0, 0.0, 0.25], C.metal, "y", { metal: 0.8 })],
      explode: [0, -0.2, 1.6],
    },
    {
      id: "head", en: "Optical head", ar: "الرأس البصري",
      fnEn: "Houses prisms that send the image to the eyepieces.",
      fnAr: "يحتوي على المناشير التي توجه الصورة إلى العدسات العينية.",
      meshes: [box([0.8, 0.5, 0.7], [0, 0.45, 0.1], C.white)],
      explode: [0, 1, 0],
    },
    {
      id: "eyepieces", en: "Eyepieces", ar: "العدسات العينية",
      fnEn: "The lenses you look through; together with the objective they set the magnification.",
      fnAr: "العدسات التي ينظر من خلالها المستخدم، وتحدد مع العدسة الشيئية قوة التكبير.",
      meshes: [cyl(0.1, 0.55, [-0.18, 0.85, 0.2], C.black, "y", { rot: [-0.5, 0, 0] }), cyl(0.1, 0.55, [0.18, 0.85, 0.2], C.black, "y", { rot: [-0.5, 0, 0] })],
      explode: [0, 1.8, 0.2], parent: "head",
    },
  ],
};

const fan: Archetype = {
  key: "fan", en: "Axial cooling fan", ar: "مروحة تبريد محورية", size: 2.6,
  parts: [
    {
      id: "frame", en: "Fan frame", ar: "إطار المروحة",
      fnEn: "Housing that directs the airflow and has holes for mounting.",
      fnAr: "الإطار الذي يوجّه تدفق الهواء ويحتوي على ثقوب للتثبيت.",
      meshes: [box([2, 0.15, 0.4], [0, 0.93, 0], C.dark), box([2, 0.15, 0.4], [0, -0.93, 0], C.dark), box([0.15, 2, 0.4], [0.93, 0, 0], C.dark), box([0.15, 2, 0.4], [-0.93, 0, 0], C.dark)],
      explode: [0, 0, -1.2],
    },
    {
      id: "motor", en: "Motor hub", ar: "محور المحرك",
      fnEn: "Small electric motor in the centre that spins the blades.",
      fnAr: "محرك كهربائي صغير في المركز يدير الشفرات.",
      meshes: [cyl(0.3, 0.35, [0, 0, 0], C.black, "z")],
      explode: [0, 0, 0.3],
    },
    {
      id: "blades", en: "Impeller blades", ar: "الشفرات",
      fnEn: "Angled blades that push air through the fan.",
      fnAr: "شفرات مائلة تدفع الهواء عبر المروحة.",
      meshes: [0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return box([0.55, 0.32, 0.03], [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], C.dark, { rot: [0.5, 0, a] });
      }),
      explode: [0, 0, 1.0], parent: "motor",
    },
    {
      id: "guard", en: "Finger guard", ar: "الشبك الواقي",
      fnEn: "Metal grille that prevents fingers and objects from touching the blades.",
      fnAr: "شبك معدني يمنع الأصابع والأجسام من ملامسة الشفرات.",
      meshes: [torus(0.85, 0.02, [0, 0, 0.3], C.metal, [0, 0, 0], { metal: 0.8 }), torus(0.55, 0.02, [0, 0, 0.3], C.metal, [0, 0, 0], { metal: 0.8 }), torus(0.28, 0.02, [0, 0, 0.3], C.metal, [0, 0, 0], { metal: 0.8 })],
      explode: [0, 0, 1.8],
    },
  ],
};

const airPurifier: Archetype = {
  key: "air-purifier", en: "Air purifier", ar: "جهاز تنقية الهواء", size: 2.8,
  parts: [
    {
      id: "housing", en: "Housing", ar: "الهيكل",
      fnEn: "Outer body with air inlet and outlet.",
      fnAr: "الجسم الخارجي ويحتوي على مدخل ومخرج الهواء.",
      meshes: [box([1.2, 2, 0.05], [0, 0, -0.45], C.white), box([0.05, 2, 0.9], [-0.6, 0, 0], C.white), box([0.05, 2, 0.9], [0.6, 0, 0], C.white), box([1.2, 0.05, 0.9], [0, 1, 0], C.white)],
      explode: [0, 0, -1.2],
    },
    {
      id: "grille", en: "Front grille", ar: "الشبك الأمامي",
      fnEn: "Lets air in while protecting the filter.",
      fnAr: "يسمح بدخول الهواء ويحمي المرشح.",
      meshes: grid(1, 8, [0, 0.8, 0.46], [0, 0.2], "xy", (p) => box([1.1, 0.06, 0.03], p, C.case)),
      explode: [0, 0, 1.6],
    },
    {
      id: "filter", en: "Filter", ar: "المرشح (الفلتر)",
      fnEn: "Traps dust and fine particles from the air.",
      fnAr: "يحجز الغبار والجزيئات الدقيقة الموجودة في الهواء.",
      meshes: [box([1.05, 1.5, 0.2], [0, -0.1, 0.25], "#e9e4d6")],
      explode: [0, 0, 1.0],
    },
    {
      id: "fan", en: "Fan", ar: "المروحة",
      fnEn: "Draws room air through the filter.",
      fnAr: "تسحب هواء الغرفة عبر المرشح.",
      meshes: [cyl(0.4, 0.2, [0, 0.1, -0.15], C.dark, "z")],
      explode: [0, 0.4, 0.3],
    },
    {
      id: "controls", en: "Control panel", ar: "لوحة التحكم",
      fnEn: "Power and fan-speed buttons.",
      fnAr: "أزرار التشغيل وسرعة المروحة.",
      meshes: [box([1.0, 0.05, 0.4], [0, 1.04, 0.1], C.dark), cyl(0.05, 0.04, [0.3, 1.08, 0.1], C.glow, "y", { emissive: C.glow })],
      explode: [0, 0.9, 0],
    },
  ],
};

const motor: Archetype = {
  key: "motor", en: "Stepper motor", ar: "محرك خطوي", size: 2.4,
  parts: [
    {
      id: "housing", en: "Motor housing", ar: "غلاف المحرك",
      fnEn: "Outer body that holds the stator and dissipates heat.",
      fnAr: "الغلاف الخارجي الذي يحمل الجزء الثابت ويبدد الحرارة.",
      meshes: [cyl(0.7, 1.2, [0, 0, 0], C.metal, "z", { metal: 0.7 })],
      explode: [0, 1.2, 0],
    },
    {
      id: "stator", en: "Stator windings", ar: "ملفات الجزء الثابت",
      fnEn: "Copper coils that are energised in sequence to create a rotating magnetic field.",
      fnAr: "ملفات نحاسية تُغذّى بالتتابع لتوليد مجال مغناطيسي دوار.",
      meshes: [torus(0.48, 0.14, [0, 0, 0.2], C.copper, [0, 0, 0], { metal: 0.5 }), torus(0.48, 0.14, [0, 0, -0.2], C.copper, [0, 0, 0], { metal: 0.5 })],
      explode: [0, -1.1, 0],
    },
    {
      id: "rotor", en: "Rotor", ar: "الجزء الدوار",
      fnEn: "Magnetised rotor with teeth that moves one precise step at a time.",
      fnAr: "جزء دوار ممغنط بأسنان يتحرك خطوة دقيقة في كل مرة.",
      meshes: [cyl(0.3, 0.9, [0, 0, 0], C.dark, "z")],
      explode: [0, 0, 1.2],
    },
    {
      id: "shaft", en: "Output shaft", ar: "عمود الخرج",
      fnEn: "Transfers the motion to the driven mechanism.",
      fnAr: "ينقل الحركة إلى الآلية المراد تحريكها.",
      meshes: [cyl(0.07, 2, [0, 0, 0.3], C.metal, "z", { metal: 0.9 })],
      explode: [0, 0, 2.1], parent: "rotor",
    },
    {
      id: "end-caps", en: "End caps with bearings", ar: "الأغطية الطرفية والمحامل",
      fnEn: "Close the motor and hold bearings that let the shaft spin smoothly.",
      fnAr: "تغلق المحرك وتحمل المحامل التي تسمح للعمود بالدوران بسلاسة.",
      meshes: [cyl(0.72, 0.1, [0, 0, 0.65], C.dark, "z"), cyl(0.72, 0.1, [0, 0, -0.65], C.dark, "z")],
      explode: [0, 0, -1.4],
    },
  ],
};

const variac: Archetype = {
  key: "variac", en: "Variable autotransformer (Variac)", ar: "محول ذاتي متغير (Variac)", size: 2.6,
  parts: [
    {
      id: "case", en: "Case", ar: "الصندوق",
      fnEn: "Protective enclosure around the live parts.",
      fnAr: "صندوق واقٍ يحيط بالأجزاء المكهربة.",
      meshes: [box([1.6, 1.2, 1.6], [0, -0.3, 0], C.case, { metal: 0.3 })],
      explode: [0, -1.4, 0],
    },
    {
      id: "winding", en: "Toroidal winding", ar: "الملف الحلقي",
      fnEn: "A single copper coil on a ring-shaped iron core; the output is taken from any point on it.",
      fnAr: "ملف نحاسي واحد على قلب حديدي حلقي، ويؤخذ الخرج من أي نقطة عليه.",
      meshes: [torus(0.5, 0.2, [0, 0.45, 0], C.copper, [Math.PI / 2, 0, 0], { metal: 0.6 })],
      explode: [0, 0.9, 0],
    },
    {
      id: "brush", en: "Carbon brush arm", ar: "ذراع الفرشاة الكربونية",
      fnEn: "Slides over the winding to pick off the chosen voltage.",
      fnAr: "تنزلق على الملف لأخذ الجهد المطلوب.",
      meshes: [box([0.7, 0.05, 0.1], [0.3, 0.72, 0], C.metal, { metal: 0.8 }), box([0.12, 0.12, 0.12], [0.62, 0.68, 0], C.black)],
      explode: [0.8, 1.5, 0], parent: "winding",
    },
    {
      id: "knob", en: "Control knob and dial", ar: "المقبض والتدريج",
      fnEn: "Turns the brush arm; the dial shows the output voltage.",
      fnAr: "يدير ذراع الفرشاة، ويبين التدريج جهد الخرج.",
      meshes: [cyl(0.3, 0.2, [0, 0.95, 0], C.dark), cyl(0.6, 0.02, [0, 0.82, 0], C.white)],
      explode: [0, 2.2, 0],
    },
    {
      id: "terminals", en: "Input / output terminals", ar: "أطراف الدخل والخرج",
      fnEn: "Connect the mains input and the load.",
      fnAr: "لتوصيل مصدر الكهرباء والحمل.",
      meshes: [cyl(0.08, 0.18, [-0.4, -0.5, 0.85], C.red, "z"), cyl(0.08, 0.18, [-0.1, -0.5, 0.85], C.black, "z"), cyl(0.08, 0.18, [0.3, -0.5, 0.85], C.yellow, "z"), cyl(0.08, 0.18, [0.6, -0.5, 0.85], C.blue, "z")],
      explode: [0, -0.4, 1.4],
    },
  ],
};

const lightbox: Archetype = {
  key: "lightbox", en: "Film viewer / light box", ar: "جهاز عرض أفلام / صندوق إضاءة", size: 2.8,
  parts: [
    {
      id: "frame", en: "Frame", ar: "الإطار",
      fnEn: "Holds the diffuser and the lamps.",
      fnAr: "يحمل لوح التوزيع والمصابيح.",
      meshes: [box([2.4, 1.6, 0.05], [0, 0, -0.25], C.dark), box([2.4, 0.1, 0.5], [0, 0.8, 0], C.dark), box([2.4, 0.1, 0.5], [0, -0.8, 0], C.dark), box([0.1, 1.6, 0.5], [1.2, 0, 0], C.dark), box([0.1, 1.6, 0.5], [-1.2, 0, 0], C.dark)],
      explode: [0, 0, -1.2],
    },
    {
      id: "reflector", en: "Reflector", ar: "العاكس",
      fnEn: "White back surface that reflects light forward.",
      fnAr: "سطح خلفي أبيض يعكس الضوء إلى الأمام.",
      meshes: [box([2.25, 1.45, 0.02], [0, 0, -0.2], C.white)],
      explode: [0, 0, -0.6],
    },
    {
      id: "lamps", en: "Fluorescent / LED lamps", ar: "مصابيح الفلورسنت / LED",
      fnEn: "Provide the light source.",
      fnAr: "توفر مصدر الضوء.",
      meshes: grid(1, 4, [0, 0.5, 0], [0, 0.34], "xy", (p) => cyl(0.06, 2.1, p, C.white, "x", { emissive: "#fff6d8" })),
      explode: [0, 0, 0.5],
    },
    {
      id: "diffuser", en: "Diffuser panel", ar: "لوح توزيع الضوء",
      fnEn: "Frosted panel that spreads the light evenly so the film is uniformly lit.",
      fnAr: "لوح مصنفر ينشر الضوء بالتساوي لتُضاء الصورة بشكل متجانس.",
      meshes: [box([2.25, 1.45, 0.03], [0, 0, 0.22], "#eef6f7", { emissive: "#c9e7ea" })],
      explode: [0, 0, 1.3],
    },
    {
      id: "switch", en: "Power switch", ar: "مفتاح التشغيل",
      fnEn: "Turns the lamps on and off.",
      fnAr: "لتشغيل المصابيح وإطفائها.",
      meshes: [box([0.2, 0.08, 0.1], [0.9, -0.86, 0.15], C.red)],
      explode: [0.4, -0.6, 0.8],
    },
  ],
};

const multimeter: Archetype = {
  key: "multimeter", en: "Handheld multimeter", ar: "جهاز قياس متعدد محمول", size: 2.4,
  parts: [
    {
      id: "case", en: "Protective case", ar: "الغلاف الواقي",
      fnEn: "Insulated housing that protects the user and the electronics.",
      fnAr: "غلاف معزول يحمي المستخدم والإلكترونيات.",
      meshes: [box([1.1, 1.9, 0.08], [0, 0, -0.18], C.yellow), box([1.1, 0.08, 0.4], [0, 0.95, 0], C.yellow), box([1.1, 0.08, 0.4], [0, -0.95, 0], C.yellow), box([0.08, 1.9, 0.4], [0.55, 0, 0], C.yellow), box([0.08, 1.9, 0.4], [-0.55, 0, 0], C.yellow)],
      explode: [0, 0, -1],
    },
    {
      id: "display", en: "Display", ar: "الشاشة",
      fnEn: "Shows the reading (digital digits or a needle scale).",
      fnAr: "تعرض القراءة (أرقام رقمية أو مؤشر إبرة).",
      meshes: [box([0.85, 0.5, 0.04], [0, 0.55, 0.18], "#c8d6bf")],
      explode: [0, 0.5, 1.1],
    },
    {
      id: "selector", en: "Rotary function selector", ar: "مفتاح اختيار الوظيفة الدوار",
      fnEn: "Selects voltage, current or resistance and the measuring range.",
      fnAr: "لاختيار قياس الجهد أو التيار أو المقاومة ونطاق القياس.",
      meshes: [cyl(0.3, 0.1, [0, -0.15, 0.2], C.dark, "z"), box([0.08, 0.4, 0.04], [0, -0.15, 0.27], C.white)],
      explode: [0, 0, 1.6],
    },
    {
      id: "jacks", en: "Probe jacks", ar: "مقابس المجسّات",
      fnEn: "Sockets for the red and black test leads (COM, V/Ω, A).",
      fnAr: "مقابس لأسلاك القياس الحمراء والسوداء (COM و V/Ω و A).",
      meshes: [cyl(0.07, 0.1, [-0.3, -0.7, 0.2], C.black, "z"), cyl(0.07, 0.1, [0, -0.7, 0.2], C.red, "z"), cyl(0.07, 0.1, [0.3, -0.7, 0.2], C.red, "z")],
      explode: [0, -0.6, 1.2],
    },
    {
      id: "pcb", en: "Measurement circuit board", ar: "لوحة دائرة القياس",
      fnEn: "Converts the measured quantity into a reading, with protection fuses.",
      fnAr: "تحوّل الكمية المقاسة إلى قراءة، وتحتوي على مصاهر للحماية.",
      meshes: [box([0.95, 1.6, 0.03], [0, 0, 0], C.pcb), box([0.3, 0.3, 0.05], [0.1, 0.2, 0.04], C.chip)],
      explode: [1.1, 0, 0.3],
    },
    {
      id: "battery", en: "Battery", ar: "البطارية",
      fnEn: "Powers the meter.",
      fnAr: "تغذي الجهاز بالطاقة.",
      meshes: [box([0.5, 0.3, 0.15], [0, -0.55, -0.08], C.black)],
      explode: [-1.0, -0.4, -0.4],
    },
  ],
};

const kitCase: Archetype = {
  key: "kit-case", en: "Accessories / parts kit", ar: "حقيبة ملحقات وقطع", size: 2.6,
  parts: [
    {
      id: "tray", en: "Storage tray", ar: "صندوق التخزين",
      fnEn: "Transparent box that holds the parts.",
      fnAr: "صندوق شفاف يحفظ القطع.",
      meshes: [box([2.2, 0.05, 1.5], [0, -0.3, 0], C.glass), box([2.2, 0.6, 0.04], [0, 0, 0.75], C.glass), box([2.2, 0.6, 0.04], [0, 0, -0.75], C.glass), box([0.04, 0.6, 1.5], [1.1, 0, 0], C.glass), box([0.04, 0.6, 1.5], [-1.1, 0, 0], C.glass)],
      explode: [0, -0.8, 0],
    },
    {
      id: "dividers", en: "Compartment dividers", ar: "فواصل الأقسام",
      fnEn: "Keep each type of part separate and easy to find.",
      fnAr: "تفصل كل نوع من القطع ليسهل العثور عليه.",
      meshes: [box([0.03, 0.5, 1.45], [-0.37, -0.03, 0], C.case), box([0.03, 0.5, 1.45], [0.37, -0.03, 0], C.case), box([2.15, 0.5, 0.03], [0, -0.03, 0], C.case)],
      explode: [0, 0.6, 0],
    },
    {
      id: "parts", en: "Components and leads", ar: "المكونات وأسلاك التوصيل",
      fnEn: "Small components, ICs and connecting leads used in the experiments.",
      fnAr: "مكونات صغيرة ودوائر متكاملة وأسلاك توصيل تُستخدم في التجارب.",
      meshes: grid(3, 2, [-0.73, -0.2, -0.38], [0.73, 0.75], "xz", (p, i) => box([0.4, 0.12, 0.3], p, [C.red, C.chip, C.blue, C.yellow, C.black, C.pcb][i])),
      explode: [0, 1.3, 0],
    },
    {
      id: "lid", en: "Lid with label", ar: "الغطاء والملصق",
      fnEn: "Closes the box; the label identifies the kit.",
      fnAr: "يغلق الصندوق، ويحدد الملصق اسم الحقيبة.",
      meshes: [box([2.25, 0.05, 1.55], [0, 0.32, 0], C.glass), box([1.2, 0.01, 0.6], [0, 0.35, 0], C.white)],
      explode: [0, 2.1, 0],
    },
  ],
};

/**
 * K&H KL-93063 FM transmitter trainer — built from photos of the actual unit:
 * the front panel and circuit board surfaces ARE the photos; knobs, meter, connectors, heat sink and
 * loudspeaker are placed where they appear in those photos. (The board photo was taken from behind
 * and is mirrored so it lines up with the front panel.)
 */
const KW = 3.0, KD = 2.514;
const kp = (u: number, v: number, y: number): V3 => [(u - 0.5) * KW, y, (v - 0.5) * KD];
const kl93063: Archetype = {
  key: "kl-93063", en: "KL-93063 FM transmitter trainer", ar: "وحدة تدريب مرسل FM طراز KL-93063", size: 3.4, basis: "photos",
  parts: [
    {
      id: "front-panel", en: "Front panel (FM transmitter circuit diagram)", ar: "اللوحة الأمامية (مخطط دائرة مرسل FM)",
      fnEn: "Shows the complete transmitter circuit — crystal oscillator, buffer/doubler, RF amplifier, audio input and reference oscillator — with test points (TP1–TP9) for measurements.",
      fnAr: "تعرض دائرة المرسل كاملة — المذبذب البلوري، ومرحلة العزل/المضاعفة، ومكبر الترددات الراديوية، ومدخل الصوت، والمذبذب المرجعي — مع نقاط اختبار (TP1–TP9) لأخذ القياسات.",
      meshes: [box([KW, 0.04, KD], [0, 0.42, 0], C.panel), { shape: { kind: "plane", size: [KW, KD] }, pos: [0, 0.441, 0], color: C.white, textureUrl: "/devices/kl-93063/front-panel.jpg" }],
      explode: [0, 1.5, 0],
    },
    {
      id: "meter", en: "Frequency meter (tachometer)", ar: "مؤشر قياس التردد",
      fnEn: "Analogue meter of the frequency-tachometer section; it shows a reading that changes as the transmitter frequency changes.",
      fnAr: "مؤشر تناظري لقسم قياس التردد، تتغير قراءته بتغير تردد المرسل.",
      meshes: [box([0.5, 0.12, 0.42], kp(0.867, 0.309, 0.505), C.glass, { glass: true })],
      explode: [0.5, 2.4, -0.3], parent: "front-panel",
    },
    {
      id: "controls", en: "Adjustments: VR1 frequency, VR2 level, VR3 reference oscillator", ar: "مقابض الضبط: VR1 التردد، VR2 المستوى، VR3 المذبذب المرجعي",
      fnEn: "VR1 sets the transmitter frequency, VR2 the audio (modulation) level and VR3 the reference oscillator; the toggle selects MOD or OSC.",
      fnAr: "يضبط VR1 تردد المرسل، وVR2 مستوى الصوت (التضمين)، وVR3 المذبذب المرجعي؛ ويختار المفتاح بين MOD وOSC.",
      meshes: [
        ...[kp(0.102, 0.315, 0.48), kp(0.498, 0.633, 0.48), kp(0.854, 0.858, 0.48)].flatMap((p) => [box([0.13, 0.07, 0.13], p, C.blue), cyl(0.04, 0.1, [p[0], p[1] + 0.07, p[2]], C.black)]),
        cyl(0.035, 0.05, kp(0.49, 0.558, 0.47), C.metal, "y", { metal: 0.9 }),
        box([0.03, 0.03, 0.12], kp(0.49, 0.53, 0.5), C.red),
        ...[kp(0.498, 0.324, 0.47), kp(0.684, 0.324, 0.47)].map((p) => box([0.11, 0.06, 0.11], p, C.white)),
      ],
      explode: [-0.6, 2.2, 0.2], parent: "front-panel",
    },
    {
      id: "connectors", en: "Antenna (BNC), audio input and +12 V power socket", ar: "موصل الهوائي (BNC) ومدخل الصوت ومقبس التغذية +12 فولت",
      fnEn: "ANT connects an antenna or measuring instrument to the RF output, AUDIO INPUT feeds the signal to transmit, and the DIN socket supplies +12 V.",
      fnAr: "يوصل ANT هوائياً أو جهاز قياس بخرج الترددات الراديوية، ويُدخل AUDIO INPUT الإشارة المراد إرسالها، ويزوّد مقبس DIN الجهاز بجهد +12 فولت.",
      meshes: [
        cyl(0.06, 0.16, kp(0.86, 0.15, 0.52), C.metal, "y", { metal: 0.9, rough: 0.2 }),
        cyl(0.045, 0.06, kp(0.383, 0.574, 0.47), C.dark),
        cyl(0.1, 0.06, kp(0.072, 0.876, 0.47), C.metal, "y", { metal: 0.9 }),
      ],
      explode: [0.9, 2.0, 0.4], parent: "front-panel",
    },
    {
      id: "power-switch", en: "Power switch", ar: "مفتاح التشغيل",
      fnEn: "Turns the trainer on and off.",
      fnAr: "لتشغيل وحدة التدريب وإطفائها.",
      meshes: [box([0.43, 0.08, 0.24], kp(0.347, 0.871, 0.48), C.black)],
      explode: [-0.3, 1.9, 0.8], parent: "front-panel",
    },
    {
      id: "pcb", en: "Circuit board (transmitter electronics)", ar: "اللوحة الإلكترونية (إلكترونيات المرسل)",
      fnEn: "The actual circuit behind the panel: transistors, crystal, coils, capacitors and the two IC amplifiers, connected by copper tracks.",
      fnAr: "الدائرة الفعلية خلف اللوحة: ترانزستورات وكريستالة وملفات ومكثفات ودائرتا تكبير متكاملتان، تربطها مسارات نحاسية.",
      meshes: [box([2.9, 0.03, 2.2], [0, 0.06, 0], C.pcb), { shape: { kind: "plane", size: [2.85, 2.13] }, pos: [0, 0.077, 0], color: C.white, textureUrl: "/devices/kl-93063/circuit-board.jpg" }],
      explode: [0, 0.45, 0],
    },
    {
      id: "heatsink", en: "Heat sink", ar: "المشتت الحراري",
      fnEn: "Aluminium fins that carry heat away from the power components on the board.",
      fnAr: "زعانف ألمنيوم تبدد الحرارة الناتجة عن مكونات القدرة على اللوحة.",
      meshes: grid(8, 1, [-1.36, 0.19, -0.385], [0.11, 0], "xz", (p) => box([0.035, 0.22, 0.85], p, C.metal, { metal: 0.85, rough: 0.3 })),
      explode: [-0.7, 1.1, -0.5], parent: "pcb",
    },
    {
      id: "loudspeaker", en: "Loudspeaker", ar: "السماعة",
      fnEn: "Lets students hear the audio signal used in the experiments.",
      fnAr: "تتيح للطلاب سماع الإشارة الصوتية المستخدمة في التجارب.",
      meshes: [cyl(0.29, 0.1, [1.08, 0.13, 0.08], C.black), cone(0.25, 0.08, 0.05, [1.08, 0.2, 0.08], "#c9b27a"), cyl(0.05, 0.03, [1.08, 0.23, 0.08], C.dark)],
      explode: [0.7, 1.0, 0.4], parent: "pcb",
    },
    {
      id: "acrylic-case", en: "Clear acrylic case", ar: "الصندوق الأكريليك الشفاف",
      fnEn: "Protects the circuit while keeping it visible from the back of the unit.",
      fnAr: "يحمي الدائرة مع إبقائها ظاهرة من خلف الجهاز.",
      meshes: [
        box([KW, 0.03, KD - 0.2], [0, -0.3, 0], C.glass, { glass: true }),
        box([KW, 0.7, 0.03], [0, 0.05, (KD - 0.2) / 2], C.glass, { glass: true }), box([KW, 0.7, 0.03], [0, 0.05, -(KD - 0.2) / 2], C.glass, { glass: true }),
        box([0.03, 0.7, KD - 0.2], [KW / 2, 0.05, 0], C.glass, { glass: true }), box([0.03, 0.7, KD - 0.2], [-KW / 2, 0.05, 0], C.glass, { glass: true }),
      ],
      explode: [0, -1.0, 0],
    },
    {
      id: "standoffs", en: "Corner posts and feet", ar: "الأعمدة الطرفية والأقدام",
      fnEn: "Hold the board at the corners and keep the unit stable on the bench.",
      fnAr: "تثبت اللوحة من الأطراف وتحافظ على ثبات الجهاز على الطاولة.",
      meshes: [
        ...[[-1.3, -0.95], [1.3, -0.95], [-1.3, 0.95], [1.3, 0.95]].map(([x, z]) => cyl(0.07, 0.72, [x, 0.06, z], C.black)),
        ...[[-1.3, -0.95], [1.3, -0.95], [-1.3, 0.95], [1.3, 0.95]].map(([x, z]) => cyl(0.11, 0.06, [x, -0.35, z], C.black)),
      ],
      explode: [0, -1.6, 0],
    },
  ],
};

/**
 * DAZHENG PS-1502D DC power supply — built from photos of the actual unit (front, left side and rear).
 * Only parts visible from outside are modelled; nothing inside the case is shown, since it was not photographed.
 */
const PSW = 2.4, PSH = 2.35, PSD = 2.6;
const psFront = (u: number, v: number, dz = 0): V3 => [(u - 0.5) * PSW, (0.5 - v) * PSH, PSD / 2 + 0.03 + dz];
const psBack = (u: number, v: number, dz = 0): V3 => [-(u - 0.5) * PSW, (0.5 - v) * PSH, -PSD / 2 - 0.03 - dz];
const photo = (url: string, size: [number, number], pos: V3, rot: V3): MeshSpec => ({ shape: { kind: "plane", size }, pos, rot, color: C.white, textureUrl: url });
const ps1502d: Archetype = {
  key: "ps-1502d", en: "DAZHENG PS-1502D DC power supply", ar: "مزود طاقة DAZHENG PS-1502D", size: 3.2, basis: "photos",
  parts: [
    {
      id: "front-panel", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Carries the model label, the two digital displays, the voltage controls, the output terminals and the power button.",
      fnAr: "تحمل اسم الموديل والشاشتين الرقميتين ومقابض ضبط الجهد وأطراف الخرج وزر التشغيل.",
      meshes: [box([PSW, PSH, 0.06], [0, 0, PSD / 2], "#d9d8d2"), photo("/devices/ps-1502d/tex-front.jpg", [PSW, PSH], [0, 0, PSD / 2 + 0.031], [0, 0, 0])],
      explode: [0, 0, 1.4],
    },
    {
      id: "displays", en: "Digital displays", ar: "الشاشتان الرقميتان",
      fnEn: "Show the output readings while the supply is on.",
      fnAr: "تعرضان قراءات الخرج أثناء تشغيل الجهاز.",
      meshes: [box([0.9, 0.56, 0.04], psFront(0.26, 0.3, 0.02), "#111418", { glass: true }), box([0.9, 0.56, 0.04], psFront(0.72, 0.29, 0.02), "#111418", { glass: true })],
      explode: [0, 0.4, 2.2], parent: "front-panel",
    },
    {
      id: "voltage-knobs", en: "Voltage knobs (COARSE / FINE)", ar: "مقبضا الجهد (تقريبي / دقيق)",
      fnEn: "COARSE sets the output voltage roughly, FINE adjusts it precisely; the C.V. lamp shows constant-voltage operation.",
      fnAr: "يضبط المقبض التقريبي (COARSE) جهد الخرج بشكل عام، ويضبطه الدقيق (FINE) بدقة؛ ومؤشر C.V. يبين العمل بجهد ثابت.",
      meshes: [cyl(0.13, 0.16, psFront(0.67, 0.67, 0.08), "#e9e6de", "z"), cyl(0.13, 0.16, psFront(0.88, 0.67, 0.08), "#e9e6de", "z")],
      explode: [0.5, 0, 2.4], parent: "front-panel",
    },
    {
      id: "terminals", en: "Output terminals (+ / − / GND)", ar: "أطراف الخرج (+ / − / الأرضي)",
      fnEn: "The circuit under test is connected here: red is positive, black is negative.",
      fnAr: "تُوصَل بها الدائرة المراد تغذيتها: الأحمر موجب والأسود سالب.",
      meshes: [cyl(0.075, 0.18, psFront(0.17, 0.68, 0.09), C.red, "z"), cyl(0.075, 0.18, psFront(0.38, 0.68, 0.09), C.black, "z")],
      explode: [-0.5, 0, 2.4], parent: "front-panel",
    },
    {
      id: "power-button", en: "POWER button", ar: "زر التشغيل POWER",
      fnEn: "Switches the supply on and off.",
      fnAr: "لتشغيل الجهاز وإطفائه.",
      meshes: [box([0.55, 0.22, 0.06], psFront(0.24, 0.93, 0.03), "#d4d2cb")],
      explode: [-0.3, -0.5, 2.2], parent: "front-panel",
    },
    {
      id: "cover", en: "Metal cover with ventilation slots", ar: "الغطاء المعدني وفتحات التهوية",
      fnEn: "Protects the inside of the unit; the side slots let heat escape.",
      fnAr: "يحمي الأجزاء الداخلية للجهاز، وتسمح الفتحات الجانبية بخروج الحرارة.",
      meshes: [
        box([PSW - 0.04, 0.04, PSD - 0.1], [0, PSH / 2 - 0.02, -0.03], "#cfcdc6", { metal: 0.3 }),
        box([0.04, PSH - 0.04, PSD - 0.1], [-PSW / 2 + 0.02, 0, -0.03], "#cfcdc6"),
        box([0.04, PSH - 0.04, PSD - 0.1], [PSW / 2 - 0.02, 0, -0.03], "#cfcdc6"),
        photo("/devices/ps-1502d/tex-side.jpg", [PSD - 0.1, PSH - 0.04], [-PSW / 2 - 0.001, 0, -0.03], [0, -Math.PI / 2, 0]),
      ],
      explode: [0, 1.6, 0],
    },
    {
      id: "rear-panel", en: "Rear panel", ar: "اللوحة الخلفية",
      fnEn: "Holds the safety label (mains 115 V / 230 V selection, 0.5 A fuse), the fuse holder and the power cord.",
      fnAr: "تحمل ملصق السلامة (اختيار جهد 115 أو 230 فولت، ومصهر 0.5 أمبير)، وحامل المصهر، وسلك الكهرباء.",
      meshes: [box([PSW, PSH, 0.04], [0, 0, -PSD / 2], "#9a9884", { metal: 0.4 }), photo("/devices/ps-1502d/tex-back.jpg", [PSW, PSH], [0, 0, -PSD / 2 - 0.021], [0, Math.PI, 0])],
      explode: [0, 0, -1.5],
    },
    {
      id: "power-transistor", en: "Power transistor MJ15003", ar: "ترانزستور القدرة MJ15003",
      fnEn: "The main regulating transistor; mounting it on the metal rear panel helps cool it.",
      fnAr: "ترانزستور التنظيم الرئيسي؛ تثبيته على اللوحة الخلفية المعدنية يساعد على تبريده.",
      meshes: [cyl(0.24, 0.1, psBack(0.5, 0.42, 0.05), C.glass, "z", { glass: true })],
      explode: [0, 0.3, -2.4], parent: "rear-panel",
    },
    {
      id: "fuse", en: "Fuse holder (0.5 A 250 V)", ar: "حامل المصهر (0.5 أمبير 250 فولت)",
      fnEn: "Protects the unit and the mains if a fault draws too much current.",
      fnAr: "يحمي الجهاز وشبكة الكهرباء إذا سحب عطلٌ تياراً زائداً.",
      meshes: [cyl(0.09, 0.12, psBack(0.24, 0.83, 0.06), C.black, "z")],
      explode: [-0.4, -0.3, -2.4], parent: "rear-panel",
    },
    {
      id: "power-cord", en: "Power cord", ar: "سلك الكهرباء",
      fnEn: "Connects the unit to the mains; its earth conductor must be grounded.",
      fnAr: "يوصل الجهاز بالكهرباء، ويجب توصيل سلكه الأرضي بالتأريض.",
      meshes: [cyl(0.06, 0.5, psBack(0.79, 0.82, 0.25), C.black, "z")],
      explode: [0.5, -0.3, -2.4], parent: "rear-panel",
    },
    {
      id: "base", en: "Base and feet", ar: "القاعدة والأقدام",
      fnEn: "Bottom of the case with rubber feet that keep the unit steady on the bench.",
      fnAr: "أسفل الهيكل مع أقدام مطاطية تثبت الجهاز على الطاولة.",
      meshes: [
        box([PSW - 0.04, 0.04, PSD - 0.1], [0, -PSH / 2 + 0.02, -0.03], "#bdbbb3"),
        ...[[-0.9, 0.9], [0.9, 0.9], [-0.9, -0.9], [0.9, -0.9]].map(([x, z]) => cyl(0.12, 0.08, [x, -PSH / 2 - 0.04, z], C.black)),
      ],
      explode: [0, -1.4, 0],
    },
  ],
};

/**
 * FEEDBACK SSO603 sine square oscillator — built from photos of the actual unit (front, top and rear).
 * Controls sit where they appear on the front photo; the carrying handle doubles as a bench stand.
 * Nothing inside the case is modelled because it was not photographed.
 */
const SW = 3.4, SH = 1.1, SD = 2.27;
const ssFront = (u: number, v: number, dz = 0): V3 => [(u - 0.5) * SW, (0.5 - v) * SH, SD / 2 + 0.03 + dz];
const sso603: Archetype = {
  key: "sso603", en: "FEEDBACK SSO603 sine square oscillator", ar: "مذبذب الموجة الجيبية والمربعة FEEDBACK SSO603", size: 3.4, basis: "photos",
  parts: [
    {
      id: "front-panel", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Holds the frequency range selector, the frequency dial, the amplitude control, the waveform buttons and the outputs.",
      fnAr: "تحمل مفتاح نطاق التردد، وقرص التردد، ومقبض السعة، وأزرار شكل الموجة، والمخارج.",
      meshes: [box([SW, SH, 0.06], [0, 0, SD / 2], "#1f6f73"), photo("/devices/sso603/tex-front.jpg", [SW, SH], [0, 0, SD / 2 + 0.031], [0, 0, 0])],
      explode: [0, 0, 1.4],
    },
    {
      id: "range-selector", en: "Frequency range selector", ar: "مفتاح نطاق التردد",
      fnEn: "Chooses one of five ranges: 10–100 Hz, 100 Hz–1 kHz, 1–10 kHz, 10–100 kHz or 100 kHz–1 MHz.",
      fnAr: "يختار أحد خمسة نطاقات: 10–100 هرتز، 100 هرتز–1 كيلوهرتز، 1–10 كيلوهرتز، 10–100 كيلوهرتز، أو 100 كيلوهرتز–1 ميجاهرتز.",
      meshes: [cyl(0.12, 0.14, ssFront(0.295, 0.42, 0.07), C.black, "z")],
      explode: [-0.4, 0.4, 2.3], parent: "front-panel",
    },
    {
      id: "frequency-dial", en: "Frequency dial", ar: "قرص ضبط التردد",
      fnEn: "Sets the frequency within the selected range; the scale is read against the arrow at the top.",
      fnAr: "يضبط التردد داخل النطاق المختار، وتُقرأ القيمة من التدريج أمام السهم في الأعلى.",
      meshes: [cyl(0.15, 0.16, ssFront(0.513, 0.6, 0.08), C.black, "z")],
      explode: [0, 0.5, 2.5], parent: "front-panel",
    },
    {
      id: "amplitude", en: "Output amplitude control (0–15 Vpk-pk)", ar: "مقبض سعة الخرج (0–15 فولت قمة لقمة)",
      fnEn: "Sets the output level from 0 to 15 volts peak-to-peak.",
      fnAr: "يضبط مستوى الخرج من 0 إلى 15 فولت قمة لقمة.",
      meshes: [cyl(0.1, 0.14, ssFront(0.728, 0.44, 0.07), C.black, "z")],
      explode: [0.4, 0.4, 2.3], parent: "front-panel",
    },
    {
      id: "waveform-buttons", en: "Waveform buttons (sine / square / pulse / TTL)", ar: "أزرار شكل الموجة (جيبية / مربعة / نبضية / TTL)",
      fnEn: "Push buttons that select the output waveform; the last one routes the signal to the TTL-only socket.",
      fnAr: "أزرار تختار شكل موجة الخرج، وآخرها يوجّه الإشارة إلى مخرج TTL فقط.",
      meshes: [0.672, 0.703, 0.738, 0.772].map((u) => box([0.06, 0.13, 0.08], ssFront(u, 0.75, 0.04), C.black)),
      explode: [0.3, -0.4, 2.3], parent: "front-panel",
    },
    {
      id: "outputs", en: "Output terminals (600 Ω and COM) and sockets", ar: "أطراف الخرج (600 أوم وCOM) والمقابس",
      fnEn: "The signal is taken from the red 600 Ω terminal and COM (ground); OUTPUT SYNC and TTL-only sockets give auxiliary outputs.",
      fnAr: "تؤخذ الإشارة من الطرف الأحمر (600 أوم) والطرف المشترك COM (الأرضي)؛ ويعطي مقبسا OUTPUT SYNC وTTL مخرجين إضافيين.",
      meshes: [
        cyl(0.055, 0.16, ssFront(0.91, 0.37, 0.08), C.red, "z"),
        cyl(0.055, 0.16, ssFront(0.91, 0.57, 0.08), C.metal, "z", { metal: 0.8 }),
        cyl(0.05, 0.06, ssFront(0.295, 0.78, 0.03), "#d8cfb0", "z"),
        cyl(0.05, 0.06, ssFront(0.895, 0.78, 0.03), "#d8cfb0", "z"),
      ],
      explode: [0.8, 0, 2.2], parent: "front-panel",
    },
    {
      id: "power", en: "Power switch and lamp", ar: "مفتاح التشغيل والمصباح",
      fnEn: "Green push switch turns the oscillator on; the lamp above shows it is powered.",
      fnAr: "يشغّل الزر الأخضر المذبذب، ويبين المصباح فوقه أن الجهاز يعمل.",
      meshes: [box([0.1, 0.15, 0.08], ssFront(0.115, 0.76, 0.04), "#2e9e57"), cyl(0.04, 0.05, ssFront(0.115, 0.37, 0.02), "#0f5132", "z")],
      explode: [-0.8, 0, 2.2], parent: "front-panel",
    },
    {
      id: "case", en: "Case (top cover)", ar: "الهيكل (الغطاء العلوي)",
      fnEn: "Textured teal metal case with the FEEDBACK badge on top.",
      fnAr: "هيكل معدني فيروزي محبب، وعليه شعار FEEDBACK من الأعلى.",
      meshes: [
        box([SW, 0.05, SD], [0, SH / 2 - 0.025, 0], "#1f6f73", { rough: 0.8 }),
        box([0.05, SH, SD], [-SW / 2 + 0.025, 0, 0], "#1f6f73", { rough: 0.8 }),
        box([0.05, SH, SD], [SW / 2 - 0.025, 0, 0], "#1f6f73", { rough: 0.8 }),
        photo("/devices/sso603/tex-top.jpg", [SW, SD], [0, SH / 2 + 0.002, 0], [-Math.PI / 2, 0, Math.PI]),
      ],
      explode: [0, 1.4, 0],
    },
    {
      id: "rear-panel", en: "Rear panel", ar: "اللوحة الخلفية",
      fnEn: "Carries the maker's label (made in England), the power cord, and a note that the internal voltage selector is set to 200–250 V.",
      fnAr: "تحمل ملصق الشركة المصنّعة (صُنع في إنجلترا)، وسلك الكهرباء، وملاحظة بأن مفتاح الجهد الداخلي مضبوط على 200–250 فولت.",
      meshes: [box([SW, SH, 0.04], [0, 0, -SD / 2], "#e6dfcb"), photo("/devices/sso603/tex-back.jpg", [SW, SH], [0, 0, -SD / 2 - 0.021], [0, Math.PI, 0])],
      explode: [0, 0, -1.4],
    },
    {
      id: "handle", en: "Carrying handle / stand", ar: "مقبض الحمل / الحامل",
      fnEn: "Pivots at the sides; swung under the front it tilts the instrument up for easier reading on the bench.",
      fnAr: "يدور من الجانبين؛ وعند وضعه تحت الواجهة يرفع الجهاز بزاوية لتسهيل القراءة على الطاولة.",
      meshes: [
        box([SW + 0.32, 0.09, 0.09], [0, -0.800, 1.885], C.black),
        box([0.09, 0.09, 2.048], [-1.820, -0.400, 0.943], C.black, { rot: [0.401, 0, 0] }),
        box([0.09, 0.09, 2.048], [1.820, -0.400, 0.943], C.black, { rot: [0.401, 0, 0] }),
        cyl(0.12, 0.08, [-1.820, 0, 0], C.black, "x"), cyl(0.12, 0.08, [1.820, 0, 0], C.black, "x"),
      ],
      explode: [0, -0.9, 0.9],
    },
    {
      id: "base", en: "Base", ar: "القاعدة",
      fnEn: "Bottom of the case.",
      fnAr: "أسفل الهيكل.",
      meshes: [box([SW - 0.05, 0.04, SD - 0.05], [0, -SH / 2 + 0.02, 0], "#1a5c60")],
      explode: [0, -1.3, -0.3],
    },
  ],
};

/**
 * GORDAK 952-A SMD rework soldering station — built from photos of the actual unit (front, top and rear).
 * Nothing inside the case is modelled because it was not photographed.
 */
const GW = 2.6, GH = 1.52, GD = 2.72;
const gdFront = (u: number, v: number, dz = 0): V3 => [(u - 0.5) * GW, (0.5 - v) * GH, GD / 2 + 0.03 + dz];
const gordak952a: Archetype = {
  key: "gordak-952a", en: "GORDAK 952-A SMD rework soldering station", ar: "محطة لحام وإعادة عمل GORDAK 952-A", size: 3.3, basis: "photos",
  parts: [
    {
      id: "front-panel", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Carries the power switches, the AIR and HEATER controls for the hot-air gun, and the temperature control with the soldering-iron socket.",
      fnAr: "تحمل مفاتيح التشغيل، ومقبضي الهواء (AIR) والتسخين (HEATER) لمسدس الهواء الساخن، ومقبض الحرارة مع مقبس قلم اللحام.",
      meshes: [box([GW, GH, 0.05], [0, 0, GD / 2], C.black), photo("/devices/gordak-952a/tex-front.jpg", [GW, GH], [0, 0, GD / 2 + 0.026], [0, 0, 0])],
      explode: [0, 0, 1.4],
    },
    {
      id: "switches", en: "Power switches", ar: "مفاتيح التشغيل",
      fnEn: "Two rocker switches that switch the station on.",
      fnAr: "مفتاحان قلّابان لتشغيل المحطة.",
      meshes: [box([0.12, 0.26, 0.07], gdFront(0.455, 0.36, 0.035), C.black), box([0.12, 0.26, 0.07], gdFront(0.525, 0.36, 0.035), C.black)],
      explode: [0, 0.5, 2.3], parent: "front-panel",
    },
    {
      id: "air-heater", en: "AIR and HEATER controls (hot air)", ar: "مقبضا الهواء والتسخين (الهواء الساخن)",
      fnEn: "AIR (1–7) sets the air flow and HEATER (1–7) the heat of the hot-air gun; each has an indicator lamp.",
      fnAr: "يضبط مقبض AIR (1–7) كمية الهواء، ومقبض HEATER (1–7) حرارة مسدس الهواء الساخن، ولكل منهما مصباح بيان.",
      meshes: [cyl(0.11, 0.14, gdFront(0.726, 0.3, 0.07), C.black, "z"), cyl(0.11, 0.14, gdFront(0.69, 0.73, 0.07), C.black, "z")],
      explode: [0.6, 0, 2.3], parent: "front-panel",
    },
    {
      id: "iron-control", en: "Soldering-iron temperature control and socket", ar: "مقبض حرارة قلم اللحام والمقبس",
      fnEn: "Temperature knob graduated from 200 to over 450 °C, with a 5-pin socket for a soldering iron.",
      fnAr: "مقبض حرارة مدرّج من 200 إلى ما فوق 450 درجة مئوية، مع مقبس خماسي الأطراف لقلم اللحام.",
      meshes: [cyl(0.11, 0.14, gdFront(0.43, 0.73, 0.07), C.black, "z"), cyl(0.09, 0.08, gdFront(0.24, 0.73, 0.04), C.metal, "z", { metal: 0.85 })],
      explode: [-0.4, -0.3, 2.3], parent: "front-panel",
    },
    {
      id: "hot-air-gun", en: "Hot-air handpiece", ar: "مسدس الهواء الساخن",
      fnEn: "Blows controlled hot air through its metal nozzle to remove and fit surface-mount components; connected by its hose at the front.",
      fnAr: "ينفث هواءً ساخناً متحكماً به عبر فوهته المعدنية لفك المكونات السطحية وتركيبها، ويتصل بالمحطة عبر خرطومه من الأمام.",
      meshes: [
        cyl(0.05, 0.5, gdFront(0.06, 0.75, 0.25), C.black, "z"),
        cyl(0.05, 1.4, [-GW / 2 + 0.06 - 0.7, -GH / 2 + 0.05, GD / 2 + 0.53], C.black, "x"),
        cyl(0.14, 0.8, [-GW / 2 - 0.85, -GH / 2 + 0.14, GD / 2 + 0.95], C.black, "z"),
        cyl(0.09, 0.32, [-GW / 2 - 0.85, -GH / 2 + 0.14, GD / 2 + 1.5], C.metal, "z", { metal: 0.9, rough: 0.2 }),
      ],
      explode: [-1.0, 0, 0.9],
    },
    {
      id: "case", en: "Metal case with carrying handle", ar: "الهيكل المعدني ومقبض الحمل",
      fnEn: "Protects the inside of the station; the handle on top is for carrying.",
      fnAr: "يحمي الأجزاء الداخلية للمحطة، والمقبض العلوي للحمل.",
      meshes: [
        box([GW, 0.04, GD], [0, GH / 2 - 0.02, 0], C.black),
        box([0.04, GH, GD], [-GW / 2 + 0.02, 0, 0], C.black),
        box([0.04, GH, GD], [GW / 2 - 0.02, 0, 0], C.black),
        photo("/devices/gordak-952a/tex-top.jpg", [GW, GD], [0, GH / 2 + 0.002, 0], [-Math.PI / 2, 0, Math.PI]),
        box([0.08, 0.08, 1.3], [-0.12, GH / 2 + 0.32, -0.05], C.black),
        box([0.08, 0.32, 0.08], [-0.12, GH / 2 + 0.16, 0.57], C.black),
        box([0.08, 0.32, 0.08], [-0.12, GH / 2 + 0.16, -0.67], C.black),
      ],
      explode: [0, 1.4, 0],
    },
    {
      id: "rear-panel", en: "Rear panel", ar: "اللوحة الخلفية",
      fnEn: "Rating label (GORDAK 852, AC 220 V – 330 W, 3 A), fuse holder and power cord.",
      fnAr: "ملصق البيانات (GORDAK 852، تيار متردد 220 فولت – 330 واط، 3 أمبير)، وحامل المصهر، وسلك الكهرباء.",
      meshes: [box([GW, GH, 0.04], [0, 0, -GD / 2], C.black), photo("/devices/gordak-952a/tex-back.jpg", [GW, GH], [0, 0, -GD / 2 - 0.021], [0, Math.PI, 0])],
      explode: [0, 0, -1.4],
    },
    {
      id: "base", en: "Base and feet", ar: "القاعدة والأقدام",
      fnEn: "Bottom of the case with feet.",
      fnAr: "أسفل الهيكل مع الأقدام.",
      meshes: [
        box([GW - 0.05, 0.04, GD - 0.05], [0, -GH / 2 + 0.02, 0], "#151515"),
        ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => cyl(0.1, 0.08, [x * (GW / 2 - 0.25), -GH / 2 - 0.04, z * (GD / 2 - 0.25)], C.black)),
      ],
      explode: [0, -1.2, 0],
    },
  ],
};

/**
 * TTi TGR1040 1 GHz synthesised RF signal generator — built from photos of the actual unit (front, top, rear).
 * Nothing inside the case is modelled because it was not photographed.
 */
const TW = 2.4, TH = 1.31, TD = 3.6;
const tgFront = (u: number, v: number, dz = 0): V3 => [(u - 0.5) * TW, (0.5 - v) * TH, TD / 2 + 0.03 + dz];
const tgr1040: Archetype = {
  key: "tgr1040", en: "TTi TGR1040 RF signal generator", ar: "مولد إشارات راديوية TTi TGR1040", size: 3.5, basis: "photos",
  parts: [
    {
      id: "front-panel", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Display, rotary control, function keys, numeric keypad, MOD IN and RF OUT connectors and the power switch.",
      fnAr: "الشاشة والمقبض الدوار ومفاتيح الوظائف ولوحة الأرقام وموصلا MOD IN وRF OUT ومفتاح التشغيل.",
      meshes: [box([TW, TH, 0.05], [0, 0, TD / 2], "#d8d8d2"), photo("/devices/tgr1040/tex-front.jpg", [TW, TH], [0, 0, TD / 2 + 0.026], [0, 0, 0])],
      explode: [0, 0, 1.5],
    },
    {
      id: "display", en: "LCD display", ar: "شاشة LCD",
      fnEn: "Shows the frequency, output level and modulation settings.",
      fnAr: "تعرض التردد ومستوى الخرج وإعدادات التضمين.",
      meshes: [box([0.82, 0.25, 0.03], tgFront(0.397, 0.29, 0.015), "#9fb27a", { glass: true })],
      explode: [-0.3, 0.4, 2.4], parent: "front-panel",
    },
    {
      id: "rotary", en: "Rotary control and FIELD keys", ar: "المقبض الدوار ومفاتيح FIELD",
      fnEn: "Turn to change the selected value step by step; the FIELD and arrow keys move between digits and fields.",
      fnAr: "يُدار لتغيير القيمة المختارة خطوة بخطوة، وتتنقل مفاتيح FIELD والأسهم بين الأرقام والحقول.",
      meshes: [cyl(0.19, 0.18, tgFront(0.848, 0.29, 0.09), "#c9cbcd", "z", { metal: 0.3 })],
      explode: [0.5, 0.4, 2.5], parent: "front-panel",
    },
    {
      id: "keypad", en: "Function keys and numeric keypad", ar: "مفاتيح الوظائف ولوحة الأرقام",
      fnEn: "FREQ, LEVEL, STEP SIZE, MOD ON/OFF, PEAK DEV and units keys, with digits 0–9 to type values directly.",
      fnAr: "مفاتيح FREQ وLEVEL وSTEP SIZE وMOD ON/OFF وPEAK DEV ووحدات القياس، مع الأرقام 0–9 لإدخال القيم مباشرة.",
      meshes: [
        ...[0.556, 0.611, 0.667, 0.723].flatMap((u) => [0.585, 0.68, 0.775, 0.87].map((v) => box([0.08, 0.06, 0.04], tgFront(u, v, 0.02), "#b8bbbe"))),
        ...[0.17, 0.284, 0.37, 0.453].flatMap((u) => [0.59, 0.69].map((v) => box([0.09, 0.06, 0.04], tgFront(u, v, 0.02), "#b8bbbe"))),
      ],
      explode: [0, -0.3, 2.3], parent: "front-panel",
    },
    {
      id: "connectors", en: "RF OUT (50 Ω) and MOD IN connectors", ar: "موصلا RF OUT (50 أوم) وMOD IN",
      fnEn: "RF OUT delivers the generated radio-frequency signal (50 Ω, N-type); MOD IN accepts an external modulating signal (BNC).",
      fnAr: "يعطي RF OUT الإشارة الراديوية المولّدة (50 أوم، موصل من نوع N)، ويستقبل MOD IN إشارة تضمين خارجية (BNC).",
      meshes: [cyl(0.085, 0.16, tgFront(0.829, 0.86, 0.08), C.metal, "z", { metal: 0.9, rough: 0.2 }), cyl(0.065, 0.14, tgFront(0.361, 0.86, 0.07), C.metal, "z", { metal: 0.9, rough: 0.2 })],
      explode: [0.6, -0.4, 2.3], parent: "front-panel",
    },
    {
      id: "power", en: "Power switch", ar: "مفتاح التشغيل",
      fnEn: "Switches the generator on and off.",
      fnAr: "لتشغيل المولّد وإطفائه.",
      meshes: [box([0.16, 0.14, 0.06], tgFront(0.15, 0.86, 0.03), C.black)],
      explode: [-0.7, -0.3, 2.2], parent: "front-panel",
    },
    {
      id: "case", en: "Metal case", ar: "الهيكل المعدني",
      fnEn: "Dark grey textured metal cover that shields the RF circuits.",
      fnAr: "غطاء معدني رمادي داكن محبب يحجب دوائر الترددات الراديوية.",
      meshes: [
        box([TW, 0.04, TD], [0, TH / 2 - 0.02, 0], "#4a5260", { rough: 0.85 }),
        box([0.04, TH, TD], [-TW / 2 + 0.02, 0, 0], "#4a5260", { rough: 0.85 }),
        box([0.04, TH, TD], [TW / 2 - 0.02, 0, 0], "#4a5260", { rough: 0.85 }),
        photo("/devices/tgr1040/tex-top.jpg", [TW, TD], [0, TH / 2 + 0.002, 0], [-Math.PI / 2, 0, 0]),
      ],
      explode: [0, 1.4, 0],
    },
    {
      id: "rear-panel", en: "Rear panel", ar: "اللوحة الخلفية",
      fnEn: "Mains inlet with fuse (set for 230 V), GPIB and RS232 interfaces for remote control, earth bond point and the rating and serial labels.",
      fnAr: "مدخل الكهرباء مع المصهر (مضبوط على 230 فولت)، ومنفذا GPIB وRS232 للتحكم عن بُعد، ونقطة التأريض، وملصقا البيانات والرقم التسلسلي.",
      meshes: [box([TW, TH, 0.04], [0, 0, -TD / 2], "#a99a5a", { metal: 0.6 }), photo("/devices/tgr1040/tex-back.jpg", [TW, TH], [0, 0, -TD / 2 - 0.021], [0, Math.PI, 0])],
      explode: [0, 0, -1.5],
    },
    {
      id: "base", en: "Base and feet", ar: "القاعدة والأقدام",
      fnEn: "Bottom of the case with feet.",
      fnAr: "أسفل الهيكل مع الأقدام.",
      meshes: [
        box([TW - 0.05, 0.04, TD - 0.05], [0, -TH / 2 + 0.02, 0], "#3a414c"),
        ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => cyl(0.1, 0.07, [x * (TW / 2 - 0.25), -TH / 2 - 0.035, z * (TD / 2 - 0.3)], C.black)),
      ],
      explode: [0, -1.2, 0],
    },
  ],
};

/**
 * TTi EX4210R 42 V 10 A DC power supply — built from photos of the actual unit (front, top, rear).
 * Nothing inside the case is modelled because it was not photographed.
 */
const XW = 2.0, XH = 1.89, XD = 4.1;
const exFront = (u: number, v: number, dz = 0): V3 => [(u - 0.5) * XW, (0.5 - v) * XH, XD / 2 + 0.03 + dz];
const ex4210r: Archetype = {
  key: "ex4210r", en: "TTi EX4210R 42 V 10 A power supply", ar: "مزود طاقة TTi EX4210R بجهد 42 فولت وتيار 10 أمبير", size: 3.9, basis: "photos",
  parts: [
    {
      id: "front-panel", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Volts and amps displays, voltage (coarse/fine) and current controls, output terminals, sense terminals and the power switch.",
      fnAr: "شاشتا الجهد والتيار، ومقابض ضبط الجهد (تقريبي/دقيق) والتيار، وأطراف الخرج، وأطراف الاستشعار، ومفتاح التشغيل.",
      meshes: [box([XW, XH, 0.05], [0, 0, XD / 2], "#e9e3cc"), photo("/devices/ex4210r/tex-front.jpg", [XW, XH], [0, 0, XD / 2 + 0.026], [0, 0, 0])],
      explode: [0, 0, 1.6],
    },
    {
      id: "displays", en: "Volts and amps displays", ar: "شاشتا الجهد والتيار",
      fnEn: "Red LED displays showing the output voltage and current.",
      fnAr: "شاشتان حمراوان (LED) تعرضان جهد وتيار الخرج.",
      meshes: [box([1.6, 0.45, 0.03], exFront(0.5, 0.21, 0.015), "#3a0d0d", { glass: true })],
      explode: [0, 0.5, 2.5], parent: "front-panel",
    },
    {
      id: "controls", en: "Voltage (COARSE / FINE) and CURRENT knobs", ar: "مقابض الجهد (تقريبي / دقيق) والتيار",
      fnEn: "Set the output voltage roughly and precisely, and the current limit; the CC lamp lights when the supply is limiting current.",
      fnAr: "تضبط جهد الخرج بشكل تقريبي ودقيق، وحد التيار؛ ويضيء مصباح CC عندما يحدّ الجهاز التيار.",
      meshes: [0.254, 0.523, 0.8].map((u, k) => cyl(0.16, 0.18, exFront(u, [0.606, 0.585, 0.569][k], 0.09), "#ece6d2", "z")),
      explode: [0.3, 0.1, 2.8], parent: "front-panel",
    },
    {
      id: "terminals", en: "Output terminals (− / + and earth)", ar: "أطراف الخرج (− / + والأرضي)",
      fnEn: "The load is connected between the black (−) and red (+) terminals; the third terminal is earth.",
      fnAr: "يُوصل الحمل بين الطرف الأسود (−) والأحمر (+)، والطرف الثالث للتأريض.",
      meshes: [
        cyl(0.075, 0.2, exFront(0.329, 0.936, 0.1), "#e6dfc8", "z"),
        cyl(0.075, 0.2, exFront(0.475, 0.936, 0.1), C.black, "z"),
        cyl(0.075, 0.2, exFront(0.604, 0.936, 0.1), C.red, "z"),
      ],
      explode: [0, -0.4, 2.7], parent: "front-panel",
    },
    {
      id: "sense", en: "Remote sense terminals and LOCAL/REMOTE switch", ar: "أطراف الاستشعار ومفتاح LOCAL/REMOTE",
      fnEn: "Sense terminals measure the voltage directly at the load to correct for lead losses; the switch selects local or remote sensing.",
      fnAr: "تقيس أطراف الاستشعار الجهد مباشرة عند الحمل لتعويض الفقد في الأسلاك، ويختار المفتاح بين الاستشعار المحلي والبعيد.",
      meshes: [box([0.2, 0.12, 0.08], exFront(0.78, 0.856, 0.04), "#d9cdb0"), box([0.08, 0.05, 0.05], exFront(0.76, 0.918, 0.025), C.black)],
      explode: [0.7, -0.2, 2.5], parent: "front-panel",
    },
    {
      id: "power", en: "Power switch and output ON", ar: "مفتاح التشغيل وزر الخرج ON",
      fnEn: "Rocker switch turns the unit on; the button with ON lamp switches the output.",
      fnAr: "يشغّل المفتاح القلّاب الجهاز، ويشغّل الزر مع مصباح ON الخرج.",
      meshes: [box([0.17, 0.22, 0.06], exFront(0.183, 0.915, 0.03), "#f2efe4"), cyl(0.045, 0.08, exFront(0.94, 0.915, 0.04), C.black, "z")],
      explode: [-0.6, -0.3, 2.5], parent: "front-panel",
    },
    {
      id: "case", en: "Case with carrying handle", ar: "الهيكل ومقبض الحمل",
      fnEn: "Light grey metal case with a strap handle on top for carrying.",
      fnAr: "هيكل معدني رمادي فاتح مع مقبض شريطي أعلاه للحمل.",
      meshes: [
        box([XW, 0.04, XD], [0, XH / 2 - 0.02, 0], "#dcdcd4"),
        box([0.04, XH, XD], [-XW / 2 + 0.02, 0, 0], "#dcdcd4"),
        box([0.04, XH, XD], [XW / 2 - 0.02, 0, 0], "#dcdcd4"),
        photo("/devices/ex4210r/tex-top.jpg", [XW, XD], [0, XH / 2 + 0.002, 0], [-Math.PI / 2, 0, 0]),
      ],
      explode: [0, 1.5, 0],
    },
    {
      id: "rear-panel", en: "Rear panel with cooling fan", ar: "اللوحة الخلفية ومروحة التبريد",
      fnEn: "Fan grille, mains inlet (set for 230 V), 10 A(T) fuse note, 800 VA max rating, CE mark and earth bond point.",
      fnAr: "شبكة مروحة التبريد، ومدخل الكهرباء (مضبوط على 230 فولت)، وبيانات المصهر 10 أمبير، وقدرة قصوى 800 VA، وعلامة CE، ونقطة التأريض.",
      meshes: [box([XW, XH, 0.04], [0, 0, -XD / 2], "#a9a066", { metal: 0.6 }), photo("/devices/ex4210r/tex-back.jpg", [XW, XH], [0, 0, -XD / 2 - 0.021], [0, Math.PI, 0])],
      explode: [0, 0, -1.6],
    },
    {
      id: "base", en: "Base and feet", ar: "القاعدة والأقدام",
      fnEn: "Bottom of the case with feet.",
      fnAr: "أسفل الهيكل مع الأقدام.",
      meshes: [
        box([XW - 0.05, 0.04, XD - 0.05], [0, -XH / 2 + 0.02, 0], "#cfcfc6"),
        ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => cyl(0.11, 0.08, [x * (XW / 2 - 0.25), -XH / 2 - 0.04, z * (XD / 2 - 0.3)], "#d8d2bd")),
      ],
      explode: [0, -1.3, 0],
    },
  ],
};

/**
 * MZ-6 6 V / 12 V battery charger — built from photos of the actual unit (front and rear).
 * The case depth is estimated from the rear photo; nothing inside the case is modelled because it was not photographed.
 */
const MW = 2.4, MH = 1.28, MD = 1.95;
const mzFront = (u: number, v: number, dz = 0): V3 => [(u - 0.5) * MW, (0.5 - v) * MH, MD / 2 + 0.03 + dz];
const mz6: Archetype = {
  key: "mz6", en: "MZ-6 6 V / 12 V battery charger", ar: "شاحن بطاريات MZ-6 بجهد 6 / 12 فولت", size: 2.6, basis: "photos",
  parts: [
    {
      id: "front-panel", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Ammeter, 6 V / 12 V selector, charging terminals, AC sockets, socket, indicator lamp and overload cut-out.",
      fnAr: "مقياس التيار، ومفتاح اختيار 6 / 12 فولت، وأطراف الشحن، ومقابس التيار المتردد، والمقبس، ولمبة المؤشر، وقاطع الحماية من الحمل الزائد.",
      meshes: [box([MW, MH, 0.05], [0, 0, MD / 2], C.black), photo("/devices/mz6-charger/tex-front.jpg", [MW, MH], [0, 0, MD / 2 + 0.026], [0, 0, 0])],
      explode: [0, 0, 1.4],
    },
    {
      id: "ammeter", en: "Charging ammeter (0–8 A)", ar: "مقياس تيار الشحن (0–8 أمبير)",
      fnEn: "Moving-coil meter showing the charging current flowing into the battery.",
      fnAr: "عداد بملف متحرك يبيّن تيار الشحن الداخل إلى البطارية.",
      meshes: [box([0.62, 0.42, 0.04], mzFront(0.755, 0.42, 0.02), "#e8eef2", { glass: true })],
      explode: [0.4, 0.4, 2.2], parent: "front-panel",
    },
    {
      id: "selector", en: "6 V / 12 V battery voltage selector", ar: "مفتاح اختيار جهد البطارية 6 / 12 فولت",
      fnEn: "Selects the battery voltage to be charged.",
      fnAr: "يختار جهد البطارية المراد شحنها.",
      meshes: [box([0.2, 0.2, 0.06], mzFront(0.535, 0.58, 0.03), "#f4f1e8")],
      explode: [0, 0.1, 2.4], parent: "front-panel",
    },
    {
      id: "terminals", en: "Charging terminals (+ red / − black)", ar: "أطراف الشحن (+ أحمر / − أسود)",
      fnEn: "The battery is connected here: red to positive, black to negative.",
      fnAr: "تُوصل البطارية هنا: الأحمر للموجب والأسود للسالب.",
      meshes: [cyl(0.08, 0.22, mzFront(0.29, 0.74, 0.11), C.red, "z"), cyl(0.08, 0.22, mzFront(0.385, 0.74, 0.11), C.black, "z")],
      explode: [-0.2, -0.4, 2.4], parent: "front-panel",
    },
    {
      id: "ac-sockets", en: "AC (~) output sockets", ar: "مقابس الخرج المتردد (~)",
      fnEn: "Two green sockets marked ~ (alternating current).",
      fnAr: "مقبسان أخضران عليهما علامة ~ (تيار متردد).",
      meshes: [cyl(0.05, 0.08, mzFront(0.255, 0.33, 0.04), "#1f9d4c", "z"), cyl(0.05, 0.08, mzFront(0.365, 0.33, 0.04), "#1f9d4c", "z")],
      explode: [-0.3, 0.4, 2.2], parent: "front-panel",
    },
    {
      id: "socket-lamp", en: "Socket and indicator lamp", ar: "المقبس ولمبة المؤشر",
      fnEn: "Round metal socket on the left and a red indicator lamp above it.",
      fnAr: "مقبس معدني دائري على اليسار، ولمبة مؤشر حمراء فوقه.",
      meshes: [cyl(0.07, 0.1, mzFront(0.115, 0.69, 0.05), C.metal, "z", { metal: 0.8 }), box([0.16, 0.12, 0.04], mzFront(0.11, 0.33, 0.02), "#b3122a", { glass: true })],
      explode: [-0.7, 0, 2.2], parent: "front-panel",
    },
    {
      id: "overload", en: "Overload cut-out button", ar: "زر قاطع الحماية من الحمل الزائد",
      fnEn: "Trips when the current is too high; press to reset.",
      fnAr: "يفصل عند ارتفاع التيار أكثر من اللازم، ويُضغط لإعادة التشغيل.",
      meshes: [cyl(0.035, 0.08, mzFront(0.745, 0.79, 0.04), C.red, "z")],
      explode: [0.5, -0.4, 2.2], parent: "front-panel",
    },
    {
      id: "case", en: "Red metal case with carrying handle", ar: "الهيكل المعدني الأحمر ومقبض الحمل",
      fnEn: "Red painted steel case with ventilation slots and a black strap handle on top.",
      fnAr: "هيكل فولاذي مطلي بالأحمر مع فتحات تهوية ومقبض شريطي أسود أعلاه.",
      meshes: [
        box([MW, 0.04, MD], [0, MH / 2 - 0.02, 0], "#c8452c"),
        box([0.04, MH, MD], [-MW / 2 + 0.02, 0, 0], "#c8452c"),
        box([0.04, MH, MD], [MW / 2 - 0.02, 0, 0], "#c8452c"),
        box([0.3, 0.1, 0.2], [-0.55, MH / 2 + 0.05, 0], C.black),
        box([0.3, 0.1, 0.2], [0.55, MH / 2 + 0.05, 0], C.black),
        box([0.9, 0.035, 0.1], [0, MH / 2 + 0.2, 0], C.black),
        box([0.3, 0.035, 0.1], [-0.52, MH / 2 + 0.13, 0], C.black, { rot: [0, 0, 0.45] }),
        box([0.3, 0.035, 0.1], [0.52, MH / 2 + 0.13, 0], C.black, { rot: [0, 0, -0.45] }),
      ],
      explode: [0, 1.2, 0],
    },
    {
      id: "rear-panel", en: "Rear panel", ar: "اللوحة الخلفية",
      fnEn: "Ventilation slots, mains cable with strain relief and the T 0.63 A fuse holder.",
      fnAr: "فتحات تهوية، وكيبل الكهرباء مع مثبّته، وحامل المصهر T 0.63 A.",
      meshes: [box([MW, MH, 0.04], [0, 0, -MD / 2], C.black), photo("/devices/mz6-charger/tex-back.jpg", [MW, MH], [0, 0, -MD / 2 - 0.021], [0, Math.PI, 0])],
      explode: [0, 0, -1.4],
    },
    {
      id: "base", en: "Base", ar: "القاعدة",
      fnEn: "Bottom of the case.",
      fnAr: "أسفل الهيكل.",
      meshes: [box([MW - 0.05, 0.04, MD - 0.05], [0, -MH / 2 + 0.02, 0], "#b33d27")],
      explode: [0, -1.0, 0],
    },
  ],
};

/**
 * DAZHENG PS-1502A analogue DC power supply — built from photos of the actual unit (front, rear, side).
 * The depth is estimated from the side photo; nothing inside the case is modelled because it was not photographed.
 */
const AW = 1.77, AH = 2.0, AD = 2.9;
const paFront = (u: number, v: number, dz = 0): V3 => [(u - 0.5) * AW, (0.5 - v) * AH, AD / 2 + 0.03 + dz];
const ps1502a: Archetype = {
  key: "ps-1502a", en: "DAZHENG PS-1502A analogue DC power supply", ar: "مزود طاقة DAZHENG PS-1502A بعدادات تناظرية", size: 2.9, basis: "photos",
  parts: [
    {
      id: "front-panel", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Model label, ammeter and voltmeter, current and voltage controls, CC/CV lamps, power button and output terminals.",
      fnAr: "اسم الموديل، وعدادا التيار والجهد، ومقابض ضبط التيار والجهد، ولمبتا CC وCV، وزر التشغيل، وأطراف الخرج.",
      meshes: [box([AW, AH, 0.05], [0, 0, AD / 2], "#d6d2c6"), photo("/devices/ps-1502a/tex-front.jpg", [AW, AH], [0, 0, AD / 2 + 0.026], [0, 0, 0])],
      explode: [0, 0, 1.5],
    },
    {
      id: "meters", en: "Ammeter (0–2 A) and voltmeter (0–15 V)", ar: "عداد التيار (0–2 أمبير) وعداد الجهد (0–15 فولت)",
      fnEn: "Moving-coil meters (class 2.5) showing the output current and voltage.",
      fnAr: "عدادان بملف متحرك (دقة الفئة 2.5) يبيّنان تيار وجهد الخرج.",
      meshes: [box([0.72, 0.44, 0.04], paFront(0.27, 0.27, 0.02), "#eef2f5", { glass: true }), box([0.72, 0.44, 0.04], paFront(0.72, 0.27, 0.02), "#eef2f5", { glass: true })],
      explode: [0, 0.5, 2.3], parent: "front-panel",
    },
    {
      id: "current", en: "CURRENT knobs (FINE / COARSE) and C.C. lamp", ar: "مقبضا التيار (دقيق / تقريبي) ولمبة C.C.",
      fnEn: "Set the current limit; the C.C. lamp lights when the supply is limiting current.",
      fnAr: "تضبط حد التيار، وتضيء لمبة C.C. عندما يحدّ الجهاز التيار.",
      meshes: [cyl(0.13, 0.16, paFront(0.14, 0.655, 0.08), "#ece8dc", "z"), cyl(0.13, 0.16, paFront(0.36, 0.655, 0.08), "#ece8dc", "z")],
      explode: [-0.4, 0, 2.6], parent: "front-panel",
    },
    {
      id: "voltage", en: "VOLTAGE knobs (FINE / COARSE) and C.V. lamp", ar: "مقبضا الجهد (دقيق / تقريبي) ولمبة C.V.",
      fnEn: "Set the output voltage roughly and precisely; the C.V. lamp lights in constant-voltage mode.",
      fnAr: "تضبط جهد الخرج بشكل تقريبي ودقيق، وتضيء لمبة C.V. في وضع الجهد الثابت.",
      meshes: [cyl(0.13, 0.16, paFront(0.61, 0.655, 0.08), "#ece8dc", "z"), cyl(0.13, 0.16, paFront(0.85, 0.655, 0.08), "#ece8dc", "z")],
      explode: [0.4, 0, 2.6], parent: "front-panel",
    },
    {
      id: "terminals", en: "Output terminals (− / GND / +)", ar: "أطراف الخرج (− / الأرضي / +)",
      fnEn: "Black negative, yellow earth (GND) and red positive terminals.",
      fnAr: "طرف سالب أسود، وطرف أرضي (GND) أصفر، وطرف موجب أحمر.",
      meshes: [cyl(0.07, 0.2, paFront(0.555, 0.9, 0.1), C.black, "z"), cyl(0.07, 0.2, paFront(0.69, 0.9, 0.1), "#e8c020", "z"), cyl(0.07, 0.2, paFront(0.83, 0.9, 0.1), C.red, "z")],
      explode: [0.3, -0.5, 2.4], parent: "front-panel",
    },
    {
      id: "power", en: "POWER button", ar: "زر التشغيل POWER",
      fnEn: "Push button: pressed in = ON, out = OFF.",
      fnAr: "زر ضغط: مضغوط = تشغيل، مرفوع = إيقاف.",
      meshes: [box([0.45, 0.2, 0.08], paFront(0.25, 0.9, 0.04), "#e4e0d4")],
      explode: [-0.4, -0.5, 2.4], parent: "front-panel",
    },
    {
      id: "case", en: "Metal case", ar: "الهيكل المعدني",
      fnEn: "Beige painted steel cover with ventilation slots on the side.",
      fnAr: "غطاء فولاذي مطلي بلون بيج مع فتحات تهوية على الجانب.",
      meshes: [
        box([AW, 0.04, AD], [0, AH / 2 - 0.02, 0], "#dcd8cc"),
        box([0.04, AH, AD], [-AW / 2 + 0.02, 0, 0], "#dcd8cc"),
        box([0.04, AH, AD], [AW / 2 - 0.02, 0, 0], "#dcd8cc"),
        photo("/devices/ps-1502a/tex-side.jpg", [AD, AH], [-AW / 2 - 0.002, 0, 0], [0, -Math.PI / 2, 0]),
      ],
      explode: [0, 1.3, 0],
    },
    {
      id: "rear-panel", en: "Rear panel with power transistor", ar: "اللوحة الخلفية وترانزستور القدرة",
      fnEn: "Metal rear plate acting as heat sink for the 2N3055 power transistor, fuse holder (1.5 A 250 V), mains cable and safety label.",
      fnAr: "لوح خلفي معدني يعمل مشتتاً للحرارة لترانزستور القدرة 2N3055، وحامل المصهر (1.5 أمبير 250 فولت)، وكيبل الكهرباء، وملصق السلامة.",
      meshes: [box([AW, AH, 0.04], [0, 0, -AD / 2], "#9aa0a6", { metal: 0.6 }), photo("/devices/ps-1502a/tex-back.jpg", [AW, AH], [0, 0, -AD / 2 - 0.021], [0, Math.PI, 0])],
      explode: [0, 0, -1.5],
    },
    {
      id: "transistor", en: "2N3055 power transistor", ar: "ترانزستور القدرة 2N3055",
      fnEn: "The series pass transistor that regulates the output; mounted outside so the rear plate cools it.",
      fnAr: "ترانزستور التمرير الذي ينظّم الخرج، مركّب من الخارج ليبرده اللوح الخلفي.",
      meshes: [cyl(0.14, 0.1, [0, AH / 2 - AH * 0.345, -AD / 2 - 0.08], "#c9ccd0", "z", { metal: 0.8 })],
      explode: [0, 0.3, -2.4], parent: "rear-panel",
    },
    {
      id: "base", en: "Base and feet", ar: "القاعدة والأقدام",
      fnEn: "Bottom of the case with feet.",
      fnAr: "أسفل الهيكل مع الأقدام.",
      meshes: [
        box([AW - 0.05, 0.04, AD - 0.05], [0, -AH / 2 + 0.02, 0], "#cfcbbf"),
        ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => cyl(0.09, 0.06, [x * (AW / 2 - 0.2), -AH / 2 - 0.03, z * (AD / 2 - 0.25)], C.black)),
      ],
      explode: [0, -1.1, 0],
    },
  ],
};

/**
 * ELLMAX Fibre-Optics Educator — Transmitter, built from photos of the actual unit (panel, LED end, bottom).
 * Height is estimated from the end photo; nothing inside the case is modelled because it was not photographed.
 */
const FW = 3.0, FD = 1.88, FH = 0.9;
const foTop = (u: number, v: number, dy = 0): V3 => [(u - 0.5) * FW, FH / 2 + 0.03 + dy, (v - 0.5) * FD];
const foEnd = (u: number, v: number, dx = 0): V3 => [FW / 2 + 0.03 + dx, (0.5 - v) * FH, -(u - 0.5) * FD];
const fibreTx: Archetype = {
  key: "fibre-optics-tx", en: "ELLMAX Fibre-Optics Educator transmitter", ar: "مرسل تعليم الألياف الضوئية ELLMAX", size: 2.6, basis: "photos",
  parts: [
    {
      id: "panel", en: "Control panel", ar: "لوحة التحكم",
      fnEn: "Aluminium top panel with all controls, sockets and indicators of the transmitter.",
      fnAr: "اللوحة العلوية المصنوعة من الألمنيوم وعليها كل مقابض ومقابس ومؤشرات المرسل.",
      meshes: [box([FW, 0.04, FD], [0, FH / 2, 0], "#1d1e24"), photo("/devices/fibre-optics-tx/tex-top.jpg", [FW, FD], [0, FH / 2 + 0.022, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, 1.0, 0],
    },
    {
      id: "signal-gen", en: "Signal generator FREQUENCY knob", ar: "مقبض تردد مولد الإشارة",
      fnEn: "Sets the frequency (MIN–MAX) of the built-in signal generator.",
      fnAr: "يضبط تردد مولد الإشارة المدمج من الأدنى إلى الأعلى.",
      meshes: [cyl(0.16, 0.18, foTop(0.47, 0.27, 0.09), C.black)],
      explode: [0, 1.8, -0.3], parent: "panel",
    },
    {
      id: "mode", en: "DIGITAL / ANALOGUE switch", ar: "مفتاح رقمي / تناظري",
      fnEn: "Chooses whether the transmitter sends a digital or an analogue signal.",
      fnAr: "يختار هل يرسل المرسل إشارة رقمية أو تناظرية.",
      meshes: [cyl(0.15, 0.18, foTop(0.66, 0.23, 0.09), C.black)],
      explode: [0.2, 1.8, -0.4], parent: "panel",
    },
    {
      id: "output-power", en: "OUTPUT POWER knob and output indicator", ar: "مقبض قدرة الخرج ومؤشر الخرج",
      fnEn: "Sets the optical output power of the infra-red LED; the red lamp shows the output is active.",
      fnAr: "يضبط قدرة الضوء الصادر من الثنائي تحت الأحمر، وتبيّن اللمبة الحمراء أن الخرج يعمل.",
      meshes: [cyl(0.17, 0.18, foTop(0.87, 0.25, 0.09), C.black), cyl(0.03, 0.05, foTop(0.865, 0.46, 0.025), "#d0202a")],
      explode: [0.6, 1.8, -0.3], parent: "panel",
    },
    {
      id: "source", en: "Digital source selector", ar: "مفتاح اختيار مصدر الإشارة الرقمية",
      fnEn: "Selects TTL contact/Morse, CMOS, RS232, pseudo-random signal or square wave.",
      fnAr: "يختار بين TTL أو مفتاح مورس، وCMOS، وRS232، وإشارة شبه عشوائية، وموجة مربعة.",
      meshes: [cyl(0.15, 0.18, foTop(0.57, 0.58, 0.09), C.black)],
      explode: [0, 1.8, 0.3], parent: "panel",
    },
    {
      id: "gain", en: "ANALOGUE GAIN knob", ar: "مقبض كسب الإشارة التناظرية",
      fnEn: "Adjusts the gain of the analogue input signal.",
      fnAr: "يضبط تكبير الإشارة التناظرية الداخلة.",
      meshes: [cyl(0.15, 0.18, foTop(0.74, 0.62, 0.09), C.black)],
      explode: [0.4, 1.8, 0.4], parent: "panel",
    },
    {
      id: "inputs", en: "Supply, digital and analogue input sockets", ar: "مقابس التغذية والدخل الرقمي والتناظري",
      fnEn: "External +9 to +15 V DC supply and ground, digital inputs (TTL contact, CMOS, RS232 / signal generator monitor, ground) and analogue inputs (HIGH Z / LOW Z).",
      fnAr: "تغذية خارجية من +9 إلى +15 فولت مستمر مع الأرضي، ومداخل رقمية (TTL، وCMOS، وRS232 / مراقبة مولد الإشارة، والأرضي)، ومداخل تناظرية (HIGH Z / LOW Z).",
      meshes: [
        ...([[0.1, C.red], [0.25, "#1f9d4c"], [0.42, "#1e5bd6"], [0.52, "#e8c020"], [0.61, "#f2f2ee"], [0.71, "#1f9d4c"]] as [number, string][]).map(([u, c]) => cyl(0.07, 0.22, foTop(u, 0.88, 0.11), c)),
        cyl(0.04, 0.05, foTop(0.81, 0.85, 0.025), C.metal, "y", { metal: 0.8 }),
        cyl(0.04, 0.05, foTop(0.88, 0.85, 0.025), C.metal, "y", { metal: 0.8 }),
      ],
      explode: [0, 1.6, 0.9], parent: "panel",
    },
    {
      id: "battery", en: "9 V PP3 battery compartment and supply switch", ar: "حجرة بطارية 9 فولت PP3 ومفتاح التغذية",
      fnEn: "Holds a 9 V PP3 battery; the OFF / BATTERY ON switch and the supply indicator meter are above it. A Morse key switch sits below.",
      fnAr: "تحمل بطارية 9 فولت من نوع PP3، وفوقها مفتاح OFF / BATTERY ON ومؤشر التغذية، وتحتها مفتاح مورس.",
      meshes: [box([0.62, 0.05, 0.4], foTop(0.17, 0.4, 0.02), "#111216"), cyl(0.06, 0.06, foTop(0.05, 0.17, 0.03), C.metal, "y", { metal: 0.8 }), box([0.06, 0.12, 0.1], foTop(0.17, 0.14, 0.06), C.black)],
      explode: [-0.6, 1.7, 0], parent: "panel",
    },
    {
      id: "case", en: "Case", ar: "الهيكل",
      fnEn: "Black moulded plastic case.",
      fnAr: "هيكل بلاستيكي أسود مقولب.",
      meshes: [
        box([FW, FH, 0.04], [0, 0, FD / 2 - 0.02], "#18191d"),
        box([FW, FH, 0.04], [0, 0, -FD / 2 + 0.02], "#18191d"),
        box([0.04, FH, FD], [-FW / 2 + 0.02, 0, 0], "#18191d"),
      ],
      explode: [0, 0, 0],
    },
    {
      id: "led-end", en: "Infra-red LED output (fibre connector)", ar: "مخرج الثنائي تحت الأحمر (موصل الليف)",
      fnEn: "End face with the openings where the optical fibre connects to the infra-red LED. Warning label: invisible radiation — do not look into the opening.",
      fnAr: "الطرف الذي فيه فتحات توصيل الليف الضوئي بالثنائي الباعث للأشعة تحت الحمراء. ملصق تحذير: إشعاع غير مرئي — لا تنظر داخل الفتحة.",
      meshes: [
        box([0.04, FH, FD], [FW / 2 - 0.02, 0, 0], "#18191d"),
        photo("/devices/fibre-optics-tx/tex-end.jpg", [FD, FH], [FW / 2 + 0.002, 0, 0], [0, Math.PI / 2, 0]),
        cyl(0.07, 0.06, foEnd(0.73, 0.6, 0.0), "#2a2b30", "x"),
      ],
      explode: [1.3, 0, 0],
    },
    {
      id: "base", en: "Base with rubber feet", ar: "القاعدة والأرجل المطاطية",
      fnEn: "Bottom cover held by screws, with four rubber feet.",
      fnAr: "غطاء سفلي مثبت بمسامير، مع أربع أرجل مطاطية.",
      meshes: [
        box([FW - 0.04, 0.04, FD - 0.04], [0, -FH / 2 + 0.02, 0], "#202127"),
        photo("/devices/fibre-optics-tx/tex-bottom.jpg", [FW, FD], [0, -FH / 2 - 0.002, 0], [Math.PI / 2, 0, 0]),
        ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => cyl(0.09, 0.07, [x * (FW / 2 - 0.3), -FH / 2 - 0.04, z * (FD / 2 - 0.25)], "#2b2b2b")),
      ],
      explode: [0, -1.0, 0],
    },
  ],
};

/**
 * FEEDBACK BEE 421C capacitors and inductors module — built from photos of the actual unit (panel, rear, side).
 * Sloped case: heights are estimated from the rear and side photos; nothing inside the case is modelled.
 */
const BW = 3.0, BD = 1.99, BHR = 0.87, BHF = 0.35, BY0 = -BHR / 2;
const BSLOPE = Math.atan((BHR - BHF) / BD), BLEN = Math.hypot(BD, BHR - BHF);
const beeTop = (u: number, v: number, dy = 0): V3 => [(u - 0.5) * BW, BY0 + BHR + (BHF - BHR) * v + 0.02 + dy, (v - 0.5) * BD];
const beeProfile: [number, number][] = [[-BD / 2, 0], [BD / 2, 0], [BD / 2, BHF], [-BD / 2, BHR]];
const bee421c: Archetype = {
  key: "bee421c", en: "FEEDBACK BEE 421C capacitors and inductors module", ar: "وحدة المكثفات والملفات FEEDBACK BEE 421C", size: 2.4, basis: "photos",
  parts: [
    {
      id: "panel", en: "Circuit panel", ar: "لوحة الدائرة",
      fnEn: "Sloped front panel with the printed circuit symbols and 4 mm sockets for every component.",
      fnAr: "اللوحة المائلة وعليها رموز الدائرة المطبوعة ومقابس 4 مم لكل قطعة.",
      meshes: [
        box([BW, 0.03, BLEN], [0, BY0 + (BHR + BHF) / 2, 0], "#ece8d4", { rot: [BSLOPE, 0, 0] }),
        photo("/devices/bee421c/tex-top.jpg", [BW, BLEN], [0, BY0 + (BHR + BHF) / 2 + 0.017, 0], [-Math.PI / 2 + BSLOPE, 0, 0]),
      ],
      explode: [0, 1.1, 0.3],
    },
    {
      id: "resistors", en: "Resistors 1 kΩ and 10 kΩ", ar: "المقاومتان 1 كيلو أوم و10 كيلو أوم",
      fnEn: "Fixed resistors used to build RC and RL circuits.",
      fnAr: "مقاومات ثابتة تُستخدم لبناء دوائر RC وRL.",
      meshes: [0.09, 0.2].flatMap((u) => [cyl(0.05, 0.1, beeTop(u, 0.53, 0.05), "#c9c5b6"), cyl(0.05, 0.1, beeTop(u, 0.77, 0.05), "#c9c5b6")]),
      explode: [-0.6, 1.8, 0.4], parent: "panel",
    },
    {
      id: "capacitors", en: "Capacitors 1 mF (electrolytic), 100 nF and 220 nF", ar: "المكثفات 1 ملي فاراد (كيميائي) و100 و220 نانو فاراد",
      fnEn: "Store charge; used to study charging and discharging and the time constant.",
      fnAr: "تخزّن الشحنة، وتُستخدم لدراسة الشحن والتفريغ وثابت الزمن.",
      meshes: [0.31, 0.43, 0.55].flatMap((u, k) => [cyl(0.05, 0.1, beeTop(u, 0.53, 0.05), k === 0 ? C.red : "#c9c5b6"), cyl(0.05, 0.1, beeTop(u, 0.77, 0.05), "#c9c5b6")]),
      explode: [0, 1.9, 0.5], parent: "panel",
    },
    {
      id: "inductors", en: "Inductors 20 mH, 700 mH and 1 H", ar: "الملفات 20 ملي هنري و700 ملي هنري و1 هنري",
      fnEn: "Iron-cored inductors used to study how current builds up and decays in an inductor.",
      fnAr: "ملفات بقلب حديدي تُستخدم لدراسة كيف يرتفع التيار وينخفض في الملف.",
      meshes: [0.66, 0.78, 0.9].flatMap((u) => [cyl(0.05, 0.1, beeTop(u, 0.53, 0.05), "#c9c5b6"), cyl(0.05, 0.1, beeTop(u, 0.77, 0.05), "#c9c5b6")]),
      explode: [0.6, 1.8, 0.4], parent: "panel",
    },
    {
      id: "common", en: "Common rail sockets", ar: "مقابس الخط المشترك (common)",
      fnEn: "Four black sockets joined together as the common return of the circuits.",
      fnAr: "أربعة مقابس سوداء موصولة ببعض كخط رجوع مشترك للدوائر.",
      meshes: [0.25, 0.37, 0.6, 0.72].map((u) => cyl(0.05, 0.1, beeTop(u, 0.88, 0.05), C.black)),
      explode: [0, 1.6, 0.9], parent: "panel",
    },
    {
      id: "supply", en: "Variable DC supply (zero–max) and power lamp", ar: "مصدر الجهد المستمر المتغير (صفر–أقصى) ولمبة التشغيل",
      fnEn: "Built-in adjustable DC source with a red output socket; the green lamp shows the module is powered.",
      fnAr: "مصدر جهد مستمر قابل للضبط مدمج، مع مقبس خرج أحمر؛ واللمبة الخضراء تبيّن أن الوحدة تعمل.",
      meshes: [cyl(0.11, 0.17, beeTop(0.15, 0.32, 0.085), C.black), cyl(0.05, 0.1, beeTop(0.27, 0.32, 0.05), C.red), cyl(0.04, 0.04, beeTop(0.16, 0.13, 0.02), "#2fae5a")],
      explode: [-0.6, 1.9, -0.2], parent: "panel",
    },
    {
      id: "switch", en: "Changeover switch", ar: "مفتاح التحويل",
      fnEn: "Toggle switch that connects the common terminal to one of two sockets — used to charge then discharge a capacitor.",
      fnAr: "مفتاح قلّاب يوصل الطرف المشترك بأحد مقبسين، ويُستخدم لشحن المكثف ثم تفريغه.",
      meshes: [box([0.03, 0.14, 0.03], beeTop(0.49, 0.2, 0.07), C.metal, { metal: 0.8 }), ...[[0.41, 0.15], [0.56, 0.15], [0.47, 0.34]].map(([u, v]) => cyl(0.05, 0.1, beeTop(u, v, 0.05), "#c9c5b6"))],
      explode: [0, 1.9, -0.4], parent: "panel",
    },
    {
      id: "monitor", en: "Current monitor (100 Ω)", ar: "مراقب التيار (100 أوم)",
      fnEn: "Source and load sockets across a 100 Ω sense resistor; the output gives a voltage proportional to the current, for viewing on an oscilloscope.",
      fnAr: "مقبسا المصدر والحمل على مقاومة قياس 100 أوم، ويعطي الخرج جهداً يتناسب مع التيار لعرضه على راسم الإشارة.",
      meshes: [cyl(0.05, 0.1, beeTop(0.63, 0.22, 0.05), "#e8c020"), cyl(0.05, 0.1, beeTop(0.63, 0.36, 0.05), "#e8c020"), cyl(0.05, 0.1, beeTop(0.88, 0.28, 0.05), "#e8c020"), box([0.32, 0.02, 0.26], beeTop(0.76, 0.28, 0.01), "#e4dfc8")],
      explode: [0.6, 1.9, -0.3], parent: "panel",
    },
    {
      id: "case", en: "Sloped case", ar: "الهيكل المائل",
      fnEn: "Teal end cheeks and cream front of the sloped desk-top case.",
      fnAr: "جانبا الهيكل باللون الأزرق المخضر، والواجهة الأمامية بلون كريمي، بشكل مائل يناسب الطاولة.",
      meshes: [
        { shape: { kind: "prism", pts: beeProfile, w: 0.05 }, pos: [-BW / 2 + 0.025, BY0, 0], color: "#1f7c84" },
        { shape: { kind: "prism", pts: beeProfile, w: 0.05 }, pos: [BW / 2 - 0.025, BY0, 0], color: "#1f7c84" },
        box([BW - 0.1, BHF, 0.03], [0, BY0 + BHF / 2, BD / 2 - 0.015], "#ece8d4"),
      ],
      explode: [0, 0, 0],
    },
    {
      id: "rear-panel", en: "Rear panel: ±15 V supply input", ar: "اللوحة الخلفية: دخل التغذية ±15 فولت",
      fnEn: "Sockets for +15 V (red), 0 V (black) and −15 V (blue) from an external supply; the module needs ±15 V at 40 mA.",
      fnAr: "مقابس +15 فولت (أحمر) و0 فولت (أسود) و−15 فولت (أزرق) من مصدر خارجي؛ تحتاج الوحدة ±15 فولت بتيار 40 ملي أمبير.",
      meshes: [box([BW - 0.1, BHR, 0.03], [0, BY0 + BHR / 2, -BD / 2 + 0.015], "#ece8d4"), photo("/devices/bee421c/tex-back.jpg", [BW, BHR], [0, BY0 + BHR / 2, -BD / 2 - 0.002], [0, Math.PI, 0])],
      explode: [0, 0, -1.3],
    },
    {
      id: "base", en: "Base and feet", ar: "القاعدة والأقدام",
      fnEn: "Bottom plate with four feet.",
      fnAr: "اللوح السفلي مع أربع أقدام.",
      meshes: [
        box([BW - 0.1, 0.03, BD - 0.05], [0, BY0 + 0.015, 0], "#d8d4c2"),
        ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => cyl(0.08, 0.06, [x * (BW / 2 - 0.35), BY0 - 0.03, z * (BD / 2 - 0.25)], C.black)),
      ],
      explode: [0, -0.9, 0],
    },
  ],
};

/**
 * Tornado UFS-3 + HWK phone service kit — built from photos of the actual kit contents.
 * Only the top of each item was photographed; thicknesses and cable shapes are illustrative.
 */
const ufsTop = (url: string, size: [number, number], pos: V3): MeshSpec => photo(url, size, pos, [-Math.PI / 2, 0, 0]);
const ufs3Hwk: Archetype = {
  key: "ufs3-hwk", en: "Tornado UFS-3 + HWK phone service kit", ar: "عدة صيانة الجوالات Tornado UFS-3 مع HWK", size: 2.6, basis: "photos",
  parts: [
    {
      id: "ufs3", en: "UFS-3 interface box (with HWK module)", ar: "صندوق الواجهة UFS-3 (مع وحدة HWK)",
      fnEn: "Connects the computer (USB) to the phone through an adapter cable to flash software, unlock and repair phones. The HWK board adds extra security functions.",
      fnAr: "يربط الكمبيوتر (USB) بالجوال عبر كيبل محوّل لتحميل البرامج وفك القفل وإصلاح الجوالات. ولوحة HWK تضيف وظائف أمان إضافية.",
      meshes: [box([0.62, 0.22, 0.8], [0.15, 0.11, 0.55], "#2747a8", { metal: 0.4, rough: 0.35 }), ufsTop("/devices/ufs3-hwk/tex-ufs3.jpg", [0.62, 0.8], [0.15, 0.222, 0.55])],
      explode: [0, 1.0, 0.3],
    },
    {
      id: "cd", en: "HWK-3 software CD", ar: "قرص برنامج HWK-3",
      fnEn: "Drivers and service software for the computer.",
      fnAr: "تعريفات وبرامج الصيانة للكمبيوتر.",
      meshes: [cyl(0.42, 0.02, [0.05, 0.01, -0.35], "#c8ccd2", "y", { metal: 0.7, rough: 0.2 }), ufsTop("/devices/ufs3-hwk/tex-cd.jpg", [0.86, 0.86], [0.05, 0.022, -0.35])],
      explode: [0, 0.8, -0.6],
    },
    {
      id: "usb", en: "USB cable", ar: "كيبل USB",
      fnEn: "Connects the UFS-3 box to the computer.",
      fnAr: "يوصل صندوق UFS-3 بالكمبيوتر.",
      meshes: [torus(0.32, 0.025, [1.0, 0.03, -0.5], "#9aa79a", [Math.PI / 2, 0, 0]), torus(0.26, 0.025, [1.0, 0.06, -0.5], "#9aa79a", [Math.PI / 2, 0, 0])],
      explode: [0.8, 0.6, -0.5],
    },
    {
      id: "adapters", en: "Phone adapter cables", ar: "كيبلات محوّلة للجوالات",
      fnEn: "Each cable fits the service connector of a particular phone model; the kit includes a bag of them (the box says 68 cables).",
      fnAr: "كل كيبل يناسب منفذ الصيانة لموديل جوال معيّن، وفي العدة كيس منها (مكتوب على العلبة 68 كيبل).",
      meshes: [
        ...[[-0.55, 0.6], [1.0, 0.35], [0.75, 0.8]].flatMap(([x, z]) => [box([0.16, 0.05, 0.12], [x, 0.03, z - 0.3], "#16171b"), torus(0.2, 0.018, [x, 0.02, z], "#16171b", [Math.PI / 2, 0, 0])]),
      ],
      explode: [0.3, 0.7, 0.9],
    },
    {
      id: "bag", en: "Bag of adapter cables", ar: "كيس الكيبلات المحوّلة",
      fnEn: "The rest of the phone adapter cables, packed in a clear bag.",
      fnAr: "باقي الكيبلات المحوّلة للجوالات، معبأة في كيس شفاف.",
      meshes: [box([1.9, 0.3, 1.0], [-0.15, 0.15, -1.25], "#2a2c33"), ufsTop("/devices/ufs3-hwk/tex-bag.jpg", [1.9, 1.0], [-0.15, 0.302, -1.25])],
      explode: [0, 0.6, -1.2],
    },
    {
      id: "manual", en: "Feature sheet", ar: "ورقة المزايا",
      fnEn: "Printed list of supported phone models and functions.",
      fnAr: "ورقة مطبوعة بقائمة موديلات الجوالات المدعومة والوظائف.",
      meshes: [ufsTop("/devices/ufs3-hwk/sheet-studio.jpg", [0.8, 1.12], [-0.95, 0.006, 0.25])],
      explode: [-0.8, 0.5, 0.3],
    },
  ],
};

/**
 * KL-68007 linear scale trainer — built from photos of the actual unit (top, bottom, close-ups of both ends).
 * Base height is estimated from the close-ups; nothing inside the base is modelled because it was not photographed.
 */
const LW = 4.0, LD = 2.0, LH = 0.4;
const lsTop = (u: number, v: number, dy = 0): V3 => [(u - 0.5) * LW, LH / 2 + dy, (v - 0.5) * LD];
const kl68007: Archetype = {
  key: "kl-68007", en: "KL-68007 linear scale trainer", ar: "جهاز تدريب المسطرة الخطية KL-68007", size: 3.0, basis: "photos",
  parts: [
    {
      id: "base", en: "Base and control panel", ar: "القاعدة ولوحة التحكم",
      fnEn: "Grey steel base carrying the scale, the drive and the controls; rubber feet underneath.",
      fnAr: "قاعدة فولاذية رمادية تحمل المسطرة والمحرك وأزرار التحكم، وتحتها أرجل مطاطية.",
      meshes: [
        box([LW, LH, LD], [0, 0, 0], "#d9d9d2"),
        photo("/devices/kl-68007/tex-top.jpg", [LW, LD], [0, LH / 2 + 0.002, 0], [-Math.PI / 2, 0, 0]),
        photo("/devices/kl-68007/tex-bottom.jpg", [LW, LD], [0, -LH / 2 - 0.002, 0], [Math.PI / 2, 0, 0]),
      ],
      explode: [0, -0.8, 0],
    },
    {
      id: "scale", en: "Linear scale (AT11-200T, 0–20 cm)", ar: "المسطرة الخطية (AT11-200T، 0–20 سم)",
      fnEn: "Sealed aluminium scale with a printed 0–20 cm ruler; the glass grating inside lets the read head measure position.",
      fnAr: "مسطرة ألمنيوم مغلقة عليها تدريج 0–20 سم، وبداخلها شبكة دقيقة تسمح لرأس القراءة بقياس الموضع.",
      meshes: [
        box([LW * 0.9, 0.22, 0.32], lsTop(0.5, 0.12, 0.3), "#e4e6e8", { metal: 0.5 }),
        box([0.26, 0.3, 0.36], lsTop(0.04, 0.12, 0.3), C.black),
        box([0.26, 0.3, 0.36], lsTop(0.955, 0.12, 0.3), C.black),
        box([0.3, 0.15, 0.4], lsTop(0.04, 0.2, 0.08), C.metal, { metal: 0.8 }),
        box([0.3, 0.15, 0.4], lsTop(0.955, 0.2, 0.08), C.metal, { metal: 0.8 }),
      ],
      explode: [0, 1.4, -0.4],
    },
    {
      id: "head", en: "Read head", ar: "رأس القراءة",
      fnEn: "Slides along the scale and turns the movement into electrical pulses; its signal leaves through the metal-armoured cable.",
      fnAr: "ينزلق على المسطرة ويحوّل الحركة إلى نبضات كهربائية، وتخرج إشارته عبر الكيبل المغلف بالمعدن.",
      meshes: [box([0.85, 0.16, 0.2], lsTop(0.73, 0.27, 0.32), "#cfd2d6", { metal: 0.6 }), box([0.14, 0.28, 0.16], lsTop(0.66, 0.33, 0.14), C.black), box([0.14, 0.28, 0.16], lsTop(0.83, 0.33, 0.14), C.black)],
      explode: [0.4, 1.9, 0.2], parent: "scale",
    },
    {
      id: "drive", en: "Motor drive: guide rods, wire and pulleys", ar: "نظام التحريك: قضبان التوجيه والسلك والبكرات",
      fnEn: "A wire running over small pulleys pulls the read head left or right along two guide rods.",
      fnAr: "سلك يمر على بكرات صغيرة يسحب رأس القراءة يميناً أو يساراً على قضيبي توجيه.",
      meshes: [
        cyl(0.025, LW * 0.88, lsTop(0.5, 0.35, 0.12), C.metal, "x", { metal: 0.9, rough: 0.2 }),
        cyl(0.025, LW * 0.88, lsTop(0.5, 0.39, 0.12), C.metal, "x", { metal: 0.9, rough: 0.2 }),
        ...[[0.1, 0.43], [0.1, 0.57], [0.88, 0.38], [0.88, 0.47]].map(([u, v]) => cyl(0.04, 0.2, lsTop(u, v, 0.1), C.metal, "y", { metal: 0.8 })),
      ],
      explode: [0, 1.0, 0.5],
    },
    {
      id: "weight", en: "Tension weight", ar: "ثقل الشد",
      fnEn: "Small weight that keeps the drive wire tight.",
      fnAr: "ثقل صغير يحافظ على شد سلك التحريك.",
      meshes: [cyl(0.09, 0.22, lsTop(0.24, 0.6, 0.11), C.metal, "y", { metal: 0.85, rough: 0.25 }), cyl(0.2, 0.01, lsTop(0.245, 0.62, 0.005), "#e8e8e8", "y", { glass: true })],
      explode: [-0.6, 1.2, 0.5],
    },
    {
      id: "cable", en: "Armoured signal cable", ar: "كيبل الإشارة المغلف بالمعدن",
      fnEn: "Flexible metal conduit protecting the read head cable on its way into the base.",
      fnAr: "أنبوب معدني مرن يحمي كيبل رأس القراءة حتى يدخل القاعدة.",
      meshes: [torus(0.5, 0.035, lsTop(0.3, 0.3, 0.25), C.metal, [Math.PI / 2, 0, 0], { metal: 0.85 })],
      explode: [-0.8, 1.6, 0],
    },
    {
      id: "controls", en: "Controls and outputs", ar: "أزرار التحكم والمخارج",
      fnEn: "SIGNAL OUT socket, SPEED ADJ. knob (slow–fast), LEFT / OFF / RIGHT switch for the motor, and +5 V / GND terminals.",
      fnAr: "مقبس خرج الإشارة SIGNAL OUT، ومقبض ضبط السرعة (بطيء–سريع)، ومفتاح يسار / إيقاف / يمين للمحرك، وطرفا +5 فولت والأرضي.",
      meshes: [
        cyl(0.09, 0.04, lsTop(0.39, 0.89, 0.02), "#2b2b2b"),
        cyl(0.08, 0.16, lsTop(0.55, 0.85, 0.08), C.black),
        box([0.04, 0.14, 0.04], lsTop(0.72, 0.83, 0.07), C.red),
        cyl(0.035, 0.06, lsTop(0.87, 0.82, 0.03), C.red),
        cyl(0.035, 0.06, lsTop(0.925, 0.82, 0.03), C.black),
      ],
      explode: [0, 0.9, 1.1],
    },
  ],
};

/**
 * TTi AP04 clock pod (RS 218-419) — built from photos of the actual unit (both faces, cables).
 * Thickness is estimated; nothing inside the case is modelled because it was not photographed.
 */
const APW = 1.0, APL = 2.4, APH = 0.42;
const ap04: Archetype = {
  key: "tti-ap04", en: "TTi AP04 logic analyser clock pod", ar: "مجس الساعة TTi AP04 لمحلل المنطق", size: 2.0, basis: "photos",
  parts: [
    {
      id: "pod", en: "Pod case (AP04 label)", ar: "علبة المجس (ملصق AP04)",
      fnEn: "Textured black metal case holding the high-speed input buffer circuit. The label shows the pin-out of the clock and qualifier inputs.",
      fnAr: "علبة معدنية سوداء خشنة فيها دائرة تخزين مؤقت سريعة للمداخل، وعلى الملصق ترتيب أطراف مداخل الساعة والتأهيل.",
      meshes: [
        box([APW, APH, APL], [0, 0, 0], "#1b1c20", { rough: 0.85 }),
        photo("/devices/tti-ap04/tex-top.jpg", [APW, APL], [0, APH / 2 + 0.002, 0], [-Math.PI / 2, 0, 0]),
      ],
      explode: [0, 0.6, 0],
    },
    {
      id: "base", en: "Underside with serial label", ar: "الوجه السفلي وملصق الرقم التسلسلي",
      fnEn: "Thurlby-Thandar Instruments label with the serial number, made in England.",
      fnAr: "ملصق Thurlby-Thandar Instruments مع الرقم التسلسلي، صناعة إنجلترا.",
      meshes: [photo("/devices/tti-ap04/tex-bottom.jpg", [APW, APL], [0, -APH / 2 - 0.002, 0], [Math.PI / 2, 0, Math.PI])],
      explode: [0, -0.7, 0],
    },
    {
      id: "ribbon", en: "Ribbon cable to the analyser", ar: "الكيبل الشريطي إلى محلل المنطق",
      fnEn: "Long flat cable that plugs into the CLOCKS connector of the logic analyser.",
      fnAr: "كيبل مسطح طويل يركب في منفذ CLOCKS في محلل المنطق.",
      meshes: [box([0.5, 0.02, 1.6], [0, 0, -APL / 2 - 0.8], "#b9bcc0"), box([0.36, 0.12, 0.14], [0, 0, -APL / 2 - 1.65], C.black)],
      explode: [0, 0, -0.8],
    },
    {
      id: "leads", en: "Colour-coded input leads", ar: "أسلاك المداخل الملوّنة",
      fnEn: "Ten-way rainbow lead: CLK1–CLK3 clock inputs, CQ1–CQ3 qualifiers and ground, each ending in a grabber socket.",
      fnAr: "سلك ملوّن من عشرة خطوط: مداخل الساعة CLK1–CLK3، ومداخل التأهيل CQ1–CQ3، والأرضي، وكل خط ينتهي بمقبس صغير.",
      meshes: [
        box([0.32, 0.1, 0.14], [0, 0, APL / 2 + 0.1], C.black),
        ...["#8b5a2b", "#e8411f", "#f08a1c", "#e8c020", "#2fae5a", "#1e5bd6", "#8a4fc8", "#9aa0a6", "#f2f2ee", "#16171b"].map((c, k) => box([0.03, 0.015, 1.3], [-0.15 + k * 0.033, 0, APL / 2 + 0.8], c)),
      ],
      explode: [0, 0, 0.9],
    },
  ],
};

/**
 * NOKIA 6100 mobile phone test box (Griffin) — built from photos of the actual unit (board top, edge, kit).
 * Base thickness is estimated from the edge photo; nothing under the board is modelled.
 */
const NW = 2.6, ND = 2.47, NH = 0.22;
const nkTop = (u: number, v: number, dy = 0): V3 => [(u - 0.5) * NW, NH / 2 + 0.02 + dy, (v - 0.5) * ND];
const nokiaTestBox: Archetype = {
  key: "nokia6100-testbox", en: "NOKIA 6100 mobile phone test box", ar: "لوحة اختبار جوال نوكيا 6100", size: 2.2, basis: "photos",
  parts: [
    {
      id: "pcb", en: "Test board (PCB)", ar: "لوحة الاختبار (PCB)",
      fnEn: "Green circuit board with marked places for the phone's MAIN BOARD and LCD, so the phone can be taken apart and tested in pieces.",
      fnAr: "لوحة دوائر خضراء عليها أماكن محددة للوحة الجوال الرئيسية (MAIN BOARD) والشاشة (LCD)، لفك الجوال واختباره قطعة قطعة.",
      meshes: [box([NW, 0.03, ND], [0, NH / 2 + 0.015, 0], "#1f6b3a"), photo("/devices/nokia6100-testbox/tex-board.jpg", [NW, ND], [0, NH / 2 + 0.032, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, 0.7, 0],
    },
    {
      id: "adapters", en: "Adapter boards 23-80B and 23-80C", ar: "اللوحتان المحوّلتان 23-80B و23-80C",
      fnEn: "Small plug-in boards with spring pins that press onto the phone's main board and LCD connections.",
      fnAr: "لوحتان صغيرتان تركبان على اللوحة، فيهما دبابيس نابضية تضغط على نقاط اللوحة الرئيسية والشاشة في الجوال.",
      meshes: [box([0.3, 0.05, 1.0], nkTop(0.075, 0.3, 0.12), "#2a7a46"), box([0.18, 0.14, 0.16], nkTop(0.075, 0.08, 0.06), C.black), box([0.4, 0.05, 1.05], nkTop(0.66, 0.32, 0.12), "#2a7a46"), box([0.22, 0.14, 0.16], nkTop(0.69, 0.1, 0.06), C.black)],
      explode: [0, 1.4, 0],
    },
    {
      id: "sim", en: "SIM card holder", ar: "حامل شريحة SIM",
      fnEn: "Holds the SIM card so the phone board can register on the network during testing.",
      fnAr: "يحمل الشريحة حتى تتصل لوحة الجوال بالشبكة أثناء الاختبار.",
      meshes: [box([0.3, 0.05, 0.5], nkTop(0.5, 0.32, 0.025), "#141414")],
      explode: [0, 1.1, -0.2], parent: "pcb",
    },
    {
      id: "power", en: "Power circuit (DC 9–12 V, regulator, power LED)", ar: "دائرة التغذية (9–12 فولت مستمر، منظّم، لمبة التشغيل)",
      fnEn: "DC 9–12 V input (cable with banana plugs), a voltage regulator with protection diodes and capacitor, and a green POWER LED.",
      fnAr: "دخل 9–12 فولت مستمر (كيبل بأطراف موز)، ومنظّم جهد مع ثنائيات حماية ومكثف، ولمبة POWER خضراء.",
      meshes: [box([0.2, 0.06, 0.2], nkTop(0.845, 0.79, 0.03), C.metal, { metal: 0.7 }), box([0.16, 0.14, 0.12], nkTop(0.87, 0.78, 0.07), C.black), cyl(0.05, 0.16, nkTop(0.86, 0.87, 0.06), C.black, "x"), cyl(0.025, 0.06, nkTop(0.84, 0.49, 0.03), "#2fae5a"), cyl(0.06, 0.3, [NW / 2 + 0.15, NH / 2 - 0.05, (0.2 - 0.5) * ND], C.black, "x")],
      explode: [0.8, 1.0, 0.3], parent: "pcb",
    },
    {
      id: "controls", en: "Test buttons and MIC contacts", ar: "أزرار الاختبار ونقاط الميكروفون",
      fnEn: "PHONE ON/OFF button, positions for PHONE TX TEST and RX TEST switches, and MIC contacts with a spring clip.",
      fnAr: "زر تشغيل وإطفاء الجوال، وأماكن مفاتيح اختبار الإرسال TX والاستقبال RX، ونقاط الميكروفون MIC مع مشبك نابضي.",
      meshes: [box([0.1, 0.08, 0.1], nkTop(0.935, 0.33, 0.04), C.black), box([0.12, 0.08, 0.08], nkTop(0.81, 0.12, 0.04), C.metal, { metal: 0.8 })],
      explode: [0.8, 1.0, -0.4], parent: "pcb",
    },
    {
      id: "port", en: "Griffin data port (DB9)", ar: "منفذ البيانات Griffin (DB9)",
      fnEn: "9-pin connector carrying GND, TX, RX, MBUS and VBAT to a Griffin service box for flashing, unlocking and changing language.",
      fnAr: "منفذ 9 أطراف ينقل GND وTX وRX وMBUS وVBAT إلى صندوق الصيانة Griffin لتحميل البرامج وفك القفل وتغيير اللغة.",
      meshes: [box([0.42, 0.14, 0.08], [(0.48 - 0.5) * NW, 0, -ND / 2 - 0.05], C.metal, { metal: 0.8 }), box([0.28, 0.08, 0.04], [(0.48 - 0.5) * NW, 0, -ND / 2 - 0.1], "#141414")],
      explode: [0, 0, -0.8],
    },
    {
      id: "base", en: "Aluminium base", ar: "القاعدة الألمنيوم",
      fnEn: "Silver metal frame under the board, with feet.",
      fnAr: "إطار معدني فضي تحت اللوحة، مع أقدام.",
      meshes: [box([NW, NH, ND], [0, 0, 0], "#a9adb3", { metal: 0.6, rough: 0.4 }), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => cyl(0.08, 0.05, [x * (NW / 2 - 0.25), -NH / 2 - 0.025, z * (ND / 2 - 0.25)], C.black))],
      explode: [0, -0.7, 0],
    },
  ],
};

/**
 * FUKE DT9205 digital multimeter — built from photos of the actual unit (front, back).
 * Thickness is estimated; nothing inside the case is modelled because it was not photographed.
 */
const MMW = 1.0, MMH = 2.13, MMT = 0.36;
const mmFront = (u: number, v: number, dz = 0): V3 => [(u - 0.5) * MMW, (0.5 - v) * MMH, MMT / 2 + 0.01 + dz];
const dt9205: Archetype = {
  key: "fuke-dt9205", en: "FUKE DT9205 digital multimeter", ar: "جهاز القياس الرقمي FUKE DT9205", size: 1.9, basis: "photos",
  parts: [
    {
      id: "front", en: "Front panel", ar: "الواجهة الأمامية",
      fnEn: "LCD display, range dial, power button, capacitance and transistor (hFE) sockets and the test lead sockets.",
      fnAr: "الشاشة، ومفتاح اختيار المدى، وزر التشغيل، ومقابس قياس السعة والترانزستور (hFE)، ومقابس أسلاك القياس.",
      meshes: [box([MMW, MMH, 0.04], [0, 0, MMT / 2 - 0.02], "#2a2b2e"), photo("/devices/fuke-dt9205/tex-front.jpg", [MMW, MMH], [0, 0, MMT / 2 + 0.002], [0, 0, 0])],
      explode: [0, 0, 0.9],
    },
    {
      id: "display", en: "LCD display (3½ digit)", ar: "الشاشة LCD (3½ خانة)",
      fnEn: "Shows the reading, up to 1999.",
      fnAr: "تعرض القراءة حتى 1999.",
      meshes: [box([0.56, 0.3, 0.03], mmFront(0.5, 0.19, 0.015), "#c9d2b8", { glass: true })],
      explode: [0, 0.4, 1.4], parent: "front",
    },
    {
      id: "dial", en: "Range selector dial", ar: "مفتاح اختيار المدى",
      fnEn: "Selects the quantity and range: DC/AC volts, DC/AC amps, ohms, capacitance, hFE and continuity / diode test.",
      fnAr: "يختار الكمية والمدى: الجهد المستمر والمتردد، والتيار المستمر والمتردد، والمقاومة، والسعة، وhFE، واختبار التوصيل والثنائي.",
      meshes: [cyl(0.25, 0.08, mmFront(0.5, 0.56, 0.04), "#1a1a1a", "z"), box([0.48, 0.07, 0.05], mmFront(0.5, 0.56, 0.1), "#2b2b2b", { rot: [0, 0, -0.2] })],
      explode: [0, 0, 1.6], parent: "front",
    },
    {
      id: "sockets", en: "Test lead sockets (20A, mA, COM, VΩ)", ar: "مقابس أسلاك القياس (20A وmA وCOM وVΩ)",
      fnEn: "COM for the black lead; VΩ, mA (fused, 0.2 A max) or 20A (unfused) for the red lead. Max DC 1000 V / AC 750 V.",
      fnAr: "COM للسلك الأسود، وVΩ أو mA (بمصهر، 0.2 أمبير كحد أقصى) أو 20A (بدون مصهر) للسلك الأحمر. أقصى جهد 1000 فولت مستمر / 750 فولت متردد.",
      meshes: [0.16, 0.39, 0.62, 0.85].map((u) => cyl(0.045, 0.05, mmFront(u, 0.935, 0.02), C.black, "z")),
      explode: [0, -0.4, 1.3], parent: "front",
    },
    {
      id: "case", en: "Case with yellow protective holster", ar: "الهيكل مع الغطاء الواقي الأصفر",
      fnEn: "Yellow rubber holster protects the meter from knocks.",
      fnAr: "غطاء مطاطي أصفر يحمي الجهاز من الصدمات.",
      meshes: [box([MMW, MMH, MMT - 0.08], [0, 0, 0], "#f0aa1e", { rough: 0.8 })],
      explode: [0, 0, 0],
    },
    {
      id: "back", en: "Back with stand and battery / fuse cover", ar: "الظهر مع الحامل وغطاء البطارية والمصهر",
      fnEn: "Fold-out stand, warning label (9 V 6F22 battery, 0.2 A / 250 V fuse) and serial label.",
      fnAr: "حامل يُفتح لتثبيت الجهاز، وملصق تحذير (بطارية 9 فولت 6F22، ومصهر 0.2 أمبير / 250 فولت)، وملصق الرقم التسلسلي.",
      meshes: [box([MMW, MMH, 0.04], [0, 0, -MMT / 2 + 0.02], "#f0aa1e"), photo("/devices/fuke-dt9205/tex-back.jpg", [MMW, MMH], [0, 0, -MMT / 2 - 0.002], [0, Math.PI, 0])],
      explode: [0, 0, -0.9],
    },
    {
      id: "leads", en: "Test leads (red / black)", ar: "أسلاك القياس (أحمر / أسود)",
      fnEn: "Probe leads with 4 mm plugs and pointed tips.",
      fnAr: "أسلاك قياس بأطراف 4 مم ورؤوس مدببة.",
      meshes: [cyl(0.035, 0.9, [0.85, -0.2, 0], C.red, "y"), cyl(0.035, 0.9, [1.0, -0.2, 0], C.black, "y"), cyl(0.01, 0.2, [0.85, -0.75, 0], C.metal, "y", { metal: 0.9 }), cyl(0.01, 0.2, [1.0, -0.75, 0], C.metal, "y", { metal: 0.9 })],
      explode: [0.6, 0, 0],
    },
  ],
};

/**
 * KADA KD-2000 ultrasonic cleaner — built from photos of the actual unit (front, open tank, bottom).
 * Sizes are estimated from the photos; the transducer and circuit inside were not photographed.
 */
const UL = 2.4, UW = 1.53, UH = 1.25;
/** Stadium (rounded-end) solid: a box with two half-cylinder ends. */
const stadium = (l: number, w: number, h: number, y: number, color: string, extra: Partial<MeshSpec> = {}): MeshSpec[] => [
  box([l - w, h, w], [0, y, 0], color, extra),
  cyl(w / 2, h, [-(l - w) / 2, y, 0], color, "y", extra),
  cyl(w / 2, h, [(l - w) / 2, y, 0], color, "y", extra),
];
const kd2000: Archetype = {
  key: "kada-kd2000", en: "KADA KD-2000 ultrasonic cleaner", ar: "جهاز التنظيف بالموجات فوق الصوتية KADA KD-2000", size: 2.2, basis: "photos",
  parts: [
    {
      id: "body", en: "Housing with control panel", ar: "الهيكل ولوحة التحكم",
      fnEn: "Cream plastic housing. The KDG panel has a two-digit display and 60 W and 35 W buttons to choose the cleaning power.",
      fnAr: "هيكل بلاستيكي كريمي. على لوحة KDG شاشة رقمين وزرّا 60 واط و35 واط لاختيار قوة التنظيف.",
      meshes: [
        ...stadium(UL, UW, UH, 0, "#efe9dc"),
        photo("/devices/kada-kd2000/tex-label.jpg", [0.62, 0.39], [0, -0.12, UW / 2 + 0.005], [0, 0, 0]),
      ],
      explode: [0, 0, 0],
    },
    {
      id: "tank", en: "Stainless steel tank", ar: "الحوض من الستانلس ستيل",
      fnEn: "Holds the water or cleaning liquid. The round area in the bottom is where the ultrasonic transducer is fixed underneath.",
      fnAr: "يحمل الماء أو سائل التنظيف. الدائرة في قاع الحوض هي مكان تثبيت محوّل الموجات فوق الصوتية من تحت.",
      meshes: [...stadium(UL - 0.14, UW - 0.14, 0.75, UH / 2 - 0.3, "#c7ccd2", { metal: 0.85, rough: 0.25 }), cyl(0.3, 0.02, [0, UH / 2 + 0.08, 0], "#aeb4ba", "y", { metal: 0.9 })],
      explode: [0, 1.2, 0],
    },
    {
      id: "transducer", en: "Ultrasonic transducer (under the tank)", ar: "محوّل الموجات فوق الصوتية (تحت الحوض)",
      fnEn: "Vibrates at ultrasonic frequency; tiny bubbles form and collapse in the liquid (cavitation) and lift dirt off parts.",
      fnAr: "يهتز بتردد فوق صوتي، فتتكوّن فقاعات صغيرة جداً في السائل وتنفجر (التكهف) وتزيل الأوساخ عن القطع.",
      meshes: [cyl(0.28, 0.25, [0, UH / 2 - 0.82, 0], "#8d9298", "y", { metal: 0.7 })],
      explode: [0, 0.4, 1.3], parent: "tank",
    },
    {
      id: "lid", en: "Metal lid", ar: "الغطاء المعدني",
      fnEn: "Covers the tank to keep liquid in and reduce noise.",
      fnAr: "يغطي الحوض ليمنع تطاير السائل ويقلل الصوت.",
      meshes: stadium(UL + 0.04, UW + 0.04, 0.06, UH / 2 + 0.03, "#b9bec4", { metal: 0.85, rough: 0.3 }),
      explode: [0, 2.0, 0],
    },
    {
      id: "base", en: "Base with vents, feet and power cord", ar: "القاعدة وفتحات التهوية والأرجل وكيبل الكهرباء",
      fnEn: "Underside with ventilation openings, four rubber feet, the maker's label and the mains cord clamp.",
      fnAr: "الجهة السفلية وفيها فتحات تهوية، وأربع أرجل مطاطية، وملصق الشركة، ومثبت كيبل الكهرباء.",
      meshes: [
        photo("/devices/kada-kd2000/tex-bottom.jpg", [UL - 0.5, UW - 0.1], [0, -UH / 2 - 0.003, 0], [Math.PI / 2, 0, 0]),
        ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => cyl(0.1, 0.08, [x * (UL / 2 - 0.55), -UH / 2 - 0.04, z * (UW / 2 - 0.3)], C.black)),
        torus(0.3, 0.025, [UL / 2 + 0.3, -UH / 2 + 0.05, 0.3], C.black, [Math.PI / 2, 0, 0]),
      ],
      explode: [0, -1.0, 0],
    },
  ],
};

/**
 * Binocular stereo microscope with WF10X eyepieces — modelled from photos of the actual unit (side, rear, top).
 * Proportions are estimated from the photos; the prisms and lenses inside were not photographed.
 */
const stereoWf10x: Archetype = {
  key: "stereo-wf10x", en: "Binocular stereo microscope (WF10X)", ar: "مجهر ستيريو بعينيتين (WF10X)", size: 2.4, basis: "photos",
  parts: [
    {
      id: "base", en: "Base with stage clips", ar: "القاعدة ومشابك العيّنة",
      fnEn: "Heavy white metal base; two spring clips hold the sample in place.",
      fnAr: "قاعدة معدنية بيضاء ثقيلة، ويثبّت مشبكان نابضيان العيّنة في مكانها.",
      meshes: [box([1.6, 0.18, 2.1], [0, -1.3, 0], "#ece9df"), ...[-0.35, 0.35].map((x) => box([0.04, 0.02, 0.6], [x, -1.2, 0.35], C.metal, { metal: 0.9, rot: [0, x > 0 ? 0.4 : -0.4, 0] }))],
      explode: [0, -0.7, 0],
    },
    {
      id: "pillar", en: "Pillar and focus block", ar: "العمود ووحدة الضبط البؤري",
      fnEn: "The microscope head slides on the chrome pillar; the two large knobs move it up and down to focus, and the star knob locks its height.",
      fnAr: "يتحرك رأس المجهر على العمود الكروم، ويحرّكه المقبضان الكبيران لأعلى وأسفل للضبط البؤري، ويثبّت المقبض النجمي ارتفاعه.",
      meshes: [
        cyl(0.07, 1.6, [0, -0.4, -0.55], "#d7dade", "y", { metal: 0.95, rough: 0.15 }),
        box([0.34, 0.75, 0.4], [0, -0.35, -0.55], "#ece9df"),
        cyl(0.17, 0.1, [-0.32, -0.2, -0.55], C.black, "x"), cyl(0.17, 0.1, [0.32, -0.2, -0.55], C.black, "x"),
        cyl(0.025, 0.55, [0, -0.2, -0.55], C.metal, "x", { metal: 0.9 }),
        cyl(0.13, 0.08, [0, -0.25, -0.8], C.black, "z"),
      ],
      explode: [0, 0, -1.0],
    },
    {
      id: "head", en: "Stereo head (prism housing)", ar: "رأس الستيريو (حاضنة المناشير)",
      fnEn: "Holds two separate optical paths, one for each eye, giving a 3D view of the sample.",
      fnAr: "يحمل مسارين بصريين منفصلين، واحد لكل عين، فيعطي صورة مجسّمة للعيّنة.",
      meshes: [box([0.9, 0.5, 0.6], [0, 0.35, 0], "#e8e5da"), box([0.75, 0.1, 0.9], [0, 0.05, -0.15], "#ece9df")],
      explode: [0, 0.6, 0.3],
    },
    {
      id: "objectives", en: "Objective lens housings", ar: "حاضنة العدسات الشيئية",
      fnEn: "Black housing under the head with the objective lenses that face the sample.",
      fnAr: "الحاضنة السوداء تحت الرأس وفيها العدسات الشيئية المتجهة إلى العيّنة.",
      meshes: [box([0.5, 0.55, 0.35], [0, -0.25, 0.1], "#202124")],
      explode: [0, -0.2, 1.0], parent: "head",
    },
    {
      id: "eyepieces", en: "WF10X eyepieces (pair)", ar: "العدستان العينيتان WF10X",
      fnEn: "Wide-field 10× eyepieces; the left one has dioptre adjustment for each user's eyes.",
      fnAr: "عدستان عينيتان واسعتا المجال بتكبير 10×، واليسرى قابلة لضبط الديوبتر حسب عين المستخدم.",
      meshes: [-0.22, 0.22].flatMap((x) => [cyl(0.14, 0.6, [x, 0.9, -0.05], "#1d1e21", "y", { rot: [0, 0, x > 0 ? -0.18 : 0.18] }), cyl(0.16, 0.12, [x * 1.25, 1.25, -0.05], "#151618", "y", { rot: [0, 0, x > 0 ? -0.18 : 0.18] })]),
      explode: [0, 1.3, 0],
    },
  ],
};

/**
 * MICROPORT EDS 8806 I/O training board — built from straightened photos of both sides of the actual board.
 * Component heights are illustrative.
 */
const EW = 3.2, ED = 1.92;
const edTop = (u: number, v: number, dy = 0): V3 => [(u - 0.5) * EW, 0.04 + dy, (v - 0.5) * ED];
const eds8806: Archetype = {
  key: "microport-eds8806", en: "MICROPORT EDS 8806 I/O training board", ar: "لوحة تدريب المداخل والمخارج MICROPORT EDS 8806", size: 2.2, basis: "photos",
  parts: [
    {
      id: "pcb", en: "Printed circuit board", ar: "لوحة الدوائر المطبوعة",
      fnEn: "Green board carrying the logic ICs; the copper tracks on the underside connect every component.",
      fnAr: "اللوحة الخضراء التي تحمل الدوائر المتكاملة، والمسارات النحاسية في الوجه السفلي توصل كل القطع.",
      meshes: [
        box([EW, 0.05, ED], [0, 0, 0], "#1f6b3a"),
        photo("/devices/microport-eds8806/tex-top.jpg", [EW, ED], [0, 0.027, 0], [-Math.PI / 2, 0, 0]),
        photo("/devices/microport-eds8806/tex-bottom.jpg", [EW, ED], [0, -0.027, 0], [Math.PI / 2, 0, Math.PI]),
      ],
      explode: [0, 0, 0],
    },
    {
      id: "connector", en: "Ribbon cable connector", ar: "منفذ الكيبل الشريطي",
      fnEn: "Connects the board to the MICROPORT microcomputer trainer.",
      fnAr: "يوصل اللوحة بجهاز تدريب الحاسب الدقيق MICROPORT.",
      meshes: [box([0.12, 0.16, 1.5], [-EW / 2 + 0.02, 0.1, -0.08], "#cfd0cc")],
      explode: [-0.8, 0.3, 0],
    },
    {
      id: "leds", en: "LEDs LD1–LD8", ar: "اللمبات LD1–LD8",
      fnEn: "Eight orange LEDs that show the state of an output port (one LED per bit).",
      fnAr: "ثماني لمبات برتقالية تبيّن حالة منفذ الخرج (لمبة لكل بت).",
      meshes: Array.from({ length: 8 }, (_, k) => cyl(0.03, 0.08, edTop(0.17 + k * 0.034, 0.21, 0.04), "#f2902a", "y", { emissive: "#7a3a00" })),
      explode: [0, 0.8, -0.3],
    },
    {
      id: "displays", en: "Two 7-segment displays and LED dot matrix", ar: "شاشتا الأرقام (7 مقاطع) ومصفوفة النقاط",
      fnEn: "X1 and X2 show two digits; the DOM dot matrix shows patterns or characters.",
      fnAr: "تعرض X1 وX2 رقمين، وتعرض مصفوفة النقاط DOM أشكالاً أو حروفاً.",
      meshes: [box([0.22, 0.05, 0.3], edTop(0.71, 0.15, 0.03), "#2a0d0d"), box([0.22, 0.05, 0.3], edTop(0.79, 0.15, 0.03), "#2a0d0d"), box([0.26, 0.05, 0.26], edTop(0.89, 0.15, 0.03), "#b9b3ad")],
      explode: [0.5, 0.9, -0.4],
    },
    {
      id: "inputs", en: "Input switches: DIP switch, rotary switch and push buttons", ar: "مفاتيح الإدخال: مفتاح DIP والمفتاح الدوار والأزرار",
      fnEn: "SW3 8-way DIP switch and SW4 rotary switch set input values; SW1 and SW2 are push buttons.",
      fnAr: "مفتاح DIP ذو 8 مفاتيح (SW3) والمفتاح الدوار (SW4) لإدخال القيم، وSW1 وSW2 زرّا ضغط.",
      meshes: [box([0.26, 0.05, 0.12], edTop(0.36, 0.64, 0.03), "#2b6fd6"), cyl(0.06, 0.05, edTop(0.49, 0.63, 0.03), C.black), box([0.08, 0.06, 0.08], edTop(0.865, 0.61, 0.03), C.black), box([0.08, 0.06, 0.08], edTop(0.865, 0.72, 0.03), C.black)],
      explode: [0, 0.8, 0.5],
    },
    {
      id: "ics", en: "Logic ICs (74LS04, 74HC08, 74HC74 and others)", ar: "الدوائر المنطقية (74LS04 و74HC08 و74HC74 وغيرها)",
      fnEn: "TTL / CMOS chips that decode addresses, latch outputs and buffer inputs.",
      fnAr: "شرائح TTL وCMOS تفك العناوين وتحفظ المخارج وتعزل المداخل.",
      meshes: [[0.24, 0.47], [0.3, 0.47], [0.43, 0.47], [0.52, 0.47], [0.67, 0.47], [0.76, 0.47], [0.85, 0.47], [0.24, 0.79], [0.72, 0.73], [0.79, 0.73], [0.46, 0.17], [0.55, 0.17]].map(([u, v]) => box([0.13, 0.05, 0.36], edTop(u, v, 0.03), "#18191b")),
      explode: [0, 1.3, 0],
    },
    {
      id: "standoffs", en: "Plastic support pillars", ar: "الأعمدة البلاستيكية للتثبيت",
      fnEn: "Four nylon standoffs that lift the board off the bench.",
      fnAr: "أربعة أعمدة نايلون ترفع اللوحة عن الطاولة.",
      meshes: [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => cyl(0.06, 0.3, [x * (EW / 2 - 0.08), -0.18, z * (ED / 2 - 0.08)], "#e8e1c8")),
      explode: [0, -0.6, 0],
    },
  ],
};

/**
 * Scientech ST2132 mobile phone trainer — built from straightened photos of the actual unit (panel, side, bottom).
 * Case height is estimated; the circuits inside were not photographed.
 */
const STW = 3.0, STD = 2.14, STH = 0.5;
const stTop = (u: number, v: number, dy = 0): V3 => [(u - 0.5) * STW, STH / 2 + 0.02 + dy, (v - 0.5) * STD];
const st2132: Archetype = {
  key: "scientech-st2132", en: "Scientech ST2132 mobile phone trainer", ar: "جهاز تدريب الجوال Scientech ST2132", size: 2.4, basis: "photos",
  parts: [
    {
      id: "panel", en: "Trainer panel with block diagram", ar: "لوحة التدريب مع المخطط الصندوقي",
      fnEn: "Printed block diagram of a GSM phone (RF, audio, power, CPU and memory) with test points TP1–TP41 to measure signals at every stage.",
      fnAr: "مخطط صندوقي مطبوع لجوال GSM (الترددات الراديوية، والصوت، والتغذية، والمعالج، والذاكرة) مع نقاط قياس TP1–TP41 لقياس الإشارات في كل مرحلة.",
      meshes: [box([STW, 0.03, STD], [0, STH / 2 + 0.005, 0], "#151618"), photo("/devices/scientech-st2132/tex-top.jpg", [STW, STD], [0, STH / 2 + 0.022, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, 0.8, 0],
    },
    {
      id: "display-keypad", en: "Phone LCD and keypad", ar: "شاشة الجوال ولوحة المفاتيح",
      fnEn: "Real phone display and 18-key keypad wired to the trainer, so students use it like a working phone.",
      fnAr: "شاشة جوال حقيقية ولوحة مفاتيح من 18 زراً موصولة بجهاز التدريب، فيستخدمها الطلاب مثل جوال يعمل.",
      meshes: [box([0.32, 0.06, 0.4], stTop(0.53, 0.58, 0.03), "#9bb27a", { glass: true }), ...Array.from({ length: 15 }, (_, k) => cyl(0.03, 0.05, stTop(0.49 + (k % 3) * 0.04, 0.73 + Math.floor(k / 3) * 0.045, 0.025), "#c9484a"))],
      explode: [0, 1.4, 0.2], parent: "panel",
    },
    {
      id: "sim", en: "Battery & SIM assembly", ar: "حامل البطارية والشريحة",
      fnEn: "Original phone battery and SIM card holder, with SIM test points TP23–TP28.",
      fnAr: "حامل بطارية الجوال الأصلي والشريحة، مع نقاط قياس الشريحة TP23–TP28.",
      meshes: [box([0.42, 0.08, 0.68], stTop(0.13, 0.72, 0.04), "#d8d8d4")],
      explode: [-0.8, 1.2, 0.4], parent: "panel",
    },
    {
      id: "ui", en: "User interface circuit under acrylic cover", ar: "دائرة واجهة المستخدم تحت الغطاء الشفاف",
      fnEn: "Buzzer, vibrator, LEDs L1–L8, LDRs (VDR1, VDR2) and a pot, protected by a clear acrylic cover.",
      fnAr: "صافرة، ومحرك اهتزاز، ولمبات L1–L8، ومقاومات ضوئية (VDR1 وVDR2)، ومقاومة متغيرة، تحت غطاء أكريليك شفاف.",
      meshes: [box([0.78, 0.03, 0.6], stTop(0.82, 0.78, 0.2), "#dfe8ee", { glass: true }), box([0.76, 0.02, 0.58], stTop(0.82, 0.78, 0.06), "#1a1a1a"), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(0.025, 0.2, stTop(0.82 + a * 0.12, 0.78 + b * 0.13, 0.1), C.metal, "y", { metal: 0.9 }))],
      explode: [0.8, 1.6, 0.4], parent: "panel",
    },
    {
      id: "faults", en: "Switched fault DIP switches (Fault 1–5)", ar: "مفاتيح الأعطال (Fault 1–5)",
      fnEn: "The teacher can insert faults with these switches so students practise fault finding.",
      fnAr: "يستطيع المدرّس إدخال أعطال بهذه المفاتيح ليتدرب الطلاب على تحديد الأعطال.",
      meshes: [[0.3, 0.73], [0.39, 0.73], [0.43, 0.55], [0.63, 0.8], [0.95, 0.69]].map(([u, v]) => box([0.08, 0.04, 0.12], stTop(u, v, 0.02), "#2b6fd6")),
      explode: [0, 1.0, 0.9], parent: "panel",
    },
    {
      id: "power", en: "Power and charging controls", ar: "أزرار التشغيل والشحن",
      fnEn: "Red POWER button (press long to switch off), On/Off trigger, charging switch and AC/DC mode switch.",
      fnAr: "زر POWER الأحمر (اضغط طويلاً للإيقاف)، ومفتاح On/Off Trigger، ومفتاح الشحن، ومفتاح اختيار AC/DC.",
      meshes: [cyl(0.06, 0.08, stTop(0.85, 0.05, 0.04), C.red), cyl(0.02, 0.04, stTop(0.8, 0.05, 0.02), C.red), box([0.03, 0.08, 0.03], stTop(0.92, 0.15, 0.04), C.metal, { metal: 0.8 })],
      explode: [0.6, 1.1, -0.6], parent: "panel",
    },
    {
      id: "case", en: "Case with label", ar: "الهيكل والملصق",
      fnEn: "Black moulded case with the Scientech ST2132 label on the side.",
      fnAr: "هيكل أسود مقولب وعلى جانبه ملصق Scientech ST2132.",
      meshes: [box([STW, STH, STD], [0, 0, 0], "#202124", { rough: 0.8 })],
      explode: [0, 0, 0],
    },
    {
      id: "base", en: "Bottom with vents and rating label", ar: "القاعدة وفتحات التهوية وملصق البيانات",
      fnEn: "Ventilation slots, rubber feet, serial number and the 230 V 50 Hz, 2 A fuse label.",
      fnAr: "فتحات تهوية، وأرجل مطاطية، والرقم التسلسلي، وملصق 230 فولت 50 هرتز ومصهر 2 أمبير.",
      meshes: [photo("/devices/scientech-st2132/tex-bottom.jpg", [STW, STD], [0, -STH / 2 - 0.003, 0], [Math.PI / 2, 0, Math.PI])],
      explode: [0, -0.9, 0],
    },
  ],
};

/**
 * FUKE FK9205X digital multimeter — built from the photo of the actual unit's front.
 * The back was not photographed; thickness is estimated.
 */
const fk9205x: Archetype = {
  key: "fuke-fk9205x", en: "FUKE FK9205X digital multimeter", ar: "جهاز القياس الرقمي FUKE FK9205X", size: 1.9, basis: "photos",
  parts: [
    {
      id: "front", en: "Front panel", ar: "الواجهة الأمامية",
      fnEn: "LCD, HOLD and POWER buttons, range dial, transistor and capacitance sockets and the four test lead sockets.",
      fnAr: "الشاشة، وزرّا HOLD وPOWER، ومفتاح اختيار المدى، ومقبسا الترانزستور والسعة، ومقابس أسلاك القياس الأربعة.",
      meshes: [box([1.07, 1.96, 0.04], [0, 0, 0.16], "#2a2b2e"), photo("/devices/fuke-fk9205x/tex-front.jpg", [1.07, 1.96], [0, 0, 0.182], [0, 0, 0])],
      explode: [0, 0, 0.9],
    },
    {
      id: "dial", en: "Range selector dial", ar: "مفتاح اختيار المدى",
      fnEn: "Chooses DC/AC volts, DC/AC amps, ohms, capacitance, hFE and continuity / diode test.",
      fnAr: "يختار الجهد والتيار المستمر والمتردد، والمقاومة، والسعة، وhFE، واختبار التوصيل والثنائي.",
      meshes: [cyl(0.16, 0.06, [0, 0.06, 0.21], "#1a1a1a", "z")],
      explode: [0, 0.2, 1.5], parent: "front",
    },
    {
      id: "case", en: "Case with yellow holster", ar: "الهيكل مع الغطاء الأصفر",
      fnEn: "Grey case inside a yellow protective holster.",
      fnAr: "هيكل رمادي داخل غطاء واقٍ أصفر.",
      meshes: [box([1.07, 1.96, 0.3], [0, 0, 0], "#f0aa1e", { rough: 0.8 })],
      explode: [0, 0, 0],
    },
    {
      id: "battery", en: "9 V battery (6F22)", ar: "بطارية 9 فولت (6F22)",
      fnEn: "Supplied 9 V battery that powers the meter.",
      fnAr: "بطارية 9 فولت المرفقة لتشغيل الجهاز.",
      meshes: [box([0.26, 0.48, 0.17], [0, -0.4, -0.05], "#2347b0")],
      explode: [0, -0.3, -1.0],
    },
    {
      id: "leads", en: "Test leads (red / black)", ar: "أسلاك القياس (أحمر / أسود)",
      fnEn: "Probe leads with 4 mm plugs.",
      fnAr: "أسلاك قياس بأطراف 4 مم.",
      meshes: [cyl(0.035, 0.9, [0.85, -0.2, 0], C.red, "y"), cyl(0.035, 0.9, [1.0, -0.2, 0], C.black, "y")],
      explode: [0.6, 0, 0],
    },
  ],
};

/**
 * ZD-99 adjustable soldering station — built from photos of the actual unit (front panel, kit, box).
 * Sizes are estimated from the photos; the transformer and controller inside were not photographed.
 */
const zd99: Archetype = {
  key: "zd99", en: "ZD-99 adjustable soldering station", ar: "محطة لحام قابلة للضبط ZD-99", size: 2.2, basis: "photos",
  parts: [
    {
      id: "controller", en: "Controller housing and front panel", ar: "وحدة التحكم واللوحة الأمامية",
      fnEn: "Light-blue housing with ventilation slots; the front panel has the red ON/OFF switch with power lamp and the temperature knob (about 150–480 °C).",
      fnAr: "هيكل أزرق فاتح مع فتحات تهوية؛ وعلى اللوحة الأمامية مفتاح التشغيل الأحمر بلمبته، ومقبض ضبط الحرارة (تقريباً 150–480 °م).",
      meshes: [
        box([0.62, 1.05, 1.1], [-0.55, 0.62, -0.1], "#8fb4e0"),
        photo("/devices/zd99/tex-panel.jpg", [0.5, 0.92], [-0.55, 0.62, 0.452], [0, 0, 0]),
      ],
      explode: [-0.6, 0.6, 0.4],
    },
    {
      id: "knob", en: "Temperature knob", ar: "مقبض ضبط الحرارة",
      fnEn: "Turn towards MAX for a hotter tip.",
      fnAr: "أدره نحو MAX لتسخين الرأس أكثر.",
      meshes: [cyl(0.09, 0.1, [-0.55, 0.38, 0.5], "#c8282c", "z")],
      explode: [0, 0, 1.0], parent: "controller",
    },
    {
      id: "base", en: "Base with cleaning sponge", ar: "القاعدة مع إسفنجة التنظيف",
      fnEn: "Light-blue base with a tray for the wet sponge used to clean the iron tip.",
      fnAr: "قاعدة زرقاء فاتحة فيها حوض للإسفنجة المبللة لتنظيف رأس الكاوية.",
      meshes: [box([1.75, 0.12, 1.2], [0, 0.06, 0], "#8fb4e0"), box([0.75, 0.06, 0.85], [0.38, 0.15, 0.05], "#e8d79a", { rough: 0.95 })],
      explode: [0, -0.6, 0],
    },
    {
      id: "holder", en: "Iron holder (safety guard)", ar: "حامل الكاوية (واقي الأمان)",
      fnEn: "Metal spring cage where the hot iron rests safely.",
      fnAr: "قفص معدني حلزوني تُوضع فيه الكاوية الساخنة بأمان.",
      meshes: [cyl(0.17, 0.75, [0.4, 0.55, -0.3], C.metal, "z", { metal: 0.85, rough: 0.3 }), cyl(0.2, 0.08, [0.4, 0.55, 0.1], C.black, "z")],
      explode: [0.6, 0.9, -0.4],
    },
    {
      id: "iron", en: "Soldering iron with replaceable tip", ar: "الكاوية مع رأس قابل للتغيير",
      fnEn: "Light-blue handle with heat-resistant grip and a replaceable conical tip.",
      fnAr: "مقبض أزرق فاتح بمسكة مقاومة للحرارة، ورأس مخروطي قابل للتغيير.",
      meshes: [cyl(0.07, 0.6, [0.2, 0.2, 0.95], "#8fb4e0", "x"), cyl(0.08, 0.3, [0.6, 0.2, 0.95], C.black, "x"), cyl(0.035, 0.6, [1.05, 0.2, 0.95], C.metal, "x", { metal: 0.9 }), cyl(0.02, 0.15, [1.42, 0.2, 0.95], "#d8d8d8", "x")],
      explode: [0.5, 0.4, 1.0],
    },
  ],
};

/**
 * SANYO DENKI Step-Syn stepping motor 103-775-0140 — built from photos of the actual unit (flange and rear label).
 * Body length is estimated; the rotor and windings inside were not photographed.
 */
const sanyoStepper: Archetype = {
  key: "sanyo-stepper", en: "SANYO DENKI Step-Syn stepping motor", ar: "محرك خطوي SANYO DENKI Step-Syn", size: 1.6, basis: "photos",
  parts: [
    {
      id: "flange", en: "Mounting flange with gear", ar: "شفة التثبيت مع الترس",
      fnEn: "Square metal flange with four mounting holes; a small gear on the shaft drives the load.",
      fnAr: "شفة معدنية مربعة فيها أربع فتحات تثبيت، وترس صغير على العمود يحرك الحمل.",
      meshes: [box([1.15, 1.15, 0.08], [0, 0, 0.45], "#9b9a93", { metal: 0.6 }), photo("/devices/sanyo-stepper/tex-front.jpg", [1.15, 1.15], [0, 0, 0.492], [0, 0, 0])],
      explode: [0, 0, 0.8],
    },
    {
      id: "gear", en: "Output gear", ar: "ترس الخرج",
      fnEn: "Moves in exact steps of 1.8° (200 steps per revolution).",
      fnAr: "يتحرك بخطوات دقيقة مقدارها 1.8 درجة (200 خطوة في الدورة).",
      meshes: [cyl(0.17, 0.15, [0, 0, 0.6], "#6b4a2e", "z"), cyl(0.04, 0.2, [0, 0, 0.7], C.metal, "z", { metal: 0.9 })],
      explode: [0, 0, 1.4], parent: "flange",
    },
    {
      id: "body", en: "Motor body (stator windings)", ar: "جسم المحرك (ملفات الثابت)",
      fnEn: "Round steel housing with the windings that are switched in sequence to turn the rotor one step at a time.",
      fnAr: "هيكل فولاذي دائري فيه الملفات التي تُشغَّل بالتتابع لتدوير الدوّار خطوة بخطوة.",
      meshes: [cyl(0.55, 0.8, [0, 0, 0], "#a8a79f", "z", { metal: 0.6, rough: 0.5 })],
      explode: [0, 0, 0],
    },
    {
      id: "label", en: "Rear label", ar: "الملصق الخلفي",
      fnEn: "Step-Syn type 103-775-0140, DC 2.25 V, 1.5 A, 1.8°/step, SANYO DENKI, made in Japan.",
      fnAr: "Step-Syn نوع 103-775-0140، 2.25 فولت مستمر، 1.5 أمبير، 1.8 درجة لكل خطوة، SANYO DENKI، صناعة اليابان.",
      meshes: [photo("/devices/sanyo-stepper/tex-label.jpg", [1.0, 0.88], [0, 0, -0.402], [0, Math.PI, 0])],
      explode: [0, 0, -0.8],
    },
    {
      id: "cable", en: "Lead wires and connector", ar: "أسلاك التوصيل والموصل",
      fnEn: "Coil wires in a black sleeve ending in a 6-way connector for the driver board.",
      fnAr: "أسلاك الملفات داخل غلاف أسود تنتهي بموصل 6 أطراف للوحة التشغيل.",
      meshes: [torus(0.35, 0.04, [0, 0.75, -0.3], C.black, [0, 0, 0]), box([0.35, 0.1, 0.12], [0.45, 1.05, -0.3], "#efe6d2")],
      explode: [0, 0.8, -0.4],
    },
  ],
};

/**
 * DC motor with encoder (precision drive motor) — built from the photo of the actual unit.
 * The label is worn and the inside was not photographed; sizes are estimated.
 */
const dcMotorEncoder: Archetype = {
  key: "dc-motor-encoder", en: "DC motor with encoder", ar: "محرك تيار مستمر مع مُرمِّز (Encoder)", size: 1.8, basis: "photos",
  parts: [
    {
      id: "body", en: "Motor body", ar: "جسم المحرك",
      fnEn: "Brass-coloured steel housing of the DC motor.",
      fnAr: "هيكل المحرك الفولاذي بلون نحاسي.",
      meshes: [cyl(0.45, 1.5, [0, 0, 0], "#b8a54a", "y", { metal: 0.7, rough: 0.35 }), cyl(0.46, 0.08, [0, -0.78, 0], "#3a3a3a", "y"), cyl(0.46, 0.08, [0, 0.78, 0], "#3a3a3a", "y")],
      explode: [0, 0, 0],
    },
    {
      id: "encoder", en: "Encoder cap", ar: "غطاء المُرمِّز",
      fnEn: "Black cap housing the encoder that sends pulses as the shaft turns, so speed and position can be measured.",
      fnAr: "غطاء أسود فيه المُرمِّز الذي يرسل نبضات مع دوران العمود، فيمكن قياس السرعة والموضع.",
      meshes: [cyl(0.4, 0.3, [0, 0.97, 0], "#1b1b1d", "y"), box([0.2, 0.25, 0.15], [0.42, 0.95, 0], "#1b1b1d")],
      explode: [0, 0.8, 0],
    },
    {
      id: "shaft", en: "Output shaft", ar: "عمود الخرج",
      fnEn: "Steel shaft that drives the load.",
      fnAr: "عمود فولاذي يحرك الحمل.",
      meshes: [cyl(0.07, 0.5, [0, -1.05, 0], C.metal, "y", { metal: 0.9, rough: 0.2 })],
      explode: [0, -0.7, 0],
    },
    {
      id: "wires", en: "Power and encoder wires with ferrite", ar: "أسلاك التغذية والمُرمِّز مع حلقة الفرّيت",
      fnEn: "Red/black motor wires with a ferrite core against interference, and coloured encoder wires with small connectors.",
      fnAr: "سلكا المحرك الأحمر والأسود مع حلقة فرّيت ضد التشويش، وأسلاك المُرمِّز الملوّنة بموصلات صغيرة.",
      meshes: [cyl(0.12, 0.35, [-0.85, -0.3, 0], "#1b1b1d", "y"), torus(0.3, 0.02, [-0.6, 0.1, 0], C.red, [Math.PI / 2, 0, 0]), box([0.15, 0.08, 0.1], [-0.9, 0.3, 0], "#efe6d2"), box([0.12, 0.08, 0.1], [0.1, -1.3, 0.2], "#efe6d2")],
      explode: [-0.8, 0, 0],
    },
  ],
};

/**
 * WAN FENG professional repair platform (C) kit — built from photos of the actual kit (tray and work board).
 * Box height is estimated.
 */
const wanfengKit: Archetype = {
  key: "wanfeng-kit", en: "WAN FENG mobile phone repair platform kit", ar: "عدة منصة صيانة الجوالات WAN FENG", size: 2.4, basis: "photos",
  parts: [
    {
      id: "tray", en: "Box and tool tray", ar: "العلبة وصينية الأدوات",
      fnEn: "Green box with a grey moulded tray that has a place for each tool.",
      fnAr: "علبة خضراء فيها صينية رمادية مقولبة لكل أداة مكانها.",
      meshes: [box([2.4, 0.24, 1.65], [0, 0.12, -0.95], "#8bc34a"), box([2.3, 0.02, 1.58], [0, 0.25, -0.95], "#b9bcc0")],
      explode: [0, 0, -0.9],
    },
    {
      id: "magnets1", en: "Magnetic holders", ar: "القواعد المغناطيسية",
      fnEn: "Strong magnetic blocks (3 in the set) that clamp the circuit board onto the work board.",
      fnAr: "قطع مغناطيسية قوية (3 في الطقم) تثبّت لوحة الدائرة على لوحة العمل.",
      meshes: [photo("/devices/wanfeng-kit/tools/magnets1.png", [0.566, 0.318], [-0.643, 0.27, -1.498], [-Math.PI / 2, 0, 0])],
      explode: [-0.9, 1.2, -0.6], parent: "tray",
    },
    {
      id: "magnets2", en: "Fixing clamps parts", ar: "قطع مشابك التثبيت",
      fnEn: "Metal parts for the special fixing clamps (2 in the set).",
      fnAr: "قطع معدنية لمشابك التثبيت الخاصة (2 في الطقم).",
      meshes: [photo("/devices/wanfeng-kit/tools/magnets2.png", [0.481, 0.248], [-0.407, 0.27, -1.192], [-Math.PI / 2, 0, 0])],
      explode: [-0.4, 1.3, -0.5], parent: "tray",
    },
    {
      id: "scraper", en: "Scraper and ground wire", ar: "المكشطة وسلك التأريض",
      fnEn: "Special scraper for cleaning pads, with the green ground wire that discharges static.",
      fnAr: "مكشطة خاصة لتنظيف نقاط اللحام، مع سلك التأريض الأخضر لتفريغ الكهرباء الساكنة.",
      meshes: [photo("/devices/wanfeng-kit/tools/scraper.png", [0.219, 1.049], [-0.835, 0.27, -0.744], [-Math.PI / 2, 0, 0])],
      explode: [-1.2, 1.0, 0.2], parent: "tray",
    },
    {
      id: "paste", en: "Solder paste (Han De BAO, 10 g)", ar: "معجون اللحام (Han De BAO، 10 غ)",
      fnEn: "Flux paste that helps solder flow and stick when re-soldering chips.",
      fnAr: "معجون يساعد القصدير على السيلان والالتصاق عند إعادة لحام الشرائح.",
      meshes: [photo("/devices/wanfeng-kit/tools/paste.png", [0.418, 0.408], [-0.439, 0.27, -0.895], [-Math.PI / 2, 0, 0])],
      explode: [-0.5, 1.6, 0.1], parent: "tray",
    },
    {
      id: "wick", en: "Solder wick (WAN FENG CP2015)", ar: "شريط سحب القصدير (WAN FENG CP2015)",
      fnEn: "Copper braid, 2.1 mm × 1.5 m, that soaks up old solder.",
      fnAr: "شريط نحاسي مضفور 2.1 مم × 1.5 م يمتص القصدير القديم.",
      meshes: [photo("/devices/wanfeng-kit/tools/wick.png", [0.432, 0.389], [-0.446, 0.27, -0.437], [-Math.PI / 2, 0, 0])],
      explode: [-0.4, 1.3, 0.7], parent: "tray",
    },
    {
      id: "pry1", en: "Opening tool (forked)", ar: "أداة الفتح (المشقوقة)",
      fnEn: "Plastic tool to open phone cases without scratching them.",
      fnAr: "أداة بلاستيكية لفتح أغطية الجوالات بدون خدشها.",
      meshes: [photo("/devices/wanfeng-kit/tools/pry1.png", [0.177, 0.814], [-0.059, 0.27, -1.097], [-Math.PI / 2, 0, 0])],
      explode: [0.1, 1.8, -0.2], parent: "tray",
    },
    {
      id: "pliers", en: "Siemens opening pliers", ar: "كماشة فتح جوالات Siemens",
      fnEn: "Special pliers for opening Siemens phone housings.",
      fnAr: "كماشة خاصة لفتح أغطية جوالات Siemens.",
      meshes: [photo("/devices/wanfeng-kit/tools/pliers.png", [0.809, 1.108], [0.380, 0.27, -0.962], [-Math.PI / 2, 0, 0])],
      explode: [0.5, 2.0, 0.1], parent: "tray",
    },
    {
      id: "clamps", en: "Fixing clamp", ar: "مشبك التثبيت",
      fnEn: "Spring clamp that holds the board edge.",
      fnAr: "مشبك نابضي يمسك حافة اللوحة.",
      meshes: [photo("/devices/wanfeng-kit/tools/clamps.png", [0.276, 0.330], [0.363, 0.27, -0.573], [-Math.PI / 2, 0, 0])],
      explode: [0.6, 1.2, 0.8], parent: "tray",
    },
    {
      id: "pry2", en: "Opening tool (flat)", ar: "أداة الفتح (المسطحة)",
      fnEn: "Flat plastic lever for prying open phone covers.",
      fnAr: "رافعة بلاستيكية مسطحة لفتح أغطية الجوالات.",
      meshes: [photo("/devices/wanfeng-kit/tools/pry2.png", [0.212, 0.825], [0.820, 0.27, -1.103], [-Math.PI / 2, 0, 0])],
      explode: [1.2, 1.6, -0.1], parent: "tray",
    },
    {
      id: "board", en: "Large anti-static work board", ar: "لوحة العمل الكبيرة المضادة للكهرباء الساكنة",
      fnEn: "Steel work board with slots; magnetic holders lock the phone board in place during soldering and BGA rework.",
      fnAr: "لوحة عمل فولاذية فيها فتحات؛ تثبّت القواعد المغناطيسية لوحة الجوال أثناء اللحام وإعادة لحام شرائح BGA.",
      meshes: [box([2.25, 0.05, 1.7], [0, 0.025, 0.95], "#2c3038", { metal: 0.6 }), photo("/devices/wanfeng-kit/tex-board.jpg", [2.25, 1.7], [0, 0.052, 0.95], [-Math.PI / 2, 0, 0])],
      explode: [0, 0, 0.8],
    },
    {
      id: "magnets", en: "Magnetic holders (3)", ar: "القواعد المغناطيسية (3)",
      fnEn: "Strong magnetic blocks that clamp the circuit board on the work board.",
      fnAr: "قطع مغناطيسية قوية تثبّت لوحة الدائرة على لوحة العمل.",
      meshes: [[-0.6, 0.6], [0, 0.6], [0.6, 0.6]].map(([x, z]) => box([0.4, 0.12, 0.12], [x, 0.11, z + 0.95], C.metal, { metal: 0.85 })),
      explode: [0, 0.9, 0.8], parent: "board",
    },
  ],
};

/**
 * Claude Lyons Regavolt variable transformer (Berco division) — built from photos of the actual unit.
 */
const regavolt: Archetype = {
  key: "regavolt", en: "Regavolt variable AC transformer", ar: "محوّل الجهد المتردد المتغير Regavolt", size: 2.0, basis: "photos",
  parts: [
    {
      id: "case", en: "Steel case with front panel", ar: "الهيكل الفولاذي واللوحة الأمامية",
      fnEn: "Green steel case; the front has the output sockets L (brown), N (blue), E (green), the OUTPUT switch and the MAINS ON lamp.",
      fnAr: "هيكل فولاذي أخضر؛ وفي الواجهة مقابس الخرج L (بني) وN (أزرق) وE (أخضر)، ومفتاح OUTPUT، ولمبة MAINS ON.",
      meshes: [box([1.2, 1.3, 1.5], [0, 0.65, 0], "#c9cf9e", { rough: 0.8 }), photo("/devices/regavolt/tex-front.jpg", [1.2, 1.3], [0, 0.65, 0.752], [0, 0, 0])],
      explode: [0, 0, 0],
    },
    {
      id: "dial", en: "Voltage dial and knob (0–260 V)", ar: "قرص الجهد والمقبض (0–260 فولت)",
      fnEn: "Turning the knob moves a carbon brush along the toroidal winding, giving a smoothly adjustable AC output from 0 to about 260 V.",
      fnAr: "تدوير المقبض يحرك فرشاة كربون على الملف الحلقي، فيعطي جهداً متردداً متغيراً بسلاسة من 0 إلى حوالي 260 فولت.",
      meshes: [photo("/devices/regavolt/tex-top.jpg", [1.15, 1.15], [0, 1.302, 0], [-Math.PI / 2, 0, 0]), cyl(0.33, 0.28, [0, 1.44, 0], "#1b1b1d")],
      explode: [0, 0.9, 0],
    },
    {
      id: "winding", en: "Toroidal winding (inside)", ar: "الملف الحلقي (من الداخل)",
      fnEn: "Copper winding on a ring core — the auto-transformer itself (illustrative; the inside was not photographed).",
      fnAr: "ملف نحاسي على قلب حلقي — وهو المحوّل الذاتي نفسه (توضيحي؛ الداخل لم يُصوَّر).",
      meshes: [torus(0.38, 0.14, [0, 0.75, 0], C.copper, [Math.PI / 2, 0, 0], { metal: 0.6 })],
      explode: [1.3, 0.3, 0],
    },
    {
      id: "cable", en: "Mains cable with UK plug", ar: "كيبل الكهرباء مع قابس بريطاني",
      fnEn: "Three-core mains lead with a 13 A UK plug.",
      fnAr: "كيبل كهرباء ثلاثي الأسلاك مع قابس بريطاني 13 أمبير.",
      meshes: [torus(0.4, 0.04, [-1.1, 0.04, 0.3], C.black, [Math.PI / 2, 0, 0]), box([0.25, 0.2, 0.3], [-1.5, 0.1, 0.7], "#f2f2ee")],
      explode: [-0.6, 0, 0],
    },
  ],
};

/**
 * JAC (Jacinth) soldering iron in its pack — built from the photo of the actual pack.
 */
const jacIron: Archetype = {
  key: "jac-iron", en: "JAC soldering iron", ar: "كاوية لحام JAC", size: 2.2, basis: "photos",
  parts: [
    {
      id: "pack", en: "Blister pack", ar: "العبوة",
      fnEn: "Original card and clear plastic pack ('Selected professional tool').",
      fnAr: "العبوة الأصلية من الكرتون والبلاستيك الشفاف («أداة احترافية مختارة»).",
      meshes: [box([3.3, 0.8, 0.06], [0, 0, -0.1], "#f1ede2"), photo("/devices/jac-iron/tex-pack.jpg", [3.3, 0.8], [0, 0, -0.068], [0, 0, 0])],
      explode: [0, 0, -0.6],
    },
    {
      id: "handle", en: "Blue handle", ar: "المقبض الأزرق",
      fnEn: "Insulated grip with finger guard; the cable is a 3-wire grounded lead.",
      fnAr: "مقبض معزول مع واقي الأصابع؛ والكيبل ثلاثي الأسلاك مؤرض.",
      meshes: [cyl(0.11, 1.2, [0.65, 0.12, 0.1], "#2b54b8", "x"), cyl(0.17, 0.08, [0.03, 0.12, 0.1], "#2b54b8", "x")],
      explode: [0.4, 0.4, 0.5],
    },
    {
      id: "barrel", en: "Heater barrel and tip", ar: "أنبوب السخان والرأس",
      fnEn: "Stainless steel barrel with a long-life ceramic heater and an iron-plated tip.",
      fnAr: "أنبوب من الستانلس ستيل فيه سخان سيراميك طويل العمر ورأس مطلي بالحديد.",
      meshes: [cyl(0.06, 0.9, [-0.45, 0.12, 0.1], C.metal, "x", { metal: 0.9 }), cyl(0.02, 0.35, [-1.05, 0.12, 0.1], "#cfcfcf", "x", { metal: 0.9 })],
      explode: [-0.5, 0.4, 0.5],
    },
  ],
};

/**
 * O.K. Industries OK-11-240 electric wire-wrapping tool — built from photos of the actual tool in its tray.
 */
const okWireWrap: Archetype = {
  key: "ok-wirewrap", en: "O.K. OK-11-240 electric wire-wrapping tool", ar: "أداة اللف الكهربائية للأسلاك O.K. OK-11-240", size: 2.0, basis: "photos",
  parts: [
    {
      id: "tray", en: "Storage tray", ar: "صينية الحفظ",
      fnEn: "Moulded cream tray that holds the tool and its cable.",
      fnAr: "صينية كريمية مقولبة تحفظ الأداة وكيبلها.",
      meshes: [box([3.0, 0.12, 2.4], [0, 0.06, 0], "#ece5cf"), box([2.8, 0.02, 2.2], [0, 0.13, 0], "#e2d9bd")],
      explode: [0, -0.6, 0],
    },
    {
      id: "tool", en: "Wire-wrapping gun with cable", ar: "مسدس لف الأسلاك مع الكيبل",
      fnEn: "Blue pistol-grip motor housing with the wrapping bit at the front and trigger underneath; rated 240 V AC/DC, 50/60 Hz, 40 mA. The bit winds wire tightly around a square post for a solderless connection.",
      fnAr: "هيكل المحرك الأزرق بمقبض المسدس، ورأس اللف في المقدمة والزناد تحته؛ 240 فولت متردد/مستمر، 50/60 هرتز، 40 ملي أمبير. يلف الرأس السلك بإحكام حول عمود مربع لتوصيل بدون لحام.",
      meshes: [photo("/devices/ok-wirewrap/tex-tool.png", [2.7, 2.1], [0, 0.16, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, 1.1, 0],
    },
  ],
};

/**
 * PHYWE 11225.93 Digitaltrainer nach FEoLL — built from photos of the actual trainer.
 */
const phyweDigital: Archetype = {
  key: "phywe-digitaltrainer", en: "PHYWE digital logic trainer 11225.93", ar: "جهاز تدريب المنطق الرقمي PHYWE 11225.93", size: 2.6, basis: "photos",
  parts: [
    {
      id: "case", en: "Case with power switch", ar: "الهيكل ومفتاح التشغيل",
      fnEn: "Light-grey plastic case; the power switch and the 220 V / 50 Hz / 14 VA rating are on the side.",
      fnAr: "هيكل بلاستيكي رمادي فاتح؛ ومفتاح التشغيل وبيانات 220 فولت / 50 هرتز / 14 VA على الجانب.",
      meshes: [box([3.2, 0.5, 2.2], [0, 0.25, 0], "#d6d4cc"), photo("/devices/phywe-digitaltrainer/tex-side.jpg", [2.2, 0.5], [1.603, 0.25, 0], [0, Math.PI / 2, 0])],
      explode: [0, -0.7, 0],
    },
    {
      id: "panel", en: "Logic panel", ar: "لوحة المنطق",
      fnEn: "Printed gate symbols with 4 mm sockets: NAND, NOR, NOT, Schmitt-trigger NAND, four JK flip-flops, a 4-bit register and two full adders (VA).",
      fnAr: "رموز البوابات المطبوعة مع مقابس 4 مم: NAND وNOR وNOT وNAND بمقدح شميت، وأربعة قلابات JK، وسجل 4 بت، وجامعان كاملان (VA).",
      meshes: [box([3.0, 0.03, 1.96], [0, 0.51, 0], "#5d6066"), photo("/devices/phywe-digitaltrainer/tex-panel.jpg", [3.0, 1.96], [0, 0.527, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, 0.8, 0],
    },
    {
      id: "leds", en: "Display LEDs (Anzeige 0–7)", ar: "لمبات العرض (Anzeige 0–7)",
      fnEn: "Eight LEDs that show logic states.",
      fnAr: "ثماني لمبات تبيّن الحالات المنطقية.",
      meshes: Array.from({ length: 8 }, (_, k) => cyl(0.035, 0.08, [-0.6 + k * 0.17, 0.57, -0.78], "#e8603a", "y", { emissive: "#7a2a00" })),
      explode: [0, 1.4, -0.3], parent: "panel",
    },
    {
      id: "inputs", en: "Input keys (Eingabe 0–5) and single-step key", ar: "أزرار الإدخال (Eingabe 0–5) وزر الخطوة المفردة",
      fnEn: "Six latching input keys with LEDs, plus a single-step clock key (Einzeltakt).",
      fnAr: "ستة أزرار إدخال مع لمبات، وزر نبضة ساعة مفردة (Einzeltakt).",
      meshes: Array.from({ length: 7 }, (_, k) => box([0.16, 0.08, 0.16], [-0.62 + k * 0.19 + (k === 6 ? 0.08 : 0), 0.57, 0.78], "#8c8f95")),
      explode: [0, 1.2, 0.5], parent: "panel",
    },
    {
      id: "clock", en: "Clock generator knob (Taktgenerator)", ar: "مقبض مولد الساعة (Taktgenerator)",
      fnEn: "Sets the frequency of the built-in clock.",
      fnAr: "يضبط تردد الساعة المدمجة.",
      meshes: [cyl(0.08, 0.12, [0.88, 0.59, 0.78], "#ececec")],
      explode: [0.4, 1.3, 0.5], parent: "panel",
    },
  ],
};

/**
 * KeHai 950 SMD rework (soldering) station — built from photos of the actual unit.
 */
const kehai950: Archetype = {
  key: "kehai-950", en: "KeHai 950 SMD rework station", ar: "محطة لحام KeHai 950", size: 2.2, basis: "photos",
  parts: [
    {
      id: "front", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Temperature knob (200–480 °C / 392–896 °F), heater lamp, 5-pin iron socket and CAL adjustment.",
      fnAr: "مقبض الحرارة (200–480 °م / 392–896 °ف)، ولمبة السخان، ومقبس الكاوية بخمسة أطراف، وفتحة المعايرة CAL.",
      meshes: [box([1.5, 1.0, 0.04], [0, 0.5, 1.0], "#1f2023"), photo("/devices/kehai-950/tex-front.jpg", [1.5, 1.0], [0, 0.5, 1.022], [0, 0, 0])],
      explode: [0, 0, 0.9],
    },
    {
      id: "knob", en: "Temperature knob", ar: "مقبض الحرارة",
      fnEn: "Sets the tip temperature.",
      fnAr: "يضبط حرارة رأس الكاوية.",
      meshes: [cyl(0.13, 0.25, [0.06, 0.4, 1.15], "#151618", "z")],
      explode: [0, 0, 1.6], parent: "front",
    },
    {
      id: "case", en: "Case with transformer", ar: "الهيكل والمحوّل",
      fnEn: "Black case with cooling fins; inside is the transformer and controller (not photographed).",
      fnAr: "هيكل أسود بزعانف تبريد؛ وفي الداخل المحوّل ووحدة التحكم (لم يُصوَّرا).",
      meshes: [box([1.5, 0.95, 2.0], [0, 0.48, 0], "#2a2b2f"), photo("/devices/kehai-950/tex-top.jpg", [1.5, 2.0], [0, 0.958, 0], [-Math.PI / 2, 0, 0]), photo("/devices/kehai-950/tex-side.jpg", [2.0, 0.95], [0.753, 0.48, 0], [0, Math.PI / 2, 0]), photo("/devices/kehai-950/tex-side.jpg", [2.0, 0.95], [-0.753, 0.48, 0], [0, -Math.PI / 2, 0])],
      explode: [0, 0, 0],
    },
    {
      id: "back", en: "Rear label and power switch", ar: "الملصق الخلفي ومفتاح التشغيل",
      fnEn: "Input 3 A, AC 210–230 V, made in China, fuse 3 A; the power switch is on the side.",
      fnAr: "دخل 3 أمبير، 210–230 فولت متردد، صناعة الصين، مصهر 3 أمبير؛ ومفتاح التشغيل على الجانب.",
      meshes: [photo("/devices/kehai-950/tex-label.jpg", [0.9, 0.36], [0.25, 0.3, -1.003], [0, Math.PI, 0]), box([0.2, 0.12, 0.04], [0.76, 0.2, 0.2], C.black, { rot: [0, Math.PI / 2, 0] })],
      explode: [0, 0, -0.9],
    },
  ],
};

/**
 * Agilent 54642A MegaZoom oscilloscope — built from photos of the actual unit.
 */
const agilent54642a: Archetype = {
  key: "agilent-54642a", en: "Agilent 54642A oscilloscope", ar: "راسم الإشارة Agilent 54642A", size: 2.8, basis: "photos",
  parts: [
    {
      id: "front", en: "Front panel", ar: "اللوحة الأمامية",
      fnEn: "Screen, Horizontal / Measure / Waveform / File / Trigger / Run controls, two analogue inputs, external trigger and floppy drive.",
      fnAr: "الشاشة، وأزرار Horizontal وMeasure وWaveform وFile وTrigger وRun، ومدخلان تناظريان، ومدخل القدح الخارجي، ومحرك الأقراص المرنة.",
      meshes: [box([3.0, 1.6, 0.06], [0, 0.8, 0.95], "#ebe7dc"), photo("/devices/agilent-54642a/tex-front.jpg", [3.0, 1.57], [0, 0.8, 0.982], [0, 0, 0])],
      explode: [0, 0, 1.0],
    },
    {
      id: "screen", en: "Display", ar: "الشاشة",
      fnEn: "Monochrome screen showing the waveforms.",
      fnAr: "شاشة أحادية اللون تعرض أشكال الموجات.",
      meshes: [box([1.25, 0.82, 0.03], [-0.7, 0.98, 1.0], "#9aa79a", { glass: true })],
      explode: [-0.3, 0.3, 1.6], parent: "front",
    },
    {
      id: "inputs", en: "Channel 1 / 2 and Ext Trigger BNC inputs", ar: "مداخل BNC للقناتين 1 و2 والقدح الخارجي",
      fnEn: "1 MΩ ≈ 13 pF, 300 V RMS CAT I; 50 Ω ≤ 5 V RMS.",
      fnAr: "1 ميغا أوم ≈ 13 بيكو فاراد، 300 فولت RMS فئة I؛ 50 أوم ≤ 5 فولت RMS.",
      meshes: [0.25, 0.72, 1.3].map((x) => cyl(0.07, 0.15, [x, 0.33, 1.05], C.metal, "z", { metal: 0.85 })),
      explode: [0.4, -0.3, 1.6], parent: "front",
    },
    {
      id: "case", en: "Case", ar: "الهيكل",
      fnEn: "Grey plastic case with ventilation slots and feet.",
      fnAr: "هيكل بلاستيكي رمادي مع فتحات تهوية وأقدام.",
      meshes: [box([2.9, 1.55, 1.8], [0, 0.78, 0], "#d9d9d4"), photo("/devices/agilent-54642a/tex-top.jpg", [2.9, 1.8], [0, 1.558, 0], [-Math.PI / 2, 0, 0]), photo("/devices/agilent-54642a/tex-bottom.jpg", [2.9, 1.8], [0, 0.002, 0], [Math.PI / 2, 0, 0])],
      explode: [0, 0, 0],
    },
    {
      id: "handle", en: "Carrying handle / stand", ar: "مقبض الحمل / الحامل",
      fnEn: "Ribbed grey handle that also tilts the scope up on the bench.",
      fnAr: "مقبض رمادي مضلع يُستخدم للحمل ولرفع الجهاز على الطاولة.",
      meshes: [box([3.2, 0.12, 0.14], [0, 0.55, 1.3], "#8e9096"), box([0.12, 0.12, 0.5], [-1.55, 0.55, 1.05], "#8e9096"), box([0.12, 0.12, 0.5], [1.55, 0.55, 1.05], "#8e9096")],
      explode: [0, -0.5, 0.6],
    },
  ],
};

/**
 * ONE-SHOT 2008 hi-speed desoldering gun (XYTRONIC) — built from photos of the actual tool.
 */
const oneShot2008: Archetype = {
  key: "oneshot-2008", en: "ONE-SHOT 2008 desoldering gun", ar: "مسدس فك اللحام ONE-SHOT 2008", size: 1.8, basis: "photos",
  parts: [
    {
      id: "gun", en: "Desoldering gun body", ar: "جسم مسدس فك اللحام",
      fnEn: "Grey housing with the heater and a spring-loaded vacuum pump; pressing the trigger sucks molten solder through the hollow nozzle.",
      fnAr: "هيكل رمادي فيه السخان ومضخة شفط نابضية؛ وعند الضغط على الزناد يُسحب القصدير الذائب عبر الرأس المجوّف.",
      meshes: [box([2.4, 0.06, 2.8], [0, -0.03, 0], "#e4e6e8"), photo("/devices/oneshot-2008/tex-gun.png", [2.2, 2.16], [0, 0.02, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, 0.5, 0],
    },
    {
      id: "nozzle", en: "Heated nozzle and solder chamber", ar: "الرأس المسخّن وحجرة القصدير",
      fnEn: "Hollow heated tip (250–430 °C) and a removable tube with a filter that collects the solder.",
      fnAr: "رأس مجوّف مسخّن (250–430 °م) وأنبوب قابل للفك فيه فلتر يجمع القصدير.",
      meshes: [cyl(0.06, 0.6, [-0.75, 0.08, -0.55], C.metal, "x", { metal: 0.9 }), cyl(0.05, 0.55, [-0.75, 0.08, -0.4], "#d8d8d8", "x", { metal: 0.8 })],
      explode: [-0.8, 0.8, -0.4],
    },
  ],
};

/**
 * KL-68006 ultrasonic angle / distance measurement unit — built from photos of the actual unit.
 */
const kl68006: Archetype = {
  key: "kl-68006", en: "KL-68006 ultrasonic angle / distance unit", ar: "وحدة قياس الزاوية والمسافة بالموجات فوق الصوتية KL-68006", size: 2.6, basis: "photos",
  parts: [
    {
      id: "rail", en: "Aluminium rail with 0–32 cm scale", ar: "المجرى الألمنيوم بتدريج 0–32 سم",
      fnEn: "The transmitter and receiver slide along the rail; the printed scale shows the distance between them.",
      fnAr: "ينزلق المرسل والمستقبل على المجرى، ويبيّن التدريج المطبوع المسافة بينهما.",
      meshes: [box([4.0, 0.15, 0.9], [0, 0.075, 0], "#c8ccd0", { metal: 0.6 }), photo("/devices/kl-68006/tex-rail.jpg", [4.0, 0.78], [0, 0.152, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, -0.6, 0],
    },
    {
      id: "tx", en: "Ultrasonic transmitter (yellow knob)", ar: "المرسل بالموجات فوق الصوتية (المقبض الأصفر)",
      fnEn: "Sends ultrasonic pulses; the knob adjusts it.",
      fnAr: "يرسل نبضات فوق صوتية، ويضبطه المقبض.",
      meshes: [cyl(0.34, 0.04, [1.15, 0.2, 0.08], "#2f8a4a"), cyl(0.15, 0.25, [1.15, 0.34, 0.12], "#e8c020"), cyl(0.1, 0.2, [1.55, 0.25, 0.12], C.metal, "x", { metal: 0.9 })],
      explode: [0.6, 0.9, 0],
    },
    {
      id: "rx", en: "Ultrasonic receiver (blue knob)", ar: "المستقبل بالموجات فوق الصوتية (المقبض الأزرق)",
      fnEn: "Picks up the ultrasonic echo; the knob sets its gain.",
      fnAr: "يلتقط صدى الموجات فوق الصوتية، ويضبط المقبض حساسيته.",
      meshes: [cyl(0.34, 0.04, [-0.75, 0.2, 0.08], "#2f8a4a"), cyl(0.15, 0.25, [-0.75, 0.34, 0.12], "#2b5fc4"), cyl(0.1, 0.2, [-1.15, 0.25, 0.12], C.metal, "x", { metal: 0.9 })],
      explode: [-0.6, 0.9, 0],
    },
    {
      id: "leads", en: "Connecting leads", ar: "أسلاك التوصيل",
      fnEn: "Red and black 2 mm leads to connect the sensors to the trainer.",
      fnAr: "أسلاك حمراء وسوداء 2 مم لتوصيل الحساسات بجهاز التدريب.",
      meshes: [torus(0.35, 0.02, [0, 0.03, -1.1], C.red, [Math.PI / 2, 0, 0]), torus(0.3, 0.02, [0.1, 0.05, -1.1], C.black, [Math.PI / 2, 0, 0])],
      explode: [0, 0.4, -0.6],
    },
  ],
};

/**
 * K&H CI-53001 DC servo PWM control module — built from photos of the actual module.
 */
const ci53001: Archetype = {
  key: "kh-ci-53001", en: "K&H CI-53001 DC servo PWM control module", ar: "وحدة التحكم بمحرك سيرفو تيار مستمر بالـPWM من K&H CI-53001", size: 2.2, basis: "photos",
  parts: [
    {
      id: "base", en: "Aluminium base", ar: "القاعدة الألمنيوم",
      fnEn: "Black extruded aluminium frame with feet; serial label underneath.",
      fnAr: "إطار ألمنيوم أسود مع أقدام؛ وتحته ملصق الرقم التسلسلي.",
      meshes: [box([2.4, 0.2, 1.8], [0, 0.1, 0], "#1b1c1f")],
      explode: [0, -0.6, 0],
    },
    {
      id: "board", en: "Control board", ar: "لوحة التحكم",
      fnEn: "PWM driver, amplifier and feedback circuits with seven adjustment pots (Vrpm, Vscale, Gain2, Gain1, Vofs, Vhl, Ving), PWM input, AMP IN/OUT sockets, +5 V, +12 V, −12 V and GND supply sockets, and a PC connector.",
      fnAr: "دوائر مشغّل PWM والمكبر والتغذية الراجعة مع سبع مقاومات ضبط (Vrpm وVscale وGain2 وGain1 وVofs وVhl وVing)، ومدخل PWM، ومقابس AMP IN/OUT، ومقابس التغذية +5 و+12 و−12 فولت والأرضي، ومنفذ للكمبيوتر.",
      meshes: [box([2.3, 0.03, 1.75], [0, 0.215, 0], "#e6e6e2"), photo("/devices/kh-ci-53001/tex-board.jpg", [2.3, 1.75], [0, 0.232, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, 0.4, 0],
    },
    {
      id: "motor", en: "DC servo motor with tachometer", ar: "محرك السيرفو مع مقياس السرعة",
      fnEn: "DC motor with a feedback sensor at the back; its shaft turns the pointer knob.",
      fnAr: "محرك تيار مستمر في خلفه حساس تغذية راجعة، ويدير عموده مقبض المؤشر.",
      meshes: [cyl(0.42, 1.3, [-0.1, 0.7, -0.15], "#b8a54a", "x", { metal: 0.7, rough: 0.35 }), cyl(0.38, 0.5, [0.75, 0.7, -0.15], "#1b1b1d", "x")],
      explode: [0, 1.2, -0.2],
    },
    {
      id: "dial", en: "Angle dial (0–360°) and pointer knob", ar: "قرص الزاوية (0–360°) ومقبض المؤشر",
      fnEn: "Yellow dial graduated in degrees; the knob on the motor shaft shows the position.",
      fnAr: "قرص أصفر مدرّج بالدرجات، ويبيّن المقبض على عمود المحرك الموضع.",
      meshes: [box([0.05, 0.9, 0.95], [-0.82, 0.65, -0.15], "#d9a42a"), cyl(0.18, 0.3, [-1.0, 0.7, -0.15], "#f0d25a", "x")],
      explode: [-1.0, 0.6, 0],
    },
  ],
};

/**
 * K&H CIC-500 DSP development and experiment system — built from photos of the actual kit.
 * Board sits on a cream motherboard; plug-in boards are separate parts.
 */
const cic500: Archetype = {
  key: "kh-cic500-dsp", en: "K&H CIC-500 DSP development system", ar: "نظام تطوير وتجارب DSP من K&H CIC-500", size: 2.8, basis: "photos",
  parts: [
    {
      id: "mother", en: "Motherboard", ar: "اللوحة الأم",
      fnEn: "Cream base board with 4-digit 7-segment display, key matrix, LEDs, DIP switch, audio jacks, RS232 port and the 7.5 V DC input.",
      fnAr: "اللوحة الأساسية الكريمية وفيها شاشة أرقام من 4 خانات، ومصفوفة أزرار، ولمبات، ومفتاح DIP، ومقابس الصوت، ومنفذ RS232، ومدخل التغذية 7.5 فولت.",
      meshes: [box([3.3, 0.08, 2.2], [0, 0.04, 0], "#e6e2d6"), photo("/devices/kh-cic500-dsp/tex-board.jpg", [3.3, 2.2], [0, 0.082, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, -0.5, 0],
    },
    {
      id: "cpld", en: "CPLD download board (Altera FLEX)", ar: "لوحة تحميل CPLD (Altera FLEX)",
      fnEn: "Plug-in board with an Altera FLEX EPF8282 programmable logic chip and an Atmel AT89C2051 microcontroller.",
      fnAr: "لوحة تركيب فيها شريحة منطق قابلة للبرمجة Altera FLEX EPF8282 ومتحكم دقيق Atmel AT89C2051.",
      meshes: [box([1.2, 0.04, 1.4], [-0.95, 0.2, -0.1], "#2f7a3e"), box([0.4, 0.06, 0.4], [-0.95, 0.25, -0.1], "#1b1b1d")],
      explode: [-0.5, 1.0, 0],
    },
    {
      id: "dsp", en: "DSP download board (TI TMS320C542)", ar: "لوحة تحميل DSP (TI TMS320C542)",
      fnEn: "DSP542D board with a Texas Instruments TMS320C542 digital signal processor, audio codec, Lattice GAL and a parallel port for the PC.",
      fnAr: "لوحة DSP542D فيها معالج إشارات رقمية Texas Instruments TMS320C542، ومحوّل صوت، وشريحة Lattice GAL، ومنفذ متوازي للكمبيوتر.",
      meshes: [box([0.8, 0.04, 2.0], [0.15, 0.2, 0], "#3a8a48"), box([0.3, 0.06, 0.3], [0.15, 0.25, 0], "#1b1b1d"), box([0.25, 0.15, 0.6], [0.15, 0.28, -0.8], "#c9c9c4", { metal: 0.6 })],
      explode: [0.2, 1.3, 0],
    },
    {
      id: "manuals", en: "Manuals (I and II) and stand-alone sheet", ar: "الدليلان (I وII) وورقة التشغيل المستقل",
      fnEn: "Two experiment manuals and the DSP stand-alone operation sheet.",
      fnAr: "دليلا التجارب وورقة تشغيل DSP المستقل.",
      meshes: [box([1.2, 0.18, 1.6], [2.5, 0.09, 0], "#f1ead3"), photo("/devices/kh-cic500-dsp/tex-manual.jpg", [1.2, 1.6], [2.5, 0.182, 0], [-Math.PI / 2, 0, 0])],
      explode: [0.8, 0.4, 0],
    },
    {
      id: "accessories", en: "Power adapter and cables", ar: "محوّل الكهرباء والكيبلات",
      fnEn: "7.5 V DC adapter, RS232 and parallel (DB25) cables, sound cable and headset with microphone.",
      fnAr: "محوّل 7.5 فولت مستمر، وكيبلا RS232 والمتوازي (DB25)، وكيبل الصوت، وسماعة رأس بميكروفون.",
      meshes: [box([0.5, 0.35, 0.4], [-2.4, 0.18, -0.6], "#1d1e22"), torus(0.4, 0.04, [-2.4, 0.04, 0.5], "#d8d8d2", [Math.PI / 2, 0, 0])],
      explode: [-0.8, 0.4, 0],
    },
  ],
};

/**
 * FEEDBACK plug-in modules (Audio Unit, Crystal Unit 295J, Tuned Circuit 295H, Detector 295C) — built from photos of the actual units.
 */
const fbAudio: Archetype = {
  key: "fb-audio", en: "FEEDBACK Audio Unit", ar: "وحدة الصوت FEEDBACK", size: 1.5, basis: "photos",
  parts: [
    {
      id: "panel", en: "Front panel with speaker", ar: "اللوحة الأمامية مع السماعة",
      fnEn: "Cream panel with the speaker symbol, sound holes and four 4 mm sockets (two black, two gold) to feed the speaker.",
      fnAr: "لوحة كريمية عليها رمز السماعة وفتحات الصوت وأربعة مقابس 4 مم (اثنان أسودان واثنان ذهبيان) لتغذية السماعة.",
      meshes: [box([1.62, 0.04, 1.62], [0, 0.82, 0], "#efe7cf"), photo("/devices/fb-audio/tex-top.jpg", [1.62, 1.6], [0, 0.842, 0], [-Math.PI / 2, 0, 0])],
      explode: [0, 0.8, 0],
    },
    {
      id: "speaker", en: "Loudspeaker", ar: "السماعة",
      fnEn: "Small loudspeaker behind the panel that plays the audio signal.",
      fnAr: "سماعة صغيرة خلف اللوحة تُصدر الإشارة الصوتية.",
      meshes: [cyl(0.32, 0.12, [0.15, 0.68, 0], "#2a2b2f", "y"), cyl(0.12, 0.12, [0.15, 0.58, 0], C.metal, "y", { metal: 0.8 })],
      explode: [0, 0.4, 0], parent: "panel",
    },
    {
      id: "case", en: "Teal case", ar: "الهيكل الأزرق المخضر",
      fnEn: "Moulded teal box; the back has a screw-on cover.",
      fnAr: "علبة مقولبة بلون أزرق مخضر، وفي الخلف غطاء مثبت ببرغي.",
      meshes: [box([1.7, 0.8, 1.7], [0, 0.4, 0], "#1f6f7a", { rough: 0.6 })],
      explode: [0, 0, 0],
    },
  ],
};

const fbBoxModule = (key: string, en: string, ar: string, tex: string, inner: PartSpec): Archetype => ({
  key, en, ar, size: 2.0, basis: "photos",
  parts: [
    {
      id: "lid", en: "Panel with circuit diagram", ar: "اللوحة مع رسم الدائرة",
      fnEn: "White lid with the printed circuit diagram and the tuning knob.",
      fnAr: "الغطاء الأبيض مع رسم الدائرة المطبوع ومقبض الضبط.",
      meshes: [box([1.05, 0.5, 2.0], [0, 0.55, 0], "#eceae4"), photo(tex, [1.0, 1.87], [0, 0.802, 0], [-Math.PI / 2, 0, 0]), cyl(0.1, 0.16, [0, 0.88, 0.45], "#1b1b1d", "y")],
      explode: [0, 0.9, 0],
    },
    {
      id: "base", en: "Clear base", ar: "القاعدة الشفافة",
      fnEn: "Transparent bottom so students can see the parts inside.",
      fnAr: "قاعدة شفافة ليرى الطلاب القطع من الداخل.",
      meshes: [box([1.05, 0.3, 2.0], [0, 0.15, 0], "#e8e2c8", { glass: true })],
      explode: [0, -0.6, 0],
    },
    {
      id: "connector", en: "Round connector", ar: "الموصل الدائري",
      fnEn: "Plugs the module into the FEEDBACK trainer.",
      fnAr: "يركّب الوحدة في جهاز تدريب FEEDBACK.",
      meshes: [cyl(0.26, 0.2, [0, 0.45, 1.1], "#6e7075", "z", { metal: 0.5 }), cyl(0.26, 0.03, [0, 0.45, 1.21], "#2a1d17", "z")],
      explode: [0, 0, 0.7],
    },
    inner,
  ],
});

const fb295j = fbBoxModule("fb-295j", "FEEDBACK Crystal Unit Module 295J", "وحدة البلورة FEEDBACK 295J", "/devices/fb-295j/tex-top.jpg", {
  id: "crystal", en: "465.15 kHz crystal and 3.5–15 pF trimmer", ar: "البلورة 465.15 كيلوهرتز والمكثف المتغير 3.5–15 بيكو فاراد",
  fnEn: "Quartz crystal in a glass holder, with a variable capacitor that pulls its frequency slightly.",
  fnAr: "بلورة كوارتز في حاضنة زجاجية، مع مكثف متغير يضبط ترددها قليلاً.",
  meshes: [cyl(0.12, 0.45, [0, 0.25, -0.35], "#e8c020", "z"), cyl(0.16, 0.08, [0, 0.12, 0.35], "#eee8d6", "y")],
  explode: [0.9, 0, 0],
});

const fb295h = fbBoxModule("fb-295h", "FEEDBACK Tuned Circuit Module 295H", "وحدة الدائرة المضبوطة FEEDBACK 295H", "/devices/fb-295h/tex-top.jpg", {
  id: "lc", en: "IF transformer coil and tuning capacitor", ar: "ملف المحوّل والمكثف المتغير",
  fnEn: "Coil with primary (4+4 turns) and secondary (29+29 turns) windings, and a twin 410 pF variable capacitor tuned 400–540 kHz.",
  fnAr: "ملف بلفات ابتدائية (4+4) وثانوية (29+29)، ومكثف متغير مزدوج 410 بيكو فاراد يُضبط من 400 إلى 540 كيلوهرتز.",
  meshes: [cyl(0.2, 0.3, [0, 0.2, -0.5], "#efe2c0", "y"), box([0.35, 0.2, 0.35], [0, 0.16, 0.3], "#bfc3c7", { metal: 0.7 })],
  explode: [0.9, 0, 0],
});

const fb295c: Archetype = {
  key: "fb-295c", en: "FEEDBACK Detector Module 295C", ar: "وحدة الكاشف FEEDBACK 295C", size: 2.0, basis: "photos",
  parts: [
    {
      id: "panel", en: "Circuit panel", ar: "لوحة الدائرة",
      fnEn: "Printed diode detector circuit with 4 mm sockets, DC AMP (×20 max) and AUDIO AMP (×10) controls, −5 V delay and VAR DC.",
      fnAr: "دائرة كاشف بالثنائيات مطبوعة مع مقابس 4 مم، ومقبضا DC AMP (حتى ×20) وAUDIO AMP (×10)، وتأخير −5 فولت وVAR DC.",
      meshes: [box([2.4, 0.04, 1.85], [0, 0.62, 0], "#efe7cf"), photo("/devices/fb-295c/tex-top.jpg", [2.4, 1.24], [0, 0.642, 0], [-Math.PI / 2, 0, 0]), cyl(0.13, 0.22, [0.55, 0.75, -0.3], "#1b1b1d", "y"), cyl(0.13, 0.22, [0.2, 0.75, 0.25], "#1b1b1d", "y")],
      explode: [0, 0.8, 0],
    },
    {
      id: "pcb", en: "Circuit board", ar: "لوحة الدوائر",
      fnEn: "Underside board with two µA741 op-amps, transistor, diodes, capacitors and the two potentiometers.",
      fnAr: "اللوحة الداخلية وفيها مكبرا عمليات µA741، وترانزستور، وثنائيات، ومكثفات، والمقاومتان المتغيرتان.",
      meshes: [box([2.2, 0.03, 1.7], [0, 0.45, 0], "#bcc79a"), box([0.18, 0.06, 0.12], [-0.6, 0.49, -0.4], "#1b1b1d"), box([0.18, 0.06, 0.12], [-0.2, 0.49, -0.1], "#1b1b1d")],
      explode: [0, 0.3, 0], parent: "panel",
    },
    {
      id: "case", en: "Teal case with edge connector", ar: "الهيكل الأزرق المخضر مع موصل الحافة",
      fnEn: "Tray-shaped case with legs; the edge connector at the back plugs into the trainer.",
      fnAr: "هيكل على شكل صينية بأرجل، وموصل الحافة في الخلف يركب في جهاز التدريب.",
      meshes: [box([2.5, 0.55, 1.9], [0, 0.32, 0], "#1f6f7a", { rough: 0.6 }), box([0.8, 0.12, 0.1], [0, 0.35, -0.98], "#ece6d0")],
      explode: [0, 0, 0],
    },
  ],
};

/** Kanda PLD Starter Kit — built from the photo of the actual kit (case, trainer, programmer, CD). */
const kandaPld: Archetype = {
  key: "kanda-pld", en: "Kanda PLD Starter Kit", ar: "حقيبة بداية PLD من Kanda", size: 2.6, basis: "photos",
  parts: [
    { id: "case", en: "Storage case", ar: "علبة الحفظ", fnEn: "Clear plastic case with the kit sleeve.", fnAr: "علبة بلاستيكية شفافة عليها غلاف الطقم.",
      meshes: [box([1.5, 0.45, 1.95], [0, 0.23, -1.3], "#e9e4d4"), photo("/devices/kanda-pld/tex-case.jpg", [1.45, 1.88], [0, 0.462, -1.3], [-Math.PI / 2, 0, 0])], explode: [0, 0.3, -0.8] },
    { id: "trainer", en: "PLD Trainer board (ATF16V8)", ar: "لوحة تدريب PLD (ATF16V8)", fnEn: "Yellow trainer with 8 input switches, 8 LEDs, a 7-segment display, clock and OE buttons, and a socketed Atmel ATF16V8 PLD.", fnAr: "لوحة صفراء فيها 8 مفاتيح إدخال، و8 لمبات، وشاشة أرقام، وزرا Clock وOE، وشريحة PLD من نوع Atmel ATF16V8.",
      meshes: [box([0.95, 0.04, 1.37], [-0.05, 0.02, 0.9], "#e9c62a"), photo("/devices/kanda-pld/tex-trainer.jpg", [0.95, 1.37], [-0.05, 0.042, 0.9], [-Math.PI / 2, 0, 0])], explode: [0, 0.7, 0.2] },
    { id: "programmer", en: "Kanda PLD Programmer", ar: "مبرمجة Kanda PLD", fnEn: "Programmer board with ZIF socket and parallel-port header; it writes the PLD from the PC.", fnAr: "لوحة المبرمجة مع مقبس ZIF ومنفذ الطابعة المتوازي؛ تكتب برنامج الشريحة من الكمبيوتر.",
      meshes: [box([0.98, 0.04, 1.38], [1.0, 0.02, 0.9], "#1b1b1d"), photo("/devices/kanda-pld/tex-programmer.jpg", [0.98, 1.38], [1.0, 0.042, 0.9], [-Math.PI / 2, 0, 0])], explode: [0.4, 0.9, 0.2] },
    { id: "cd", en: "Software CD with book", ar: "قرص البرنامج مع الكتاب", fnEn: "PLD Starter Kit software and e-book.", fnAr: "برنامج حقيبة PLD والكتاب.",
      meshes: [box([1.4, 0.06, 1.4], [-1.25, 0.03, 0.9], "#2a2b2f"), photo("/devices/kanda-pld/tex-cd.jpg", [1.4, 1.4], [-1.25, 0.062, 0.9], [-Math.PI / 2, 0, 0])], explode: [-0.6, 0.5, 0.3] },
    { id: "cable", en: "Parallel (DB25) ribbon cable", ar: "الكيبل الشريطي المتوازي (DB25)", fnEn: "Connects the programmer to the PC printer port.", fnAr: "يوصل المبرمجة بمنفذ الطابعة في الكمبيوتر.",
      meshes: [box([0.25, 0.12, 0.6], [0.95, 0.1, -0.6], "#c9cbcf", { metal: 0.6 }), box([0.8, 0.02, 0.4], [1.45, 0.03, -0.55], "#e05a9a")], explode: [0.8, 0.2, -0.4] },
  ],
};

/** 50 MHz logic probe — built from the photo of the actual probe. */
const logicProbe: Archetype = {
  key: "logic-probe", en: "Logic probe 50 MHz", ar: "مجس المنطق 50 ميغاهرتز", size: 2.0, basis: "photos",
  parts: [
    { id: "probe", en: "Probe with leads and box", ar: "المجس مع الأسلاك والعلبة", fnEn: "Grey pen with V+/V− power LEDs, CMOS/TTL and LATCH switches and LEVEL/PULSE LEDs; red and black clips take power from the circuit.", fnAr: "قلم رمادي فيه لمبتا V+ وV−، ومفتاحا CMOS/TTL وLATCH، ولمبتا LEVEL وPULSE؛ ويأخذ التغذية من الدائرة بمشبكين أحمر وأسود.",
      meshes: [box([2.0, 0.05, 2.45], [0, -0.03, 0], "#eef0f2"), photo("/devices/logic-probe/tex-probe.png", [2.0, 2.45], [0, 0.01, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.6, 0] },
  ],
};

/** Precision screwdriver set — built from the photo of the actual set. */
const screwdriverSet: Archetype = {
  key: "screwdriver-set", en: "Precision screwdriver set", ar: "طقم مفكات دقيقة", size: 2.2, basis: "photos",
  parts: [
    { id: "box", en: "Wooden box", ar: "الصندوق الخشبي", fnEn: "Wooden case with a clear lid.", fnAr: "صندوق خشبي بغطاء شفاف.",
      meshes: [box([2.9, 0.3, 2.0], [0, 0.15, 0], "#b98a55")], explode: [0, -0.5, 0] },
    { id: "tray", en: "7 screwdrivers and 2 opening tools", ar: "7 مفكات وأداتا فتح", fnEn: "Seven precision screwdrivers (Phillips, flat and Torx, e.g. T5 × 50) with soft grips, and two orange plastic opening tools, in a moulded tray.", fnAr: "سبعة مفكات دقيقة (فيليبس، ومسطح، وتوركس مثل T5 × 50) بمقابض لينة، وأداتا فتح بلاستيكيتان برتقاليتان، في صينية مقولبة.",
      meshes: [photo("/devices/screwdriver-set/tex-tray.png", [2.75, 1.84], [0, 0.31, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
  ],
};

/** FEEDBACK Pulse Code Modulation 296F — built from photos of the actual module. */
const fb296f: Archetype = {
  key: "fb-296f", en: "FEEDBACK Pulse Code Modulation 296F", ar: "وحدة التعديل النبضي المشفّر FEEDBACK 296F", size: 2.4, basis: "photos",
  parts: [
    { id: "panel", en: "Encoder / decoder panel", ar: "لوحة المشفّر وفك التشفير", fnEn: "Block diagram with clock (fast/slow), counter, comparator, latch, shift register, 3/4-bit switch, sync detector, and LEDs showing each bit.", fnAr: "مخطط فيه الساعة (سريع/بطيء)، والعداد، والمقارن، والمزلاج، وسجل الإزاحة، ومفتاح 3/4 بت، وكاشف التزامن، ولمبات تبيّن كل بت.",
      meshes: [box([1.75, 0.04, 2.5], [0, 0.62, 0], "#e9cf6a"), photo("/devices/fb-296f/tex-panel.jpg", [1.75, 2.5], [0, 0.642, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "case", en: "Teal case with edge connector", ar: "الهيكل الأزرق المخضر وموصل الحافة", fnEn: "Moulded case; the edge connector plugs into the FEEDBACK trainer.", fnAr: "هيكل مقولب، ويركب موصل الحافة في جهاز تدريب FEEDBACK.",
      meshes: [box([1.85, 0.6, 2.6], [0, 0.3, 0], "#1f6f7a", { rough: 0.6 }), box([0.7, 0.1, 0.1], [0, 0.55, -1.33], "#ece6d0")], explode: [0, 0, 0] },
  ],
};

const fb295d: Archetype = {
  key: "fb-295d", en: "FEEDBACK Balanced Modulator Module 295D", ar: "وحدة المعدّل المتوازن FEEDBACK 295D", size: 2.0, basis: "photos",
  parts: [
    { id: "panel", en: "Circuit panel", ar: "لوحة الدائرة", fnEn: "Balanced modulator block with inputs (a) and (b), output (c), R1/R2/R7 10 kΩ, C1 220 nF, +1 V and VAR DC ÷ 4, and two balance knobs.", fnAr: "كتلة المعدّل المتوازن مع المدخلين (a) و(b) والمخرج (c)، والمقاومات R1 وR2 وR7 بقيمة 10 كيلو أوم، والمكثف C1 بقيمة 220 نانو فاراد، و+1 فولت وVAR DC ÷ 4، ومقبضي توازن.",
      meshes: [box([2.4, 0.04, 1.75], [0, 0.62, 0], "#efe7cf"), photo("/devices/fb-295d/tex-top.jpg", [2.4, 1.7], [0, 0.642, 0], [-Math.PI / 2, 0, 0]), cyl(0.13, 0.22, [0.05, 0.75, -0.3], "#1b1b1d", "y"), cyl(0.13, 0.22, [0.05, 0.75, 0.3], "#1b1b1d", "y")], explode: [0, 0.8, 0] },
    { id: "pcb", en: "Circuit board (MC1496P)", ar: "لوحة الدوائر (MC1496P)", fnEn: "Board 2-295-7432A ISS.5 with an MC1496P balanced modulator IC, two transistors and two Colvern potentiometers.", fnAr: "اللوحة 2-295-7432A ISS.5 وفيها شريحة المعدّل المتوازن MC1496P، وترانزستوران، ومقاومتان متغيرتان من Colvern.",
      meshes: [box([2.2, 0.03, 1.6], [0, 0.45, 0], "#bcc79a"), cyl(0.2, 0.12, [0.1, 0.52, -0.3], "#1b1b1d", "y"), cyl(0.2, 0.12, [0.1, 0.52, 0.4], "#1b1b1d", "y")], explode: [0, 0.3, 0], parent: "panel" },
    { id: "case", en: "Teal case with edge connector", ar: "الهيكل الأزرق المخضر وموصل الحافة", fnEn: "Tray-shaped case with legs and a 10-way edge connector.", fnAr: "هيكل على شكل صينية بأرجل وموصل حافة بعشرة أطراف.",
      meshes: [box([2.5, 0.55, 1.85], [0, 0.32, 0], "#1f6f7a", { rough: 0.6 }), box([0.8, 0.12, 0.1], [0, 0.35, -0.96], "#ece6d0")], explode: [0, 0, 0] },
  ],
};

/** KL-68013 accessories box for the KL-620 µPA SENCONS trainer — built from the photo of the actual box. */
const kl68013: Archetype = {
  key: "kl-68013", en: "KL-68013 accessories box", ar: "صندوق ملحقات KL-68013", size: 2.0, basis: "photos",
  parts: [
    { id: "box", en: "Clear storage box with contents", ar: "الصندوق الشفاف ومحتوياته", fnEn: "Compartment box with patch leads, proximity switch, magnet and fibre cable, plus the contents sheet.", fnAr: "صندوق بأقسام فيه أسلاك التوصيل، ومفتاح التقارب، والمغناطيس، وكيبل الألياف، وورقة المحتويات.",
      meshes: [box([1.6, 0.2, 2.3], [0, 0.1, 0], "#e6e9ec", { glass: true }), photo("/devices/kl-68013/tex-box.png", [1.6, 2.3], [0, 0.205, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.6, 0] },
  ],
};

/** FEEDBACK BEE 422A Semiconductor Diodes — built from photos of the actual unit. */
const bee422a: Archetype = {
  key: "bee422a", en: "FEEDBACK BEE 422A Semiconductor Diodes", ar: "وحدة أشباه الموصلات (الثنائيات) FEEDBACK BEE 422A", size: 2.6, basis: "photos",
  parts: [
    { id: "panel", en: "Experiment panel", ar: "لوحة التجارب", fnEn: "Germanium and silicon diodes with heaters, 10 V and 12 V Zeners, bridge rectifier, capacitors, resistors, switched resistance and a variable d.c. supply, all on 4 mm sockets.", fnAr: "ثنائيا جرمانيوم وسيليكون مع سخانات، وثنائيا زينر 10 و12 فولت، وقنطرة تقويم، ومكثفات، ومقاومات، ومقاومة متدرجة، ومصدر جهد مستمر متغير، كلها على مقابس 4 مم.",
      meshes: [box([3.2, 0.04, 1.7], [0, 0.62, 0], "#ece4cc"), photo("/devices/bee422a/tex-top.jpg", [3.2, 1.7], [0, 0.642, 0], [-Math.PI / 2, 0, 0]), cyl(0.12, 0.25, [-0.95, 0.77, -0.35], "#1b1b1d", "y")], explode: [0, 0.8, 0] },
    { id: "case", en: "Case with rear supply sockets", ar: "الهيكل ومقابس التغذية الخلفية", fnEn: "Teal-edged steel case; the rear has +15 V, 0 V and −15 V input sockets and the serial label.", fnAr: "هيكل فولاذي بحواف زرقاء مخضرة؛ وفي الخلف مقابس دخل +15 و0 و−15 فولت وملصق الرقم التسلسلي.",
      meshes: [box([3.3, 0.6, 1.8], [0, 0.3, 0], "#e9e3cf"), box([3.32, 0.62, 0.04], [0, 0.31, 0.9], "#1f6f7a"), ...[[0.25, "#c8282c"], [0.4, "#1b1b1d"], [0.55, "#2b5fc4"]].map(([z, c]) => cyl(0.05, 0.06, [-1.3 + (z as number) * 0, 0.2 + (z as number) * 0.4 - 0.1, -0.92], c as string, "z"))], explode: [0, 0, 0] },
  ],
};

/** GPT Payphone Systems 12 V eight-way battery charger (Switched Mode SM3970). */
const gptCharger: Archetype = {
  key: "gpt-charger", en: "GPT 12 V 8-way battery charger", ar: "شاحن بطاريات 12 فولت بثمانية مخارج GPT", size: 2.4, basis: "photos",
  parts: [
    { id: "panel", en: "Sloped control panel", ar: "اللوحة الأمامية المائلة", fnEn: "Eight battery connectors, each with TRICKLE, NORMAL, HIGH and ALARM lamps.", fnAr: "ثمانية موصلات بطاريات، لكل منها لمبات TRICKLE وNORMAL وHIGH وALARM.",
      meshes: [box([3.0, 1.1, 0.04], [0, 0.4, 0.57], "#1d1e22"), photo("/devices/gpt-charger/tex-front.jpg", [3.0, 1.1], [0, 0.4, 0.592], [0, 0, 0])], explode: [0, 0.6, 0.6] },
    { id: "case", en: "Steel case with handle", ar: "الهيكل الفولاذي مع المقبض", fnEn: "Black steel case with carrying handle, mains inlet, fuse, on/off switch and power lamp.", fnAr: "هيكل فولاذي أسود مع مقبض حمل، ومدخل كهرباء، ومصهر، ومفتاح تشغيل، ولمبة تشغيل.",
      meshes: [box([3.1, 1.2, 1.6], [0, 0.4, -0.25], "#202125"), box([1.2, 0.12, 0.25], [0, 1.1, -0.6], "#2a2b2f")], explode: [0, 0, -0.4] },
  ],
};

/** KL-68002 pressure gauge module (King Instrument). */
const kl68002: Archetype = {
  key: "kl-68002", en: "KL-68002 pressure gauge module", ar: "وحدة قياس الضغط KL-68002", size: 2.2, basis: "photos",
  parts: [
    { id: "panel", en: "Panel with pump, gauge and sensor", ar: "اللوحة مع المضخة والعداد والحساس", fnEn: "Eiko President EK-8000 air pump (HI/MID/LO), 0–50 kPa (0–5000 mmAq) gauge, flow adjust clamp, pressure sensor and SIGNAL OUTPUT socket.", fnAr: "مضخة هواء Eiko President EK-8000 (عالي/متوسط/منخفض)، وعداد ضغط 0–50 كيلو باسكال (0–5000 مم ماء)، ومنظم التدفق، وحساس الضغط، ومقبس خرج الإشارة.",
      meshes: [box([1.6, 0.04, 2.15], [0, 0.42, 0], "#b9bbb9"), photo("/devices/kl-68002/tex-top.jpg", [1.6, 2.15], [0, 0.442, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "pump", en: "Air pump", ar: "مضخة الهواء", fnEn: "Supplies air pressure to the gauge and sensor.", fnAr: "تولّد ضغط الهواء للعداد والحساس.",
      meshes: [box([0.75, 0.35, 1.05], [0.25, 0.62, -0.35], "#efe8d2")], explode: [0, 1.2, -0.2], parent: "panel" },
    { id: "gauge", en: "Pressure gauge", ar: "عداد الضغط", fnEn: "Dial in kPa and mmAq.", fnAr: "قرص مدرّج بالكيلو باسكال والمليمتر ماء.",
      meshes: [cyl(0.34, 0.12, [-0.3, 0.5, 0.6], "#f4f4f2", "y")], explode: [-0.3, 1.0, 0.4], parent: "panel" },
    { id: "case", en: "Case with power cord", ar: "الهيكل وكيبل الكهرباء", fnEn: "Grey case on rubber feet; AC 220 V cord; serial label underneath.", fnAr: "هيكل رمادي على أرجل مطاطية؛ كيبل 220 فولت؛ وملصق الرقم التسلسلي تحته.",
      meshes: [box([1.7, 0.4, 2.25], [0, 0.2, 0], "#cfd0cc")], explode: [0, 0, 0] },
  ],
};

/** Kenwood TK-80 HF SSB radiotelephone with KPS-10A DC power supply. */
const kenwoodTk80: Archetype = {
  key: "kenwood-tk80", en: "Kenwood TK-80 HF SSB radio with KPS-10A", ar: "جهاز الاتصال Kenwood TK-80 مع مزود KPS-10A", size: 2.8, basis: "photos",
  parts: [
    { id: "radio", en: "TK-80 transceiver", ar: "جهاز الإرسال والاستقبال TK-80", fnEn: "HF SSB radiotelephone: display, AT TUNE, SCAN, MENU, MODE and DATA keys, squelch, volume, tuning and clarifier knobs, built-in speaker; ANT (SO-239) and DC input at the back.", fnAr: "جهاز اتصال لاسلكي HF بنظام SSB: شاشة، وأزرار AT TUNE وSCAN وMENU وMODE وDATA، ومقابض الكتم والصوت والتوليف والتصحيح، وسماعة مدمجة؛ وفي الخلف منفذ الهوائي (SO-239) ودخل التغذية.",
      meshes: [box([2.3, 0.85, 2.4], [0.55, 0.43, 0], "#2a2b2f"), photo("/devices/kenwood-tk80/tex-tk80.jpg", [2.3, 0.8], [0.55, 0.43, 1.202], [0, 0, 0])], explode: [0.5, 0, 0.3] },
    { id: "psu", en: "KPS-10A DC power supply", ar: "مزود الطاقة KPS-10A", fnEn: "Mains-to-13.8 V DC supply with heat sink and fuse at the back; feeds the radio.", fnAr: "مزود يحوّل الكهرباء إلى تيار مستمر لتغذية الجهاز، مع مشتت حرارة ومصهر في الخلف.",
      meshes: [box([1.5, 0.85, 2.0], [-1.45, 0.43, 0.15], "#77787c"), photo("/devices/kenwood-tk80/tex-kps.jpg", [1.5, 0.8], [-1.45, 0.43, 1.152], [0, 0, 0])], explode: [-0.7, 0, 0] },
    { id: "mic", en: "Hand microphone", ar: "الميكروفون اليدوي", fnEn: "Push-to-talk microphone on a coiled cord.", fnAr: "ميكروفون بزر التحدث على سلك حلزوني.",
      meshes: [box([0.35, 0.12, 0.55], [0.0, 0.06, 1.75], "#1b1b1d"), torus(0.45, 0.04, [-0.4, 0.04, 1.6], "#1b1b1d", [Math.PI / 2, 0, 0])], explode: [0, 0.4, 0.8] },
  ],
};

/** K&H CI-23001 Keyboard/Display Module (King Instrument). */
const ci23001: Archetype = {
  key: "kh-ci-23001", en: "K&H CI-23001 keyboard / display module", ar: "وحدة لوحة المفاتيح والعرض K&H CI-23001", size: 2.4, basis: "photos",
  parts: [
    { id: "panel", en: "Module panel", ar: "لوحة الوحدة", fnEn: "8-digit multiplexed display, 16 logic LEDs, 8-way logic-level switch, two pulsers, 4×4 scanned keyboard, PIO and CTC chips, clock and DB25 connector.", fnAr: "شاشة أرقام مضاعفة من 8 خانات، و16 لمبة منطقية، ومفتاح مستويات منطقية بثمانية مفاتيح، ونابضان، ولوحة مفاتيح 4×4، وشرائح PIO وCTC، وساعة، ومنفذ DB25.",
      meshes: [box([3.0, 0.04, 1.93], [0, 0.32, 0], "#dcdcd6"), photo("/devices/kh-ci-23001/tex-top.jpg", [3.0, 1.93], [0, 0.342, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "keys", en: "4×4 keyboard", ar: "لوحة المفاتيح 4×4", fnEn: "Sixteen keys scanned by the microcomputer.", fnAr: "ستة عشر زراً يقرأها الحاسب الدقيق بالمسح.",
      meshes: Array.from({ length: 16 }, (_, k) => box([0.14, 0.07, 0.14], [0.55 + (k % 4) * 0.19, 0.38, 0.05 + Math.floor(k / 4) * 0.19], "#3c7fa6")), explode: [0.3, 1.2, 0.3], parent: "panel" },
    { id: "case", en: "Case", ar: "الهيكل", fnEn: "Grey case on four feet; serial label underneath.", fnAr: "هيكل رمادي على أربع أرجل؛ وملصق الرقم التسلسلي تحته.",
      meshes: [box([3.05, 0.3, 1.98], [0, 0.15, 0], "#cfd0cc")], explode: [0, 0, 0] },
  ],
};

/** K&H / King Instrument sensor-trainer and microcomputer modules, MERGE ISDN emulator and load-cell platform — built from photos of the actual units. */
const kl_53010: Archetype = {
  key: "kl-53010", en: "KL-53010 memory circuit experiment module", ar: "وحدة تجارب دوائر الذاكرة KL-53010", size: 2.4, basis: "photos",
  parts: [
    { id: "panel", en: "Module panel", ar: "لوحة الوحدة", fnEn: "Blocks a–g: two 74LS193 up/down counters, 74LS90 decade counters, a 27C256 EPROM, MC14520 counter, LED indicators and D-latch / gate circuits on 2 mm sockets.", fnAr: "الكتل a–g: عدادان صاعد/نازل 74LS193، وعدادات عشرية 74LS90، وذاكرة EPROM من نوع 27C256، وعداد MC14520، ولمبات، ودوائر مزالج وبوابات على مقابس 2 مم.",
      meshes: [box([3.0, 0.04, 1.93], [0, 0.42, 0], "#d9dad6"), photo("/devices/kl-53010/tex-top.jpg", [3.0, 1.93], [0, 0.442, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "eprom", en: "27C256 EPROM", ar: "ذاكرة EPROM ‏27C256", fnEn: "32 KB UV-erasable memory chip (ST M27C256B).", fnAr: "شريحة ذاكرة 32 كيلوبايت تُمسح بالأشعة فوق البنفسجية (ST M27C256B).",
      meshes: [box([0.25, 0.08, 0.6], [-0.15, 0.5, 0.05], "#2a2b2f")], explode: [0, 1.4, 0], parent: "panel" },
    { id: "case", en: "Case", ar: "الهيكل", fnEn: "Grey case on four feet; serial label underneath.", fnAr: "هيكل رمادي على أربع أرجل؛ وملصق الرقم التسلسلي تحته.",
      meshes: [box([3.05, 0.4, 1.98], [0, 0.2, 0], "#cfd0cc")], explode: [0, 0, 0] },
  ],
};
const kl_68004: Archetype = {
  key: "kl-68004", en: "KL-68004 LVDT load module", ar: "وحدة الحساس LVDT ‏KL-68004", size: 2.4, basis: "photos",
  parts: [
    { id: "panel", en: "Module panel", ar: "لوحة الوحدة", fnEn: "LVDT displacement sensor in an aluminium block, with a Mitutoyo dial indicator (0.01 mm) to show the real displacement, and the LVDT SIGNAL OUTPUT socket.", fnAr: "حساس إزاحة LVDT داخل كتلة ألمنيوم، مع ساعة قياس Mitutoyo (0.01 مم) تبيّن الإزاحة الحقيقية، ومقبس خرج إشارة LVDT.",
      meshes: [box([1.9, 0.04, 2.6], [0, 0.42, 0], "#d9dad6"), photo("/devices/kl-68004/tex-top.jpg", [1.9, 2.6], [0, 0.442, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "dial", en: "Mitutoyo dial indicator", ar: "ساعة القياس Mitutoyo", fnEn: "Reads displacement in 0.01 mm steps.", fnAr: "تقرأ الإزاحة بدقة 0.01 مم.",
      meshes: [cyl(0.38, 0.12, [-0.45, 0.52, -0.5], "#f2f2ee", "y"), cyl(0.04, 0.6, [-0.45, 0.5, 0.05], C.metal, "z", { metal: 0.9 })], explode: [0, 1.2, -0.3], parent: "panel" },
    { id: "lvdt", en: "LVDT sensor", ar: "حساس LVDT", fnEn: "Linear variable differential transformer: its output voltage changes with core position.", fnAr: "محوّل تفاضلي خطي متغير: يتغير جهد خرجه بتغير موضع القلب.",
      meshes: [box([0.4, 0.4, 0.9], [-0.45, 0.65, 0.6], "#c9ccd0", { metal: 0.7 })], explode: [0, 1.4, 0.4], parent: "panel" },
    { id: "case", en: "Case", ar: "الهيكل", fnEn: "Cream case on rubber feet; serial label underneath.", fnAr: "هيكل كريمي على أرجل مطاطية؛ وملصق الرقم التسلسلي تحته.",
      meshes: [box([1.95, 0.4, 2.65], [0, 0.2, 0], "#cfd0cc")], explode: [0, 0, 0] },
  ],
};
const kl_68009: Archetype = {
  key: "kl-68009", en: "KL-68009 encoder sensor module", ar: "وحدة حساس المُرمِّز KL-68009", size: 2.4, basis: "photos",
  parts: [
    { id: "panel", en: "Module panel", ar: "لوحة الوحدة", fnEn: "DC motor coupled to an MTL MES-30 rotary encoder; FORWARD / OFF / REVERSE switch, 0–30 V motor input, encoder outputs +5V, 0V, SIG.A, SIG.B, SIG.M and SENSOR OUTPUT socket.", fnAr: "محرك تيار مستمر موصول بمُرمِّز دوّار MTL MES-30؛ مفتاح أمام / إيقاف / خلف، ودخل المحرك 0–30 فولت، ومخارج المُرمِّز +5V و0V وSIG.A وSIG.B وSIG.M، ومقبس SENSOR OUTPUT.",
      meshes: [box([2.6, 0.04, 1.74], [0, 0.42, 0], "#d9dad6"), photo("/devices/kl-68009/tex-top.jpg", [2.6, 1.74], [0, 0.442, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "motor", en: "DC motor", ar: "محرك التيار المستمر", fnEn: "Turns the encoder shaft.", fnAr: "يدير عمود المُرمِّز.",
      meshes: [cyl(0.3, 0.9, [-0.4, 0.75, 0], "#4b4436", "x", { metal: 0.4 })], explode: [-0.5, 1.2, 0], parent: "panel" },
    { id: "encoder", en: "MTL rotary encoder", ar: "المُرمِّز الدوّار MTL", fnEn: "Outputs A, B and index (M) pulses as the shaft turns.", fnAr: "يُخرج نبضات A وB والفهرس (M) مع دوران العمود.",
      meshes: [cyl(0.3, 0.35, [0.45, 0.75, 0], "#1b1b1d", "x")], explode: [0.5, 1.2, 0], parent: "panel" },
    { id: "case", en: "Case", ar: "الهيكل", fnEn: "Grey case; serial label underneath.", fnAr: "هيكل رمادي؛ وملصق الرقم التسلسلي تحته.",
      meshes: [box([2.65, 0.4, 1.79], [0, 0.2, 0], "#cfd0cc")], explode: [0, 0, 0] },
  ],
};
const kl_62001: Archetype = {
  key: "kl-62001", en: "KL-62001 µPA SENCONS microcontroller", ar: "وحدة التحكم الدقيق KL-62001 µPA SENCONS", size: 2.4, basis: "photos",
  parts: [
    { id: "panel", en: "Module panel", ar: "لوحة الوحدة", fnEn: "Status display & DCV meter, thumbwheel preset level, 12-bit D/A and A/D converters, instrumentation, differential, comparator and alarm amplifiers, single-chip micro & EPROM, potentiometers, RS-232C and DC power sockets; centre area holds a sensor module.", fnAr: "شاشة الحالة ومقياس الجهد، ومفتاح القيمة المحددة، ومحولا D/A وA/D بدقة 12 بت، ومكبرات الأجهزة والفرق والمقارن والإنذار، والمتحكم أحادي الشريحة وذاكرة EPROM، ومقاومات متغيرة، ومنفذ RS-232C ومقابس التغذية؛ والمنطقة الوسطى لتركيب وحدة الحساس.",
      meshes: [box([3.2, 0.04, 2.4], [0, 0.42, 0], "#d9dad6"), photo("/devices/kl-62001/tex-top.jpg", [3.2, 2.4], [0, 0.442, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "case", en: "Case", ar: "الهيكل", fnEn: "Cream base with power switch, fuse and IEC inlet at the back.", fnAr: "قاعدة كريمية مع مفتاح التشغيل والمصهر ومدخل الكهرباء في الخلف.",
      meshes: [box([3.25, 0.4, 2.4499999999999997], [0, 0.2, 0], "#cfd0cc")], explode: [0, 0, 0] },
  ],
};
const merge_isdn2000af: Archetype = {
  key: "merge-isdn2000af", en: "MERGE ISDN 2000AF central office emulator", ar: "محاكي المقسم MERGE ISDN 2000AF", size: 2.6, basis: "photos",
  parts: [
    { id: "front", en: "Front panel", ar: "اللوحة الأمامية", fnEn: "Display, STATUS lamp and two ports, each with U and S/T RJ jacks and a U SYNC lamp.", fnAr: "الشاشة، ولمبة STATUS، ومنفذان لكل منهما مقبسا U وS/T ولمبة U SYNC.",
      meshes: [photo("/devices/merge-isdn2000af/tex-front.jpg", [3.0, 1.0], [0, 0.5, 1.152], [0, 0, 0])], explode: [0, 0, 0.8] },
    { id: "case", en: "Case with carry handle", ar: "الهيكل ومقبض الحمل", fnEn: "Cream case with vents and an aluminium carry handle.", fnAr: "هيكل كريمي مع فتحات تهوية ومقبض حمل ألمنيوم.",
      meshes: [box([3.0, 1.0, 2.3], [0, 0.5, 0], "#e9e5d8"), box([3.2, 0.1, 0.12], [0, 1.15, -0.4], "#c9ccd0", { metal: 0.7 })], explode: [0, 0, 0] },
    { id: "rear", en: "Rear panel", ar: "اللوحة الخلفية", fnEn: "Power switch, fuse (2 A), IEC inlet (115 or 220 V a.c.), RS-232 keypad jack and the serial label.", fnAr: "مفتاح التشغيل، والمصهر (2 أمبير)، ومدخل الكهرباء (115 أو 220 فولت)، ومقبس RS-232 للوحة المفاتيح، وملصق الرقم التسلسلي.",
      meshes: [photo("/devices/merge-isdn2000af/tex-rear.jpg", [3.0, 1.0], [0, 0.5, -1.152], [0, Math.PI, 0])], explode: [0, 0, -0.8] },
  ],
};
const load_cell: Archetype = {
  key: "load-cell", en: "Load-cell weighing platform", ar: "منصة الوزن بخلية الحمل", size: 2.0, basis: "photos",
  parts: [
    { id: "pan", en: "Stainless steel pan", ar: "الصحن الستانلس", fnEn: "Weighing pan that presses on the load cell.", fnAr: "صحن الوزن الذي يضغط على خلية الحمل.",
      meshes: [box([1.7, 0.06, 2.2], [0, 0.42, 0], "#c9ccd0", { metal: 0.85, rough: 0.25 })], explode: [0, 0.8, 0] },
    { id: "frame", en: "Frame with load cell", ar: "الإطار وخلية الحمل", fnEn: "Grey cast frame with an X-shaped spider; the load cell is mounted in the centre and bends slightly under weight.", fnAr: "إطار رمادي مصبوب بأذرع على شكل X؛ وخلية الحمل مثبتة في الوسط وتنثني قليلاً تحت الوزن.",
      meshes: [box([1.6, 0.35, 2.1], [0, 0.18, 0], "#6c6f74"), photo("/devices/load-cell/tex-bottom.jpg", [1.6, 2.1], [0, -0.002, 0], [Math.PI / 2, 0, 0]), box([0.5, 0.1, 0.25], [0, 0.32, 0], "#2a2b2f", { metal: 0.6 })], explode: [0, 0, 0] },
  ],
};

/** K&H KL-930xx communication trainer boards: printed panel on top, clear acrylic base showing the PCB underneath. */
const klCommBoard = (key: string, en: string, ar: string, base: string, w: number, d: number, inner: PartSpec[] = [], hasBottom = true): Archetype => ({
  key, en, ar, size: 2.4, basis: "photos",
  parts: [
    { id: "panel", en: "Printed circuit panel", ar: "اللوحة المطبوعة عليها الدائرة", fnEn: "White panel with the full circuit diagram, test points (TP) and controls; the real parts sit on top in their drawn positions.", fnAr: "لوحة بيضاء عليها رسم الدائرة كاملاً ونقاط القياس (TP) والمقابض؛ والقطع الحقيقية مركّبة فوقها في أماكنها المرسومة.",
      meshes: [box([w, 0.04, d], [0, 0.5, 0], "#e6e7e3"), photo(`${base}/tex-top.jpg`, [w, d], [0, 0.522, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.9, 0] },
    ...inner,
    { id: "pcb", en: "Circuit board under clear cover", ar: "لوحة الدوائر تحت الغطاء الشفاف", fnEn: "Green PCB with the resistors, capacitors, coils and speaker, visible through a clear acrylic base; serial label on the board.", fnAr: "لوحة دوائر خضراء فيها المقاومات والمكثفات والملفات والسماعة، تظهر من خلال قاعدة أكريليك شفافة؛ وملصق الرقم التسلسلي على اللوحة.",
      meshes: [box([w - 0.1, 0.03, d - 0.1], [0, 0.2, 0], "#2f7a3e"), ...(hasBottom ? [photo(`${base}/tex-bottom.jpg`, [w - 0.1, d - 0.1], [0, 0.183, 0], [Math.PI / 2, 0, Math.PI])] : [])], explode: [0, 0, 0] },
    { id: "base", en: "Clear acrylic base", ar: "القاعدة الأكريليك الشفافة", fnEn: "Transparent box with four rubber feet.", fnAr: "صندوق شفاف بأربع أرجل مطاطية.",
      meshes: [box([w, 0.48, d], [0, 0.25, 0], "#dfe9ec", { glass: true })], explode: [0, -0.8, 0] },
  ],
});
const kl93062 = klCommBoard("kl-93062", "KL-93062 AM transistor radio trainer", "جهاز تدريب راديو AM بالترانزستور KL-93062", "/devices/kl-93062", 3.0, 2.36, [
  { id: "antenna", en: "Ferrite rod antenna", ar: "هوائي قضيب الفرّيت", fnEn: "Picks up AM broadcast signals.", fnAr: "يلتقط إشارات البث AM.",
    meshes: [cyl(0.06, 0.9, [-0.75, 0.6, -0.95], "#1b1b1d", "x"), cyl(0.08, 0.25, [-0.75, 0.6, -0.95], "#b87333", "x", { metal: 0.6 })], explode: [0, 1.4, -0.4], parent: "panel" },
  { id: "tuning", en: "Tuning dial (540–1600 kHz)", ar: "قرص التوليف (540–1600 كيلوهرتز)", fnEn: "Selects the station.", fnAr: "يختار المحطة.",
    meshes: [cyl(0.25, 0.08, [-1.0, 0.57, 0.5], "#1b1b1d", "y")], explode: [-0.4, 1.4, 0.3], parent: "panel" },
]);
const kl93064 = klCommBoard("kl-93064", "KL-93064 FM stereo radio trainer", "جهاز تدريب راديو FM ستيريو KL-93064", "/devices/kl-93064", 3.0, 2.53, [
  { id: "tuner", en: "FM tuner and frequency counter", ar: "موالف FM وعداد التردد", fnEn: "Shielded tuner module, LC7265 frequency counter and 7-segment frequency display.", fnAr: "وحدة موالف معزولة، وعداد التردد LC7265، وشاشة عرض التردد.",
    meshes: [box([0.5, 0.15, 0.7], [-0.6, 0.6, -0.4], "#b9bcc0", { metal: 0.8 })], explode: [0, 1.4, -0.4], parent: "panel" },
  { id: "amp", en: "BA5406 stereo amplifier with heat sinks", ar: "مكبر الصوت الستيريو BA5406 مع المشتتات", fnEn: "Drives the two built-in speakers.", fnAr: "يشغّل السماعتين المدمجتين.",
    meshes: [box([0.35, 0.25, 0.25], [0.55, 0.65, 0.55], "#1b1b1d")], explode: [0.4, 1.4, 0.4], parent: "panel" },
]);
const kl93001: Archetype = {
  key: "kl-93001", en: "KL-93001 oscillator and filter module", ar: "وحدة المذبذبات والمرشحات KL-93001", size: 2.2, basis: "photos",
  parts: [
    { id: "panel", en: "Experiment panel", ar: "لوحة التجارب", fnEn: "Colpitts and Hartley oscillators (chapter 1) and second-order LPF / HPF (chapter 2) with 2 mm sockets.", fnAr: "مذبذبا كولبتس وهارتلي (الفصل 1) ومرشحا التمرير المنخفض والعالي من الدرجة الثانية (الفصل 2) مع مقابس 2 مم.",
      meshes: [box([2.0, 0.04, 2.5], [0, 0.42, 0], "#e6e7e3"), photo("/devices/kl-93001/tex-top.jpg", [2.0, 2.5], [0, 0.442, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "case", en: "Plastic case", ar: "الهيكل البلاستيكي", fnEn: "Cream moulded case with the model and maker labels.", fnAr: "هيكل بلاستيكي كريمي مقولب عليه اسم الموديل والشركة.",
      meshes: [box([2.1, 0.4, 2.6], [0, 0.2, 0], "#e4dcc6")], explode: [0, 0, 0] },
  ],
};

/** FALCON TT-03 telephone trainer kit in its wooden case. */
const falconTt03: Archetype = {
  key: "falcon-tt03", en: "FALCON TT-03 telephone trainer kit", ar: "حقيبة تدريب الهاتف FALCON TT-03", size: 2.6, basis: "photos",
  parts: [
    { id: "panel", en: "Trainer panel", ar: "لوحة التدريب", fnEn: "Dialer (keypad, tone/pulse, redial, flash, mute, hook), speech and ringer circuits under a clear guard, with test points and 4 switched faults.", fnAr: "دوائر الطلب (لوحة الأرقام، ونغمة/نبضة، وإعادة الطلب، وFlash، والكتم، والسماعة)، والكلام، والجرس تحت غطاء شفاف، مع نقاط قياس و4 أعطال قابلة للتشغيل.",
      meshes: [box([3.0, 0.04, 2.3], [0, 0.42, 0], "#24394a"), photo("/devices/falcon-tt03/tex-top.jpg", [3.0, 2.3], [0, 0.442, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "case", en: "Wooden case with lid", ar: "الحقيبة الخشبية والغطاء", fnEn: "Varnished wooden case with green felt-lined lid, hinges and clasp.", fnAr: "حقيبة خشبية ملمّعة بغطاء مبطّن بالجوخ الأخضر، مع مفصلات وقفل.",
      meshes: [box([3.15, 0.42, 2.45], [0, 0.21, 0], "#d6a85a"), box([3.15, 0.25, 2.45], [0, 1.45, -1.25], "#d6a85a", { rot: [Math.PI / 2 - 0.25, 0, 0] })], explode: [0, 0, 0] },
  ],
};

/** K&H KL-630xx transducer modules in white book-style cases. */
const klBookModule = (key: string, en: string, ar: string, tex: string, fe: string, fa: string): Archetype => ({
  key, en, ar, size: 2.2, basis: "photos",
  parts: [
    { id: "panel", en: "Module panel", ar: "لوحة الوحدة", fnEn: fe, fnAr: fa,
      meshes: [box([2.4, 0.04, 1.6], [0, 0.32, 0], "#e6e7e3"), photo(tex, [2.4, 1.6], [0, 0.342, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "case", en: "Book-style case", ar: "الحقيبة على شكل كتاب", fnEn: "White moulded case that closes like a book, with a black spine and snap tab; the experiment manual comes in a matching binder.", fnAr: "حقيبة بيضاء مقولبة تُغلق مثل الكتاب، بظهر أسود ولسان إغلاق؛ ودليل التجارب في ملف مطابق.",
      meshes: [box([2.7, 0.3, 1.9], [0, 0.15, 0], "#f1f1ee"), box([2.7, 0.3, 1.9], [0, 0.15, -2.05], "#f1f1ee"), box([2.7, 0.3, 0.2], [0, 0.15, -1.0], "#1b1b1d")], explode: [0, 0, 0] },
  ],
});
const kl63002 = klBookModule("kl-63002", "KL-63002 general transducer module", "وحدة المحوّلات العامة KL-63002", "/devices/kl-63002/tex-top.jpg",
  "Four sensor circuits: gas-smoke and ethanol sensors (Figaro) with LM324 amplifiers and comparators, and two Hall-effect sensor circuits.",
  "أربع دوائر حساسات: حساسا الغاز والدخان والإيثانول (Figaro) مع مكبرات LM324 ومقارنات، ودائرتا حساس هول.");
const kl63007 = klBookModule("kl-63007", "KL-63007 load-cell transducer module", "وحدة محوّل خلية الحمل KL-63007", "/devices/kl-63007/tex-top.jpg",
  "Load-cell input with bridge excitation and an instrumentation amplifier built from six op-amps (U1–U6), with zero and gain trimmers VR1, VR2.",
  "مدخل خلية الحمل مع تغذية القنطرة، ومكبر أجهزة مبني من ستة مكبرات عمليات (U1–U6)، مع مقاومتي ضبط الصفر والكسب VR1 وVR2.");

/** 7270 control card upgrade kit: processor card + PCMCIA storage cards. */
const ctl7270: Archetype = {
  key: "ctl7270-kit", en: "7270 control card upgrade kit", ar: "طقم ترقية بطاقة التحكم 7270", size: 2.0, basis: "photos",
  parts: [
    { id: "card2", en: "Processor card with PCMCIA mass-storage card", ar: "بطاقة المعالج مع بطاقة التخزين PCMCIA", fnEn: "Motorola MPC106 PCI bridge, Samsung memory chips and four board connectors; 48 MB PCMCIA mass storage card.", fnAr: "جسر PCI من موتورولا MPC106، وشرائح ذاكرة سامسونج، وأربعة موصلات؛ وبطاقة تخزين PCMCIA بسعة 48 ميغابايت.",
      meshes: [photo("/devices/ctl7270-kit/tex-card2.png", [0.85, 2.0], [-0.55, 0.05, 0], [-Math.PI / 2, 0, 0]), box([0.8, 0.03, 1.3], [-0.55, 0.02, -0.33], "#2f7a3e")], explode: [-0.5, 0.6, 0] },
    { id: "card1", en: "Card (other side) with SanDisk PCMCIA card", ar: "البطاقة (الوجه الآخر) مع بطاقة SanDisk", fnEn: "IDT 71216 and Lattice chips, Samsung memory, 'made in Canada' label; SanDisk PCMCIA PC Card ATA.", fnAr: "شرائح IDT 71216 وLattice، وذاكرة سامسونج، وملصق صناعة كندا؛ وبطاقة SanDisk PCMCIA PC Card ATA.",
      meshes: [photo("/devices/ctl7270-kit/tex-card1.png", [2.0, 0.89], [0.55, 0.05, 0.4], [-Math.PI / 2, 0, Math.PI / 2])], explode: [0.5, 0.6, 0] },
  ],
};

/** KL-93004 FM modulator / demodulator module (same cream case as KL-93001). */
const kl93004: Archetype = {
  key: "kl-93004", en: "KL-93004 FM modulator and demodulator module", ar: "وحدة التعديل وفك التعديل الترددي KL-93004", size: 2.2, basis: "photos",
  parts: [
    { id: "panel", en: "Experiment panel", ar: "لوحة التجارب", fnEn: "FM modulators (MC1648 VCO, LM566) and FM demodulators (LM565 PLL, LM318 discriminator) with three adjustment pots.", fnAr: "معدّلات FM (مذبذب MC1648 وLM566) وكواشف FM (حلقة PLL ‏LM565 ومميّز LM318) مع ثلاث مقاومات ضبط.",
      meshes: [box([2.0, 0.04, 2.5], [0, 0.42, 0], "#e6e7e3"), photo("/devices/kl-93004/tex-top.jpg", [2.0, 2.5], [0, 0.442, 0], [-Math.PI / 2, 0, 0]), ...[[0.15, -0.6], [0.45, -0.4], [-0.15, 0.3]].map(([x, z]) => cyl(0.07, 0.18, [x, 0.53, z], C.black))], explode: [0, 0.8, 0] },
    { id: "case", en: "Plastic case with stand", ar: "الهيكل البلاستيكي والحامل", fnEn: "Cream moulded case with vents and a fold-out wire stand underneath.", fnAr: "هيكل بلاستيكي كريمي مع فتحات تهوية وحامل سلكي قابل للطي من الأسفل.",
      meshes: [box([2.1, 0.4, 2.6], [0, 0.2, 0], "#e4dcc6")], explode: [0, 0, 0] },
  ],
};

/** DT-01 digital trainer in its white book-style case. */
const dt01: Archetype = {
  key: "dt01", en: "DT-01 digital trainer", ar: "جهاز التدريب الرقمي DT-01", size: 2.2, basis: "photos",
  parts: [
    { id: "board", en: "Trainer board with breadboard", ar: "لوحة التدريب مع لوحة التجارب", fnEn: "Clock (10–40 Hz / 1–20 kHz), 8 logic switches, 2 pulse switches, 8 LEDs, 4 adaptor sockets, 2 BNC jacks, logic-probe input and a large solderless breadboard; 5 V regulator from an AC adaptor.", fnAr: "ساعة (10–40 هرتز / 1–20 كيلوهرتز)، و8 مفاتيح منطقية، ونابضان، و8 لمبات، و4 مقابس محوّل، ومقبسا BNC، ومدخل مجس منطق، ولوحة تجارب كبيرة؛ ومنظّم 5 فولت من محوّل كهرباء.",
      meshes: [box([2.2, 0.04, 2.15], [0, 0.3, 0.2], "#24563a"), photo("/devices/dt01/tex-top.jpg", [2.2, 2.15], [0, 0.322, 0.2], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "case", en: "White book-style case", ar: "الحقيبة البيضاء على شكل كتاب", fnEn: "Moulded case with a tray for accessories; the DT-01 manual binder and the EP-3 edge plate come with it.", fnAr: "حقيبة مقولبة فيها مكان للملحقات؛ ويأتي معها ملف دليل DT-01 ولوح الحافة EP-3.",
      meshes: [box([2.5, 0.28, 2.9], [0, 0.14, 0], "#f1f1ee")], explode: [0, 0, 0] },
  ],
};

/** K&H RH-74 bread board. */
const rh74: Archetype = {
  key: "kh-rh74", en: "K&H RH-74 bread board", ar: "لوحة التجارب K&H RH-74", size: 2.2, basis: "photos",
  parts: [
    { id: "strips", en: "Breadboard strips", ar: "شرائح لوحة التجارب", fnEn: "Solderless contact strips (rows A–J, 1–64) and bus strips; components plug in without soldering.", fnAr: "شرائح توصيل بدون لحام (الصفوف A–J والأعمدة 1–64) وشرائح التغذية؛ تُركّب القطع بدون لحام.",
      meshes: [box([2.3, 0.08, 2.4], [0, 0.18, 0.05], "#efe9d6"), photo("/devices/kh-rh74/tex-top.jpg", [2.3, 2.6], [0, 0.222, 0], [-Math.PI / 2, 0, 0])], explode: [0, 0.8, 0] },
    { id: "posts", en: "Binding posts (GND, V1, V2, V3)", ar: "أطراف التوصيل (الأرضي، V1، V2، V3)", fnEn: "Green, yellow, black and red 4 mm posts to bring power to the board.", fnAr: "أطراف 4 مم خضراء وصفراء وسوداء وحمراء لإيصال التغذية إلى اللوحة.",
      meshes: [["#2fae5a", -0.75], ["#e8c020", -0.4], ["#1b1b1d", -0.05], ["#c8282c", 0.3]].map(([c, x]) => cyl(0.07, 0.18, [x as number, 0.3, -1.05], c as string)), explode: [0, 1.2, -0.3], parent: "strips" },
    { id: "base", en: "Blue plastic base", ar: "القاعدة البلاستيكية الزرقاء", fnEn: "Moulded blue base with the screws that hold the strips.", fnAr: "قاعدة زرقاء مقولبة مع البراغي التي تثبّت الشرائح.",
      meshes: [box([2.5, 0.15, 2.75], [0, 0.075, 0], "#2a3d8f")], explode: [0, -0.5, 0] },
  ],
};

/** Aastra Dialog 4422 IP Office desk phone. */
const aastra4422: Archetype = {
  key: "aastra-4422", en: "Aastra Dialog 4422 IP Office phone", ar: "هاتف Aastra Dialog 4422 IP Office", size: 2.0, basis: "photos",
  parts: [
    { id: "top", en: "Keypad, display and function keys", ar: "لوحة الأرقام والشاشة ومفاتيح الوظائف", fnEn: "LCD display, 10 programmable keys with a label card, 12-key dial pad, volume, mute, speaker, headset and clear keys.", fnAr: "شاشة LCD، و10 مفاتيح قابلة للبرمجة مع بطاقة أسماء، ولوحة أرقام 12 زراً، ومفاتيح الصوت والكتم والسماعة الخارجية وسماعة الرأس والمسح.",
      meshes: [box([1.45, 0.04, 2.15], [0, 0.3, 0], "#eceef0", { rot: [0.18, 0, 0] }), photo("/devices/aastra-4422/tex-top.jpg", [1.45, 2.15], [0, 0.325, 0], [-Math.PI / 2 + 0.18, 0, 0])], explode: [0, 0.7, 0] },
    { id: "handset", en: "Handset with coiled cord", ar: "السماعة مع السلك الحلزوني", fnEn: "Handset that rests in the left cradle.", fnAr: "السماعة التي توضع في المكان الأيسر.",
      meshes: [box([0.3, 0.18, 1.7], [-1.1, 0.12, 0], "#eceef0")], explode: [-0.6, 0.4, 0] },
    { id: "base", en: "Base with ports", ar: "القاعدة والمنافذ", fnEn: "Power, two network (LAN / PC), headset and handset jacks underneath, with the product label.", fnAr: "منافذ الكهرباء والشبكة (LAN / PC) وسماعة الرأس والسماعة من الأسفل، مع ملصق المنتج.",
      meshes: [box([1.5, 0.25, 2.2], [0, 0.12, 0], "#e4e6e8"), photo("/devices/aastra-4422/tex-bottom.jpg", [1.5, 2.2], [0, -0.002, 0], [Math.PI / 2, 0, 0])], explode: [0, -0.5, 0] },
  ],
};

/** Schleuniger HC 207 kit: hand tool, programmable controller and cables in a carry case. */
const hc207: Archetype = {
  key: "schleuniger-hc207", en: "Schleuniger HC 207 kit", ar: "طقم Schleuniger HC 207", size: 2.4, basis: "photos",
  parts: [
    { id: "case", en: "Red carry case with foam", ar: "الحقيبة الحمراء مع الإسفنج", fnEn: "Red plastic case marked 'TX-MAINTENANCE' with cut foam inserts.", fnAr: "حقيبة بلاستيكية حمراء مكتوب عليها «TX-MAINTENANCE» مع إسفنج مقصوص.",
      meshes: [box([3.0, 0.3, 2.2], [0, 0.15, 0], "#c8282c"), box([2.85, 0.04, 2.05], [0, 0.31, 0], "#4a4a4c")], explode: [0, -0.6, 0] },
    { id: "tool", en: "HC 207 hand tool", ar: "الأداة اليدوية HC 207", fnEn: "Pistol-grip hand unit with clear front cover and a bench clamp.", fnAr: "وحدة يدوية بمقبض مسدس وغطاء أمامي شفاف ومشبك للتثبيت على الطاولة.",
      meshes: [photo("/devices/schleuniger-hc207/tex-tool.png", [1.4, 1.17], [-0.7, 0.36, -0.2], [-Math.PI / 2, 0, 0])], explode: [-0.4, 0.9, 0] },
    { id: "controller", en: "Programmable controller", ar: "وحدة التحكم القابلة للبرمجة", fnEn: "Display and keys for Cable No., Step, Length, Diameter, Quantity and 2nd function, with a carry strap; label lists programs for Nortel, Siemens M, Siemens F and Huawei.", fnAr: "شاشة ومفاتيح لرقم الكيبل والخطوة والطول والقطر والكمية والوظيفة الثانية، مع حزام حمل؛ وعلى الملصق برامج Nortel وSiemens M وSiemens F وHuawei.",
      meshes: [box([1.0, 0.35, 0.7], [0.85, 0.5, 0.35], "#c9c0a0", { metal: 0.5 }), photo("/devices/schleuniger-hc207/tex-controller.jpg", [1.0, 0.35], [0.85, 0.5, 0.702], [0, 0, 0])], explode: [0.5, 0.9, 0.2] },
  ],
};

/** Tellabs PFU225B plug-in board. */
const pfu225b: Archetype = {
  key: "tellabs-pfu225b", en: "Tellabs PFU225B plug-in board", ar: "لوحة Tellabs PFU225B", size: 2.0, basis: "photos",
  parts: [
    { id: "board", en: "Circuit board (both sides)", ar: "لوحة الدوائر (الوجهان)", fnEn: "Component side with capacitors, fuse, toroid inductor, relay and connectors; solder side with the part label.", fnAr: "وجه القطع وفيه المكثفات والمصهر والملف الحلقي والمرحّل والموصلات؛ ووجه اللحام وعليه ملصق القطعة.",
      meshes: [box([1.6, 0.03, 2.25], [0, 0.1, 0], "#2f7a3e"), photo("/devices/tellabs-pfu225b/tex-front.jpg", [1.6, 2.25], [0, 0.117, 0], [-Math.PI / 2, 0, 0]), photo("/devices/tellabs-pfu225b/tex-back.jpg", [1.6, 2.25], [0, 0.083, 0], [Math.PI / 2, 0, Math.PI])], explode: [0, 0.5, 0] },
    { id: "panel", en: "Front panel and backplane connectors", ar: "اللوحة الأمامية وموصلات الخلف", fnEn: "Metal front plate with sockets; two backplane connectors on the rear edge.", fnAr: "لوح أمامي معدني بالمقابس؛ وموصلان خلفيان على الحافة.",
      meshes: [box([0.06, 0.4, 2.3], [0.83, 0.25, 0], "#c9ccd0", { metal: 0.8 }), box([0.15, 0.2, 0.8], [-0.85, 0.12, -0.55], "#d8d8d4"), box([0.15, 0.2, 0.8], [-0.85, 0.12, 0.55], "#d8d8d4")], explode: [0.6, 0, 0] },
  ],
};

export const archetypes: Record<string, Archetype> = Object.fromEntries(
  [powerSupply, oscilloscope, benchInstrument, trainingBoard, kl93063, ps1502d, sso603, gordak952a, tgr1040, ex4210r, mz6, ps1502a, fibreTx, bee421c, ufs3Hwk, kl68007, ap04, nokiaTestBox, dt9205, kd2000, stereoWf10x, eds8806, st2132, fk9205x, zd99, sanyoStepper, dcMotorEncoder, wanfengKit, regavolt, jacIron, okWireWrap, phyweDigital, kehai950, agilent54642a, oneShot2008, kl68006, ci53001, cic500, fbAudio, fb295j, fb295h, fb295c, kandaPld, logicProbe, screwdriverSet, fb296f, fb295d, kl68013, bee422a, gptCharger, kl68002, kenwoodTk80, ci23001, kl_53010, kl_68004, kl_68009, kl_62001, merge_isdn2000af, load_cell, kl93062, kl93064, kl93001, falconTt03, kl63002, kl63007, ctl7270, kl93004, dt01, rh74, aastra4422, hc207, pfu225b, telephone, networkUnit, solderingStation, solderingGun, microscope, fan, airPurifier, motor, variac, lightbox, multimeter, kitCase].map((a) => [a.key, a]),
);

export function getArchetype(key: string): Archetype | undefined {
  return archetypes[key];
}
