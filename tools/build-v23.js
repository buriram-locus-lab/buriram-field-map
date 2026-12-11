/* Builds assets/survey-data-v23.js (questionnaire v2.3, 43 printed items) from survey-data.js (v2.0).
   Changes from v2.1/v2.2, following the advisor meeting of 5 Dec 2569:
   - candidate pairs become Y items: one detailed story (Y1, card + 6-point agreement) and five short comparison statements (Y2–Y6)
   - comprehension check removed; one 6-point agreement scale for all opinion items (IPC, Y, zPD)
   - risk items worded "ครึ่งต่อครึ่ง (1 ใน 2)"
   Unchanged items keep their v2.0 keys, so the same column means the same question across versions.
   Run: node tools/build-v23.js */
const fs = require("fs"), path = require("path");
global.window = {};
require(path.join(__dirname, "../assets/survey-data.js"));
const S0 = window.SURVEY;
const all = S0.parts.flatMap(p => p.items);
const get = n => { const it = all.find(i => i.n === n); if (!it) throw new Error("missing item " + n); return JSON.parse(JSON.stringify(it)); };

const pair1 = get("36");
const Y = (n, v, q, extra) => Object.assign({ n, v, type: "ipc", q }, extra || {});
// 7 Dec 2569: wording in the respondent's voice is "ท่าน"; items 21–25 show the two candidates as ก / ข, and the statement is always "choose ก over ข"
const V = (a, b) => ({ vs: { a, b } });
const yItems = [
  Y("Y1", "Y1_Story (Y_Net)", "ถ้าเลือกตั้งพรุ่งนี้ ท่านจะเลือก" + pair1.B.name + " มากกว่า" + pair1.A.name,
    { card: { A: pair1.A, B: pair1.B }, lead: "เหตุการณ์สมมติ: ผู้สมัคร ส.ส. เขตของท่านสองคน" }),
  Y("Y2", "Y2_Recip (Y_Net)", "ผู้สมัคร 2 คนเสนอเรื่องเดียวกัน",
    V("เคยช่วยเหลือครอบครัวของท่านมาก่อน", "ท่านไม่เคยรู้จัก")),
  Y("Y3", "Y3_Equal (Y_Net, กลับคะแนน)", "หลังได้รับเลือก ผู้สมัคร 2 คนช่วยเหลือครอบครัวที่เดือดร้อนไม่เหมือนกัน",
    V("ช่วยค่าใช้จ่ายเมื่อครอบครัวเดือดร้อน ครั้งละ 500 บาท ทุกครอบครัว โดยไม่ถามว่าเลือกใคร", "ช่วยค่าใช้จ่ายเมื่อครอบครัวเดือดร้อน ครั้งละ 1,500 บาท แต่ช่วยเฉพาะครอบครัวที่เลือกเขา")),
  Y("Y4", "Y4_NetFamily (Y_Net)", "ผู้สมัคร 2 คนมีพื้นเพต่างกัน",
    V("ครอบครัวอยู่ในการเมืองท้องถิ่น และมีทีมงานดูแลทุกหมู่บ้าน", "ไม่มีเครือข่าย แต่มีนโยบายดี")),
  Y("Y5", "Y5_Policy (Y_Net, กลับคะแนน)", "ผู้สมัคร 2 คนแก้ปัญหาให้คนในเขตด้วยวิธีต่างกัน",
    V("ผลักดันนโยบายแก้ปัญหา “เรื่องของท่าน” ให้คนทั้งเขตได้ประโยชน์", "ไม่มีนโยบายเรื่องนี้ แต่ลงมาช่วยเป็นรายครอบครัวเมื่อมีคนเดือดร้อน")),
  Y("Y6", "Y6_Certain (Y_Net, กลับคะแนน)", "ช่วงหาเสียง ผู้สมัคร 2 คนมาหาเสียงในหมู่บ้านของท่าน และให้สัญญาไม่เหมือนกัน",
    V("สัญญาว่าถ้าได้รับเลือก จะนำโครงการใหญ่มาให้หมู่บ้าน แต่ยังไม่รู้ว่าจะทำได้จริงหรือไม่", "สัญญาเรื่องที่เล็กกว่า เช่น ซ่อมถนนในหมู่บ้าน แต่ท่านมั่นใจว่าเขาทำได้แน่นอน")),
];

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
  { title: "ส่วนที่ 3 เหตุการณ์สมมติเรื่องการเลือกผู้สมัคร (ข้อ 20–25)", items: yItems,
    intro: "เรื่องราวต่อไปนี้เป็นเหตุการณ์สมมติ ผู้สมัครทุกคนเป็นคนที่แต่งขึ้น ไม่ใช่นักการเมืองจริง แล้วจะถามความเห็นของท่าน ท่านเห็นด้วยกับข้อความแต่ละข้อเพียงใด ไม่มีคำตอบถูกหรือผิด" },
  { title: "ส่วนที่ 4 การเลือกระหว่างเงินแน่นอนกับโอกาส (ข้อ 26–28)", items: risk },
  { title: "ส่วนที่ 5 ความเชื่อเรื่องสิ่งที่กำหนดชีวิต (ข้อ 29–38)", items: ipcItems },
  { title: "ส่วนที่ 6–7 ชุมชนของท่าน และปิดท้าย (ข้อ 39–43)", items: [...zpd, get("63"), get("64")] },
];

const dn = {};
[["21", 19], ...yItems.map((it, i) => [it.n, 20 + i]), ["46", 26], ["47", 27], ["48", 28],
 ...ipcKeys.map((k, i) => [k, 29 + i]), ["59", 39], ["60", 40], ["61", 41], ["63", 42], ["64", 43]].forEach(([k, n]) => dn[k] = String(n));

const S = {
  version: "2.3", dn, parts, tambons: S0.tambons, lgus: S0.lgus,
  cjPart: -1,                                   // no candidate-pair (conjoint) screen in v2.3
  steps: ["พื้นฐาน", "เศรษฐกิจ", "ปัญหา", "เหตุการณ์สมมติ", "ความเสี่ยง", "ความเชื่อ", "ชุมชน"],
  minutes: "10–15", items: 43,
  intro: "ตอบคำถาม 7 ส่วน รวมเหตุการณ์สมมติเรื่องการเลือกผู้สมัคร 6 ข้อ",
  pilotNote: "ฉบับ 2.3 (แก้ตามอาจารย์ 5 ธ.ค. 2569): 43 ข้อ ข้อที่ถามความเห็นใช้สเกล 6 ระดับเดียวกันทั้งฉบับ ข้อ 3–4 ให้พิมพ์จังหวัด อำเภอ ตำบล และ อปท. เอง",
  ipcLabels: [[-3, "ไม่เห็นด้วยอย่างยิ่ง"], [-2, "ไม่เห็นด้วย"], [-1, "ค่อนข้างไม่เห็นด้วย"], [1, "ค่อนข้างเห็นด้วย"], [2, "เห็นด้วย"], [3, "เห็นด้วยอย่างยิ่ง"]],
  ipcHow: "ขอให้บอกก่อนว่าเห็นด้วยหรือไม่เห็นด้วย แล้วบอกว่าอย่างยิ่ง เห็นด้วย หรือค่อนข้าง ไม่มีตัวเลือกตรงกลาง",
  ipcScore: "sum3",                             // IPC: 3 items per dimension, −3..+3 each, sum −9..+9
  yReverse: ["Y3", "Y5", "Y6"],                 // policy-side statements; reversed when Y_Net is scored
};
const out = "/* Questionnaire v2.3 (advisor meeting 5 Dec 2569): 43 printed items. Generated by tools/build-v23.js from survey-data.js (v2.0). Do not edit by hand. */\n" +
  "window.SURVEY = " + JSON.stringify(S) + ";\n";
fs.writeFileSync(path.join(__dirname, "../assets/survey-data-v23.js"), out);
console.log("printed items:", parts.reduce((a, p) => a + p.items.length, 0));
