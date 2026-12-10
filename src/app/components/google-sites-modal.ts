import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ExportScope, generateGoogleSitesHtml } from '../utils/google-sites-export';

@Component({
  selector: 'app-google-sites-modal',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown.escape)': 'closed.emit()',
  },
  template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
      >
        <button
          type="button"
          aria-label="ปิดหน้าต่างส่งออกโค้ด HTML"
          (click)="closed.emit()"
          class="fixed inset-0 bg-black/60 cursor-default"
        ></button>

        <div
          class="relative z-10 bg-white border border-[#E2CCE9] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl"
        >
          <header class="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E2CCE9] bg-gradient-to-r from-[#551D6B] via-[#742B90] to-[#8F3EB0] text-white">
            <div class="min-w-0">
              <p class="text-xs text-[#F6EFF9]/90">เครื่องมือส่งออกสำหรับ Google Sites · ภาษา HTML พร้อมใช้งาน</p>
              <h2 id="export-modal-title" class="text-lg font-semibold text-white">
                ส่งออกโค้ด HTML สำหรับนำไปวางใน Google Sites
              </h2>
            </div>
            <button
              type="button"
              (click)="closed.emit()"
              aria-label="ปิดหน้าต่างส่งออกโค้ด HTML"
              class="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/30 bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer shrink-0"
            >
              <mat-icon class="text-[20px] leading-none">close</mat-icon>
            </button>
          </header>

          <div class="p-6 overflow-y-auto space-y-5">
            <!-- Scope Selection -->
            <div>
              <p class="text-xs font-medium text-[#5B4B6B] mb-2">เลือกขอบเขตเนื้อหาที่ต้องการส่งออก</p>
              <div class="flex flex-wrap gap-1.5 p-1 bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl" role="group" aria-label="เลือกส่วนส่งออก HTML">
                @for (opt of scopeOptions; track opt.id) {
                  <button
                    type="button"
                    (click)="selectedScope.set(opt.id)"
                    [class]="selectedScope() === opt.id
                      ? 'px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#742B90] text-white shadow-sm whitespace-nowrap shrink-0 cursor-pointer'
                      : 'px-3 py-1.5 text-xs font-medium rounded-lg text-[#5B4B6B] hover:text-[#742B90] whitespace-nowrap shrink-0 cursor-pointer'"
                  >
                    {{ opt.label }}
                  </button>
                }
              </div>
            </div>

            <!-- Google Sites 3-Step Guide -->
            <div class="bg-[#F6EFF9] border border-[#E2CCE9] rounded-xl p-4">
              <h3 class="text-sm font-semibold text-[#551D6B]">แนวทางนำขึ้น Google Sites ให้ใช้งานง่าย</h3>
              <ol class="mt-2 space-y-1.5 text-xs sm:text-sm text-[#5B4B6B] list-decimal list-inside">
                <li>
                  <strong class="text-[#241333]">จัดโครงสร้าง Subpages:</strong> สร้างเมนูหลัก 4 หมวดบน Google Sites แล้ววางโค้ดแต่ละหมวดในหน้าย่อยเพื่อลดความยาวหน้าเว็บ
                </li>
                <li>
                  <strong class="text-[#241333]">วิธีฝังโค้ดใน Google Sites:</strong> เลือกเมนู <span class="font-mono text-[#742B90] font-semibold">แทรก (Insert) &gt; ฝัง (Embed) &gt; ฝังโค้ด (Embed code)</span> แล้ววางโค้ดด้านล่าง
                </li>
                <li>
                  <strong class="text-[#241333]">การแนบไฟล์ PDF จาก Google Drive:</strong> ตั้งค่าสิทธิ์ไฟล์เป็น <span class="font-medium text-[#241333]">“ทุกคนที่มีลิงก์สามารถดูได้”</span> และระบุปีการศึกษา 2569 ภาคเรียนที่ 2 กำกับทุกเอกสาร
                </li>
              </ol>
            </div>

            <!-- Code Preview -->
            <div>
              <div class="flex flex-wrap items-center justify-between gap-3 mb-2">
                <span class="text-xs text-[#5B4B6B] font-mono">
                  km-patchara-{{ selectedScope() }}.html · {{ htmlCode().length }} ตัวอักษร
                </span>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    (click)="copyHtml()"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#551D6B] to-[#742B90] text-white text-xs font-medium hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <mat-icon class="text-[16px] leading-none">{{ copied() ? 'check' : 'content_copy' }}</mat-icon>
                    <span>{{ copied() ? 'คัดลอกโค้ด HTML แล้ว' : 'คัดลอกโค้ด HTML' }}</span>
                  </button>
                  <button
                    type="button"
                    (click)="downloadHtml()"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E2CCE9] bg-[#F6EFF9] text-[#551D6B] text-xs font-semibold hover:bg-[#EFE1F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <mat-icon class="text-[16px] leading-none text-[#742B90]">download</mat-icon>
                    <span>ดาวน์โหลดไฟล์ .html</span>
                  </button>
                </div>
              </div>

              <pre class="bg-[#241333] text-[#F6EFF9] text-xs font-mono p-4 rounded-xl overflow-x-auto max-h-64 leading-relaxed"><code>{{ htmlCode() }}</code></pre>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class GoogleSitesModal {
  readonly isOpen = input.required<boolean>();
  readonly closed = output<void>();

  readonly selectedScope = signal<ExportScope>('full');
  readonly copied = signal<boolean>(false);

  readonly scopeOptions: { id: ExportScope; label: string }[] = [
    { id: 'full', label: 'เว็บไซต์ฉบับสมบูรณ์ (4 หมวด)' },
    { id: 'basic', label: 'หมวด 1 ข้อมูลพื้นฐาน' },
    { id: 'learning', label: 'หมวด 2 การจัดการเรียนรู้' },
    { id: 'research', label: 'หมวด 3 วิจัยและวิชาชีพ' },
    { id: 'student', label: 'หมวด 4 ผู้เรียนและกิจกรรม' },
  ];

  readonly htmlCode = computed(() => generateGoogleSitesHtml(this.selectedScope()));

  copyHtml(): void {
    const code = this.htmlCode();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => undefined);
    }
    this.copied.set(true);
    setTimeout(() => {
      this.copied.set(false);
    }, 2400);
  }

  downloadHtml(): void {
    if (typeof document === 'undefined') return;
    const blob = new Blob([this.htmlCode()], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `km-patchara-${this.selectedScope()}-2569.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
