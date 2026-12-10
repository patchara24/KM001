import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  SCHOOL_FRAMEWORKS,
  STUDENT_ACTIVITIES,
  STUDENT_WORKS,
  SubpageId,
  TEACHER_PROFILE,
} from '../data/km-data';
import { CourseFilter } from '../utils/km-logic';

@Component({
  selector: 'app-student-section',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (activeSubpage()) {
      @case ('student-works') {
        <section aria-labelledby="works-heading" class="space-y-6">
          <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E2CCE9]">
            <div>
              <p class="text-xs text-[#742B90] font-semibold">หมวดผู้เรียนและกิจกรรมพัฒนาคุณภาพ · {{ profile.academicYearLabel }}</p>
              <h1 id="works-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
                ผลงานนักเรียนและชิ้นงานตามแผนการจัดการเรียนรู้
              </h1>
              <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-2xl">
                รวบรวมชิ้นงานจริงจากแผนการจัดการเรียนรู้ที่ 1–8 รายวิชา ส22107 (บันทึกรายรับ-รายจ่าย 1 เดือน แผ่นพับ SMEs ป้ายนิเทศ สมุดเล่มเล็ก แผนผัง 4 MAT) และ ส23105
              </p>
            </div>

            <div class="inline-flex items-center gap-1 p-1 bg-white border border-[#E2CCE9] rounded-full self-start" role="group" aria-label="กรองผลงานตามรายวิชา">
              @for (opt of courseFilterOptions; track opt.id) {
                <button
                  type="button"
                  (click)="workCourseFilter.set(opt.id)"
                  [class]="workCourseFilter() === opt.id
                    ? 'px-3.5 py-1.5 text-xs font-semibold rounded-full bg-[#742B90] text-white whitespace-nowrap shrink-0 cursor-pointer'
                    : 'px-3.5 py-1.5 text-xs font-medium rounded-full text-[#5B4B6B] hover:text-[#742B90] whitespace-nowrap shrink-0 cursor-pointer'"
                >
                  {{ opt.label }}
                </button>
              }
            </div>
          </header>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            @for (work of filteredWorks(); track work.id) {
              <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 flex flex-col justify-between">
                <div>
                  <p class="text-xs text-[#742B90] font-medium">
                    {{ work.courseCode }} · {{ work.gradeLevel }} · งาน{{ work.workType }} · {{ work.semesterLabel }}
                  </p>
                  <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">{{ work.title }}</h2>
                  <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">{{ work.highlights }}</p>
                </div>
                <div class="mt-4 pt-3 border-t border-[#F6EFF9] flex items-center justify-between text-xs text-[#5B4B6B]">
                  <span class="font-mono text-[#742B90] font-semibold">ตัวชี้วัด {{ work.indicator }}</span>
                  <span>{{ profile.school }}</span>
                </div>
              </article>
            }
          </div>
        </section>
      }

      @case ('student-care') {
        <section aria-labelledby="care-heading" class="space-y-6">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดผู้เรียนและกิจกรรมพัฒนาคุณภาพ · {{ profile.academicYearLabel }}</p>
            <h1 id="care-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              ระบบดูแลช่วยเหลือนักเรียนและการประสานงานผู้ปกครอง
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              การคัดกรองนักเรียนรายบุคคล การเยี่ยมบ้าน และการติดตามภาระงาน (แบบบันทึกรายรับ-รายจ่าย 1 เดือน, ใบงาน 1.1–5.4) ป้องกันผลการเรียน “ร”
            </p>
          </header>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6">
              <p class="text-xs text-[#742B90] font-semibold">ขั้นตอนที่ 1 · รู้จักนักเรียนรายบุคคล</p>
              <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">การคัดกรองและเยี่ยมบ้านนักเรียน</h2>
              <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">
                สำรวจข้อมูลพื้นฐาน ความพร้อมด้านอุปกรณ์การเรียน และบริบทครอบครัวเพื่อวางแผนสนับสนุนการเรียนรู้ที่เหมาะสม
              </p>
            </article>

            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6">
              <p class="text-xs text-[#742B90] font-semibold">ขั้นตอนที่ 2 · ป้องกันและแก้ไขปัญหา</p>
              <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">ติดตามภาระงานป้องกันผลการเรียน “ร”</h2>
              <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">
                แจ้งกำหนดส่งงานล่วงหน้าตามเอกสารโครงการสอน (ธ.ค. 69 – ก.พ. 70) และเปิดช่องทางส่งใบงานซ่อมเสริมรายบุคคลในห้องพักครู
              </p>
            </article>

            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6">
              <p class="text-xs text-[#742B90] font-semibold">ขั้นตอนที่ 3 · ประสานความร่วมมือ</p>
              <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">สื่อสารผู้ปกครองและส่งต่อ</h2>
              <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">
                ประสานผู้ปกครองผ่านอีเมลสถานศึกษา (nssc.ac.th) ไลน์กลุ่มรายวิชา และการประชุมผู้ปกครองประจำภาคเรียน
              </p>
            </article>
          </div>
        </section>
      }

      @case ('activities') {
        <section aria-labelledby="activities-heading" class="space-y-8">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดผู้เรียนและกิจกรรมพัฒนาคุณภาพ · {{ frameworks.vision }}</p>
            <h1 id="activities-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              กิจกรรมเสริมสร้างสมรรถนะและคุณลักษณะอันพึงประสงค์ 9 ประการ
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              กิจกรรมบูรณาการตามกรอบคุณภาพผู้เรียนโรงเรียนมาตรฐานสากล 5 ข้อ คุณลักษณะอันพึงประสงค์ 9 ข้อ และคุณลักษณะในศตวรรษที่ 21 (หน้า 7–9 ของเล่มแผนฯ)
            </p>
          </header>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            @for (act of activities; track act.id) {
              <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 flex flex-col justify-between">
                <div>
                  <p class="text-xs text-[#5B4B6B]">{{ act.academicYear }}</p>
                  <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">{{ act.title }}</h2>
                  <p class="mt-1 text-xs font-semibold text-[#742B90]">{{ act.relatedCourse }}</p>
                  <p class="mt-2.5 text-sm text-[#5B4B6B] leading-relaxed">{{ act.summary }}</p>
                </div>
                <div class="mt-4 pt-3 border-t border-[#F6EFF9] text-xs text-[#5B4B6B]">
                  คุณลักษณะฯ: {{ act.characterTraits.join(' · ') }}
                </div>
              </article>
            }
          </div>

          <!-- Official School Learner Quality Frameworks (pp. 7-9) -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-3">
              <p class="text-xs text-[#742B90] font-semibold">เอกสารเล่มแผนฯ หน้า 7</p>
              <h2 class="text-base font-semibold text-[#241333]">คุณลักษณะอันพึงประสงค์ 9 ประการ</h2>
              <ul class="space-y-1 text-sm text-[#241333]">
                @for (trait of frameworks.desirableCharacteristics9; track trait) {
                  <li>{{ trait }}</li>
                }
              </ul>
            </article>

            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-3">
              <p class="text-xs text-[#742B90] font-semibold">เอกสารเล่มแผนฯ หน้า 8</p>
              <h2 class="text-base font-semibold text-[#241333]">คุณภาพผู้เรียนโรงเรียนมาตรฐานสากล 5 ข้อ</h2>
              <ul class="space-y-1.5 text-sm text-[#241333]">
                @for (qual of frameworks.worldClassLearner5; track qual) {
                  <li>· {{ qual }}</li>
                }
              </ul>
              <p class="pt-2 text-xs text-[#5B4B6B] border-t border-[#F6EFF9]">
                วิสัยทัศน์: “{{ frameworks.vision }}”
              </p>
            </article>

            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-3">
              <p class="text-xs text-[#742B90] font-semibold">เอกสารเล่มแผนฯ หน้า 9</p>
              <h2 class="text-base font-semibold text-[#241333]">คุณลักษณะผู้เรียนในศตวรรษที่ 21 (10 ข้อ)</h2>
              <ul class="space-y-1 text-xs sm:text-sm text-[#241333]">
                @for (c21 of frameworks.century21Traits10; track c21) {
                  <li>· {{ c21 }}</li>
                }
              </ul>
            </article>
          </div>
        </section>
      }
    }
  `,
})
export class StudentSection {
  readonly activeSubpage = input.required<SubpageId>();

  readonly profile = TEACHER_PROFILE;
  readonly frameworks = SCHOOL_FRAMEWORKS;
  readonly activities = STUDENT_ACTIVITIES;
  readonly workCourseFilter = signal<CourseFilter>('all');

  readonly courseFilterOptions: { id: CourseFilter; label: string }[] = [
    { id: 'all', label: 'ทั้งหมด' },
    { id: 'ส22107', label: 'ส22107 (ม.2)' },
    { id: 'ส23105', label: 'ส23105 (ม.3)' },
  ];

  readonly filteredWorks = computed(() => {
    const filter = this.workCourseFilter();
    if (filter === 'all') {
      return STUDENT_WORKS;
    }
    return STUDENT_WORKS.filter((w) => w.courseCode === filter);
  });
}
