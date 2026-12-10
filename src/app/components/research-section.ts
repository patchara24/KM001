import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  CAR_RESEARCH_ITEMS,
  PLC_LOGBOOK_ITEMS,
  SUPERVISION_ASSESSMENT_S22107,
  SubpageId,
  TEACHER_PROFILE,
} from '../data/km-data';

@Component({
  selector: 'app-research-section',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (activeSubpage()) {
      @case ('car') {
        <section aria-labelledby="car-heading" class="space-y-6">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดวิจัยและการพัฒนาวิชาชีพ · {{ profile.academicYearLabel }}</p>
            <h1 id="car-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              วิจัยในชั้นเรียน (Classroom Action Research : CAR)
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              รายงานการวิจัยแก้ปัญหาและพัฒนาผลสัมฤทธิ์ผู้เรียนตามรูปแบบการสอนจริง (CIPPA Model, 4 MAT, Jigsaw 6 คน และ Role Play) พร้อมบทคัดย่อ 1 หน้า
            </p>
          </header>

          <div class="space-y-5">
            @for (item of carItems; track item.id) {
              <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-4">
                <div>
                  <p class="text-xs text-[#742B90] font-medium">
                    รายวิชา {{ item.courseCode }} · {{ item.academicYear }} · ตัวชี้วัด {{ item.indicators }}
                  </p>
                  <h2 class="mt-1.5 text-lg sm:text-xl font-semibold text-[#241333]">{{ item.title }}</h2>
                  <p class="mt-1 text-sm text-[#5B4B6B]">กลุ่มเป้าหมาย: {{ item.targetGroup }}</p>
                </div>

                @if (isCarExpanded(item.id)) {
                  <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-5 space-y-3">
                    <h3 class="text-sm font-semibold text-[#742B90]">บทคัดย่อ 1 หน้า</h3>
                    <p class="text-sm text-[#241333] leading-relaxed">{{ item.abstract }}</p>
                    <p class="text-sm font-medium text-[#241333]">
                      สรุปผลการวิจัย: <span class="font-normal text-[#5B4B6B]">{{ item.findings }}</span>
                    </p>
                  </div>
                }

                <div class="pt-3 border-t border-[#F6EFF9] flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    (click)="toggleCar(item.id)"
                    [attr.aria-expanded]="isCarExpanded(item.id)"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#551D6B] to-[#742B90] text-white text-xs font-medium hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <mat-icon class="text-[16px] leading-none">
                      {{ isCarExpanded(item.id) ? 'visibility_off' : 'article' }}
                    </mat-icon>
                    <span>{{ isCarExpanded(item.id) ? 'ซ่อนบทคัดย่อ' : 'อ่านบทคัดย่อ 1 หน้า' }}</span>
                  </button>
                  <span class="text-xs text-[#5B4B6B]">
                    อ้างอิงชุดใบงานที่ 5.1–5.4 และแบบประเมินรูบริก 4 ระดับจากเล่มแผนฯ ส22107
                  </span>
                </div>
              </article>
            }
          </div>
        </section>
      }

      @case ('pa') {
        <section aria-labelledby="pa-heading" class="space-y-6">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดวิจัยและการพัฒนาวิชาชีพ · {{ supervision.teachingOrderRef }}</p>
            <h1 id="pa-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              ข้อตกลงในการพัฒนางาน (Performance Agreement : PA)
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              ร่องรอยหลักฐานตามลักษณะงานที่ปฏิบัติจริง แบ่งเป็น ส่วนที่ 1 ข้อตกลงตามมาตรฐานตำแหน่ง และ ส่วนที่ 2 ประเด็นท้าทาย
            </p>
          </header>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-4">
              <p class="text-xs text-[#742B90] font-semibold">PA ส่วนที่ 1 · มาตรฐานตำแหน่งครู</p>
              <h2 class="text-xl font-semibold text-[#241333]">ข้อตกลงตามมาตรฐานตำแหน่ง 3 ด้าน</h2>
              <dl class="space-y-4 text-sm">
                <div class="pb-3 border-b border-[#F6EFF9]">
                  <dt class="font-semibold text-[#241333]">1. ด้านการจัดการเรียนรู้ (8 ตัวชี้วัด)</dt>
                  <dd class="mt-1 text-[#5B4B6B] leading-relaxed">
                    จัดทำเล่มแผนการจัดการเรียนรู้ ส22107 (8 แผน · 89 หน้า) และโครงการสอน ส23105
                    ผ่านการตรวจประเมินระดับดีมาก ({{ supervision.totalScore }}/{{ supervision.maxTotalScore }} คะแนน, เฉลี่ย {{ supervision.averageScore.toFixed(2) }})
                  </dd>
                </div>
                <div class="pb-3 border-b border-[#F6EFF9]">
                  <dt class="font-semibold text-[#241333]">2. ด้านการส่งเสริมและสนับสนุนการจัดการเรียนรู้</dt>
                  <dd class="mt-1 text-[#5B4B6B] leading-relaxed">
                    ใช้เครื่องมือวัดผล K:P:A (60:20:20) รูบริก 4 ระดับ และแบบประเมินคุณลักษณะอันพึงประสงค์ 10 คะแนน (มีวินัย 5 + ใฝ่เรียนรู้ 5)
                    พร้อมติดตามแบบบันทึกรายรับ-รายจ่าย 1 เดือน และใบงานที่ 1.1–5.4
                  </dd>
                </div>
                <div>
                  <dt class="font-semibold text-[#241333]">3. ด้านการพัฒนาตนเองและวิชาชีพ</dt>
                  <dd class="mt-1 text-[#5B4B6B] leading-relaxed">
                    ขับเคลื่อนชุมชนแห่งการเรียนรู้ทางวิชาชีพ (PLC) ร่วมกับทีมผู้สอนกลุ่มสาระฯ สังคมศึกษาฯ
                    และพัฒนานวัตกรรม 5 STEPs, 5E, CIPPA Model และ 4 MAT
                  </dd>
                </div>
              </dl>
            </article>

            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-4">
              <p class="text-xs text-[#742B90] font-semibold">PA ส่วนที่ 2 · การพัฒนาผลลัพธ์การเรียนรู้</p>
              <h2 class="text-xl font-semibold text-[#241333]">ข้อตกลงประเด็นท้าทาย</h2>
              <p class="text-sm text-[#241333] leading-relaxed">
                <strong>ชื่อเรื่องประเด็นท้าทาย:</strong> การพัฒนาทักษะการวิเคราะห์หลักปรัชญาของเศรษฐกิจพอเพียง ระบบเศรษฐกิจ และเศรษฐกิจในภูมิภาคเอเชีย
                ด้วยกระบวนการ 5 STEPs, 5E, CIPPA Model และ 4 MAT สำหรับนักเรียนชั้นมัธยมศึกษาปีที่ 2 รายวิชา ส22107 เศรษฐศาสตร์ 2
              </p>
              <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-4 space-y-2 text-sm">
                <p class="font-semibold text-[#742B90]">ร่องรอยหลักฐานเชิงประจักษ์</p>
                <ul class="space-y-1 text-[#5B4B6B]">
                  <li>· บันทึกข้อความ {{ supervision.memoNumber }} ลงวันที่ {{ supervision.memoDate }} ({{ supervision.approvalResult }})</li>
                  <li>· เล่มแผนการจัดการเรียนรู้ ส22107 ฉบับสมบูรณ์ 89 หน้า พร้อมใบงานที่ 1.1–5.4</li>
                  <li>· ผลงานผู้เรียน: แบบบันทึกรายรับ-รายจ่าย 1 เดือน แผ่นพับ SMEs ป้ายนิเทศ และสมุดเล่มเล็ก</li>
                </ul>
              </div>
            </article>
          </div>
        </section>
      }

      @case ('challenge') {
        <section aria-labelledby="challenge-heading" class="space-y-6">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดวิจัยและการพัฒนาวิชาชีพ · {{ profile.academicYearLabel }}</p>
            <h1 id="challenge-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              ประเด็นท้าทายในการพัฒนาคุณภาพผู้เรียน
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              รายละเอียดสภาพปัญหา วิธีการดำเนินการตามแผนการจัดการเรียนรู้ที่ 1–8 และผลลัพธ์เชิงปริมาณ/คุณภาพ
            </p>
          </header>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6">
              <p class="text-xs text-[#742B90] font-semibold">01. สภาพปัญหา</p>
              <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">ความเชื่อมโยงหลักทฤษฎีกับชีวิตจริง</h2>
              <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">
                เนื้อหาเรื่องการออมและการลงทุน ปัจจัยการผลิต กฎหมายคุ้มครองผู้บริโภค 6 ฉบับ ระบบเศรษฐกิจ และทรัพยากรโลก
                มักเป็นนามธรรมสำหรับผู้เรียนชั้น ม.2
              </p>
            </article>

            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6">
              <p class="text-xs text-[#742B90] font-semibold">02. วิธีการดำเนินการ</p>
              <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">Active Learning (5 STEPs · 5E · CIPPA · 4 MAT)</h2>
              <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">
                จัดการเรียนรู้ครบ 8 แผน พร้อมกิจกรรมเล่าเรื่องรอบวง 6 คน เทคนิค Jigsaw แผนผัง 4 MAT 8 ขั้น
                แผ่นพับ SMEs ท้องถิ่น และแบบบันทึกรายรับ-รายจ่าย 1 เดือน
              </p>
            </article>

            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6">
              <p class="text-xs text-[#742B90] font-semibold">03. ผลลัพธ์เชิงปริมาณและคุณภาพ</p>
              <h2 class="mt-1.5 text-lg font-semibold text-[#241333]">ผลสัมฤทธิ์และคุณลักษณะ 9 ประการ</h2>
              <p class="mt-2 text-sm text-[#5B4B6B] leading-relaxed">
                นักเรียนผ่านเกณฑ์การประเมินระดับดีขึ้นไป (6–10 คะแนน ด้านมีวินัยและใฝ่เรียนรู้)
                และเกิดสมรรถนะโรงเรียนมาตรฐานสากล 5 ข้อครบตามตัวชี้วัด ส 3.1 และ ส 3.2
              </p>
            </article>
          </div>
        </section>
      }

      @case ('plc') {
        <section aria-labelledby="plc-heading" class="space-y-6">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดวิจัยและการพัฒนาวิชาชีพ · {{ profile.academicYearLabel }}</p>
            <h1 id="plc-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              PLC ชุมชนแห่งการเรียนรู้ทางวิชาชีพ
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              บันทึกการประชุมแลกเปลี่ยนเรียนรู้ (Logbook) ของกลุ่มสาระการเรียนรู้สังคมศึกษา ศาสนาและวัฒนธรรม โรงเรียนนครสวรรค์
            </p>
          </header>

          <div class="space-y-4">
            @for (log of plcLogs; track log.sessionNo) {
              <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6">
                <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F6EFF9]">
                  <span class="text-xs font-mono font-semibold text-[#742B90]">
                    PLC ครั้งที่ {{ log.sessionNo }} · {{ log.dateLabel }}
                  </span>
                  <span class="text-xs text-[#5B4B6B]">
                    ผู้ร่วมแลกเปลี่ยน: {{ log.participants.join(', ') }}
                  </span>
                </div>
                <h2 class="mt-3 text-lg font-semibold text-[#241333]">{{ log.topic }}</h2>
                <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                    <p class="text-xs font-semibold text-[#5B4B6B]">ประเด็นปัญหา</p>
                    <p class="mt-1 text-[#241333] leading-relaxed">{{ log.problem }}</p>
                  </div>
                  <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                    <p class="text-xs font-semibold text-[#5B4B6B]">แนวทางแก้ไขร่วมกัน</p>
                    <p class="mt-1 text-[#241333] leading-relaxed">{{ log.solution }}</p>
                  </div>
                  <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-3.5">
                    <p class="text-xs font-semibold text-[#742B90]">ผลลัพธ์หลังนำไปใช้</p>
                    <p class="mt-1 text-[#241333] leading-relaxed">{{ log.outcome }}</p>
                  </div>
                </div>
              </article>
            }
          </div>
        </section>
      }

      @case ('tsar') {
        <section aria-labelledby="tsar-heading" class="space-y-6">
          <header class="pb-4 border-b border-[#E2CCE9]">
            <p class="text-xs text-[#742B90] font-semibold">หมวดวิจัยและการพัฒนาวิชาชีพ · {{ profile.academicYearLabel }}</p>
            <h1 id="tsar-heading" class="mt-1 text-2xl sm:text-3xl font-semibold text-[#551D6B]">
              T-SAR รายงานการประเมินตนเองของครูรายบุคคล
            </h1>
            <p class="mt-2 text-sm sm:text-base text-[#5B4B6B] max-w-3xl">
              สรุปผลการปฏิบัติงานรอบปีการศึกษา 2569 แผนพัฒนาตนเองรายบุคคล (ID Plan) สู่เป้าหมาย “{{ profile.vision }}”
            </p>
          </header>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-3">
              <p class="text-xs text-[#742B90] font-semibold">สรุปผลการปฏิบัติงานรอบปีการศึกษา 2569</p>
              <h2 class="text-lg font-semibold text-[#241333]">ภาพรวมการจัดการเรียนรู้และผลตรวจประเมิน</h2>
              <ul class="space-y-2 text-sm text-[#241333]">
                <li>· จัดทำเล่มแผนการจัดการเรียนรู้ ส22107 ครบ 8 แผน (89 หน้า) ได้ผลตรวจประเมิน {{ supervision.totalScore }}/{{ supervision.maxTotalScore }} ({{ supervision.qualityLevel }})</li>
                <li>· ปฏิบัติการสอนครบ 20 ชั่วโมง/รายวิชา ทั้ง ส22107 และ ส23105 ตาม{{ supervision.teachingOrderRef }}</li>
                <li>· พัฒนาเครื่องมือวัดผลตรงตามตัวชี้วัดครบ 18 ตัวชี้วัด และขับเคลื่อน PLC อย่างต่อเนื่อง</li>
              </ul>
            </article>

            <article class="bg-white border border-[#E2CCE9] rounded-2xl shadow-sm p-6 space-y-3">
              <p class="text-xs text-[#742B90] font-semibold">แผนพัฒนาตนเอง (ID Plan) &amp; โรงเรียนมาตรฐานสากล</p>
              <h2 class="text-lg font-semibold text-[#241333]">เป้าหมายการพัฒนาวิชาชีพอย่างต่อเนื่อง</h2>
              <ul class="space-y-2 text-sm text-[#241333]">
                <li>· การต่อยอดนวัตกรรม 5 STEPs, Inquiry 5E, CIPPA Model และ 4 MAT สู่สื่อดิจิทัลเต็มรูปแบบ</li>
                <li>· การพัฒนาคลังใบงานที่ 1.1–5.4 และคลังแบบทดสอบอิงสมรรถนะ (K:P:A = 60:20:20)</li>
                <li>· การจัดระบบสารสนเทศ KM บน Google Sites เพื่อเผยแพร่และแลกเปลี่ยนเรียนรู้ในสังกัด สพม.นครสวรรค์</li>
              </ul>
            </article>
          </div>
        </section>
      }
    }
  `,
})
export class ResearchSection {
  readonly activeSubpage = input.required<SubpageId>();

  readonly profile = TEACHER_PROFILE;
  readonly supervision = SUPERVISION_ASSESSMENT_S22107;
  readonly carItems = CAR_RESEARCH_ITEMS;
  readonly plcLogs = PLC_LOGBOOK_ITEMS;

  readonly expandedCar = signal<Record<string, boolean>>({
    'car-1': true,
    'car-2': false,
  });

  isCarExpanded(id: string): boolean {
    return Boolean(this.expandedCar()[id]);
  }

  toggleCar(id: string): void {
    this.expandedCar.update((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }
}
