import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

 type ReportType = 'Hilang' | 'Ditemukan';
 interface LostFoundItem {
  id: number; name: string; type: ReportType; category: string; location: string;
  date: string; description: string; contact: string; image: string; status: string;
 }

@Component({
  selector: 'app-lost-found', standalone: true, imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './lost-found.component.html',
})
export class LostFoundComponent {
  activeTab: 'Semua' | ReportType = 'Semua';
  searchTerm = '';
  showForm = false;
  selectedItem: LostFoundItem | null = null;
  notice = '';
  form: { type: ReportType; name: string; category: string; location: string; date: string; description: string; contact: string; image: string } = this.emptyForm();

  items: LostFoundItem[] = [
    { id: 1, name: 'Tas Ransel Hitam', type: 'Hilang', category: 'Tas', location: 'Gedung A', date: '2026-11-28', description: 'Tas ransel warna hitam dengan logo kampus, terakhir terlihat di ruang kelas Gedung A.', contact: 'Hubungi pelapor melalui bagian kemahasiswaan', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=900&auto=format&fit=crop', status: 'Menunggu Verifikasi' },
    { id: 2, name: 'AirPods', type: 'Ditemukan', category: 'Elektronik', location: 'Perpustakaan', date: '2026-11-27', description: 'AirPods ditemukan di area perpustakaan.', contact: 'Hubungi bagian kemahasiswaan', image: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?q=80&w=900&auto=format&fit=crop', status: 'Menunggu pemilik' },
    { id: 3, name: 'Dompet Kulit', type: 'Hilang', category: 'Aksesori', location: 'Area Parkir', date: '2026-11-25', description: 'Dompet kulit warna hitam, terakhir terlihat di area parkir kampus.', contact: 'Hubungi pelapor melalui bagian kemahasiswaan', image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?q=80&w=900&auto=format&fit=crop', status: 'Belum ditemukan' },
    { id: 4, name: 'Tumbler', type: 'Ditemukan', category: 'Perlengkapan', location: 'Lobby Kampus', date: '2026-11-24', description: 'Tumbler tertinggal di lobby kampus.', contact: 'Hubungi bagian kemahasiswaan', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=900&auto=format&fit=crop', status: 'Menunggu pemilik' },
  ];

  get lostCount(): number { return this.items.filter(item => item.type === 'Hilang').length; }
  get foundCount(): number { return this.items.filter(item => item.type === 'Ditemukan').length; }

  get filteredItems(): LostFoundItem[] {
    const q = this.searchTerm.toLowerCase().trim();
    return this.items.filter(item => (this.activeTab === 'Semua' || item.type === this.activeTab) &&
      [item.name, item.category, item.location, item.description].some(value => value.toLowerCase().includes(q)));
  }

  setTab(tab: 'Semua' | ReportType) { this.activeTab = tab; }
  openDetail(item: LostFoundItem) { this.selectedItem = item; this.showForm = false; }
  backToList() { this.selectedItem = null; this.showForm = false; this.notice = ''; }

  openContact(item: LostFoundItem) {
    const contact = (item.contact || '').trim();
    const emailMatch = contact.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);

    if (emailMatch) {
      window.open(`mailto:${emailMatch[0]}`, '_blank', 'noopener,noreferrer');
      this.notice = '';
      return;
    }

    let digits = contact.replace(/\D/g, '');
    if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
    else if (digits.startsWith('8')) digits = `62${digits}`;

    if (digits.length >= 10 && digits.length <= 15) {
      window.open(`https://wa.me/${digits}`, '_blank', 'noopener,noreferrer');
      this.notice = '';
      return;
    }

    this.notice = 'Kontak pelapor belum tersedia atau belum berupa nomor WhatsApp/email. Silakan hubungi bagian kemahasiswaan.';
  }
  openForm(type: ReportType) { this.selectedItem = null; this.form = this.emptyForm(); this.form.type = type; this.notice = ''; this.showForm = true; }
  closeForm() { this.showForm = false; }

  onPhotoSelected(event: Event) {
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

  removePhoto(input: HTMLInputElement) {
    this.form.image = '';
    input.value = '';
  }

  submitReport() {
    if (!this.form.name.trim() || !this.form.location.trim() || !this.form.date || !this.form.contact.trim()) return;
    this.items = [{
      id: Date.now(), name: this.form.name.trim(), type: this.form.type, category: this.form.category,
      location: this.form.location.trim(), date: this.form.date, description: this.form.description.trim(),
      contact: this.form.contact.trim(), image: this.form.image || 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=900&auto=format&fit=crop',
      status: this.form.type === 'Hilang' ? 'Belum ditemukan' : 'Menunggu pemilik',
    }, ...this.items];
    this.activeTab = 'Semua'; this.searchTerm = ''; this.showForm = false;
    this.notice = 'Laporan berhasil ditambahkan. Terima kasih sudah membantu warga kampus!';
  }

  private emptyForm() { return { type: 'Hilang' as ReportType, name: '', category: 'Lainnya', location: '', date: '', description: '', contact: '', image: '' }; }
}
