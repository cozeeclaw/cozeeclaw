// Health prototype: a made-up sample record and a pretend helper, so every screen and interaction works with no server.
// Nothing here is anyone's real record. Every name, clinic, number and date is invented; dates are set relative to today so it never goes stale.
// The page's script (app.js) asks /api/... for data exactly as the real app does; this file answers instead.
(() => {
'use strict';
const T0 = new Date(); T0.setHours(12, 0, 0, 0);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const at = (months, days = 0) => { const d = new Date(T0.getFullYear(), T0.getMonth() + months, 1); d.setDate(Math.min(T0.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()) + days); return iso(d); };
const TODAY = iso(T0);
let n = 100; const nid = p => p + (++n);

// ---------------------------------------------------------------- the sample record
const doctors = [
  { id: 'd1', name: 'Dr. Maya Ellison', role: 'Primary care', clinic: 'Riverbend Family Medicine', city: 'Portland, OR' },
  { id: 'd2', name: 'Dr. Theo Marsh', role: 'Dentist', clinic: 'Bright Day Dental', city: 'Portland, OR' },
  { id: 'd3', name: 'Dr. Priya Raman', role: 'Dermatologist', clinic: 'Northside Skin Clinic', city: 'Portland, OR' },
  { id: 'd4', name: 'Dr. Jonah Weiss', role: 'Primary care', clinic: 'Lakeview Health', city: 'Chicago, IL' },
  { id: 'd5', name: 'Dr. Ana Ruiz', role: 'Optometrist', clinic: 'Clearview Eye Care', city: 'Chicago, IL' },
];
const topics = [
  { id: 't1', name: 'Check-ups', hue: 'mint', art: 'sun', summary: 'Yearly visits, vaccines and the routine numbers that come with them. Everything has been normal so far.' },
  { id: 't2', name: 'Iron', hue: 'lav', art: 'drop', summary: 'Iron stores came back a little low a few months ago. A supplement brought them into range, and one more recheck is planned.' },
  { id: 't3', name: 'Teeth', hue: 'sky', art: 'tooth', summary: 'Cleanings every six months. One small spot on a back tooth is being watched.' },
  { id: 't4', name: 'Sleep', hue: 'pink', art: 'moon', summary: 'Waking in the night for about a month. Keeping a two-week sleep diary before deciding on a visit.' },
  { id: 't5', name: 'Skin', hue: 'peach', art: 'flower', summary: 'One full skin check, all clear. One mole was photographed to compare next time.' },
  { id: 't6', name: 'Eyes', hue: 'butter', art: 'star', summary: 'Mild short-sightedness. The last full exam was in Chicago, over two years ago.' },
];
const ev = (id, months, days, kind, title, topic, doctor, status, plain, doctor_words = '', extra = {}) =>
  ({ id, date: at(months, days), date_precision: 'day', kind, title, topic, doctor, status, plain, doctor_words, documents: [], added: TODAY, ...extra });
const events = [
  ev('e1', -5, 0, 'visit', 'Yearly check-up', 't1', 'd1', 'normal', 'Routine yearly visit. Blood pressure 114/72, weight steady. Nothing new to follow up.', 'Everything looks good. See you next year.'),
  ev('e2', -5, 2, 'result', 'Iron blood test', 't2', 'd1', 'watching', 'Ferritin (stored iron) was 18, a little under the lab range of 20 to 200. Haemoglobin and the other iron numbers were in range.', 'Your iron stores are slightly low. Try an iron supplement every other day and we will recheck in about three months.'),
  ev('e3', -4, 3, 'message', 'Question about the supplement', 't2', 'd1', 'info', 'You asked whether to take iron with food. Answer: with a little vitamin C, and away from coffee or tea.'),
  ev('e4', -2, -4, 'result', 'Iron recheck', 't2', 'd1', 'normal', 'Ferritin up to 31, back inside the normal range.', 'Nice improvement. Keep going for another three months, then we will check once more.'),
  ev('e5', -3, 0, 'visit', 'Dental cleaning', 't3', 'd2', 'normal', 'Routine cleaning and exam. Gums healthy.'),
  ev('e6', -3, 0, 'imaging', 'Dental X-rays', 't3', 'd2', 'watching', 'A small spot on a lower back tooth to keep an eye on. No filling needed for now.', 'Nothing to fix yet. We will look at it again at your next cleaning.'),
  ev('e7', -7, 5, 'visit', 'Full skin check', 't5', 'd3', 'normal', 'Head-to-toe skin check. Nothing concerning; one mole on the left shoulder photographed for comparison.'),
  ev('e8', -2, 0, 'vaccine', 'Flu shot', 't1', '', 'info', 'This season\'s flu vaccine, at a pharmacy.'),
  ev('e9', -26, 0, 'visit', 'Eye exam', 't6', 'd5', 'normal', 'Full eye exam. Prescription changed slightly: right eye from -1.25 to -1.50. Eye health normal.'),
  ev('e10', -18, 0, 'visit', 'Yearly check-up', 't1', 'd4', 'normal', 'Routine yearly visit in Chicago. Blood pressure 118/76.'),
  ev('e11', -18, 3, 'result', 'Cholesterol blood test', 't1', 'd4', 'normal', 'Total cholesterol 172, LDL 96, HDL 61. All in the healthy range.'),
  ev('e12', -30, 0, 'vaccine', 'Tetanus booster (Tdap)', 't1', 'd4', 'info', 'Tdap booster given at a check-up.', '', { date_precision: 'month' }),
  ev('e13', -1, 0, 'note', 'Waking up at night', 't4', '', 'info', 'Waking around 3am a few nights a week for the past month. Falling back asleep takes a while.'),
  ev('e14', 0, -18, 'message', 'Message about sleep', 't4', 'd1', 'needs-follow-up', 'Dr. Ellison suggested a two-week sleep diary, then a visit if it keeps happening.', 'Let\'s start with a simple sleep diary for two weeks and talk after that.'),
  ev('e15', -120, 0, 'procedure', 'Wisdom teeth removed', 't3', '', 'info', 'Mentioned in the dental history: all four wisdom teeth removed.', '', { date_precision: 'year', mentioned: true }),
];
// documents: each has page bodies, drawn as pretend paper (see pageSvg). Rows: a string is a line, [name, value, range] is a table row.
const documents = [];
const doc = (id, eid, title, pages) => { const e = events.find(x => x.id === eid); e.documents = [id];
  documents.push({ id, title, kind: e.kind, date: e.date, doctor: e.doctor, topic: e.topic, event: eid, pages: pages.map((_, i) => 'p' + (i + 1)), originals: [], body: pages }); };
doc('f1', 'e1', 'Visit summary: yearly check-up', [['VISIT SUMMARY', 'Reason for visit: annual wellness exam', '', ['Blood pressure', '114/72', ''], ['Heart rate', '68', ''], ['Weight', 'Stable', ''], '', 'Assessment: healthy adult, no concerns raised.', 'Plan: routine labs (iron panel). Return in 12 months.']]);
doc('f2', 'e2', 'Lab results: iron panel', [['LABORATORY REPORT', 'Panel: iron studies', '', ['Ferritin', '18 ng/mL  LOW', '20 - 200'], ['Iron', '64 ug/dL', '50 - 170'], ['Transferrin sat.', '21 %', '15 - 50'], ['Haemoglobin', '12.6 g/dL', '12.0 - 15.5'], '', 'Comment from Dr. Ellison:', 'Your iron stores are slightly low. Try an iron', 'supplement every other day; recheck in ~3 months.']]);
doc('f3', 'e4', 'Lab results: iron recheck', [['LABORATORY REPORT', 'Panel: ferritin', '', ['Ferritin', '31 ng/mL', '20 - 200'], '', 'Comment from Dr. Ellison:', 'Nice improvement. Keep going for another three', 'months, then we will check once more.']]);
doc('f4', 'e5', 'Dental visit notes', [['DENTAL VISIT', 'Procedure: prophylaxis (cleaning) and exam', '', ['Gums', 'Healthy', ''], ['Plaque', 'Light', ''], '', 'Next visit: 6 months.']]);
doc('f5', 'e6', 'Dental X-ray report', [['RADIOGRAPH REPORT', 'Bitewing X-rays, 4 films', '', 'Finding: small area of early enamel change,', 'lower left molar. Monitor; no treatment now.', '', 'Re-evaluate at next recall visit.']]);
doc('f6', 'e7', 'Skin check report', [['DERMATOLOGY VISIT', 'Full body skin examination', '', 'No suspicious lesions found.', 'One 4 mm even-coloured mole, left shoulder,', 'photographed for baseline comparison.'], ['PHOTO LOG', 'Baseline image: left shoulder', '', 'Compare at next skin check or sooner', 'if it changes in size, shape or colour.']]);
doc('f7', 'e9', 'Eye exam and prescription', [['EYE EXAMINATION', 'Comprehensive exam', '', ['Right eye', '-1.50', 'was -1.25'], ['Left eye', '-1.25', 'unchanged'], ['Eye pressure', 'Normal', ''], '', 'Recommend a full exam every 1 - 2 years.']]);
doc('f8', 'e10', 'Visit summary: yearly check-up', [['VISIT SUMMARY', 'Reason for visit: annual physical', '', ['Blood pressure', '118/76', ''], ['Heart rate', '72', ''], '', 'Plan: lipid panel. Return in 12 months.']]);
doc('f9', 'e11', 'Lab results: cholesterol', [['LABORATORY REPORT', 'Panel: lipid panel (fasting)', '', ['Total cholesterol', '172 mg/dL', '< 200'], ['LDL', '96 mg/dL', '< 100'], ['HDL', '61 mg/dL', '> 50'], ['Triglycerides', '78 mg/dL', '< 150']]]);
doc('f10', 'e14', 'Portal message: sleep', [['PATIENT PORTAL MESSAGE', 'Subject: waking up at night', '', 'Let\'s start with a simple sleep diary for two', 'weeks: bedtime, wake-ups, caffeine, screens.', 'Send it over after that and we can talk', 'about next steps.']]);

const followups = [
  { id: 'u1', title: 'Finish the sleep diary', detail: 'Two weeks of bedtimes and wake-ups, then send it to Dr. Ellison.', kind: 'dated', due: at(0, 10), done: false, topic: 't4' },
  { id: 'u2', title: 'Iron recheck', detail: 'Ferritin blood test, about three months after the last one.', kind: 'dated', due: at(1, 2), done: false, topic: 't2' },
  { id: 'u3', title: 'Dental cleaning', detail: 'Six-month recall. They will look at the spot on the X-ray again.', kind: 'dated', due: at(3, 0), done: false, topic: 't3' },
  { id: 'u4', title: 'Book an eye exam', detail: 'Last full exam was over two years ago.', kind: 'dated', due: at(-1, 0), done: false, topic: 't6' },
  { id: 'u5', title: 'Yearly check-up', detail: '', kind: 'dated', due: at(7, 0), done: false, topic: 't1' },
  { id: 'u6', title: 'If the shoulder mole changes', detail: 'Changes in size, shape or colour: book a visit sooner.', kind: 'conditional', due: '', done: false, topic: 't5' },
  { id: 'u7', title: 'Ask about a sleep study', detail: 'Only if the diary shows it keeps happening.', kind: 'someday', due: '', done: false, topic: 't4' },
];
const insights = { made: TODAY, items: [
  { kind: 'good', title: 'Iron is back in range', text: 'Ferritin went from 18 to 31 between your two tests, after starting the supplement.', topic: 't2', events: ['e4', 'e2'] },
  { kind: 'pattern', title: 'Sleep came up twice this month', text: 'You noted waking at night, and Dr. Ellison asked for a sleep diary. The diary is due soon.', topic: 't4', events: ['e14', 'e13'] },
  { kind: 'gap', title: 'No eye doctor in Portland yet', text: 'Your last full eye exam was in Chicago, over two years ago.', topic: 't6', events: ['e9'] },
  { kind: 'ask', title: 'Worth asking at the recheck', text: 'Whether to keep taking iron once your levels are steady.', topic: 't2', events: ['e4'] },
] };
const born = new Date(T0.getFullYear() - 32, 2, 14);
const profile = { born: iso(born), city: 'Portland, OR' };
const m = (eid, extra = {}) => ({ last: events.find(e => e.id === eid).date, events: [eid], doctor_due: '', doctor_says: '', followup: '', ...extra });
const ahead = { made: TODAY, manual: {},
  who: { primary: ['d1', 'd4'], gyn: [], dentist: ['d2'], eye: ['d5'] },
  match: { checkup: m('e1'), bp: m('e1'), cholesterol: m('e11'), flu: m('e8'), tetanus: m('e12'), skin: m('e7'), eye: m('e9'),
           dental: m('e5', { doctor_due: at(3, 0), doctor_says: 'Next cleaning in six months.', followup: 'u3' }) } };
const GUIDE = [{"key": "checkup", "name": "Routine check-up", "icon": "clip", "who": "primary", "kind": "repeat", "every": [[18, 12]], "rule": "Most people go about once a year. There is no formal rule; your doctor may suggest less often.", "source": "common practice"}, {"key": "cervical", "name": "Cervical screening", "icon": "flask", "who": "gyn", "kind": "repeat", "every": [[21, 36]], "to": 65, "rule": "A Pap test every 3 years from 21 to 65. From 30, every 5 years is also an option if it includes an HPV test.", "source": "US Preventive Services Task Force"}, {"key": "dental", "name": "Dental check-up and cleaning", "icon": "look", "who": "dentist", "kind": "repeat", "every": [[18, 6]], "rule": "Commonly every 6 months. Your dentist sets the interval that suits you.", "source": "common dental practice"}, {"key": "eye", "name": "Eye exam", "icon": "eye", "who": "eye", "kind": "repeat", "every": [[18, 24]], "rule": "At least every 2 years for adults under 65.", "source": "American Optometric Association"}, {"key": "bp", "name": "Blood pressure check", "icon": "scan", "who": "primary", "kind": "repeat", "every": [[18, 36], [40, 12]], "rule": "Every 3 to 5 years under 40 if it has been normal, then every year from 40. Usually done at a check-up.", "source": "US Preventive Services Task Force"}, {"key": "cholesterol", "name": "Cholesterol blood test", "icon": "flask", "who": "primary", "kind": "repeat", "every": [[20, 60]], "rule": "Every 4 to 6 years for adults at ordinary risk.", "source": "American Heart Association"}, {"key": "flu", "name": "Flu shot", "icon": "shield", "who": "", "kind": "flu", "every": [[18, 12]], "rule": "Once every year, ideally in September or October.", "source": "CDC"}, {"key": "tetanus", "name": "Tetanus booster", "icon": "shield", "who": "", "kind": "repeat", "every": [[18, 120]], "rule": "A booster (Td or Tdap) every 10 years.", "source": "CDC"}, {"key": "covid", "name": "Covid vaccine", "icon": "shield", "who": "", "kind": "ask", "rule": "The advice is updated each year. Ask your doctor or pharmacist what applies to you this season.", "source": "CDC"}, {"key": "hpvvax", "name": "HPV vaccine", "icon": "shield", "who": "", "kind": "ask", "rule": "Recommended for everyone through age 26. From 27 to 45 it is a decision to make together with your doctor.", "source": "CDC"}, {"key": "skin", "name": "Skin check", "icon": "look", "who": "primary", "kind": "ask", "rule": "There is no general schedule. Worth raising at a check-up, especially with many moles or a family history of skin cancer.", "source": "US Preventive Services Task Force"}, {"key": "hepc", "name": "Hepatitis C test", "icon": "flask", "who": "primary", "kind": "once", "every": [[18, 0]], "to": 79, "rule": "One blood test at some point in adulthood.", "source": "US Preventive Services Task Force"}, {"key": "hiv", "name": "HIV test", "icon": "flask", "who": "primary", "kind": "once", "every": [[15, 0]], "to": 65, "rule": "At least one test at some point between 15 and 65.", "source": "US Preventive Services Task Force"}, {"key": "breast", "name": "Breast screening", "icon": "scan", "who": "primary", "kind": "repeat", "every": [[40, 24]], "to": 74, "rule": "A mammogram every 2 years from 40 to 74.", "source": "US Preventive Services Task Force"}, {"key": "colorectal", "name": "Colorectal screening", "icon": "look", "who": "primary", "kind": "repeat", "every": [[45, 120]], "to": 75, "rule": "Starts at 45. There are several kinds of test with different schedules, so the plan is made with your doctor.", "source": "US Preventive Services Task Force"}];

const chat = { msgs: [], state: 'idle', partial: '' };
let thinking = 'idle';          // "Worth knowing" and "Staying ahead" refresh
const inbox = [];

// ---------------------------------------------------------------- pretend paper for document pages
const X = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const longDate = s => { const d = new Date(s + 'T12:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
function pageSvg(title, clinic, doctor, date, rows, pageNo, pages) {
  let y = 300, body = '';
  const [head, sub, ...rest] = rows;
  body += `<text x="70" y="${y}" font-size="26" font-weight="700" fill="#22303C" letter-spacing="1">${X(head)}</text>`; y += 38;
  body += `<text x="70" y="${y}" font-size="19" fill="#55626E">${X(sub)}</text>`; y += 30;
  for (const r of rest) {
    if (Array.isArray(r)) { body += `<rect x="70" y="${y - 4}" width="710" height="44" fill="#F3F6F8"/><text x="90" y="${y + 24}" font-size="19" fill="#22303C">${X(r[0])}</text><text x="420" y="${y + 24}" font-size="19" font-weight="700" fill="${/LOW|HIGH/.test(r[1]) ? '#B4442E' : '#22303C'}">${X(r[1])}</text><text x="620" y="${y + 24}" font-size="17" fill="#7A8692">${X(r[2])}</text>`; y += 50; }
    else if (!r) y += 22;
    else { body += `<text x="70" y="${y + 24}" font-size="19" fill="#33404C">${X(r)}</text>`; y += 34; }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="850" height="1100" viewBox="0 0 850 1100" font-family="Helvetica, Arial, sans-serif">
<rect width="850" height="1100" fill="#fff"/><rect width="850" height="120" fill="#EAF1F4"/>
<text x="70" y="62" font-size="28" font-weight="700" fill="#1F4F6B">${X(clinic)}</text><text x="70" y="94" font-size="17" fill="#55707F">${X(doctor || 'Pharmacy record')}</text>
<text x="780" y="62" font-size="15" font-weight="700" fill="#B4442E" text-anchor="end">SAMPLE · MADE-UP RECORD</text>
<text x="70" y="180" font-size="17" fill="#55626E">Patient: Sam Sample</text><text x="70" y="208" font-size="17" fill="#55626E">Date: ${X(longDate(date))}</text>
<text x="780" y="180" font-size="17" fill="#55626E" text-anchor="end">${X(title)}</text>
<line x1="70" y1="240" x2="780" y2="240" stroke="#DDE3E8" stroke-width="2"/>${body}
<text x="425" y="760" font-size="120" font-weight="700" fill="#000" opacity=".04" text-anchor="middle" transform="rotate(-28 425 700)">SAMPLE</text>
<text x="70" y="1050" font-size="14" fill="#9AA5AF">Made up for a prototype. Not a real person, clinic or result.</text><text x="780" y="1050" font-size="14" fill="#9AA5AF" text-anchor="end">Page ${pageNo} of ${pages}</text></svg>`;
}
const svgUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
window.pageSrc = (id, p) => {
  const i = Math.max(0, parseInt(String(p).replace(/\D/g, ''), 10) - 1 || 0);
  const d = documents.find(x => x.id === id);
  if (d) { const dr = doctors.find(x => x.id === d.doctor) || {}; return svgUrl(pageSvg(d.title, dr.clinic || 'Neighbourhood Pharmacy', dr.name, d.date, d.body[i] || d.body[0], i + 1, d.body.length)); }
  const item = inbox.find(x => x.id === id), e = item && item.proposal && item.proposal.events.find(x => x.pages.includes(p));
  const body = (e && DROP_PAGES[p]) || DROP_PAGES.p1;
  return svgUrl(pageSvg(e ? e.title : 'Document', 'Riverbend Family Medicine', 'Dr. Maya Ellison', e ? e.date : TODAY, body, 1, 1));
};

// ---------------------------------------------------------------- what "reading" a dropped file finds (always the same sample)
const DROP_PAGES = {
  p1: ['LABORATORY REPORT', 'Panel: vitamin D, 25-hydroxy', '', ['Vitamin D', '24 ng/mL  LOW', '30 - 100'], '', 'Comment from Dr. Ellison:', 'A bit low. Take 1,000 IU daily and we can', 'recheck at your next check-up.'],
  p2: ['VISIT NOTE', 'Follow-up: sleep', '', 'Reviewed the two-week sleep diary together.', 'Suggested: no screens in the hour before bed,', 'the same wake-up time every day.', '', 'Follow up in 4 - 6 weeks.'],
};
const sampleProposal = () => ({
  events: [
    { keep: true, title: 'Vitamin D blood test', date: at(0, -6), date_precision: 'day', kind: 'result', plain: 'Vitamin D was 24, a little under the lab range of 30 to 100.', doctor_words: 'A bit low. Take 1,000 IU daily and we can recheck at your next check-up.', doctor: 'Dr. Maya Ellison', status: 'watching', topic: 'Check-ups', pages: ['p1'], unsure: '' },
    { keep: true, title: 'Sleep follow-up visit', date: at(0, -6), date_precision: 'day', kind: 'visit', plain: 'Went through the sleep diary. Suggested no screens in the hour before bed and the same wake-up time every day.', doctor_words: '', doctor: 'Dr. Maya Ellison', status: 'info', topic: 'Sleep', pages: ['p2'], unsure: 'The note says "follow up in 4 to 6 weeks" but not who books it, so I added it as a follow-up for you.' },
  ],
  followups: [{ title: 'Sleep check-in with Dr. Ellison', detail: 'Four to six weeks after the last visit.', kind: 'dated', due: at(1, 10), event: 1 }],
  mentions: [{ title: 'Chickenpox as a child', date: '', plain: 'It is listed in the history section.', keep: false }],
});
function readSoon(item) {
  item.status = 'reading'; item.proposal = null;
  setTimeout(() => { item.status = 'ready'; item.proposal = sampleProposal(); }, 3200);
}
function fileIt(id, prop) {
  const item = inbox.find(x => x.id === id); if (!item) return;
  const made = [];
  prop.events.forEach((e, i) => {
    if (!e.keep) { made.push(null); return; }
    let t = topics.find(x => x.name.toLowerCase() === String(e.topic || '').trim().toLowerCase());
    if (!t && e.topic) { t = { id: nid('t'), name: e.topic.trim(), hue: ['pink', 'lav', 'butter', 'sky', 'mint', 'peach'][topics.length % 6], art: 'leaf', summary: '' }; topics.push(t); }
    let dr = doctors.find(x => x.name.toLowerCase() === String(e.doctor || '').trim().toLowerCase());
    if (!dr && e.doctor) { dr = { id: nid('d'), name: e.doctor.trim(), role: 'Doctor', clinic: '', city: profile.city }; doctors.push(dr); }
    const eid = nid('e'), did = nid('f');
    const body = (e.pages || []).map(p => DROP_PAGES[p] || DROP_PAGES.p1);
    documents.push({ id: did, title: e.title, kind: e.kind, date: e.date, doctor: dr ? dr.id : '', topic: t ? t.id : '', event: eid, pages: body.map((_, k) => 'p' + (k + 1)), originals: [], body });
    events.push({ id: eid, title: e.title, date: e.date || TODAY, date_precision: e.date_precision || 'day', kind: e.kind, plain: e.plain, doctor_words: e.doctor_words, status: e.status || 'info', topic: t ? t.id : '', doctor: dr ? dr.id : '', documents: [did], added: TODAY });
    made.push({ eid, topic: t ? t.id : '' });
  });
  for (const f of prop.followups || []) { const src = made[f.event]; if (f.event != null && !src) continue;
    followups.push({ id: nid('u'), title: f.title, detail: f.detail || '', kind: f.kind || 'dated', due: f.due || '', done: false, topic: src ? src.topic : '' }); }
  for (const x of prop.mentions || []) if (x.keep) events.push({ id: nid('e'), title: x.title, date: x.date || at(-240, 0), date_precision: 'year', kind: 'other', plain: x.plain || '', doctor_words: '', status: 'info', topic: '', doctor: '', documents: [], added: TODAY, mentioned: true });
  inbox.splice(inbox.indexOf(item), 1);
}

// ---------------------------------------------------------------- chat: canned answers that cite the sample events
let wantsNote = false;
function answer(q) {
  const t = q.toLowerCase();
  if (wantsNote) {
    wantsNote = false;
    const id = nid('e');
    events.push({ id, title: q.length > 48 ? q.slice(0, 46).trim() + '…' : q, date: TODAY, date_precision: 'day', kind: 'note', plain: q, doctor_words: '', status: 'info', topic: '', doctor: '', documents: [], added: TODAY });
    return `Saved as a note on your timeline for today. You can find it under Timeline, then Your notes. [[e:${id}]]`;
  }
  if (/symptom|note|remember|write down/.test(t)) { wantsNote = true; return 'Of course. What did you notice, and since when? I\'ll save it as a note on your timeline.'; }
  if (/follow|coming up|to do|next/.test(t)) return 'Here\'s what\'s coming up:\n\n• Your sleep diary wraps up in about 10 days.\n• The iron recheck is next month with Dr. Ellison.\n• Your eye exam is overdue. The last one was in Chicago, so you\'ll need an eye doctor in Portland. [[e:e14]] [[e:e4]] [[e:e9]]';
  if (/summar|year|overview/.test(t)) return 'Over the past year: a normal yearly check-up, iron that was a little low and is now back in range, a cleaning and X-rays with one small spot being watched, a clear skin check, and a flu shot.\n\nThe newest thing is sleep: you noted waking at night and Dr. Ellison asked for a sleep diary. [[e:e1]] [[e:e4]] [[e:e6]] [[e:e7]] [[e:e14]]';
  if (/iron|ferritin|supplement|anaemi|anemi/.test(t)) return 'Your ferritin (stored iron) was 18 in the first test, a little under the lab range of 20 to 200. The recheck two months ago came back at 31, back in range. Dr. Ellison said to keep going for another three months and test once more. [[e:e2]] [[e:e4]]';
  if (/teeth|tooth|dent|x-ray|xray/.test(t)) return 'Your last cleaning was three months ago with Dr. Marsh, and your gums were healthy. The X-rays showed a small spot on a lower back tooth: no filling for now, they\'ll look again at your next cleaning. [[e:e5]] [[e:e6]]';
  if (/eye|glasses|vision|optom/.test(t)) return 'Your last full eye exam was over two years ago with Dr. Ruiz in Chicago. Your right eye went from -1.25 to -1.50. There\'s no eye doctor on file in Portland yet. [[e:e9]]';
  if (/sleep|tired|night|insomnia/.test(t)) return 'About a month ago you noted waking around 3am a few nights a week. Dr. Ellison suggested a two-week sleep diary first, then a visit if it keeps happening. The diary is due in about 10 days. [[e:e13]] [[e:e14]]';
  if (/skin|mole|derm/.test(t)) return 'Your skin check with Dr. Raman found nothing concerning. One mole on your left shoulder was photographed so it can be compared next time. [[e:e7]]';
  if (/cholesterol|blood pressure|\bbp\b|heart/.test(t)) return 'Your last cholesterol test (in Chicago) was all in range: total 172, LDL 96, HDL 61. Blood pressure at your latest check-up was 114/72. [[e:e11]] [[e:e1]]';
  if (/what can you|help|how does/.test(t)) return 'I can answer questions about anything in your records, find a document, explain a result in plain words, or save a note for you.\n\nTry "When was my last eye exam?" or "How is my iron?"';
  return 'I couldn\'t find that in this record. It\'s a made-up sample, so try asking about your iron, sleep, teeth, eyes, or what to follow up on.';
}
const plainOf = s => s.replace(/\s*\[\[e:[a-z0-9]+\]\]/gi, '');
function reply(q) {
  chat.msgs.push({ role: 'user', text: q, at: Date.now() / 1000 });
  chat.state = 'working'; chat.partial = '';
  const full = answer(q), words = plainOf(full).split(' ');
  let i = 0;
  const step = () => {
    i = Math.min(words.length, i + 6); chat.partial = words.slice(0, i).join(' ');
    if (i < words.length) setTimeout(step, 220);
    else { chat.msgs.push({ role: 'claude', text: full, at: Date.now() / 1000 }); chat.state = 'idle'; chat.partial = ''; }
  };
  setTimeout(step, 900);
}

// ---------------------------------------------------------------- the pretend helper: answers the page's /api/ calls
const state = () => JSON.parse(JSON.stringify({ documents, events, followups, topics, doctors, inbox,
  chat: { msgs: chat.msgs.slice(-60), state: chat.state, partial: chat.partial }, today: TODAY,
  insights: { ...insights, state: thinking }, profile, ahead: { ...ahead, state: thinking }, guide: GUIDE }));
const ok = o => new Response(JSON.stringify(o || { ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
const realFetch = window.fetch.bind(window);
window.fetch = async (url, opts = {}) => {
  const u = new URL(String(url), location.href);
  if (!u.pathname.startsWith('/api/')) return realFetch(url, opts);
  let b = {}; if (typeof opts.body === 'string') try { b = JSON.parse(opts.body); } catch (e) {}
  const p = u.pathname.split('/').filter(Boolean);           // ['api', ...]
  await new Promise(r => setTimeout(r, 120));                // a little realistic delay
  if (p[1] === 'state') return ok(state());
  if (p[1] === 'upload') {
    const id = u.searchParams.get('batch'), name = u.searchParams.get('name') || 'file';
    let item = inbox.find(x => x.id === id); if (!item) { item = { id, files: [], status: 'uploading', proposal: null }; inbox.unshift(item); }
    item.files.push({ name }); return ok();
  }
  if (p[1] === 'paste') { const item = { id: nid('b'), files: [], status: 'reading', proposal: null }; inbox.unshift(item); readSoon(item); return ok(); }
  if (p[1] === 'inbox') {
    const item = inbox.find(x => x.id === p[2]);
    if (p[3] === 'read' && item) readSoon(item);
    else if (p[3] === 'file') fileIt(p[2], b.proposal || (item && item.proposal) || { events: [] });
    else if (p[3] === 'discard' && item) inbox.splice(inbox.indexOf(item), 1);
    return ok();
  }
  if (p[1] === 'followup') { const f = followups.find(x => x.id === p[2]); if (f) f.done = !!b.done; return ok(); }
  if (p[1] === 'ahead') { const k = p[2], cur = ahead.manual[k] || {}; if ('last' in b) cur.last = b.last; if ('hide' in b) cur.hide = !!b.hide; ahead.manual[k] = cur; return ok(); }
  if (p[1] === 'profile') { Object.assign(profile, b); return ok(); }
  if (p[1] === 'insights') { thinking = 'working'; setTimeout(() => { thinking = 'idle'; insights.made = TODAY; }, 2200); return ok(); }
  if (p[1] === 'chat' && p[2] === 'clear') { chat.msgs = []; wantsNote = false; return ok(); }
  if (p[1] === 'chat') { if (b.text) reply(String(b.text)); return ok(); }
  return ok();
};
})();
