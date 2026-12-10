import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { BasicSection } from './components/basic-section';
import { GoogleSitesModal } from './components/google-sites-modal';
import { LearningSection } from './components/learning-section';
import { PdfViewerModal } from './components/pdf-viewer-modal';
import { ResearchSection } from './components/research-section';
import { StudentSection } from './components/student-section';
import {
  CategoryId,
  NAV_CATEGORIES,
  PdfDocumentItem,
  SubpageId,
  TEACHER_PROFILE,
} from './data/km-data';
import { findCategoryForSubpage, getCategoryById, searchKmPortal } from './utils/km-logic';

export interface PortalMenuItem {
  id: SubpageId;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  imports: [
    MatIconModule,
    ReactiveFormsModule,
    BasicSection,
    LearningSection,
    ResearchSection,
    StudentSection,
    PdfViewerModal,
    GoogleSitesModal,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly profile = TEACHER_PROFILE;
  readonly categories = NAV_CATEGORIES;

  readonly activeCategoryId = signal<CategoryId>('basic');
  readonly activeSubpageId = signal<SubpageId>('home');
  readonly mobileMenuOpen = signal<boolean>(false);
  readonly activePdfCourse = signal<PdfDocumentItem | null>(null);
  readonly exportModalOpen = signal<boolean>(false);

  readonly searchControl = new FormControl<string>('', { nonNullable: true });
  readonly searchQuery = signal<string>('');
  readonly searchResults = computed(() => searchKmPortal(this.searchQuery()));

  readonly activeCategory = computed(() => getCategoryById(this.activeCategoryId()));
  readonly activeMenuItem = computed(
    () =>
      this.sidebarMenuItems.find((m) => m.id === this.activeSubpageId()) ??
      this.sidebarMenuItems[0],
  );

  // Top Horizontal Ribbon Navigation (matching reference design)
  readonly ribbonNavItems: { label: string; icon: string; subpage: SubpageId; matchSubpages: SubpageId[] }[] = [
    { label: 'หน้าแรก', icon: 'home', subpage: 'home', matchSubpages: ['home'] },
    { label: 'ประวัติและข้อมูลครู', icon: 'badge', subpage: 'contact', matchSubpages: ['contact'] },
    { label: 'ภาระหน้าที่', icon: 'work', subpage: 'schedule', matchSubpages: ['schedule'] },
    { label: 'แผนการสอน', icon: 'menu_book', subpage: 'syllabus', matchSubpages: ['syllabus', 'curriculum-report', 'supervision'] },
    { label: 'ผลงานและกิจกรรม', icon: 'workspace_premium', subpage: 'student-works', matchSubpages: ['student-works', 'student-care', 'activities'] },
    { label: 'คลังสื่อและวิจัย', icon: 'folder_special', subpage: 'media', matchSubpages: ['media', 'car', 'pa', 'challenge', 'plc', 'tsar'] },
  ];

  // Left Sidebar Menu Items (matching reference template 'เมนูหลัก' list)
  readonly sidebarMenuItems: PortalMenuItem[] = [
    { id: 'home', label: 'หน้าแรก (Home)', icon: 'home' },
    { id: 'contact', label: 'ประวัติและข้อมูลติดต่อ', icon: 'person' },
    { id: 'schedule', label: 'ภาระหน้าที่และตารางสอน', icon: 'calendar_month' },
    { id: 'syllabus', label: 'แผนการจัดการเรียนรู้ (8 แผน)', icon: 'menu_book' },
    { id: 'media', label: 'คลังสื่อและใบงาน 1.1–5.4', icon: 'folder' },
    { id: 'curriculum-report', label: 'รายงานการใช้หลักสูตร', icon: 'analytics' },
    { id: 'supervision', label: 'นิเทศการสอน (29/30)', icon: 'fact_check' },
    { id: 'car', label: 'วิจัยในชั้นเรียน (CAR)', icon: 'science' },
    { id: 'pa', label: 'PA ข้อตกลงพัฒนางาน', icon: 'assignment_turned_in' },
    { id: 'plc', label: 'PLC ชุมชนเรียนรู้', icon: 'groups' },
    { id: 'tsar', label: 'T-SAR ประเมินตนเอง', icon: 'description' },
    { id: 'student-works', label: 'ผลงานนักเรียน', icon: 'emoji_events' },
    { id: 'activities', label: 'กิจกรรมพัฒนาสมรรถนะฯ', icon: 'star' },
    { id: 'student-care', label: 'ดูแลช่วยเหลือนักเรียน', icon: 'favorite' },
  ];

  selectCategory(categoryId: CategoryId): void {
    const category = getCategoryById(categoryId);
    this.activeCategoryId.set(categoryId);
    this.activeSubpageId.set(category.subpages[0].id);
    this.mobileMenuOpen.set(false);
    this.clearSearch();
    this.scrollToTop();
  }

  selectSubpage(subpageId: SubpageId): void {
    const categoryId = findCategoryForSubpage(subpageId);
    this.activeCategoryId.set(categoryId);
    this.activeSubpageId.set(subpageId);
    this.mobileMenuOpen.set(false);
    this.clearSearch();
    this.scrollToTop();
  }

  isRibbonActive(matchSubpages: SubpageId[]): boolean {
    return matchSubpages.includes(this.activeSubpageId());
  }

  onSearchInput(): void {
    this.searchQuery.set(this.searchControl.value);
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.searchQuery.set('');
  }

  openPdfModal(doc: PdfDocumentItem): void {
    this.activePdfCourse.set(doc);
  }

  closePdfModal(): void {
    this.activePdfCourse.set(null);
  }

  openExportModal(): void {
    this.exportModalOpen.set(true);
    this.mobileMenuOpen.set(false);
  }

  closeExportModal(): void {
    this.exportModalOpen.set(false);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  private scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
