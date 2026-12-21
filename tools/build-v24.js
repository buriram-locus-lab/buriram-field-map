/* Builds assets/survey-data-v24.js (questionnaire v2.4, 43 printed items) from survey-data.js (v2.0).
   Changes from v2.3, following the advisor's comments (recording at Ban Kaen Phayom, Dec 2569):
   - item 20: chance of choosing each candidate, rated separately 0–100% (20.1 Wichai, 20.2 Somphong; they need not sum to 100)
   - items 21–25: no ก/ข comparison; each item is one hypothetical candidate and the statement
     "ท่านมีแนวโน้มที่จะเลือกผู้สมัครคนนี้" on the 6-point agreement scale (attitude variables, not part of Y)
   Unchanged items keep their v2.0 keys. New keys: Y1a, Y1b (item 20), A1–A5 (items 21–25).
   Run: node tools/build-v24.js */
const fs = require("fs"), path = require("path");
global.window = {};
require(path.join(__dirname, "../assets/survey-data.js"));
const S0 = window.SURVEY;
const all = S0.parts.flatMap(p => p.items);
const get = n => { const it = all.find(i => i.n === n); if (!it) throw new Error("missing item " + n); return JSON.parse(JSON.stringify(it)); };

const pair1 = get("36");
const yItems = [
  { n: "Y1a", v: "P_Wichai (0–100)", type: "pct", card: { A: pair1.A, B: pair1.B }, lead: "เหตุการณ์สมมติ: ผู้สมัคร ส.ส. เขตของท่านสองคน",
    q: "ถ้าเลือกตั้งพรุ่งนี้ โอกาสที่ท่านจะเลือก" + pair1.A.name + " คิดเป็นกี่เปอร์เซ็นต์",
    hint: "ให้คะแนนทีละคน ไม่ต้องเอาสองคนมารวมกันให้ได้ 100 · 0 = ไม่เลือกแน่นอน · 100 = เลือกแน่นอน" },
  { n: "Y1b", v: "P_Somphong (0–100)", type: "pct",
    q: "ถ้าเลือกตั้งพรุ่งนี้ โอกาสที่ท่านจะเลือก" + pair1.B.name + " คิดเป็นกี่เปอร์เซ็นต์",
    hint: "คิดแยกจากข้อ 20.1 · 0 = ไม่เลือกแน่นอน · 100 = เลือกแน่นอน" },
];
const A = (n, v, what) => ({ n, v, type: "ipc", q: "ผู้สมัครคนหนึ่ง" + what + " ท่านมีแนวโน้มที่จะเลือกผู้สมัครคนนี้" });
const attItems = [
  A("A1", "Att_Recip", "เคยช่วยเหลือครอบครัวของท่านมาก่อน"),
  A("A2", "Att_Universal (กลับคะแนน = Att_Cond)", "เคยช่วยเหลือทุกครอบครัวที่เดือดร้อนเท่ากัน โดยไม่ถามว่าเลือกใคร"),
  A("A3", "Att_NetFamily", "มาจากครอบครัวนักการเมืองท้องถิ่น และมีทีมงานคอยดูแลทุกหมู่บ้าน"),
  A("A4", "Att_Policy (กลับคะแนน)", "เคยผลักดันนโยบายแก้ปัญหา “เรื่องของท่าน” ให้คนทั้งเขต แม้ท่านไม่เคยรู้จักเขามาก่อน"),
  A("A5", "Att_Certain", "หาเสียงด้วยการสัญญาเฉพาะเรื่องที่ทำได้แน่นอน แม้จะเป็นเรื่องเล็ก"),
];
attItems[0].lead = "ข้อ 21–25: แต่ละข้อเป็นผู้สมัครคนละคน ท่านเห็นด้วยกับข้อความเพียงใด";

const risk = ["46", "47", "48"].map(get).map(it => {
  it.o = it.o.map(o => Object.assign({}, o, { t: o.t.replace("โอกาสครึ่งหนึ่ง (5 ใน 10) ได้", "ลุ้นแบบครึ่งต่อครึ่ง (1 ใน 2) ถ้าได้จะได้").replace("อีกครึ่งหนึ่งไม่ได้เลย", "ถ้าไม่ได้ก็ไม่ได้อะไรเลย") }));
  return it;
});

const ipcKeys = ["L5", "L11", "L12", "L14", "L15", "ATT", "L21", "L22", "L23", "L24"];
const ipcItems = ipcKeys.map(k => k === "ATT"
  ? { n: "ATT", v: "AttnPass (ตอบ +1 = ผ่าน)", type: "ipc", q: "ข้อนี้ใช้ตรวจว่าท่านฟังหรืออ่านอยู่ กรุณาเลือก “ค่อนข้างเห็นด้วย”" }
  : get(k));

// zPD: same statements, now on the 6-point agreement scale (was 5-point)
const zpd = ["59", "60", "61"].map(get).map(it => { const o = { n: it.n, v: it.v, type: "ipc", q: it.q }; if (it.lead) o.lead = it.lead; return o; });

const parts = [
  { title: "ส่วนที่ 1 คุณสมบัติและข้อมูลพื้นฐาน (ข้อ 1–7)", items: ["1", "2", "3", "4", "5", "6", "7"].map(get) },
  { title: "ส่วนที่ 2 การทำงานและเศรษฐกิจครัวเรือน (ข้อ 8–18)", items: ["8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18"].map(get) },
  { title: "ส่วนที่ 3 เหตุการณ์สมมติเรื่องการเลือกผู้สมัคร (ข้อ 19)", items: [get("21")] },
  { title: "ส่วนที่ 3 เหตุการณ์สมมติเรื่องการเลือกผู้สมัคร (ข้อ 20–25)", items: [...yItems, ...attItems],
    intro: "เรื่องต่อไปนี้เป็นเหตุการณ์สมมติ ผู้สมัครทุกคนเป็นคนที่แต่งขึ้น ไม่ใช่นักการเมืองจริง ไม่มีคำตอบถูกหรือผิด" },
  { title: "ส่วนที่ 4 การเลือกระหว่างเงินแน่นอนกับโอกาส (ข้อ 26–28)", items: risk },
  { title: "ส่วนที่ 5 ความเชื่อเรื่องสิ่งที่กำหนดชีวิต (ข้อ 29–38)", items: ipcItems },
  { title: "ส่วนที่ 6–7 ชุมชนของท่าน และปิดท้าย (ข้อ 39–43)", items: [...zpd, get("63"), get("64")] },
];

const dn = {};
[["21", 19], ["Y1a", "20.1"], ["Y1b", "20.2"], ...attItems.map((it, i) => [it.n, 21 + i]), ["46", 26], ["47", 27], ["48", 28],
 ...ipcKeys.map((k, i) => [k, 29 + i]), ["59", 39], ["60", 40], ["61", 41], ["63", 42], ["64", 43]].forEach(([k, n]) => dn[k] = String(n));

// อ.นางรอง added 22 Dec 2569: 15 tambons, 16 LAOs (codes 41–56, same as backend/Lgu.gs; th.wikipedia อำเภอนางรอง for which LAO covers which tambon)
const NR_TAMBONS = [{"a": "นางรอง", "t": "นางรอง"}, {"a": "นางรอง", "t": "สะเดา"}, {"a": "นางรอง", "t": "ชุมแสง"}, {"a": "นางรอง", "t": "หนองโบสถ์"}, {"a": "นางรอง", "t": "หนองกง"}, {"a": "นางรอง", "t": "ถนนหัก"}, {"a": "นางรอง", "t": "หนองไทร"}, {"a": "นางรอง", "t": "ก้านเหลือง"}, {"a": "นางรอง", "t": "บ้านสิงห์"}, {"a": "นางรอง", "t": "ลำไทรโยง"}, {"a": "นางรอง", "t": "ทรัพย์พระยา"}, {"a": "นางรอง", "t": "หนองยายพิมพ์"}, {"a": "นางรอง", "t": "หัวถนน"}, {"a": "นางรอง", "t": "ทุ่งแสงทอง"}, {"a": "นางรอง", "t": "หนองโสน"}];
const NR_LGUS = [{"n": "ทม.นางรอง", "d": "นางรอง", "k": "mg", "t": ["นางรอง", "ถนนหัก"], "code": "M41"}, {"n": "ทต.หนองโบสถ์", "d": "นางรอง", "k": "tb", "t": ["หนองโบสถ์"], "code": "T42"}, {"n": "ทต.ทุ่งแสงทอง", "d": "นางรอง", "k": "tb", "t": ["ทุ่งแสงทอง"], "code": "T43"}, {"n": "อบต.นางรอง", "d": "นางรอง", "k": "ao", "t": ["นางรอง"], "code": "A44"}, {"n": "อบต.สะเดา", "d": "นางรอง", "k": "ao", "t": ["สะเดา"], "code": "A45"}, {"n": "อบต.ชุมแสง (นางรอง)", "d": "นางรอง", "k": "ao", "t": ["ชุมแสง"], "code": "A46"}, {"n": "อบต.หนองกง", "d": "นางรอง", "k": "ao", "t": ["หนองกง"], "code": "A47"}, {"n": "อบต.ถนนหัก", "d": "นางรอง", "k": "ao", "t": ["ถนนหัก"], "code": "A48"}, {"n": "อบต.หนองไทร", "d": "นางรอง", "k": "ao", "t": ["หนองไทร"], "code": "A49"}, {"n": "อบต.ก้านเหลือง", "d": "นางรอง", "k": "ao", "t": ["ก้านเหลือง"], "code": "A50"}, {"n": "อบต.บ้านสิงห์", "d": "นางรอง", "k": "ao", "t": ["บ้านสิงห์"], "code": "A51"}, {"n": "อบต.ลำไทรโยง", "d": "นางรอง", "k": "ao", "t": ["ลำไทรโยง"], "code": "A52"}, {"n": "อบต.ทรัพย์พระยา", "d": "นางรอง", "k": "ao", "t": ["ทรัพย์พระยา"], "code": "A53"}, {"n": "อบต.หนองยายพิมพ์", "d": "นางรอง", "k": "ao", "t": ["หนองยายพิมพ์"], "code": "A54"}, {"n": "อบต.หัวถนน", "d": "นางรอง", "k": "ao", "t": ["หัวถนน"], "code": "A55"}, {"n": "อบต.หนองโสน", "d": "นางรอง", "k": "ao", "t": ["หนองโสน"], "code": "A56"}];
const S = {
  version: "2.4", dn, parts, tambons: S0.tambons.concat(NR_TAMBONS), lgus: S0.lgus.concat(NR_LGUS),
  cjPart: -1,                                   // no candidate-pair (conjoint) screen
  steps: ["พื้นฐาน", "เศรษฐกิจ", "ปัญหา", "เหตุการณ์สมมติ", "ความเสี่ยง", "ความเชื่อ", "ชุมชน"],
  minutes: "10–15", items: 43,
  intro: "ตอบคำถาม 7 ส่วน รวมเหตุการณ์สมมติเรื่องการเลือกผู้สมัคร",
  pilotNote: "",
  ipcLabels: [[-3, "ไม่เห็นด้วยอย่างยิ่ง"], [-2, "ไม่เห็นด้วย"], [-1, "ค่อนข้างไม่เห็นด้วย"], [1, "ค่อนข้างเห็นด้วย"], [2, "เห็นด้วย"], [3, "เห็นด้วยอย่างยิ่ง"]],
  ipcHow: "ขอให้บอกก่อนว่าเห็นด้วยหรือไม่เห็นด้วย แล้วบอกว่าอย่างยิ่ง เห็นด้วย หรือค่อนข้าง ไม่มีตัวเลือกตรงกลาง",
  ipcScore: "sum3",                             // IPC: 3 items per dimension, −3..+3 each, sum −9..+9
  attReverse: ["A2", "A4"],                    // policy-side attitude items; reversed (7 − score) when scored
};
const out = "/* Questionnaire v2.4 (advisor recording, Dec 2569): 43 printed items. Generated by tools/build-v24.js from survey-data.js (v2.0). Do not edit by hand. */\n" +
  "window.SURVEY = " + JSON.stringify(S) + ";\n";
fs.writeFileSync(path.join(__dirname, "../assets/survey-data-v24.js"), out);
console.log("printed items:", parts.reduce((a, p) => a + p.items.length, 0));
