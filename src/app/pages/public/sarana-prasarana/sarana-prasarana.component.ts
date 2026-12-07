import {
  Component,
  AfterViewInit,
  ViewChild,
  ViewChildren,
  QueryList,
  ElementRef,
  ChangeDetectorRef,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HeroSectionComponent } from '../../../shared/components/hero-section/hero-section.component';
import { fadeSlideUp, staggerContainer } from '../../../shared/animations/custom-animations';
import { observeElement } from '../../../shared/utils/observer-utils';

interface Facility {
  name: string;
  description: string;
  image: string;
}

interface FacilityCategory {
  title: string;
  items: Facility[];
}

@Component({
  selector: 'app-sarana-prasarana',
  standalone: true,
  imports: [CommonModule, HeroSectionComponent],
  templateUrl: './sarana-prasarana.component.html',
  styleUrls: ['./sarana-prasarana.component.css'],
  animations: [fadeSlideUp, staggerContainer], // Mendaftarkan animasi
})
export class SaranaPrasaranaComponent implements AfterViewInit {
  // --- Data Variables ---
  facilities: FacilityCategory[] = [
    {
      title: 'Fasilitas Akademik',
      items: [
        {
          name: 'Laboratorium Komputer',
          description:
            'Laboratorium komputer modern dengan spesifikasi tinggi untuk menunjang praktikum pemrograman, desain grafis, dan jaringan komputer.',
          image: '../../../../assets/saranaprasarana/labkom.jpg',
        },
        {
          name: 'Bengkel Otomotif',
          description:
            'Bengkel otomotif terampil menyediakan praktik perawatan, perbaikan, dan diagnostik kendaraan bermotor.',
          image: '../../../../assets/saranaprasarana/bengkel_otomotif.jpg',
        },
        {
          name: 'Bengkel Sipil',
          description: 'Bengkel sipil praktis untuk praktik konstruksi, tanah, dan material dengan peralatan lengkap.',
          image: '../../../../assets/saranaprasarana/bengkel_sipil.jpg',
        },
        {
          name: 'Ruang Kuliah',
          description: 'Ruang kuliah representatif, berkapasitas besar dengan tata suara dan presentasi modern.',
          image: '../../../../assets/saranaprasarana/ruang_kuliah.jpg',
        },
        {
          name: 'Ruang Kelas Bersama',
          description: 'Ruang kelas bersama fleksibel, dilengkapi peralatan multimedia untuk pembelajaran kolaboratif.',
          image: '../../../../assets/saranaprasarana/ruang_kelas_bersama.jpg',
        },
        {
          name: 'Perpustakaan',
          description: 'Perpustakaan modern dengan koleksi lengkap, ruang baca nyaman, dan layanan referensi akademik.',
          image: '../../../../assets/saranaprasarana/perpustakaan.jpg',
        },
      ],
    },
    {
      title: 'Fasilitas Umum',
      items: [
        {
          name: 'Kantin',
          description:
            'Area makan yang bersih dan higienis menyajikan berbagai pilihan makanan dan minuman dengan harga terjangkau.',
          image: '../../../../assets/saranaprasarana/kantin.jpg',
        },
        {
          name: 'Musholla',
          description:
            'Tempat ibadah yang nyaman dan bersih untuk civitas akademika, dilengkapi tempat wudhu yang memadai.',
          image: '../../../../assets/saranaprasarana/musholla.jpg',
        },
        {
          name: 'Area Parkir',
          description: 'Area parkir luas, aman, dan tertata rapi untuk kendaraan mahasiswa serta tamu kampus.',
          image: '../../../../assets/saranaprasarana/parkir.jpg',
        },
        {
          name: 'Toilet Umum',
          description:
            'Toilet umum bersih dan ramah akses, dilengkapi fasilitas higienis untuk kenyamanan sivitas kampus.',
          image: '../../../../assets/saranaprasarana/toilet.jpg',
        },
      ],
    },
  ];

  // --- Animation State ---
  animState = {
    heroTitle: 'hidden',
    heroText: 'hidden',
  };

  // Array untuk menyimpan state animasi per kategori (karena di-looping)
  categoryStates: string[] = this.facilities.map(() => 'hidden');

  // --- View References ---
  @ViewChild('heroTitleRef') heroTitleRef!: ElementRef;
  @ViewChild('heroTextRef') heroTextRef!: ElementRef;

  // Menggunakan ViewChildren untuk elemen yang berada dalam *ngFor
  @ViewChildren('categoryRef') categoryRefs!: QueryList<ElementRef>;

  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private cdr: ChangeDetectorRef,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    // 1. Observe Hero Title
    observeElement(
      this.heroTitleRef,
      () => {
        this.animState.heroTitle = 'visible';
        this.cdr.detectChanges();
      },
      0.1,
    );

    // 2. Observe Hero Text
    observeElement(
      this.heroTextRef,
      () => {
        this.animState.heroText = 'visible';
        this.cdr.detectChanges();
      },
      0.1,
    );

    // 3. Observe Categories (Dynamic Loop)
    this.categoryRefs.forEach((ref, index) => {
      observeElement(
        ref,
        () => {
          // Set state hanya untuk kategori index ini
          this.categoryStates[index] = 'visible';
          this.cdr.detectChanges();
        },
        0.2,
      ); // Sedikit delay
    });
  }
}
