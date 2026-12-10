import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import {
  COURSE_SYLLABI,
  LESSON_PLAN_BOOK_S22107,
  PdfDocumentItem,
  S22107_LESSON_PLANS,
  S22107_LESSON_PLAN_SCHEDULE,
  SCHOOL_FRAMEWORKS,
  SUPERVISION_ASSESSMENT_S22107,
  SubpageId,
  TEACHER_PROFILE,
} from '../data/km-data';
import {
  CourseFilter,
  MediaTypeFilter,
  filterLearningMedia,
  filterSyllabiByCode,
} from '../utils/km-logic';

@Component({
  selector: 'app-learning-section',
  imports: [MatIconModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (activeSubpage()) {
      @case ('syllabus') {
        <section aria-labelledby="syllabus-heading" class="space-y-8">
          <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E2CCE9]">
            <div>
              <p class="text-xs text-[#742B90] font-semibold">หมวดการจัดการเรียนรู้ · {{ profile.academicYearLabel }}</p>
              <h1 id="syllabus-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
                แผนการจัดการเรียนรู้และโครงการสอน (Course Syllabus)
              </h1>
              <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-2xl">
                เล่มแผนการจัดการเรียนรู้ ส22107 ฉบับสมบูรณ์ 89 หน้า (8 แผน · ตรวจประเมิน 29/30 ดีมาก) และโครงการสอน ส22107, ส23105 พร้อมเอกสาร PDF ต้นฉบับ
              </p>
            </div>

            <!-- Course Filter Tabs -->
            <div class="inline-flex items-center gap-1 p-1 bg-white border border-[#E2CCE9] rounded-full self-start" role="group" aria-label="เลือกรายวิชา">
              @for (opt of courseFilterOptions; track opt.id) {
                <button
                  type="button"
                  (click)="selectedCourse.set(opt.id)"
                  [class]="selectedCourse() === opt.id
                    ? 'px-3.5 py-1.5 text-xs font-semibold rounded-full bg-[#742B90] text-white whitespace-nowrap shrink-0 cursor-pointer'
                    : 'px-3.5 py-1.5 text-xs font-medium rounded-full text-[#5B4B6B] hover:text-[#742B90] whitespace-nowrap shrink-0 cursor-pointer'"
                >
                  {{ opt.label }}
                </button>
              }
            </div>
          </header>

          <!-- Featured 89-page Lesson Plan Book Banner -->
          @if (selectedCourse() !== 'ส23105') {
            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
              <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#F6EFF9]">
                <div>
                  <p class="text-xs font-semibold text-[#742B90]">
                    {{ lessonPlanBook.docCategoryLabel }} · {{ supervision.memoNumber }} ({{ supervision.memoDate }})
                  </p>
                  <h2 class="mt-1.5 text-xl sm:text-2xl font-semibold text-[#241333]">
                    {{ lessonPlanBook.code }} : {{ lessonPlanBook.title }}
                  </h2>
                  <p class="mt-1.5 text-sm text-[#5B4B6B]">
                    ครูผู้สอน: <span class="font-medium text-[#241333]">{{ lessonPlanBook.instructors.join(', ') }}</span>
                    · ผลตรวจแผนฯ: <span class="font-semibold text-[#742B90]">{{ supervision.totalScore }}/{{ supervision.maxTotalScore }} คะแนน (เฉลี่ย {{ supervision.averageScore.toFixed(2) }} · {{ supervision.qualityLevel }})</span>
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    (click)="openPdf.emit(lessonPlanBook)"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#551D6B] to-[#742B90] text-white text-xs font-medium hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <mat-icon class="text-[16px] leading-none">picture_as_pdf</mat-icon>
                    <span>เปิดดูเล่มแผนฯ PDF (89 หน้า)</span>
                  </button>
                  <a
                    [href]="lessonPlanBook.pdfUrl"
                    [download]="lessonPlanBook.pdfFilename"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E2CCE9] bg-[#F6EFF9] text-xs font-semibold text-[#742B90] hover:bg-[#EFE1F5] transition-colors whitespace-nowrap shrink-0"
                  >
                    <mat-icon class="text-[16px] leading-none">download</mat-icon>
                    <span>ดาวน์โหลด PDF</span>
                  </a>
                </div>
              </div>

              <p class="text-sm sm:text-base text-[#241333] leading-relaxed max-w-4xl">
                {{ lessonPlanBook.description }}
              </p>

              <!-- Interactive 8 Lesson Plans Selector & Detail Card -->
              <div>
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 class="text-base font-semibold text-[#551D6B]">
                    รายละเอียดแผนการจัดการเรียนรู้ที่ 1–8 (เลือกดูรายแผน)
                  </h3>
                  <span class="text-xs text-[#5B4B6B]">
                    บูรณาการเศรษฐกิจพอเพียง · 5 STEPs / 5E / CIPPA Model / 4 MAT / Jigsaw
                  </span>
                </div>

                <div class="flex flex-wrap gap-1.5 p-1.5 bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl" role="tablist" aria-label="เลือกแผนการจัดการเรียนรู้">
                  @for (plan of lessonPlans; track plan.planNo) {
                    <button
                      type="button"
                      role="tab"
                      [attr.aria-selected]="selectedPlanNo() === plan.planNo"
                      (click)="selectedPlanNo.set(plan.planNo)"
                      [class]="selectedPlanNo() === plan.planNo
                        ? 'px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#742B90] text-white shadow-sm whitespace-nowrap shrink-0 cursor-pointer'
                        : 'px-3 py-1.5 text-xs font-medium rounded-lg text-[#551D6B] hover:bg-white whitespace-nowrap shrink-0 cursor-pointer'"
                    >
                      แผนฯ {{ plan.planNo }}: {{ plan.title }}
                    </button>
                  }
                </div>

                @if (selectedPlan(); as p) {
                  <div class="mt-4 bg-[#F6EFF9] border border-[#E2CCE9] rounded-2xl p-5 sm:p-6 space-y-4">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2CCE9]">
                      <div>
                        <p class="text-xs font-mono text-[#742B90] font-semibold">
                          {{ p.unitLabel }} · ตัวชี้วัด {{ p.indicatorCode }} · {{ p.pageRange }}
                        </p>
                        <h4 class="mt-1 text-lg font-semibold text-[#241333]">{{ p.title }}</h4>
                      </div>
                      <span class="text-xs font-semibold text-[#551D6B] tabular-nums whitespace-nowrap">
                        เวลา {{ p.hours }} ชั่วโมง · น้ำหนัก {{ p.weightScore }} คะแนน
                      </span>
                    </div>

                    <p class="text-sm text-[#241333]">
                      <strong>ตัวชี้วัด:</strong> {{ p.indicatorText }}
                    </p>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div class="bg-white border border-[#E2CCE9] rounded-xl p-4 space-y-1.5">
                        <p class="text-xs font-semibold text-[#742B90]">รูปแบบและวิธีจัดการเรียนรู้</p>
                        <ul class="space-y-1 text-[#241333]">
                          @for (model of p.teachingModels; track model) {
                            <li>· {{ model }}</li>
                          }
                        </ul>
                        <p class="pt-1.5 text-xs text-[#5B4B6B]">{{ p.sufficiencyFocus }}</p>
                      </div>

                      <div class="bg-white border border-[#E2CCE9] rounded-xl p-4 space-y-1.5">
                        <p class="text-xs font-semibold text-[#742B90]">ใบงาน สื่อการเรียนรู้ และชิ้นงาน</p>
                        <ul class="space-y-1 text-[#241333]">
                          @for (ws of p.worksheets; track ws) {
                            <li>· {{ ws }}</li>
                          }
                        </ul>
                        <p class="pt-1 text-xs text-[#5B4B6B]">
                          <strong>สื่อ/เครื่องมือ:</strong> {{ p.mediaAndTools.join(' / ') }}
                        </p>
                        <p class="text-xs text-[#5B4B6B]">
                          <strong>ชิ้นงาน:</strong> {{ p.studentProduct }}
                        </p>
                        <p class="text-xs text-[#5B4B6B]">
                          <strong>อ้างอิง:</strong> {{ p.references.join(', ') }}
                        </p>
                      </div>
                    </div>
                  </div>
                }
              </div>
            </article>
          }

          @for (course of visibleSyllabi(); track course.code) {
            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
              <!-- Course Header & PDF Actions -->
              <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#F6EFF9]">
                <div>
                  <p class="text-xs text-[#742B90] font-semibold">
                    รหัสวิชา {{ course.code }} · {{ course.gradeLevel }} · {{ course.credits }} · {{ course.hoursPerWeek }} · {{ course.semesterLabel }}
                  </p>
                  <h2 class="mt-1.5 text-xl sm:text-2xl font-semibold text-[#241333]">
                    {{ course.code }} รายวิชา {{ course.title }}
                  </h2>
                  <p class="mt-1.5 text-sm text-[#5B4B6B]">
                    ครูผู้สอน: <span class="font-medium text-[#241333]">{{ course.instructors.join(', ') }}</span>
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    (click)="openPdf.emit(course)"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#551D6B] to-[#742B90] text-white text-xs font-medium hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <mat-icon class="text-[16px] leading-none">picture_as_pdf</mat-icon>
                    <span>เปิดดูโครงการสอน PDF</span>
                  </button>
                  <a
                    [href]="course.pdfUrl"
                    [download]="course.pdfFilename"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E2CCE9] bg-[#F6EFF9] text-xs font-semibold text-[#742B90] hover:bg-[#EFE1F5] transition-colors whitespace-nowrap shrink-0"
                  >
                    <mat-icon class="text-[16px] leading-none">download</mat-icon>
                    <span>ดาวน์โหลด PDF</span>
                  </a>
                </div>
              </div>

              <!-- Course Description -->
              <div>
                <h3 class="text-base font-semibold text-[#551D6B]">คำอธิบายรายวิชา</h3>
                <p class="mt-2 text-sm sm:text-base text-[#241333] leading-relaxed max-w-4xl">
                  {{ course.description }}
                </p>
              </div>

              <!-- Standards & Indicators Collapsible/Toggleable Grid -->
              <div class="pt-2">
                <div class="flex items-center justify-between gap-4">
                  <h3 class="text-base font-semibold text-[#551D6B]">
                    มาตรฐานการเรียนรู้ / ตัวชี้วัด ({{ course.indicators.length }} ตัวชี้วัด)
                  </h3>
                  <button
                    type="button"
                    (click)="toggleIndicators(course.code)"
                    [attr.aria-expanded]="isIndicatorsExpanded(course.code)"
                    class="inline-flex items-center gap-1 text-xs font-semibold text-[#742B90] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>{{ isIndicatorsExpanded(course.code) ? 'ย่อรายการตัวชี้วัด' : 'แสดงตัวชี้วัดทั้งหมด' }}</span>
                    <mat-icon class="text-[16px] leading-none">
                      {{ isIndicatorsExpanded(course.code) ? 'expand_less' : 'expand_more' }}
                    </mat-icon>
                  </button>
                </div>

                @if (isIndicatorsExpanded(course.code)) {
                  <dl class="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                    @for (ind of course.indicators; track ind.code) {
                      <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                        <dt class="font-mono text-xs font-semibold text-[#742B90]">{{ ind.code }}</dt>
                        <dd class="mt-1 text-sm text-[#241333] leading-relaxed">{{ ind.text }}</dd>
                      </div>
                    }
                  </dl>
                }
              </div>

              <!-- Unit Schedule Table -->
              <div>
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 class="text-base font-semibold text-[#551D6B]">กำหนดการสอนและกิจกรรมตลอดภาคเรียน</h3>
                  <span class="text-xs text-[#5B4B6B] tabular-nums">
                    เวลาเรียนรวม {{ course.totalHours }} ชั่วโมง · คะแนนรวม {{ course.scoreBreakdown.total }} คะแนน (K:P:A = {{ course.scoreBreakdown.kpaRatio }})
                  </span>
                </div>

                <div class="border border-[#E2CCE9] rounded-2xl overflow-hidden">
                  <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr class="bg-[#F6EFF9] border-b border-[#E2CCE9] text-xs font-semibold text-[#551D6B]">
                          <th class="py-3 px-4 whitespace-nowrap">สัปดาห์ / หน่วย</th>
                          <th class="py-3 px-4">ชื่อหน่วยการเรียนรู้และสาระสำคัญ</th>
                          <th class="py-3 px-4 whitespace-nowrap">ตัวชี้วัด</th>
                          <th class="py-3 px-4 text-center whitespace-nowrap">เวลา (ชม.)</th>
                          <th class="py-3 px-4 text-center whitespace-nowrap">น้ำหนักคะแนน</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-[#F6EFF9]">
                        @for (unit of course.units; track unit.order + unit.title) {
                          <tr [class]="unit.isExam ? 'bg-[#F6EFF9] font-medium' : 'hover:bg-[#FBF7FD]'">
                            <td class="py-3 px-4 text-xs text-[#5B4B6B] whitespace-nowrap tabular-nums">
                              {{ unit.weekOrNo }}
                            </td>
                            <td class="py-3 px-4">
                              <div class="font-semibold text-[#241333]">{{ unit.title }}</div>
                              <ul class="mt-1 space-y-0.5 text-xs text-[#5B4B6B]">
                                @for (c of unit.concepts; track c) {
                                  <li>· {{ c }}</li>
                                }
                              </ul>
                            </td>
                            <td class="py-3 px-4 font-mono text-xs text-[#742B90] font-semibold">
                              {{ unit.indicators.join(', ') }}
                            </td>
                            <td class="py-3 px-4 text-center tabular-nums text-[#241333]">
                              {{ unit.hours > 0 ? unit.hours : '-' }}
                            </td>
                            <td class="py-3 px-4 text-center tabular-nums font-semibold text-[#551D6B]">
                              {{ unit.weightScore }}
                            </td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <!-- Student Assignments 5.2 -->
              <div class="pt-2">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 class="text-base font-semibold text-[#551D6B]">กำหนดภาระงานนักเรียน (ชิ้นงาน/กิจกรรม)</h3>
                  <span class="text-xs text-[#742B90] font-medium">{{ course.missingWorkRule }}</span>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  @for (task of course.assignments; track task.no) {
                    <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-4">
                      <p class="text-xs text-[#5B4B6B]">
                        ชิ้นงานที่ {{ task.no }} · งาน{{ task.workType }} · กำหนดส่ง {{ task.dueDate }}
                      </p>
                      <h4 class="mt-1 text-sm font-semibold text-[#241333]">{{ task.title }}</h4>
                      <p class="mt-1 text-xs font-mono text-[#742B90] font-semibold">ตัวชี้วัด: {{ task.indicators.join(', ') }}</p>
                      <ul class="mt-2 space-y-0.5 text-xs text-[#5B4B6B]">
                        @for (d of task.details; track d) {
                          <li>· {{ d }}</li>
                        }
                      </ul>
                    </div>
                  }
                </div>
              </div>
            </article>
          }
        </section>
      }

      @case ('media') {
        <section aria-labelledby="media-heading" class="space-y-6">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดการจัดการเรียนรู้ · {{ profile.academicYearLabel }}</p>
            <h1 id="media-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              สื่อการเรียนรู้ ใบงานที่ 1.1–5.4 และแบบทดสอบออนไลน์
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              รวบรวมสื่อประกอบการสอนจากเล่มแผนการจัดการเรียนรู้ (89 หน้า) และโครงการสอน ส22107 / ส23105
            </p>
          </header>

          <!-- Filters Toolbar -->
          <div class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-4 space-y-3">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <div class="inline-flex items-center gap-1 p-1 bg-[#F6EFF9] border border-[#E2CCE9] rounded-full" role="group" aria-label="กรองตามรายวิชา">
                  @for (opt of courseFilterOptions; track opt.id) {
                    <button
                      type="button"
                      (click)="mediaCourseFilter.set(opt.id)"
                      [class]="mediaCourseFilter() === opt.id
                        ? 'px-3 py-1 text-xs font-semibold rounded-full bg-[#742B90] text-white whitespace-nowrap shrink-0 cursor-pointer'
                        : 'px-3 py-1 text-xs font-medium rounded-full text-[#5B4B6B] hover:text-[#742B90] whitespace-nowrap shrink-0 cursor-pointer'"
                    >
                      {{ opt.label }}
                    </button>
                  }
                </div>

                <div class="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl" role="group" aria-label="กรองตามประเภทสื่อ">
                  @for (typeOpt of mediaTypeOptions; track typeOpt) {
                    <button
                      type="button"
                      (click)="mediaTypeFilter.set(typeOpt)"
                      [class]="mediaTypeFilter() === typeOpt
                        ? 'px-3 py-1 text-xs font-semibold rounded-lg bg-[#742B90] text-white whitespace-nowrap shrink-0 cursor-pointer'
                        : 'px-3 py-1 text-xs font-medium rounded-lg text-[#5B4B6B] hover:text-[#742B90] whitespace-nowrap shrink-0 cursor-pointer'"
                    >
                      {{ typeOpt === 'all' ? 'ทุกประเภทสื่อ' : typeOpt }}
                    </button>
                  }
                </div>
              </div>

              <!-- Search Input (Reactive Forms) -->
              <div class="relative w-full lg:w-72">
                <label for="media-search" class="sr-only">ค้นหาสื่อการเรียนรู้</label>
                <mat-icon class="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#742B90]">search</mat-icon>
                <input
                  id="media-search"
                  type="text"
                  [formControl]="mediaSearchControl"
                  (input)="onMediaSearchChange()"
                  placeholder="ค้นหาชื่อใบงาน หน่วย หรือตัวชี้วัด..."
                  class="w-full pl-9 pr-3 py-2 text-sm bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl text-[#241333] focus:outline-none focus:border-[#742B90]"
                />
              </div>
            </div>
          </div>

          @if (filteredMedia().length === 0) {
            <div class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-10 text-center">
              <p class="text-base font-medium text-[#241333]">ไม่พบสื่อการเรียนรู้ที่ตรงกับเงื่อนไขการค้นหา</p>
              <p class="mt-1 text-sm text-[#5B4B6B]">ลองเปลี่ยนตัวกรองรายวิชาหรือล้างคำค้นหา</p>
              <button
                type="button"
                (click)="resetMediaFilters()"
                class="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#551D6B] to-[#742B90] text-white text-xs font-medium hover:opacity-95 cursor-pointer"
              >
                <mat-icon class="text-[16px] leading-none">refresh</mat-icon>
                <span>แสดงสื่อทั้งหมด</span>
              </button>
            </div>
          } @else {
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              @for (item of filteredMedia(); track item.id) {
                <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 flex flex-col justify-between">
                  <div>
                    <p class="text-xs text-[#5B4B6B]">
                      {{ item.courseCode }} · {{ item.mediaType }} · งาน{{ item.workType }} · {{ item.semesterLabel }}
                    </p>
                    <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">{{ item.title }}</h2>
                    <p class="mt-1 text-xs font-semibold text-[#742B90]">{{ item.unitLabel }}</p>
                    <p class="mt-2.5 text-sm text-[#5B4B6B] leading-relaxed">{{ item.description }}</p>
                  </div>
                  <div class="mt-4 pt-3 border-t border-[#F6EFF9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B4B6B]">
                    <span class="font-mono text-[#742B90] font-semibold">ตัวชี้วัด {{ item.indicator }}</span>
                    <span>กำหนดส่ง: {{ item.dueDate }}</span>
                  </div>
                </article>
              }
            </div>
          }
        </section>
      }

      @case ('curriculum-report') {
        <section aria-labelledby="report-heading" class="space-y-8">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดการจัดการเรียนรู้ · {{ profile.academicYearLabel }}</p>
            <h1 id="report-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              รายงานการใช้หลักสูตร แผนการวัดผล และเกณฑ์ประเมินรายหน่วย
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              สรุปโครงสร้างการวัดผล K:P:A (60:20:20) แผนการวัดผล 10 รายการในเล่มแผนการจัดการเรียนรู้ (หน้า 15–18) และเกณฑ์ประเมินคุณลักษณะอันพึงประสงค์ 10 คะแนน
            </p>
          </header>

          <!-- Detailed 10-row Curriculum Plan from Lesson Plan Book (pp. 15-18) -->
          <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F6EFF9]">
              <div>
                <p class="text-xs text-[#5B4B6B]">อ้างอิงเล่มแผนการจัดการเรียนรู้ ส22107 หน้า 15–18 · เวลาเรียนรวม 20 ชั่วโมง</p>
                <h2 class="mt-1 text-xl font-semibold text-[#241333]">
                  ตารางโครงสร้างรายวิชาและชิ้นงานรายหน่วย (ฉบับเล่มแผนการจัดการเรียนรู้)
                </h2>
              </div>
              <span class="text-xs font-mono text-[#742B90] font-semibold">
                หน่วยการเรียน 90 + จิตพิสัย 10 = 100 คะแนน
              </span>
            </div>

            <div class="border border-[#E2CCE9] rounded-xl overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr class="bg-[#F6EFF9] border-b border-[#E2CCE9] text-xs font-semibold text-[#551D6B]">
                      <th class="py-3 px-4 text-center">ลำดับ</th>
                      <th class="py-3 px-4">หน่วยการเรียนรู้ / รายการสอบ</th>
                      <th class="py-3 px-4">ตัวชี้วัด</th>
                      <th class="py-3 px-4 text-center">ชม.</th>
                      <th class="py-3 px-4 text-center">คะแนน</th>
                      <th class="py-3 px-4">ชิ้นงานและเครื่องมือวัดผล</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#F6EFF9]">
                    @for (row of lessonPlanSchedule; track row.order) {
                      <tr class="hover:bg-[#FBF7FD]">
                        <td class="py-3 px-4 text-center tabular-nums text-[#5B4B6B]">{{ row.order }}</td>
                        <td class="py-3 px-4 font-medium text-[#241333]">{{ row.title }}</td>
                        <td class="py-3 px-4 font-mono text-xs text-[#742B90] font-semibold">{{ row.indicator }}</td>
                        <td class="py-3 px-4 text-center tabular-nums">{{ row.hours }}</td>
                        <td class="py-3 px-4 text-center tabular-nums font-semibold text-[#551D6B]">{{ row.score }}</td>
                        <td class="py-3 px-4 text-[#241333]">{{ row.deliverable }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Desirable Traits Rubric + 6 Teaching Processes -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-5 space-y-2.5">
                <h3 class="text-sm font-semibold text-[#742B90]">{{ frameworks.attitudeRubric.title }}</h3>
                @for (item of frameworks.attitudeRubric.criteria; track item.trait) {
                  <p class="text-sm text-[#241333]">
                    <strong>{{ item.trait }} ({{ item.maxScore }} คะแนน):</strong> {{ item.detail }}
                  </p>
                }
                <p class="pt-1 text-xs text-[#5B4B6B]">{{ frameworks.attitudeRubric.scaleNote }}</p>
              </div>

              <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-5 space-y-2.5">
                <h3 class="text-sm font-semibold text-[#742B90]">กระบวนการสอนหลัก 6 กระบวนการ (หน้า 10–12)</h3>
                <ul class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-[#241333]">
                  @for (proc of frameworks.teachingProcesses6; track proc) {
                    <li>· {{ proc }}</li>
                  }
                </ul>
                <p class="pt-1 text-xs text-[#5B4B6B]">
                  ระดับคุณภาพชิ้นงาน 4 ระดับ: {{ frameworks.attitudeRubric.workQualityLevels.join(' · ') }}
                </p>
              </div>
            </div>
          </article>

          @for (course of syllabi; track course.code) {
            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-5">
              <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F6EFF9]">
                <div>
                  <p class="text-xs text-[#5B4B6B]">
                    {{ course.code }} · {{ course.gradeLevel }} · อัตราส่วนระหว่างภาค : ปลายภาค = {{ course.scoreBreakdown.midtermPeriodRatio }}
                  </p>
                  <h2 class="mt-1 text-xl font-semibold text-[#241333]">
                    แผนการวัดผลและโครงสร้างคะแนน — {{ course.title }}
                  </h2>
                </div>
                <span class="text-xs font-mono text-[#742B90] font-semibold">
                  K : P : A = {{ course.scoreBreakdown.kpaRatio }}
                </span>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                  <p class="text-xs text-[#5B4B6B]">ก่อนกลางภาค</p>
                  <p class="mt-1 text-lg font-semibold text-[#241333] tabular-nums">{{ course.scoreBreakdown.beforeMidterm }} คะแนน</p>
                </div>
                <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                  <p class="text-xs text-[#5B4B6B]">สอบกลางภาค</p>
                  <p class="mt-1 text-lg font-semibold text-[#241333] tabular-nums">{{ course.scoreBreakdown.midtermExam }} คะแนน</p>
                </div>
                <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                  <p class="text-xs text-[#5B4B6B]">หลังกลางภาค</p>
                  <p class="mt-1 text-lg font-semibold text-[#241333] tabular-nums">{{ course.scoreBreakdown.beforeFinal }} คะแนน</p>
                </div>
                <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                  <p class="text-xs text-[#5B4B6B]">จิตพิสัย/คุณลักษณะ</p>
                  <p class="mt-1 text-lg font-semibold text-[#241333] tabular-nums">{{ course.scoreBreakdown.attitude }} คะแนน</p>
                </div>
                <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                  <p class="text-xs text-[#5B4B6B]">สอบปลายภาค</p>
                  <p class="mt-1 text-lg font-semibold text-[#742B90] tabular-nums">{{ course.scoreBreakdown.finalExam }} คะแนน</p>
                </div>
              </div>

              <div class="border border-[#E2CCE9] rounded-xl overflow-hidden">
                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr class="bg-[#F6EFF9] border-b border-[#E2CCE9] text-xs font-semibold text-[#551D6B]">
                        <th class="py-3 px-4">ระยะการประเมิน</th>
                        <th class="py-3 px-4 text-center">คะแนน</th>
                        <th class="py-3 px-4">วิธีวัด</th>
                        <th class="py-3 px-4">ชนิดของเครื่องมือ</th>
                        <th class="py-3 px-4">ตัวชี้วัด</th>
                        <th class="py-3 px-4 whitespace-nowrap">เวลาที่ใช้</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-[#F6EFF9]">
                      @for (row of course.assessments; track row.phase) {
                        <tr class="hover:bg-[#FBF7FD]">
                          <td class="py-3 px-4 font-medium text-[#241333] whitespace-nowrap">{{ row.phase }}</td>
                          <td class="py-3 px-4 text-center tabular-nums font-semibold">{{ row.score }}</td>
                          <td class="py-3 px-4 text-[#241333]">{{ row.methods.join(', ') }}</td>
                          <td class="py-3 px-4 text-[#241333]">{{ row.instruments.join(' / ') }}</td>
                          <td class="py-3 px-4 font-mono text-xs text-[#742B90] font-semibold">{{ row.indicators.join(', ') }}</td>
                          <td class="py-3 px-4 text-xs text-[#5B4B6B] whitespace-nowrap">{{ row.durationNote }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            </article>
          }
        </section>
      }

      @case ('supervision') {
        <section aria-labelledby="supervision-heading" class="space-y-8">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">
              หมวดการจัดการเรียนรู้ · {{ supervision.memoNumber }} ({{ supervision.memoDate }})
            </p>
            <h1 id="supervision-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              แบบบันทึกการตรวจแผนการจัดการเรียนรู้และการนิเทศการสอน
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              ข้อมูลจริงจากแบบบันทึกการตรวจแผนการจัดการเรียนรู้/โครงการสอน รายวิชา ส22107 เศรษฐศาสตร์ 2 ({{ supervision.teachingOrderRef }})
            </p>
          </header>

          <!-- Authentic Evaluation Summary Strip -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-5">
              <p class="text-xs text-[#5B4B6B]">คะแนนรวม 10 รายการ</p>
              <p class="mt-1.5 text-2xl font-semibold text-[#742B90] tabular-nums">
                {{ supervision.totalScore }} / {{ supervision.maxTotalScore }} คะแนน
              </p>
              <p class="mt-1 text-xs text-[#5B4B6B]">{{ supervision.submissionStatus }}</p>
            </div>
            <div class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-5">
              <p class="text-xs text-[#5B4B6B]">ค่าเฉลี่ยและระดับคุณภาพ</p>
              <p class="mt-1.5 text-2xl font-semibold text-[#241333] tabular-nums">
                {{ supervision.averageScore.toFixed(2) }} · {{ supervision.qualityLevel }}
              </p>
              <p class="mt-1 text-xs text-[#5B4B6B]">เกณฑ์ 2.50–3.00 = ดีมาก</p>
            </div>
            <div class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-5">
              <p class="text-xs text-[#5B4B6B]">ผู้ตรวจและวันประเมิน</p>
              <p class="mt-1.5 text-base font-semibold text-[#241333]">{{ supervision.evaluatorName }}</p>
              <p class="mt-1 text-xs text-[#5B4B6B]">วันที่ {{ supervision.evaluationDate }}</p>
            </div>
            <div class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-5">
              <p class="text-xs text-[#5B4B6B]">มติการเห็นชอบ</p>
              <p class="mt-1.5 text-base font-semibold text-[#742B90]">{{ supervision.approvalResult }}</p>
              <p class="mt-1 text-xs text-[#5B4B6B]">{{ supervision.memoNumber }}</p>
            </div>
          </div>

          <!-- Authentic 10-Criteria Evaluation Table -->
          <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-lg font-semibold text-[#241333]">
                  ผลการประเมินแผนการจัดการเรียนรู้ รายวิชา ส22107 เศรษฐศาสตร์ 2 (หน้า 3–5)
                </h2>
                <p class="text-xs text-[#5B4B6B]">{{ supervision.qualityScaleNote }}</p>
              </div>
              <button
                type="button"
                (click)="openPdf.emit(lessonPlanBook)"
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#551D6B] to-[#742B90] text-white text-xs font-medium hover:opacity-95 transition-opacity cursor-pointer"
              >
                <mat-icon class="text-[16px] leading-none">picture_as_pdf</mat-icon>
                <span>เปิดดูเอกสารบันทึกตรวจแผนฯ PDF</span>
              </button>
            </div>

            <div class="border border-[#E2CCE9] rounded-xl overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr class="bg-[#F6EFF9] border-b border-[#E2CCE9] text-xs font-semibold text-[#551D6B]">
                      <th class="py-3 px-4 text-center w-16">ข้อที่</th>
                      <th class="py-3 px-4">รายการประเมินแผนการจัดการเรียนรู้</th>
                      <th class="py-3 px-4 text-center w-32">คะแนนที่ได้ / เต็ม</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#F6EFF9]">
                    @for (crit of supervision.criteria; track crit.no) {
                      <tr class="hover:bg-[#FBF7FD]">
                        <td class="py-3 px-4 text-center tabular-nums text-[#5B4B6B]">{{ crit.no }}</td>
                        <td class="py-3 px-4 text-[#241333]">{{ crit.item }}</td>
                        <td class="py-3 px-4 text-center tabular-nums font-semibold text-[#742B90]">
                          {{ crit.score }} / {{ crit.maxScore }}
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </article>

          <!-- Peer Coaching Card for S23105 -->
          <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-3">
            <p class="text-xs text-[#742B90] font-semibold">การนิเทศร่วมจัดการเรียนรู้ (Peer Coaching) · รายวิชา ส23105 ศาสนา ศีลธรรม จริยธรรม 6 (ม.3)</p>
            <h2 class="text-lg font-semibold text-[#241333]">
              หน่วยที่ 2: การปฏิบัติตนในศาสนพิธี (ตัวชี้วัด ส 1.2 ม.3/4, ม.3/6)
            </h2>
            <p class="text-sm text-[#5B4B6B] leading-relaxed">
              <strong class="text-[#241333]">คณะผู้สอนร่วมนิเทศ:</strong> นายเจษฎา พินจอง, นางกนกวรรณ ตันวิสุทธิ์ และนางสาวพัชรา ทาเอื้อ
            </p>
            <p class="text-sm text-[#241333] leading-relaxed">
              <strong>รูปแบบการสอน:</strong> กิจกรรมบทบาทสมมติ (Role Play) พิธีทำบุญงานมงคล งานอวมงคล และข้อปฏิบัติในวันเลี้ยงพระ พร้อมแบบประเมินการแสดงบทบาทสมมติ
            </p>
          </article>
        </section>
      }
    }
  `,
})
export class LearningSection {
  readonly activeSubpage = input.required<SubpageId>();
  readonly openPdf = output<PdfDocumentItem>();

  readonly profile = TEACHER_PROFILE;
  readonly syllabi = COURSE_SYLLABI;
  readonly lessonPlanBook = LESSON_PLAN_BOOK_S22107;
  readonly lessonPlans = S22107_LESSON_PLANS;
  readonly lessonPlanSchedule = S22107_LESSON_PLAN_SCHEDULE;
  readonly supervision = SUPERVISION_ASSESSMENT_S22107;
  readonly frameworks = SCHOOL_FRAMEWORKS;

  readonly selectedCourse = signal<CourseFilter>('all');
  readonly selectedPlanNo = signal<number>(1);
  readonly expandedIndicators = signal<Record<string, boolean>>({
    'ส22107': true,
    'ส23105': false,
  });

  readonly mediaCourseFilter = signal<CourseFilter>('all');
  readonly mediaTypeFilter = signal<MediaTypeFilter>('all');
  readonly mediaSearchControl = new FormControl<string>('', { nonNullable: true });
  readonly mediaSearchQuery = signal<string>('');

  readonly courseFilterOptions: { id: CourseFilter; label: string }[] = [
    { id: 'all', label: 'ทั้งหมด (2 รายวิชา)' },
    { id: 'ส22107', label: 'ส22107 เศรษฐศาสตร์ 2 (ม.2)' },
    { id: 'ส23105', label: 'ส23105 ศาสนาฯ 6 (ม.3)' },
  ];

  readonly mediaTypeOptions: readonly MediaTypeFilter[] = [
    'all',
    'ใบงาน / ใบกิจกรรม',
    'แอปพลิเคชันและสื่อดิจิทัล',
    'แบบทดสอบ / แบบประเมิน',
    'กิจกรรมบทบาทสมมติ',
  ];

  readonly visibleSyllabi = computed(() => filterSyllabiByCode(this.selectedCourse()));
  readonly selectedPlan = computed(
    () => this.lessonPlans.find((p) => p.planNo === this.selectedPlanNo()) ?? this.lessonPlans[0],
  );
  readonly filteredMedia = computed(() =>
    filterLearningMedia(this.mediaCourseFilter(), this.mediaTypeFilter(), this.mediaSearchQuery()),
  );

  isIndicatorsExpanded(code: string): boolean {
    return Boolean(this.expandedIndicators()[code]);
  }

  toggleIndicators(code: string): void {
    this.expandedIndicators.update((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  }

  onMediaSearchChange(): void {
    this.mediaSearchQuery.set(this.mediaSearchControl.value);
  }

  resetMediaFilters(): void {
    this.mediaCourseFilter.set('all');
    this.mediaTypeFilter.set('all');
    this.mediaSearchControl.setValue('');
    this.mediaSearchQuery.set('');
  }
}
