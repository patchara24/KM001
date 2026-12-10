import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  COURSE_SYLLABI,
  LESSON_PLAN_BOOK_S22107,
  PdfDocumentItem,
  STUDENT_ACTIVITIES,
  STUDENT_WORKS,
  SUPERVISION_ASSESSMENT_S22107,
  SubpageId,
  TEACHER_DUTIES,
  TEACHER_PROFILE,
} from '../data/km-data';
import { filterTimetableBySemester, getWeeklyTimetableMatrix } from '../utils/km-logic';

@Component({
  selector: 'app-basic-section',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (activeSubpage()) {
      @case ('home') {
        <div class="space-y-5">
          <!-- Top Row: Left = Timetable Matrix | Right = Teacher Duties -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <!-- Timetable Card (xl:col-span-7) -->
            <section
              aria-labelledby="home-timetable-heading"
              class="xl:col-span-7 kms-card flex flex-col"
            >
              <header class="kms-card-header flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <mat-icon class="text-[20px] leading-none shrink-0">calendar_month</mat-icon>
                  <h2 id="home-timetable-heading" class="text-sm sm:text-base font-semibold">
                    ตารางการสอน {{ homeSemester() }} ปีการศึกษา 2569
                  </h2>
                </div>

                <div class="flex items-center gap-2">
                  <div class="inline-flex items-center bg-white/15 rounded-full p-0.5 text-[11px]" role="group" aria-label="สลับภาคเรียน">
                    <button
                      type="button"
                      (click)="homeSemester.set('ภาคเรียนที่ 2')"
                      [class]="homeSemester() === 'ภาคเรียนที่ 2'
                        ? 'px-2.5 py-0.5 rounded-full bg-white text-[#742B90] font-semibold cursor-pointer'
                        : 'px-2.5 py-0.5 rounded-full text-[#F6EFF9] hover:text-white cursor-pointer'"
                    >
                      เทอม 2
                    </button>
                    <button
                      type="button"
                      (click)="homeSemester.set('ภาคเรียนที่ 1')"
                      [class]="homeSemester() === 'ภาคเรียนที่ 1'
                        ? 'px-2.5 py-0.5 rounded-full bg-white text-[#742B90] font-semibold cursor-pointer'
                        : 'px-2.5 py-0.5 rounded-full text-[#F6EFF9] hover:text-white cursor-pointer'"
                    >
                      เทอม 1
                    </button>
                  </div>

                  <button
                    type="button"
                    (click)="navigate.emit('schedule')"
                    class="inline-flex items-center gap-0.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <span>ดูรายละเอียดเพิ่มเติม</span>
                    <mat-icon class="text-[14px] leading-none">chevron_right</mat-icon>
                  </button>
                </div>
              </header>

              <div class="flex-1 overflow-x-auto">
                <table class="kms-timetable-table">
                  <thead>
                    <tr>
                      <th class="text-left px-2.5">วัน / เวลา</th>
                      <th>จันทร์</th>
                      <th>อังคาร</th>
                      <th>พุธ</th>
                      <th>พฤหัสบดี</th>
                      <th>ศุกร์</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of homeTimetableMatrix(); track row.timeSlot) {
                      <tr>
                        <td class="text-left px-2.5 font-medium text-[#241333] whitespace-nowrap tabular-nums text-xs">
                          <div>{{ row.timeSlot }}</div>
                          <div class="text-[11px] text-[#5B4B6B]">{{ row.periodLabel }}</div>
                        </td>
                        <td>
                          @if (row.mon !== '-') {
                            <span class="kms-slot-badge">{{ row.mon }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                        <td>
                          @if (row.tue !== '-') {
                            <span class="kms-slot-badge">{{ row.tue }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                        <td>
                          @if (row.wed !== '-') {
                            <span class="kms-slot-badge">{{ row.wed }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                        <td>
                          @if (row.thu !== '-') {
                            <span class="kms-slot-badge">{{ row.thu }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                        <td>
                          @if (row.fri !== '-') {
                            <span class="kms-slot-plc">{{ row.fri }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <div class="px-4 py-2.5 bg-[#F6EFF9] border-t border-[#E2CCE9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B4B6B]">
                <span>ส22107 เศรษฐศาสตร์ 2 (ม.2) · ส23105 ศาสนา ศีลธรรม จริยธรรม 6 (ม.3)</span>
                <span class="font-medium text-[#742B90]">รวม 20 ชั่วโมง/รายวิชา</span>
              </div>
            </section>

            <!-- Teacher Duties Card Replacing News Panel -->
            <section
              aria-labelledby="home-duties-heading"
              class="xl:col-span-5 bg-white border border-[#E2CCE9] rounded-2xl overflow-hidden shadow-sm flex flex-col"
            >
              <header class="bg-gradient-to-r from-[#551D6B] via-[#742B90] to-[#8F3EB0] text-white px-4 py-3 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <mat-icon class="text-[20px] leading-none shrink-0">assignment</mat-icon>
                  <h2 id="home-duties-heading" class="text-sm sm:text-base font-semibold truncate">
                    ภาระงานที่ได้รับมอบหมาย
                  </h2>
                </div>
                <button
                  type="button"
                  (click)="navigate.emit('schedule')"
                  class="inline-flex items-center gap-0.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-medium whitespace-nowrap cursor-pointer transition-colors shrink-0"
                >
                  <span>ดูทั้งหมด</span>
                  <mat-icon class="text-[14px] leading-none">chevron_right</mat-icon>
                </button>
              </header>

              <ul class="divide-y divide-[#F6EFF9] flex-1">
                @for (duty of duties; track duty.group) {
                  <li class="px-4 py-3 hover:bg-[#FBF7FD] transition-colors">
                    <div class="flex items-start gap-2.5">
                      <span class="mt-1.5 w-2.5 h-2.5 rounded-full bg-[#742B90] shrink-0" aria-hidden="true"></span>
                      <div class="min-w-0">
                        <p class="font-display text-xs sm:text-sm font-semibold text-[#551D6B] leading-snug">
                          {{ duty.roleTitle }}
                        </p>
                        <p class="mt-0.5 text-xs text-[#5B4B6B] line-clamp-2">
                          {{ duty.details }}
                        </p>
                        <p class="mt-0.5 text-[11px] text-[#742B90] font-medium">
                          {{ duty.group }} · {{ duty.semesterLabel }}
                        </p>
                      </div>
                    </div>
                  </li>
                }
              </ul>
            </section>
          </div>

          <!-- Middle Row: Attached Official PDF Documents & Curriculum Metrics -->
          <section
            aria-labelledby="home-docs-heading"
            class="bg-white border border-[#E2CCE9] rounded-2xl overflow-hidden shadow-sm"
          >
            <header class="bg-gradient-to-r from-[#551D6B] via-[#742B90] to-[#8F3EB0] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0 flex-1">
                <mat-icon class="text-[20px] leading-none shrink-0">picture_as_pdf</mat-icon>
                <h2 id="home-docs-heading" class="text-sm sm:text-base font-semibold">
                  คลังเอกสารโครงการสอน เล่มแผนการจัดการเรียนรู้ (89 หน้า) และผลตรวจ {{ supervision.totalScore }}/{{ supervision.maxTotalScore }} ({{ supervision.qualityLevel }})
                </h2>
              </div>
              <button
                type="button"
                (click)="navigate.emit('syllabus')"
                class="inline-flex items-center gap-0.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
              >
                <span>เปิดดูแผนทั้ง 8 หน่วย</span>
                <mat-icon class="text-[14px] leading-none">chevron_right</mat-icon>
              </button>
            </header>

            <div class="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              @for (doc of allAttachedDocs; track doc.pdfFilename) {
                <article class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-4 flex flex-col justify-between">
                  <div>
                    <p class="text-[11px] font-semibold text-[#742B90]">
                      {{ doc.docCategoryLabel ?? 'เอกสารโครงการสอน' }}
                    </p>
                    <h3 class="mt-1 text-base font-semibold text-[#241333]">
                      {{ doc.code }} · {{ doc.title }}
                    </h3>
                    <p class="mt-1 text-xs text-[#5B4B6B]">
                      {{ doc.gradeLevel }} · {{ doc.credits }} · ผู้สอน {{ doc.instructors.join(', ') }}
                    </p>
                    <p class="mt-2 text-xs text-[#5B4B6B] line-clamp-3 leading-relaxed">
                      {{ doc.description }}
                    </p>
                  </div>

                  <div class="mt-4 pt-3 border-t border-[#E2CCE9] flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      (click)="openPdf.emit(doc)"
                      class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#551D6B] to-[#742B90] text-white text-xs font-medium hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
                    >
                      <mat-icon class="text-[15px] leading-none">picture_as_pdf</mat-icon>
                      <span>เปิดอ่าน PDF</span>
                    </button>
                    <button
                      type="button"
                      (click)="navigate.emit('syllabus')"
                      class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#742B90]/40 bg-white text-[#742B90] text-xs font-medium hover:bg-white/80 whitespace-nowrap cursor-pointer"
                    >
                      <span>ดูรายละเอียด</span>
                    </button>
                  </div>
                </article>
              }
            </div>
          </section>

          <!-- Bottom Row: Student Quality & Desirable Traits Gallery Strip -->
          <section
            aria-labelledby="home-gallery-heading"
            class="bg-white border border-[#E2CCE9] rounded-2xl overflow-hidden shadow-sm"
          >
            <header class="bg-gradient-to-r from-[#551D6B] via-[#742B90] to-[#8F3EB0] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0 flex-1">
                <mat-icon class="text-[20px] leading-none shrink-0">photo_camera</mat-icon>
                <h2 id="home-gallery-heading" class="text-sm sm:text-base font-semibold">
                  กิจกรรมพัฒนาคุณภาพผู้เรียน ผลงาน และคุณลักษณะอันพึงประสงค์ 9 ประการ
                </h2>
              </div>
              <button
                type="button"
                (click)="navigate.emit('activities')"
                class="inline-flex items-center gap-0.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
              >
                <span>ดูทั้งหมด</span>
                <mat-icon class="text-[14px] leading-none">chevron_right</mat-icon>
              </button>
            </header>

            <div class="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              @for (tile of activityGalleryTiles; track tile.title) {
                <button
                  type="button"
                  (click)="navigate.emit(tile.subpage)"
                  class="group text-left bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl overflow-hidden hover:border-[#742B90] hover:shadow-md transition-all cursor-pointer flex flex-col"
                >
                  <div class="h-24 w-full bg-gradient-to-br from-[#551D6B] via-[#742B90] to-[#8F3EB0] relative flex items-center justify-center p-3">
                    <mat-icon class="text-[36px] text-white/95 group-hover:scale-110 transition-transform">{{ tile.icon }}</mat-icon>
                    <span class="absolute bottom-1.5 right-2 text-[10px] font-mono bg-white/20 text-white px-2 py-0.5 rounded-full">
                      {{ tile.courseCode }}
                    </span>
                  </div>
                  <div class="p-3 flex-1 flex flex-col justify-between bg-white">
                    <h3 class="text-xs font-semibold text-[#551D6B] leading-snug line-clamp-2">{{ tile.title }}</h3>
                    <p class="mt-1.5 text-[11px] text-[#5B4B6B] line-clamp-2">{{ tile.caption }}</p>
                  </div>
                </button>
              }
            </div>
          </section>
        </div>
      }

      @case ('contact') {
        <section aria-labelledby="contact-heading" class="space-y-6">
          <header class="bg-white border border-[#E2CCE9] rounded-2xl overflow-hidden shadow-sm">
            <div class="bg-gradient-to-r from-[#551D6B] via-[#742B90] to-[#8F3EB0] text-white px-5 py-4">
              <p class="text-xs text-[#F6EFF9]/90">หมวดข้อมูลพื้นฐาน · ช่องทางสื่อสารทางการศึกษา</p>
              <h1 id="contact-heading" class="mt-1 text-xl sm:text-2xl font-semibold">
                ข้อมูลการติดต่อและประวัติครูผู้สอน ({{ profile.fullName }})
              </h1>
            </div>
            <div class="p-5 sm:p-6 space-y-4">
              <p class="text-sm sm:text-base text-[#241333] leading-relaxed">{{ profile.bio }}</p>
              <div class="pt-4 border-t border-[#F6EFF9]">
                <p class="text-xs font-semibold text-[#742B90] mb-2.5">ผู้บริหารและผู้บังคับบัญชาตามเอกสารคำสั่งที่ 301/25679</p>
                <dl class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  @for (sup of profile.supervisors; track sup.name) {
                    <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3">
                      <dt class="text-[#5B4B6B] text-xs">{{ sup.role }}</dt>
                      <dd class="mt-0.5 font-semibold text-[#241333] whitespace-nowrap">{{ sup.name }}</dd>
                    </div>
                  }
                </dl>
              </div>
            </div>
          </header>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (channel of profile.communicationChannels; track channel.channel) {
              <article class="bg-white border border-[#E2CCE9] rounded-2xl p-5 flex flex-col justify-between shadow-sm">
                <div>
                  <p class="text-xs font-semibold text-[#742B90]">{{ channel.channel }}</p>
                  <h2 class="mt-1 text-base sm:text-lg font-semibold text-[#241333] break-words">{{ channel.detail }}</h2>
                  <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">{{ channel.note }}</p>
                </div>
                <div class="mt-4 pt-3 border-t border-[#F6EFF9] flex items-center justify-between gap-3">
                  <span class="text-xs font-mono text-[#5B4B6B] truncate">{{ channel.copyValue }}</span>
                  <button
                    type="button"
                    (click)="copyText(channel.copyValue, channel.channel)"
                    class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#742B90]/40 bg-[#F6EFF9] text-xs font-semibold text-[#742B90] hover:bg-[#742B90] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <mat-icon class="text-[16px] leading-none">
                      {{ copiedChannel() === channel.channel ? 'check' : 'content_copy' }}
                    </mat-icon>
                    <span>{{ copiedChannel() === channel.channel ? 'คัดลอกแล้ว' : channel.actionLabel }}</span>
                  </button>
                </div>
              </article>
            }
          </div>
        </section>
      }

      @case ('schedule') {
        <section aria-labelledby="schedule-heading" class="space-y-6">
          <header class="bg-white border border-[#E2CCE9] rounded-2xl overflow-hidden shadow-sm">
            <div class="bg-gradient-to-r from-[#551D6B] via-[#742B90] to-[#8F3EB0] text-white px-5 py-4">
              <p class="text-xs text-[#F6EFF9]/90">หมวดข้อมูลพื้นฐาน · {{ profile.teachingOrderRef }}</p>
              <h1 id="schedule-heading" class="mt-1 text-xl sm:text-2xl font-semibold">
                ภาระหน้าที่และตารางสอนประจำภาคเรียน
              </h1>
            </div>
            <div class="p-5">
              <p class="text-sm text-[#241333]">
                สรุปภาระงานสอนตามคำสั่งโรงเรียนนครสวรรค์ ที่ 301/25679 งานกลุ่มสาระการเรียนรู้สังคมศึกษา ศาสนาและวัฒนธรรม และตารางสอนแยกตามภาคเรียน
              </p>
            </div>
          </header>

          <!-- Assigned Duties -->
          <div>
            <h2 class="text-base sm:text-lg font-semibold text-[#551D6B] mb-3">ภาระงานและหน้าที่ที่ได้รับมอบหมาย</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              @for (duty of duties; track duty.group) {
                <article class="bg-white border border-[#E2CCE9] rounded-2xl p-5 shadow-sm">
                  <p class="text-xs font-semibold text-[#742B90]">{{ duty.group }} · {{ duty.semesterLabel }}</p>
                  <h3 class="mt-1.5 text-base font-semibold text-[#241333]">{{ duty.roleTitle }}</h3>
                  <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">{{ duty.details }}</p>
                </article>
              }
            </div>
          </div>

          <!-- Timetable with Semester Filter (Weekly Matrix + Detailed Slot Table) -->
          <div class="space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 class="text-base sm:text-lg font-semibold text-[#551D6B]">ตารางการสอนและคาบปฏิบัติงาน</h2>
                <p class="text-xs text-[#5B4B6B]">ปีการศึกษา 2569 · รูปแบบ Teacher KMS แยกภาคเรียนที่ 1 และ ภาคเรียนที่ 2</p>
              </div>
              <div class="inline-flex items-center gap-1 p-1 bg-white border border-[#E2CCE9] rounded-full self-start" role="group" aria-label="ตัวกรองภาคเรียน">
                @for (sem of semesterOptions; track sem) {
                  <button
                    type="button"
                    (click)="selectedSemester.set(sem)"
                    [class]="selectedSemester() === sem
                      ? 'px-3.5 py-1 text-xs font-semibold rounded-full bg-[#742B90] text-white whitespace-nowrap shrink-0 cursor-pointer'
                      : 'px-3.5 py-1 text-xs font-medium rounded-full text-[#5B4B6B] hover:text-[#742B90] whitespace-nowrap shrink-0 cursor-pointer'"
                  >
                    {{ sem }}
                  </button>
                }
              </div>
            </div>

            <!-- Weekly Matrix Card (Teacher KMS Standard Format) -->
            <div class="kms-card">
              <div class="kms-card-header flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <mat-icon class="text-[19px] leading-none">calendar_month</mat-icon>
                  <span class="font-display text-sm font-semibold">
                    ตารางการสอนรายสัปดาห์ ({{ scheduleMatrixSemester() }} ปีการศึกษา 2569)
                  </span>
                </div>
                <span class="text-xs text-[#F6EFF9]">{{ profile.fullName }} · {{ profile.school }}</span>
              </div>
              <div class="overflow-x-auto">
                <table class="kms-timetable-table text-xs sm:text-sm">
                  <thead>
                    <tr>
                      <th class="text-left px-4">วัน / เวลา</th>
                      <th>จันทร์</th>
                      <th>อังคาร</th>
                      <th>พุธ</th>
                      <th>พฤหัสบดี</th>
                      <th>ศุกร์</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of scheduleTimetableMatrix(); track row.timeSlot) {
                      <tr>
                        <td class="text-left px-4 font-medium text-[#241333] whitespace-nowrap tabular-nums">
                          <div>{{ row.timeSlot }}</div>
                          <div class="text-[11px] text-[#5B4B6B]">{{ row.periodLabel }}</div>
                        </td>
                        <td>
                          @if (row.mon !== '-') {
                            <span class="kms-slot-badge">{{ row.mon }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                        <td>
                          @if (row.tue !== '-') {
                            <span class="kms-slot-badge">{{ row.tue }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                        <td>
                          @if (row.wed !== '-') {
                            <span class="kms-slot-badge">{{ row.wed }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                        <td>
                          @if (row.thu !== '-') {
                            <span class="kms-slot-badge">{{ row.thu }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                        <td>
                          @if (row.fri !== '-') {
                            <span class="kms-slot-plc">{{ row.fri }}</span>
                          } @else {
                            <span class="kms-slot-empty">-</span>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Detailed Period Breakdown -->
            <div class="kms-card">
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr class="bg-[#F6EFF9] border-b border-[#E2CCE9] text-xs font-semibold text-[#551D6B]">
                      <th class="py-3 px-4">ภาคเรียน</th>
                      <th class="py-3 px-4">วัน</th>
                      <th class="py-3 px-4">คาบ / เวลา</th>
                      <th class="py-3 px-4">รหัสวิชา</th>
                      <th class="py-3 px-4">รายวิชา / กิจกรรม</th>
                      <th class="py-3 px-4">ระดับชั้น / สถานที่</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#F6EFF9]">
                    @for (slot of filteredTimetable(); track slot.day + slot.period + slot.courseCode) {
                      <tr class="hover:bg-[#FBF7FD] transition-colors">
                        <td class="py-3 px-4 text-xs text-[#5B4B6B] whitespace-nowrap">{{ slot.semester }}</td>
                        <td class="py-3 px-4 font-semibold text-[#241333] whitespace-nowrap">{{ slot.day }}</td>
                        <td class="py-3 px-4 tabular-nums text-[#241333] whitespace-nowrap">
                          {{ slot.period }} · {{ slot.time }}
                        </td>
                        <td class="py-3 px-4 font-mono text-xs text-[#742B90] font-semibold whitespace-nowrap">
                          {{ slot.courseCode }}
                        </td>
                        <td class="py-3 px-4 text-[#241333]">{{ slot.courseTitle }}</td>
                        <td class="py-3 px-4 text-[#5B4B6B]">{{ slot.roomOrClass }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      }
    }
  `,
})
export class BasicSection {
  readonly activeSubpage = input.required<SubpageId>();
  readonly navigate = output<SubpageId>();
  readonly openPdf = output<PdfDocumentItem>();
  readonly openExportModal = output<void>();

  readonly profile = TEACHER_PROFILE;
  readonly supervision = SUPERVISION_ASSESSMENT_S22107;
  readonly allAttachedDocs: PdfDocumentItem[] = [
    LESSON_PLAN_BOOK_S22107,
    ...COURSE_SYLLABI,
  ];
  readonly duties = TEACHER_DUTIES;
  readonly semesterOptions: readonly ('ทั้งหมด' | 'ภาคเรียนที่ 1' | 'ภาคเรียนที่ 2')[] = [
    'ภาคเรียนที่ 2',
    'ภาคเรียนที่ 1',
    'ทั้งหมด',
  ];

  readonly homeSemester = signal<'ภาคเรียนที่ 1' | 'ภาคเรียนที่ 2'>('ภาคเรียนที่ 2');
  readonly selectedSemester = signal<'ทั้งหมด' | 'ภาคเรียนที่ 1' | 'ภาคเรียนที่ 2'>('ภาคเรียนที่ 2');
  readonly copiedChannel = signal<string | null>(null);

  readonly homeTimetableMatrix = computed(() => getWeeklyTimetableMatrix(this.homeSemester()));
  readonly scheduleMatrixSemester = computed<'ภาคเรียนที่ 1' | 'ภาคเรียนที่ 2'>(() =>
    this.selectedSemester() === 'ภาคเรียนที่ 1' ? 'ภาคเรียนที่ 1' : 'ภาคเรียนที่ 2',
  );
  readonly scheduleTimetableMatrix = computed(() =>
    getWeeklyTimetableMatrix(this.scheduleMatrixSemester()),
  );
  readonly filteredTimetable = computed(() => filterTimetableBySemester(this.selectedSemester()));

  // Bottom 5 Activity & Work Gallery Cards (Matching Reference 'ภาพกิจกรรม' Row)
  readonly activityGalleryTiles: {
    title: string;
    caption: string;
    courseCode: string;
    icon: string;
    subpage: SubpageId;
  }[] = [
    {
      title: STUDENT_ACTIVITIES[0].title,
      caption: 'ฝึกสมาธิและโยนิโสมนสิการ (มีวินัย · ใฝ่เรียนรู้)',
      courseCode: 'ส23105',
      icon: 'self_improvement',
      subpage: 'activities',
    },
    {
      title: STUDENT_ACTIVITIES[1].title,
      caption: 'บทบาทสมมติศาสนพิธีงานมงคล-อวมงคล',
      courseCode: 'ส23105',
      icon: 'temple_buddhist',
      subpage: 'student-works',
    },
    {
      title: STUDENT_WORKS[0].title,
      caption: 'แผนฯ ที่ 1: ฝึกบันทึกบัญชีครัวเรือน 1 เดือน',
      courseCode: 'ส22107',
      icon: 'savings',
      subpage: 'student-works',
    },
    {
      title: STUDENT_WORKS[1].title,
      caption: 'แผนฯ ที่ 2–3: พัฒนาสินค้า SMEs ท้องถิ่นพอเพียง',
      courseCode: 'ส22107',
      icon: 'eco',
      subpage: 'student-works',
    },
    {
      title: STUDENT_WORKS[3].title,
      caption: 'แผนฯ ที่ 6–8: สมุดเล่มเล็กและแผนผัง 4 MAT',
      courseCode: 'ส22107',
      icon: 'public',
      subpage: 'activities',
    },
  ];

  copyText(text: string, label: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    this.copiedChannel.set(label);
    setTimeout(() => {
      if (this.copiedChannel() === label) {
        this.copiedChannel.set(null);
      }
    }, 2200);
  }
}
