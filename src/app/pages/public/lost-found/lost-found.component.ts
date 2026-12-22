
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

type ReportType = 'Hilang' | 'Ditemukan';

interface LostFoundItem {
  id: number;
  name: string;
  type: ReportType;
  category: string;
  location: string;
  date: string;
  description: string;
  contact: string;
  image: string;
  status: string;
  studentName: string;
  studentNim: string;
}

interface LaporanDatabase {
  id: number;
  nama_barang: string;
  jenis_laporan: ReportType;
  kategori: string | null;
  lokasi: string | null;
  tanggal: string | null;
  deskripsi: string | null;
  kontak: string | null;
  gambar: string | null;
  status: string | null;
  nama_mahasiswa: string | null;
  nim: string | null;
}

@Component({
  selector: 'app-lost-found',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './lost-found.component.html',
})
export class LostFoundComponent implements OnInit {

  private apiUrl = 'http://localhost:3000/api/laporan';

  activeTab: 'Semua' | ReportType = 'Semua';
  searchTerm = '';
  showForm = false;
  selectedItem: LostFoundItem | null = null;
  notice = '';
  submitting = false;

  form: {
    type: ReportType;
    name: string;
    category: string;
    location: string;
    date: string;
    description: string;
    contact: string;
    image: string;
    studentName: string;
    studentNim: string;
  } = this.emptyForm();

  items: LostFoundItem[] = [];

  ngOnInit(): void {
    this.loadReports();
  }

  // Mengambil laporan dari database
  async loadReports(): Promise<void> {
    try {
      const response = await fetch(this.apiUrl);

      if (!response.ok) {
        throw new Error('Gagal mengambil laporan dari database.');
      }

      const data: LaporanDatabase[] = await response.json();

      this.items = data.map(item => this.mapReport(item));

    } catch (error) {
      console.error('Error mengambil laporan:', error);
      this.notice = 'Gagal terhubung ke backend. Pastikan server berjalan.';
    }
  }

  // Mengubah data database menjadi data tampilan
  private mapReport(item: LaporanDatabase): LostFoundItem {
    return {
      id: item.id,
      name: item.nama_barang,
      type: item.jenis_laporan,
      category: item.kategori || 'Lainnya',
      location: item.lokasi || '',
      date: item.tanggal ? item.tanggal.slice(0, 10) : '',
      description: item.deskripsi || '',
      contact: item.kontak || '',

      image: item.gambar ||
        'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=900&auto=format&fit=crop',

      status: item.status || 'Aktif',

      studentName: item.nama_mahasiswa || '',
      studentNim: item.nim ? String(item.nim) : ''
    };
  }

  // Mengecek apakah laporan kehilangan sudah ditemukan
  isFound(item: LostFoundItem): boolean {
    const status = (item.status || '').toLowerCase().trim();

    return item.type === 'Hilang' && (
      status === 'selesai' ||
      status === 'ditemukan'
    );
  }

  // Menyamakan format nama barang untuk perbandingan
  private normalizeName(name: string): string {
    return (name || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ');
  }

  // Mengecek apakah laporan Hilang yang selesai
  // sudah memiliki laporan Ditemukan dengan nama sama
  private isDuplicateCompletedLostReport(item: LostFoundItem): boolean {

    if (item.type !== 'Hilang' || !this.isFound(item)) {
      return false;
    }

    const itemName = this.normalizeName(item.name);

    return this.items.some(other =>
      other.type === 'Ditemukan' &&
      this.normalizeName(other.name) === itemName
    );
  }

  // Menghitung jumlah barang hilang yang belum ditemukan
  get lostCount(): number {
    return this.items.filter(item =>
      item.type === 'Hilang' && !this.isFound(item)
    ).length;
  }

  // Menghitung jumlah barang ditemukan tanpa kartu duplikat
  get foundCount(): number {
    return this.items.filter(item =>
      (
        item.type === 'Ditemukan' ||
        this.isFound(item)
      ) &&
      !this.isDuplicateCompletedLostReport(item)
    ).length;
  }

  // Filter barang berdasarkan tab dan pencarian
  get filteredItems(): LostFoundItem[] {
    const q = this.searchTerm.toLowerCase().trim();

    return this.items.filter(item => {

      // Sembunyikan laporan Hilang yang sudah selesai
      // jika sudah ada laporan Ditemukan dengan nama sama
      if (this.isDuplicateCompletedLostReport(item)) {
        return false;
      }

      const isLost =
        item.type === 'Hilang' && !this.isFound(item);

      const isFoundItem =
        item.type === 'Ditemukan' || this.isFound(item);

      const matchesTab =
        this.activeTab === 'Semua' ||
        (this.activeTab === 'Hilang' && isLost) ||
        (this.activeTab === 'Ditemukan' && isFoundItem);

      const matchesSearch = [
        item.name,
        item.category,
        item.location,
        item.description,
        item.studentName,
        item.studentNim
      ].some(value =>
        (value || '').toLowerCase().includes(q)
      );

      return matchesTab && matchesSearch;
    });
  }

  // Mengganti tab
  setTab(tab: 'Semua' | ReportType): void {
    this.activeTab = tab;
  }

  // Membuka detail barang
  openDetail(item: LostFoundItem): void {
    this.selectedItem = item;
    this.showForm = false;
  }

  // Kembali ke daftar barang
  backToList(): void {
    this.selectedItem = null;
    this.showForm = false;
    this.notice = '';
  }

  // Mengubah laporan lama menjadi barang ditemukan
  async markAsFound(item: LostFoundItem): Promise<void> {

    if (this.submitting) return;

    if (item.type !== 'Hilang') {
      this.notice = 'Barang ini bukan laporan kehilangan.';
      return;
    }

    if (this.isFound(item)) {
      this.notice = 'Barang ini sudah ditandai ditemukan.';
      return;
    }

    const confirmation = window.confirm(
      `Apakah benar ${item.name} sudah ditemukan?`
    );

    if (!confirmation) return;

    this.submitting = true;
    this.notice = '';

    try {
      const response = await fetch(
        `${this.apiUrl}/${item.id}/ditemukan`,
        {
          method: 'PATCH'
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.error || 'Gagal memperbarui laporan.'
        );
      }

      await this.loadReports();

      this.selectedItem = null;
      this.showForm = false;
      this.activeTab = 'Ditemukan';
      this.searchTerm = '';

      this.notice =
        `${item.name} berhasil diperbarui menjadi barang ditemukan.`;

    } catch (error) {
      console.error('Error memperbarui laporan:', error);

      this.notice = error instanceof Error
        ? error.message
        : 'Gagal memperbarui status barang.';

    } finally {
      this.submitting = false;
    }
  }

  // Membuka kontak pelapor
  openContact(item: LostFoundItem): void {
    const contact = (item.contact || '').trim();

    const emailMatch = contact.match(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
    );

    if (emailMatch) {
      window.open(
        `mailto:${emailMatch[0]}`,
        '_blank',
        'noopener,noreferrer'
      );

      this.notice = '';
      return;
    }

    let digits = contact.replace(/\D/g, '');

    if (digits.startsWith('0')) {
      digits = `62${digits.slice(1)}`;
    } else if (digits.startsWith('8')) {
      digits = `62${digits}`;
    }

    if (digits.length >= 10 && digits.length <= 15) {
      window.open(
        `https://wa.me/${digits}`,
        '_blank',
        'noopener,noreferrer'
      );

      this.notice = '';
      return;
    }

    this.notice =
      'Kontak pelapor belum tersedia atau belum berupa nomor WhatsApp/email. Silakan hubungi bagian kemahasiswaan.';
  }

  // Membuka formulir laporan baru
  openForm(type: ReportType): void {
    this.selectedItem = null;
    this.form = this.emptyForm();
    this.form.type = type;
    this.notice = '';
    this.showForm = true;
  }

  // Menutup formulir
  closeForm(): void {
    this.showForm = false;
  }

  // Memilih foto barang
  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.notice = 'File harus berupa gambar/foto.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.notice = 'Ukuran foto maksimal 5 MB.';
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.form.image = String(reader.result || '');
      this.notice = '';
    };

    reader.onerror = () => {
      this.notice = 'Foto gagal dibaca. Silakan pilih foto lain.';
    };

    reader.readAsDataURL(file);
  }

  // Menghapus foto
  removePhoto(input: HTMLInputElement): void {
    this.form.image = '';
    input.value = '';
  }

  // Menyimpan laporan baru ke database
  async submitReport(): Promise<void> {

    if (this.submitting) return;

    if (
      !this.form.name.trim() ||
      !this.form.location.trim() ||
      !this.form.date ||
      !this.form.contact.trim()
    ) {
      this.notice =
        'Mohon lengkapi nama barang, lokasi, tanggal, dan kontak.';
      return;
    }

    // Nama mahasiswa dan NIM wajib untuk laporan barang hilang
    if (
      this.form.type === 'Hilang' &&
      (
        !this.form.studentName.trim() ||
        !this.form.studentNim.trim()
      )
    ) {
      this.notice =
        'Nama mahasiswa dan NIM wajib diisi untuk laporan barang hilang.';
      return;
    }

    this.submitting = true;
    this.notice = '';

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nama_mahasiswa: this.form.type === 'Hilang'
            ? this.form.studentName.trim()
            : '',

          nim: this.form.type === 'Hilang'
            ? this.form.studentNim.trim()
            : '',

          nama_barang: this.form.name.trim(),
          jenis_laporan: this.form.type,
          kategori: this.form.category,
          lokasi: this.form.location.trim(),
          tanggal: this.form.date,
          deskripsi: this.form.description.trim(),
          kontak: this.form.contact.trim(),

          gambar: this.form.image ||
            'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=900&auto=format&fit=crop'
        })
      });

      if (!response.ok) {
        const errorData = await response.text();

        console.error('Status Error:', response.status);
        console.error('Detail Error:', errorData);

        throw new Error(
          errorData || 'Gagal menyimpan laporan.'
        );
      }

      await this.loadReports();

      this.activeTab = 'Semua';
      this.searchTerm = '';
      this.showForm = false;

      this.notice =
        'Laporan berhasil disimpan ke database. Terima kasih sudah membantu warga kampus!';

    } catch (error) {
      console.error('Error menyimpan laporan:', error);

      this.notice = error instanceof Error
        ? 'Laporan gagal disimpan: ' + error.message
        : 'Laporan gagal disimpan. Periksa koneksi backend dan coba lagi.';

    } finally {
      this.submitting = false;
    }
  }

  // Form kosong
  private emptyForm() {
    return {
      type: 'Hilang' as ReportType,
      name: '',
      category: 'Lainnya',
      location: '',
      date: '',
      description: '',
      contact: '',
      image: '',
      studentName: '',
      studentNim: ''
    };
  }
}
