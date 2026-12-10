import {
  CAR_RESEARCH_ITEMS,
  COURSE_SYLLABI,
  LEARNING_MEDIA_ITEMS,
  PLC_LOGBOOK_ITEMS,
  S22107_LESSON_PLANS,
  SCHOOL_FRAMEWORKS,
  STUDENT_ACTIVITIES,
  STUDENT_WORKS,
  SUPERVISION_ASSESSMENT_S22107,
  TEACHER_DUTIES,
  TEACHER_PROFILE,
} from '../data/km-data';
import { getWeeklyTimetableMatrix } from './km-logic';

export type ExportScope = 'full' | 'basic' | 'learning' | 'research' | 'student';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderMatrixCellHtml(value: string, isFriday = false): string {
  if (value === '-') {
    return '<td><span class="kms-slot-empty">-</span></td>';
  }
  const badgeClass = isFriday ? 'kms-slot-plc' : 'kms-slot-badge';
  return `<td><span class="${badgeClass}">${escapeHtml(value)}</span></td>`;
}

function buildWeeklyTimetableRowsHtml(semester: 'ภาคเรียนที่ 1' | 'ภาคเรียนที่ 2'): string {
  return getWeeklyTimetableMatrix(semester)
    .map(
      (r) => `
      <tr>
        <td class="kms-time-cell"><strong>${escapeHtml(r.timeSlot)}</strong><small>${escapeHtml(r.periodLabel)}</small></td>
        ${renderMatrixCellHtml(r.mon)}
        ${renderMatrixCellHtml(r.tue)}
        ${renderMatrixCellHtml(r.wed)}
        ${renderMatrixCellHtml(r.thu)}
        ${renderMatrixCellHtml(r.fri, true)}
      </tr>`,
    )
    .join('');
}

function buildBasicSectionHtml(): string {
  const sem2Rows = buildWeeklyTimetableRowsHtml('ภาคเรียนที่ 2');
  const sem1Rows = buildWeeklyTimetableRowsHtml('ภาคเรียนที่ 1');

  const dutiesList = TEACHER_DUTIES.map(
    (d) => `
      <li class="km-duty-item">
        <strong>${escapeHtml(d.roleTitle)}</strong>
        <div>${escapeHtml(d.details)}</div>
        <small>${escapeHtml(d.group)} · ${escapeHtml(d.semesterLabel)}</small>
      </li>`,
  ).join('');

  const contacts = TEACHER_PROFILE.communicationChannels
    .map(
      (c) => `
      <div class="km-card">
        <div class="km-meta">${escapeHtml(c.channel)}</div>
        <h3>${escapeHtml(c.detail)}</h3>
        <p>${escapeHtml(c.note)}</p>
      </div>`,
    )
    .join('');

  return `
  <section id="km-basic" class="km-section">
    <div class="km-hero-banner">
      <div class="km-hero-grid">
        <div class="km-avatar-card">
          <div class="km-avatar-ring">พ.ท.</div>
          <div class="km-avatar-dept">${escapeHtml(TEACHER_PROFILE.department)}</div>
          <div class="km-avatar-score">ตรวจแผนฯ ล่าสุด: <strong>${SUPERVISION_ASSESSMENT_S22107.totalScore}/${SUPERVISION_ASSESSMENT_S22107.maxTotalScore} (${escapeHtml(SUPERVISION_ASSESSMENT_S22107.qualityLevel)})</strong></div>
        </div>
        <div class="km-hero-center">
          <h2>${escapeHtml(TEACHER_PROFILE.fullName)}</h2>
          <div class="km-pill">${escapeHtml(TEACHER_PROFILE.position)} · ${escapeHtml(TEACHER_PROFILE.school)}</div>
          <div class="km-hero-dept">${escapeHtml(TEACHER_PROFILE.department)}</div>
          <div class="km-divider">◆ ◆ ◆</div>
          <p class="km-motto">“มุ่งมั่นพัฒนาผู้เรียน สร้างสรรค์การเรียนรู้ตลอดชีวิต · ${escapeHtml(TEACHER_PROFILE.teachingOrderRef)}”</p>
        </div>
        <div class="km-vision-card">
          <div class="km-vision-kicker">${escapeHtml(TEACHER_PROFILE.academicYearLabel)}</div>
          <div class="km-vision-quote">“${escapeHtml(TEACHER_PROFILE.vision)}”</div>
          <div class="km-vision-meta">รายวิชา ส22107 เศรษฐศาสตร์ 2 (ม.2) และ ส23105 ศาสนาฯ 6 (ม.3)</div>
          <div class="km-vision-ref">${escapeHtml(TEACHER_PROFILE.officialMemoRef)}</div>
        </div>
      </div>
    </div>

    <div class="km-split">
      <div class="kms-card">
        <div class="kms-card-header">ตารางการสอน ภาคเรียนที่ 2 ปีการศึกษา 2569</div>
        <div class="km-table-wrap">
          <table class="kms-timetable-table">
            <thead><tr><th class="kms-time-head">วัน / เวลา</th><th>จันทร์</th><th>อังคาร</th><th>พุธ</th><th>พฤหัสบดี</th><th>ศุกร์</th></tr></thead>
            <tbody>${sem2Rows}</tbody>
          </table>
        </div>
        <div class="kms-card-footer">
          <span>ส22107 เศรษฐศาสตร์ 2 (ม.2) · ส23105 ศาสนา ศีลธรรม จริยธรรม 6 (ม.3)</span>
          <strong>รวม 20 ชั่วโมง/รายวิชา</strong>
        </div>
      </div>

      <div class="kms-card">
        <div class="kms-card-header">ภาระงานที่ได้รับมอบหมาย</div>
        <div class="km-panel-body">
          <ul class="km-duty-list">${dutiesList}</ul>
        </div>
      </div>
    </div>

    <div class="kms-card" style="margin-bottom: 18px;">
      <div class="kms-card-header">ตารางการสอน ภาคเรียนที่ 1 ปีการศึกษา 2569</div>
      <div class="km-table-wrap">
        <table class="kms-timetable-table">
          <thead><tr><th class="kms-time-head">วัน / เวลา</th><th>จันทร์</th><th>อังคาร</th><th>พุธ</th><th>พฤหัสบดี</th><th>ศุกร์</th></tr></thead>
          <tbody>${sem1Rows}</tbody>
        </table>
      </div>
    </div>

    <h3>ช่องทางการติดต่อสื่อสาร</h3>
    <div class="km-grid">${contacts}</div>
  </section>`;
}

function buildLearningSectionHtml(): string {
  const lessonPlanRows = S22107_LESSON_PLANS.map(
    (p) => `
      <tr>
        <td class="num">แผนฯ ${p.planNo}</td>
        <td><strong>${escapeHtml(p.title)}</strong><br><small>${escapeHtml(p.teachingModels.join(' · '))} (${escapeHtml(p.pageRange)})</small></td>
        <td>${escapeHtml(p.indicatorCode)}</td>
        <td>${escapeHtml(p.worksheets.join(' / '))}</td>
        <td class="num">${p.hours}</td>
      </tr>`,
  ).join('');

  const coursesHtml = COURSE_SYLLABI.map((course) => {
    const unitRows = course.units
      .map(
        (u) => `
        <tr>
          <td>${escapeHtml(u.weekOrNo)}</td>
          <td><strong>${escapeHtml(u.title)}</strong><br><small>${escapeHtml(u.concepts.join(' / '))}</small></td>
          <td>${escapeHtml(u.indicators.join(', '))}</td>
          <td class="num">${u.hours}</td>
          <td class="num">${u.weightScore}</td>
        </tr>`,
      )
      .join('');

    return `
      <div class="km-course">
        <div class="km-meta">${escapeHtml(course.code)} · ${escapeHtml(course.gradeLevel)} · ${escapeHtml(course.credits)} · ${escapeHtml(course.semesterLabel)}</div>
        <h3>${escapeHtml(course.code)} รายวิชา ${escapeHtml(course.title)}</h3>
        <p><strong>ครูผู้สอน:</strong> ${escapeHtml(course.instructors.join(', '))}</p>
        <p>${escapeHtml(course.description)}</p>
        <div class="km-table-wrap">
          <table class="km-table">
            <thead><tr><th>ลำดับ/สัปดาห์</th><th>หน่วยการเรียนรู้/สาระสำคัญ</th><th>ตัวชี้วัด</th><th>ชม.</th><th>คะแนน</th></tr></thead>
            <tbody>${unitRows}</tbody>
          </table>
        </div>
        <p class="km-note">อัตราส่วนคะแนนระหว่างภาค : ปลายภาค = ${escapeHtml(course.scoreBreakdown.midtermPeriodRatio)} | K:P:A = ${escapeHtml(course.scoreBreakdown.kpaRatio)} | ${escapeHtml(course.missingWorkRule)}</p>
      </div>`;
  }).join('');

  const mediaRows = LEARNING_MEDIA_ITEMS.map(
    (m) => `
      <tr>
        <td>${escapeHtml(m.courseCode)}</td>
        <td><strong>${escapeHtml(m.title)}</strong><br><small>${escapeHtml(m.unitLabel)}</small></td>
        <td>${escapeHtml(m.mediaType)} (${escapeHtml(m.workType)})</td>
        <td>${escapeHtml(m.dueDate)}</td>
      </tr>`,
  ).join('');

  return `
  <section id="km-learning" class="km-section">
    <div class="km-kicker">หมวดที่ 2 · การจัดการเรียนรู้และหลักสูตร · ${escapeHtml(TEACHER_PROFILE.academicYearLabel)}</div>
    <h2>โครงการสอน แผนการจัดการเรียนรู้ (8 แผน · 89 หน้า) และสื่อการสอน</h2>
    <div class="km-card">
      <p><strong>แบบบันทึกการตรวจแผนการจัดการเรียนรู้ (${escapeHtml(SUPERVISION_ASSESSMENT_S22107.memoNumber)}):</strong> ผู้ตรวจ ${escapeHtml(SUPERVISION_ASSESSMENT_S22107.evaluatorName)} วันที่ ${escapeHtml(SUPERVISION_ASSESSMENT_S22107.evaluationDate)} — คะแนนรวม <strong>${SUPERVISION_ASSESSMENT_S22107.totalScore}/${SUPERVISION_ASSESSMENT_S22107.maxTotalScore} (เฉลี่ย ${SUPERVISION_ASSESSMENT_S22107.averageScore.toFixed(2)} · ระดับ${escapeHtml(SUPERVISION_ASSESSMENT_S22107.qualityLevel)})</strong> · ${escapeHtml(SUPERVISION_ASSESSMENT_S22107.approvalResult)}</p>
    </div>
    <h3>แผนการจัดการเรียนรู้รายหน่วย ส22107 (แผนที่ 1–8)</h3>
    <div class="km-table-wrap">
      <table class="km-table">
        <thead><tr><th>แผนที่</th><th>ชื่อแผน / รูปแบบการสอน</th><th>ตัวชี้วัด</th><th>ใบงานและสื่อประกอบ</th><th>ชม.</th></tr></thead>
        <tbody>${lessonPlanRows}</tbody>
      </table>
    </div>
    ${coursesHtml}
    <h3>สื่อการเรียนรู้และใบงานที่ 1.1–5.4</h3>
    <div class="km-table-wrap">
      <table class="km-table">
        <thead><tr><th>รหัสวิชา</th><th>รายการสื่อ / ใบงาน</th><th>ประเภท</th><th>กำหนดส่ง</th></tr></thead>
        <tbody>${mediaRows}</tbody>
      </table>
    </div>
  </section>`;
}

function buildResearchSectionHtml(): string {
  const carHtml = CAR_RESEARCH_ITEMS.map(
    (r) => `
      <div class="km-card">
        <div class="km-meta">${escapeHtml(r.courseCode)} · ${escapeHtml(r.academicYear)}</div>
        <h3>${escapeHtml(r.title)}</h3>
        <p>${escapeHtml(r.abstract)}</p>
        <p><strong>ผลลัพธ์:</strong> ${escapeHtml(r.findings)}</p>
      </div>`,
  ).join('');

  const plcRows = PLC_LOGBOOK_ITEMS.map(
    (p) => `
      <tr>
        <td class="num">ครั้งที่ ${p.sessionNo}</td>
        <td>${escapeHtml(p.dateLabel)}<br><strong>${escapeHtml(p.topic)}</strong></td>
        <td>${escapeHtml(p.problem)}</td>
        <td>${escapeHtml(p.solution)}</td>
        <td>${escapeHtml(p.outcome)}</td>
      </tr>`,
  ).join('');

  return `
  <section id="km-research" class="km-section">
    <div class="km-kicker">หมวดที่ 3 · วิจัยและการพัฒนาวิชาชีพ · ${escapeHtml(TEACHER_PROFILE.academicYearLabel)}</div>
    <h2>วิจัยในชั้นเรียน (CAR) · ข้อตกลง PA · ชุมชนแห่งการเรียนรู้ (PLC)</h2>
    <div class="km-grid">${carHtml}</div>
    <h3>บันทึกการประชุม PLC กลุ่มสาระฯ สังคมศึกษาฯ</h3>
    <div class="km-table-wrap">
      <table class="km-table">
        <thead><tr><th>ครั้งที่</th><th>วันเดือนปี / หัวข้อ</th><th>ประเด็นปัญหา</th><th>แนวทางแก้ไข</th><th>ผลลัพธ์</th></tr></thead>
        <tbody>${plcRows}</tbody>
      </table>
    </div>
  </section>`;
}

function buildStudentSectionHtml(): string {
  const workCards = STUDENT_WORKS.map(
    (w) => `
      <div class="km-card">
        <div class="km-meta">${escapeHtml(w.courseCode)} · ${escapeHtml(w.gradeLevel)} · งาน${escapeHtml(w.workType)} · ${escapeHtml(w.indicator)}</div>
        <h3>${escapeHtml(w.title)}</h3>
        <p>${escapeHtml(w.highlights)}</p>
      </div>`,
  ).join('');

  const activityCards = STUDENT_ACTIVITIES.map(
    (a) => `
      <div class="km-card">
        <div class="km-meta">${escapeHtml(a.academicYear)} · ${escapeHtml(a.relatedCourse)}</div>
        <h3>${escapeHtml(a.title)}</h3>
        <p>${escapeHtml(a.summary)}</p>
      </div>`,
  ).join('');

  return `
  <section id="km-student" class="km-section">
    <div class="km-kicker">หมวดที่ 4 · ผู้เรียนและกิจกรรมพัฒนาคุณภาพ · ${escapeHtml(SCHOOL_FRAMEWORKS.vision)}</div>
    <h2>ผลงานนักเรียน การดูแลช่วยเหลือ และกิจกรรมพัฒนาสมรรถนะ</h2>
    <div class="km-grid">${workCards}</div>
    <h3>กิจกรรมเสริมสร้างคุณลักษณะอันพึงประสงค์ 9 ประการและโรงเรียนมาตรฐานสากล</h3>
    <div class="km-grid">${activityCards}</div>
    <p class="km-note">คุณลักษณะอันพึงประสงค์ 9 ข้อ: ${escapeHtml(SCHOOL_FRAMEWORKS.desirableCharacteristics9.join(' · '))}</p>
  </section>`;
}

export function generateGoogleSitesHtml(scope: ExportScope): string {
  let bodyContent = '';
  let scopeTitle = 'ฉบับสมบูรณ์ (4 หมวดหลัก)';

  switch (scope) {
    case 'basic':
      bodyContent = buildBasicSectionHtml();
      scopeTitle = 'หมวดที่ 1 ข้อมูลพื้นฐาน ตารางสอน และภาระงาน';
      break;
    case 'learning':
      bodyContent = buildLearningSectionHtml();
      scopeTitle = 'หมวดที่ 2 การจัดการเรียนรู้และหลักสูตร';
      break;
    case 'research':
      bodyContent = buildResearchSectionHtml();
      scopeTitle = 'หมวดที่ 3 วิจัยและการพัฒนาวิชาชีพ';
      break;
    case 'student':
      bodyContent = buildStudentSectionHtml();
      scopeTitle = 'หมวดที่ 4 ผู้เรียนและกิจกรรมพัฒนาคุณภาพ';
      break;
    case 'full':
    default:
      bodyContent = [
        buildBasicSectionHtml(),
        buildLearningSectionHtml(),
        buildResearchSectionHtml(),
        buildStudentSectionHtml(),
      ].join('\n');
      break;
  }

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Teacher KMS | ${escapeHtml(TEACHER_PROFILE.fullName)} - ${escapeHtml(TEACHER_PROFILE.school)} (${escapeHtml(scopeTitle)})</title>
  <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@500;600;700&family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root { --bg: #F6EFF9; --card: #FFFFFF; --ink: #241333; --muted: #5B4B6B; --line: #E2CCE9; --accent: #742B90; --accent-dark: #551D6B; --accent2: #8F3EB0; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Sarabun', system-ui, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.65; }
    .km-masthead { background: linear-gradient(90deg, #551D6B, #742B90, #8F3EB0); color: #fff; padding: 14px 20px; }
    .km-masthead-inner { max-width: 1180px; margin: 0 auto; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
    .km-masthead h1 { font-family: 'Prompt', 'Sarabun', sans-serif; margin: 0; font-size: 20px; }
    .km-nav { background: #fff; border-bottom: 1px solid var(--line); padding: 10px 20px; }
    .km-nav-inner { max-width: 1180px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 8px; }
    .km-nav a { font-family: 'Prompt', 'Sarabun', sans-serif; color: var(--accent-dark); text-decoration: none; font-weight: 600; font-size: 13px; padding: 6px 14px; border-radius: 999px; background: #F6EFF9; border: 1px solid var(--line); }
    .km-wrap { max-width: 1180px; margin: 0 auto; padding: 24px 20px 56px; }
    .km-section { margin-bottom: 40px; }
    .km-hero-banner { background: linear-gradient(135deg, #EFE1F5, #FFFFFF 55%, #F6EFF9); border: 1px solid var(--line); border-radius: 18px; padding: 22px; margin-bottom: 20px; }
    .km-hero-grid { display: grid; grid-template-columns: 220px 1fr 250px; gap: 20px; align-items: center; }
    .km-avatar-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 16px; text-align: center; box-shadow: 0 2px 8px -2px rgba(116,43,144,0.08); }
    .km-avatar-ring { width: 84px; height: 84px; border-radius: 999px; border: 4px solid var(--accent); background: #F6EFF9; color: var(--accent); font-family: 'Prompt', 'Sarabun', sans-serif; font-size: 26px; font-weight: 700; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px; }
    .km-avatar-dept { font-size: 12px; color: var(--muted); }
    .km-avatar-score { font-size: 12px; color: var(--accent); margin-top: 4px; }
    .km-hero-center { text-align: center; }
    .km-hero-center h2 { font-size: 30px; margin: 0; color: var(--accent-dark); }
    .km-hero-dept { font-family: 'Prompt', 'Sarabun', sans-serif; font-size: 15px; font-weight: 600; color: var(--accent); margin-top: 4px; }
    .km-divider { color: var(--accent); letter-spacing: 6px; font-size: 11px; margin: 10px 0; }
    .km-vision-card { background: linear-gradient(135deg, #551D6B, #742B90, #8F3EB0); color: #fff; border-radius: 16px; padding: 16px; }
    .km-vision-kicker { font-size: 11px; opacity: 0.9; }
    .km-vision-quote { font-family: 'Prompt', 'Sarabun', sans-serif; font-size: 16px; font-weight: 600; margin: 6px 0; line-height: 1.4; }
    .km-vision-meta { font-size: 12px; opacity: 0.9; }
    .km-vision-ref { margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.2); font-size: 11px; opacity: 0.9; }
    .km-pill { display: inline-block; background: linear-gradient(90deg, #551D6B, #742B90); color: #fff; padding: 5px 18px; border-radius: 999px; font-size: 13px; font-weight: 600; margin: 8px 0; font-family: 'Prompt', 'Sarabun', sans-serif; }
    .km-split { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 18px; margin-bottom: 18px; }
    .kms-card { background: var(--card); border: 1px solid var(--line); border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px -2px rgba(116,43,144,0.08); }
    .kms-card-header { font-family: 'Prompt', 'Sarabun', sans-serif; background: linear-gradient(90deg, #551D6B, #742B90, #8F3EB0); color: #fff; font-weight: 600; padding: 10px 16px; font-size: 15px; }
    .kms-card-footer { background: #F6EFF9; border-top: 1px solid var(--line); padding: 9px 16px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--muted); }
    .kms-card-footer strong { color: var(--accent); }
    .km-panel-body { padding: 14px 16px; }
    .km-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    .kms-timetable-table { width: 100%; border-collapse: collapse; font-size: 13px; text-align: center; }
    .kms-timetable-table thead tr { background: #F6EFF9; border-bottom: 1px solid var(--line); color: var(--accent-dark); font-family: 'Prompt', 'Sarabun', sans-serif; font-weight: 600; }
    .kms-timetable-table th { padding: 10px 8px; white-space: nowrap; }
    .kms-timetable-table th.kms-time-head, .kms-timetable-table td.kms-time-cell { text-align: left; padding-left: 14px; white-space: nowrap; }
    .kms-timetable-table td { padding: 11px 8px; border-bottom: 1px solid #F6EFF9; vertical-align: middle; }
    .kms-timetable-table tbody tr:last-child td { border-bottom: none; }
    .kms-time-cell small { display: block; color: var(--muted); font-size: 11px; }
    .kms-slot-badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #F6EFF9; border: 1px solid var(--line); color: var(--accent); font-family: 'Prompt', 'Sarabun', sans-serif; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .kms-slot-plc { display: inline-block; padding: 4px 10px; border-radius: 999px; background: var(--accent-dark); color: #fff; font-family: 'Prompt', 'Sarabun', sans-serif; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .kms-slot-empty { color: #A996B8; font-weight: 500; }
    .km-duty-list { list-style: none; padding: 0; margin: 0; }
    .km-duty-item { padding: 9px 0; border-bottom: 1px solid #F6EFF9; font-size: 13px; }
    .km-duty-item:last-child { border-bottom: none; }
    .km-duty-item small { color: var(--accent); font-weight: 500; }
    .km-kicker { font-size: 12px; color: var(--accent); font-weight: 600; margin-bottom: 4px; }
    h2 { font-family: 'Prompt', 'Sarabun', sans-serif; font-size: 22px; margin: 4px 0 12px; color: var(--accent); }
    h3 { font-family: 'Prompt', 'Sarabun', sans-serif; font-size: 17px; margin: 16px 0 8px; color: var(--accent-dark); }
    .km-course, .km-card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 16px 18px; margin-bottom: 14px; }
    .km-motto { font-family: 'Prompt', 'Sarabun', sans-serif; color: var(--accent); font-weight: 600; font-size: 14px; }
    .km-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; }
    .km-meta { font-size: 12px; color: var(--accent); font-weight: 600; margin-bottom: 4px; }
    .km-table { width: 100%; border-collapse: collapse; background: var(--card); border: 1px solid var(--line); font-size: 13px; margin: 8px 0; }
    .km-table th, .km-table td { border: 1px solid var(--line); padding: 8px 10px; text-align: left; vertical-align: top; }
    .km-table th { background: #F6EFF9; color: var(--accent-dark); font-weight: 600; font-family: 'Prompt', 'Sarabun', sans-serif; }
    .km-table td.num { text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .km-note { font-size: 13px; color: var(--muted); }
    footer { background: linear-gradient(90deg, #551D6B, #742B90, #8F3EB0); color: #fff; padding: 20px; text-align: center; font-size: 13px; }
    @media (max-width: 900px) { .km-hero-grid { grid-template-columns: 1fr; } }
    @media (max-width: 640px) { .km-wrap { padding: 16px 12px 40px; } .km-masthead h1 { font-size: 17px; } .km-hero-center h2 { font-size: 24px; } }
  </style>
</head>
<body>
  <header class="km-masthead">
    <div class="km-masthead-inner">
      <div>
        <h1>Teacher KMS | ${escapeHtml(TEACHER_PROFILE.fullName)} - ${escapeHtml(TEACHER_PROFILE.school)}</h1>
        <div>${escapeHtml(TEACHER_PROFILE.department)} · ${escapeHtml(TEACHER_PROFILE.affiliation)}</div>
      </div>
      <div>${escapeHtml(TEACHER_PROFILE.academicYearLabel)}</div>
    </div>
  </header>
  ${
    scope === 'full'
      ? `<nav class="km-nav"><div class="km-nav-inner">
        <a href="#km-basic">1. ข้อมูลพื้นฐาน ตารางสอน และภาระงาน</a>
        <a href="#km-learning">2. การจัดการเรียนรู้และหลักสูตร</a>
        <a href="#km-research">3. วิจัยและพัฒนาวิชาชีพ</a>
        <a href="#km-student">4. ผู้เรียนและกิจกรรม</a>
      </div></nav>`
      : ''
  }
  <div class="km-wrap">
    ${bodyContent}
  </div>
  <footer>
    “พัฒนาตน พัฒนางาน สู่การพัฒนาผู้เรียน” · ${escapeHtml(TEACHER_PROFILE.fullName)} · ${escapeHtml(TEACHER_PROFILE.school)} · ${escapeHtml(TEACHER_PROFILE.email)}
  </footer>
</body>
</html>`;
}
