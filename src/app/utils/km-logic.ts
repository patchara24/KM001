import {
  CAR_RESEARCH_ITEMS,
  COURSE_SYLLABI,
  CourseSyllabus,
  LEARNING_MEDIA_ITEMS,
  LearningMediaItem,
  LessonPlanUnit,
  NAV_CATEGORIES,
  NavCategory,
  CategoryId,
  SubpageId,
  S22107_LESSON_PLANS,
  S22107_LESSON_PLAN_SCHEDULE,
  SUPERVISION_ASSESSMENT_S22107,
  TEACHER_DUTIES,
  TIMETABLE_SLOTS,
  TimetableSlot,
} from '../data/km-data';

export type CourseFilter = 'all' | 'ส22107' | 'ส23105';
export type MediaTypeFilter =
  | 'all'
  | 'ใบงาน / ใบกิจกรรม'
  | 'แอปพลิเคชันและสื่อดิจิทัล'
  | 'แบบทดสอบ / แบบประเมิน'
  | 'กิจกรรมบทบาทสมมติ';

export interface SyllabusValidationResult {
  courseCode: string;
  unitScoreSum: number;
  breakdownSum: number;
  assessmentSum: number;
  totalHoursSum: number;
  isValid: boolean;
}

export interface GlobalSearchResult {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  subpageId: SubpageId;
}

export interface TimetableMatrixRow {
  timeSlot: string;
  periodLabel: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
  fri: string;
}

export function getCategoryById(id: CategoryId): NavCategory {
  return NAV_CATEGORIES.find((c) => c.id === id) ?? NAV_CATEGORIES[0];
}

export function findCategoryForSubpage(subpageId: SubpageId): CategoryId {
  for (const cat of NAV_CATEGORIES) {
    if (cat.subpages.some((s) => s.id === subpageId)) {
      return cat.id;
    }
  }
  return 'basic';
}

export function filterSyllabiByCode(code: CourseFilter): CourseSyllabus[] {
  if (code === 'all') {
    return COURSE_SYLLABI;
  }
  return COURSE_SYLLABI.filter((s) => s.code === code);
}

export function filterLearningMedia(
  courseFilter: CourseFilter,
  typeFilter: MediaTypeFilter,
  query = '',
): LearningMediaItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return LEARNING_MEDIA_ITEMS.filter((item) => {
    const matchesCourse = courseFilter === 'all' || item.courseCode === courseFilter;
    const matchesType = typeFilter === 'all' || item.mediaType === typeFilter;
    const matchesQuery =
      normalizedQuery.length === 0 ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.unitLabel.toLowerCase().includes(normalizedQuery) ||
      item.indicator.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery);
    return matchesCourse && matchesType && matchesQuery;
  });
}

export function filterTimetableBySemester(semester: 'ทั้งหมด' | 'ภาคเรียนที่ 1' | 'ภาคเรียนที่ 2'): TimetableSlot[] {
  if (semester === 'ทั้งหมด') {
    return TIMETABLE_SLOTS;
  }
  return TIMETABLE_SLOTS.filter((slot) => slot.semester === semester);
}

export function getWeeklyTimetableMatrix(semester: 'ภาคเรียนที่ 1' | 'ภาคเรียนที่ 2'): TimetableMatrixRow[] {
  if (semester === 'ภาคเรียนที่ 1') {
    return [
      {
        timeSlot: '08:30 – 10:20 น.',
        periodLabel: 'คาบเช้า',
        mon: 'ส22101 (ม.2)',
        tue: 'ส23101 (ม.3)',
        wed: 'ส22101 (ม.2)',
        thu: 'ส23101 (ม.3)',
        fri: '-',
      },
      {
        timeSlot: '10:20 – 12:00 น.',
        periodLabel: 'คาบสาย',
        mon: '-',
        tue: 'ส22101 (ม.2)',
        wed: '-',
        thu: 'ส22101 (ม.2)',
        fri: 'ดูแลผู้เรียน',
      },
      {
        timeSlot: '13:00 – 15:30 น.',
        periodLabel: 'คาบบ่าย',
        mon: '-',
        tue: '-',
        wed: 'กิจกรรมพัฒนาฯ',
        thu: '-',
        fri: 'PLC กลุ่มสาระฯ',
      },
    ];
  }

  return [
    {
      timeSlot: '09:20 – 11:00 น.',
      periodLabel: 'คาบ 2–3',
      mon: 'ส22107 (ม.2)',
      tue: '-',
      wed: '-',
      thu: 'ส23105 (ม.3)',
      fri: '-',
    },
    {
      timeSlot: '11:10 – 12:00 น.',
      periodLabel: 'คาบ 4',
      mon: '-',
      tue: 'ส23105 (ม.3)',
      wed: '-',
      thu: '-',
      fri: '-',
    },
    {
      timeSlot: '13:50 – 15:30 น.',
      periodLabel: 'คาบ 6–7',
      mon: '-',
      tue: '-',
      wed: 'ส22107 (ม.2)',
      thu: '-',
      fri: 'PLC กลุ่มสาระฯ',
    },
  ];
}

export function searchKmPortal(query: string): GlobalSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [];
  }

  const results: GlobalSearchResult[] = [];

  for (const plan of S22107_LESSON_PLANS) {
    const haystack = `${plan.title} ${plan.indicatorCode} ${plan.worksheets.join(' ')} ${plan.teachingModels.join(' ')}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: `plan-${plan.planNo}`,
        categoryLabel: 'แผนการจัดการเรียนรู้ ส22107',
        title: `${plan.unitLabel}: ${plan.title}`,
        subtitle: `${plan.indicatorCode} · ${plan.worksheets.join(', ')}`,
        subpageId: 'syllabus',
      });
    }
  }

  for (const duty of TEACHER_DUTIES) {
    const haystack = `${duty.group} ${duty.roleTitle} ${duty.details}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: `duty-${duty.group}`,
        categoryLabel: 'ภาระงานที่ได้รับมอบหมาย',
        title: duty.roleTitle,
        subtitle: `${duty.group} · ${duty.semesterLabel}`,
        subpageId: 'schedule',
      });
    }
  }

  for (const media of LEARNING_MEDIA_ITEMS) {
    const haystack = `${media.title} ${media.unitLabel} ${media.indicator} ${media.description}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: `media-${media.id}`,
        categoryLabel: 'สื่อการเรียนรู้และใบงาน',
        title: media.title,
        subtitle: `${media.courseCode} · ${media.unitLabel}`,
        subpageId: 'media',
      });
    }
  }

  for (const car of CAR_RESEARCH_ITEMS) {
    const haystack = `${car.title} ${car.indicators} ${car.abstract}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: `car-${car.id}`,
        categoryLabel: 'วิจัยในชั้นเรียน (CAR)',
        title: car.title,
        subtitle: `${car.courseCode} · ${car.indicators}`,
        subpageId: 'car',
      });
    }
  }

  return results.slice(0, 8);
}

export function getLessonPlanByNo(planNo: number): LessonPlanUnit | undefined {
  return S22107_LESSON_PLANS.find((plan) => plan.planNo === planNo);
}

export function validateLessonPlanSchedule(): { totalHours: number; totalScore: number; isValid: boolean } {
  const totalHours = S22107_LESSON_PLAN_SCHEDULE.reduce((sum, row) => sum + row.hours, 0);
  const totalScore = S22107_LESSON_PLAN_SCHEDULE.reduce((sum, row) => sum + row.score, 0);
  return {
    totalHours,
    totalScore,
    isValid: totalHours === 20 && totalScore === 90,
  };
}

export function validateSupervisionScores(): { calculatedSum: number; matchesRecord: boolean } {
  const calculatedSum = SUPERVISION_ASSESSMENT_S22107.criteria.reduce((sum, c) => sum + c.score, 0);
  return {
    calculatedSum,
    matchesRecord: calculatedSum === SUPERVISION_ASSESSMENT_S22107.totalScore,
  };
}

export function validateSyllabusTotals(syllabus: CourseSyllabus): SyllabusValidationResult {
  const unitScoreSum = syllabus.units.reduce((sum, u) => sum + u.weightScore, 0);
  const breakdownSum =
    syllabus.scoreBreakdown.beforeMidterm +
    syllabus.scoreBreakdown.midtermExam +
    syllabus.scoreBreakdown.beforeFinal +
    syllabus.scoreBreakdown.attitude +
    syllabus.scoreBreakdown.finalExam;
  const assessmentSum = syllabus.assessments.reduce((sum, row) => sum + row.score, 0);
  const totalHoursSum = syllabus.units.reduce((sum, u) => sum + u.hours, 0);

  const unitTotalMatches =
    unitScoreSum === 100 || unitScoreSum + syllabus.scoreBreakdown.attitude === 100;
  const isValid = unitTotalMatches && breakdownSum === 100 && assessmentSum === 100 && totalHoursSum === 20;

  return {
    courseCode: syllabus.code,
    unitScoreSum,
    breakdownSum,
    assessmentSum,
    totalHoursSum,
    isValid,
  };
}
