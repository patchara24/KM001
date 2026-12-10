import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MatIconModule } from '@angular/material/icon';
import { PdfDocumentItem } from '../data/km-data';

@Component({
  selector: 'app-pdf-viewer-modal',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown.escape)': 'closed.emit()',
  },
  template: `
    @if (course(); as c) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-modal-title"
      >
        <button
          type="button"
          aria-label="ปิดหน้าต่างแสดงเอกสาร PDF"
          (click)="closed.emit()"
          class="fixed inset-0 bg-black/60 cursor-default"
        ></button>

        <div
          class="relative z-10 bg-white border border-[#E2CCE9] rounded-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden shadow-xl"
        >
          <header class="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E2CCE9] bg-gradient-to-r from-[#551D6B] via-[#742B90] to-[#8F3EB0] text-white">
            <div class="min-w-0">
              <p class="text-xs text-[#F6EFF9]/90">
                {{ c.docCategoryLabel ?? 'เอกสารโครงการสอน (Course Syllabus)' }} · {{ c.code }} · {{ c.semesterLabel }}
              </p>
              <h2 id="pdf-modal-title" class="text-base sm:text-lg font-semibold text-white truncate">
                {{ c.code }} · {{ c.title }} ({{ c.gradeLevel }})
              </h2>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <a
                [href]="c.pdfUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/30 bg-white/15 text-xs font-medium text-white hover:bg-white/25 transition-colors whitespace-nowrap shrink-0"
              >
                <mat-icon class="text-[16px] leading-none">open_in_new</mat-icon>
                <span>เปิดในแท็บใหม่</span>
              </a>
              <a
                [href]="c.pdfUrl"
                [download]="c.pdfFilename"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#742B90] text-xs font-semibold hover:bg-[#F6EFF9] transition-colors whitespace-nowrap shrink-0"
              >
                <mat-icon class="text-[16px] leading-none">download</mat-icon>
                <span>ดาวน์โหลด PDF</span>
              </a>
              <button
                type="button"
                (click)="closed.emit()"
                aria-label="ปิดหน้าต่างแสดงเอกสาร PDF"
                class="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/30 bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
              >
                <mat-icon class="text-[20px] leading-none">close</mat-icon>
              </button>
            </div>
          </header>

          <!-- Document Info Strip + Embedded PDF Object with Resilient Fallback -->
          <div class="px-5 py-2.5 bg-[#F6EFF9] border-b border-[#E2CCE9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B4B6B]">
            <span>ไฟล์ต้นฉบับ: <span class="font-mono text-[#241333]">{{ c.pdfFilename }}</span></span>
            <span>ครูผู้สอน: {{ c.instructors.join(', ') }} · {{ c.credits }} · {{ c.totalHours }} ชม.</span>
          </div>

          <div class="flex-1 bg-[#F6EFF9]/50 relative overflow-y-auto">
            <object
              [data]="safePdfUrl()"
              type="application/pdf"
              class="w-full h-full min-h-[480px]"
            >
              <div class="max-w-2xl mx-auto my-8 p-6 bg-white border border-[#E2CCE9] rounded-2xl space-y-4">
                <p class="text-xs text-[#5B4B6B]">
                  เบราว์เซอร์หรืออุปกรณ์นี้ไม่รองรับการแสดงไฟล์ PDF ภายในหน้าเว็บโดยตรง
                </p>
                <h3 class="text-lg font-semibold text-[#551D6B]">
                  {{ c.code }} · {{ c.title }} ({{ c.gradeLevel }})
                </h3>
                <p class="text-sm text-[#241333] leading-relaxed">{{ c.description }}</p>
                <div class="pt-3 border-t border-[#F6EFF9] flex flex-wrap gap-3">
                  <a
                    [href]="c.pdfUrl"
                    [download]="c.pdfFilename"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#551D6B] to-[#742B90] text-white text-xs font-medium hover:opacity-95"
                  >
                    <mat-icon class="text-[16px] leading-none">download</mat-icon>
                    <span>ดาวน์โหลดเอกสาร PDF ฉบับเต็ม</span>
                  </a>
                  <a
                    [href]="c.pdfUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E2CCE9] bg-[#F6EFF9] text-xs font-semibold text-[#742B90]"
                  >
                    <mat-icon class="text-[16px] leading-none">open_in_new</mat-icon>
                    <span>เปิดไฟล์ในแท็บใหม่</span>
                  </a>
                </div>
              </div>
            </object>
          </div>
        </div>
      </div>
    }
  `,
})
export class PdfViewerModal {
  private readonly sanitizer = inject(DomSanitizer);

  readonly course = input<PdfDocumentItem | null>(null);
  readonly closed = output<void>();

  readonly safePdfUrl = computed(() => {
    const current = this.course();
    if (!current) {
      return this.sanitizer.bypassSecurityTrustResourceUrl('about:blank');
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(current.pdfUrl);
  });
}
