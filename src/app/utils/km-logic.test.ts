import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COURSE_SYLLABI,
  LEARNING_MEDIA_ITEMS,
  LESSON_PLAN_BOOK_S22107,
  NAV_CATEGORIES,
  S22107_LESSON_PLANS,
  SUPERVISION_ASSESSMENT_S22107,
} from '../data/km-data';
import {
  filterLearningMedia,
  filterSyllabiByCode,
  filterTimetableBySemester,
  findCategoryForSubpage,
  getLessonPlanByNo,
  getWeeklyTimetableMatrix,
  searchKmPortal,
  validateLessonPlanSchedule,
  validateSupervisionScores,
  validateSyllabusTotals,
} from './km-logic';
import { generateGoogleSitesHtml } from './google-sites-export';

test('syllabus score breakdown and hours match exact totals from PDFs', () => {
  assert.equal(COURSE_SYLLABI.length, 2);
  for (const syllabus of COURSE_SYLLABI) {
    const result = validateSyllabusTotals(syllabus);
    assert.ok(
      result.unitScoreSum === 100 || result.unitScoreSum + syllabus.scoreBreakdown.attitude === 100,
      `${syllabus.code} unit score sum (${result.unitScoreSum}) should reconcile to 100`,
    );
    assert.equal(result.breakdownSum, 100, `${syllabus.code} breakdown sum should be 100`);
    assert.equal(result.assessmentSum, 100, `${syllabus.code} assessment sum should be 100`);
    assert.equal(result.totalHoursSum, 20, `${syllabus.code} hours sum should be 20`);
    assert.equal(result.isValid, true);
  }
});

test('89-page lesson plan book contains 8 authentic plans and 29/30 supervision score', () => {
  assert.equal(S22107_LESSON_PLANS.length, 8);
  assert.equal(LESSON_PLAN_BOOK_S22107.pdfUrl, '/assets/aistudio/_22107_472163ee.pdf');
  assert.equal(getLessonPlanByNo(6)?.teachingModels[0].includes('4 MAT'), true);
  assert.equal(getLessonPlanByNo(1)?.worksheets.some((w) => w.includes('1.1')), true);

  const scheduleCheck = validateLessonPlanSchedule();
  assert.equal(scheduleCheck.totalHours, 20);
  assert.equal(scheduleCheck.totalScore, 90);
  assert.equal(scheduleCheck.isValid, true);

  const supervisionCheck = validateSupervisionScores();
  assert.equal(supervisionCheck.calculatedSum, 29);
  assert.equal(supervisionCheck.matchesRecord, true);
  assert.equal(SUPERVISION_ASSESSMENT_S22107.averageScore, 2.9);
  assert.equal(SUPERVISION_ASSESSMENT_S22107.qualityLevel, 'ดีมาก');
});

test('filterSyllabiByCode returns exact course or both courses', () => {
  assert.equal(filterSyllabiByCode('all').length, 2);
  const econ = filterSyllabiByCode('ส22107');
  assert.equal(econ.length, 1);
  assert.equal(econ[0].title, 'เศรษฐศาสตร์ 2');
  const religion = filterSyllabiByCode('ส23105');
  assert.equal(religion.length, 1);
  assert.equal(religion[0].title, 'ศาสนา ศีลธรรม จริยธรรม 6');
});

test('filterLearningMedia filters by course, media type, and real numbered worksheets', () => {
  assert.ok(LEARNING_MEDIA_ITEMS.length >= 8);
  const econDigital = filterLearningMedia('ส22107', 'แอปพลิเคชันและสื่อดิจิทัล');
  assert.equal(econDigital.length, 1);
  assert.match(econDigital[0].title, /5\.1–5\.3/);

  const rolePlay = filterLearningMedia('ส23105', 'กิจกรรมบทบาทสมมติ');
  assert.equal(rolePlay.length, 1);
  assert.match(rolePlay[0].title, /บทบาทสมมติ/);

  const keywordMatch = filterLearningMedia('all', 'all', '1.8');
  assert.equal(keywordMatch.length, 1);
  assert.equal(keywordMatch[0].courseCode, 'ส22107');
});

test('navigation categories cover all 15 subpages and map accurately', () => {
  assert.equal(NAV_CATEGORIES.length, 4);
  assert.equal(findCategoryForSubpage('home'), 'basic');
  assert.equal(findCategoryForSubpage('syllabus'), 'learning');
  assert.equal(findCategoryForSubpage('pa'), 'research');
  assert.equal(findCategoryForSubpage('student-works'), 'student');
});

test('timetable filter and weekly matrix distinguish semester 1 and semester 2', () => {
  const sem2 = filterTimetableBySemester('ภาคเรียนที่ 2');
  assert.ok(sem2.length >= 4);
  assert.ok(sem2.every((s) => s.semester === 'ภาคเรียนที่ 2'));

  const matrix2 = getWeeklyTimetableMatrix('ภาคเรียนที่ 2');
  assert.equal(matrix2.length, 3);
  assert.match(matrix2[0].mon, /ส22107/);
  assert.match(matrix2[2].fri, /PLC/);
});

test('searchKmPortal returns matching plans, worksheets, and duties', () => {
  const matResults = searchKmPortal('4 MAT');
  assert.ok(matResults.length >= 1);
  assert.ok(matResults.some((r) => r.subpageId === 'syllabus'));

  const dutyResults = searchKmPortal('301/25679');
  assert.ok(dutyResults.some((r) => r.subpageId === 'schedule'));
  assert.equal(searchKmPortal('   ').length, 0);
});

test('generateGoogleSitesHtml produces self-contained HTML with duties box and real syllabus content', () => {
  const fullHtml = generateGoogleSitesHtml('full');
  assert.match(fullHtml, /<!DOCTYPE html>/);
  assert.match(fullHtml, /Teacher KMS \| นางสาวพัชรา ทาเอื้อ - โรงเรียนนครสวรรค์/);
  assert.match(fullHtml, /kms-timetable-table/);
  assert.match(fullHtml, /kms-slot-badge/);
  assert.match(fullHtml, /พัชรา ทาเอื้อ/);
  assert.match(fullHtml, /ส22107/);
  assert.match(fullHtml, /ส23105/);
  assert.match(fullHtml, /ภาระงานที่ได้รับมอบหมาย/);
  assert.match(fullHtml, /โรงเรียนนครสวรรค์ ก้าวล้ำนำหน้าสู่สากล/);
  assert.match(fullHtml, /29\/30/);
  assert.match(fullHtml, /4 MAT/);
  assert.match(fullHtml, /#742B90/);
  assert.match(fullHtml, /#F6EFF9/);
  assert.match(fullHtml, /Sarabun/);
  assert.match(fullHtml, /Prompt/);

  const learningOnly = generateGoogleSitesHtml('learning');
  assert.match(learningOnly, /เศรษฐศาสตร์ 2/);
  assert.doesNotMatch(learningOnly, /id="km-research"/);
});
