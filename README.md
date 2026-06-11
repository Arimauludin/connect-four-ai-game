# Proyek Kecerdasan Buatan: Simulasi Adversarial Search pada Game Connect Four (7x6)

Proyek ini merupakan implementasi dan simulasi berbasis web interaktif untuk permainan **Connect Four** ukuran standar (7 kolom x 6 baris). Aplikasi ini mempertemukan pemain manusia (*Human*) melawan Agen AI cerdas (*Competitive Agent*) menggunakan algoritma **Minimax** yang dioptimasi dengan metode **Alpha-Beta Pruning**. 

Proyek ini dibangun dari nol (*scratch*) tanpa menggunakan pustaka (*library*) eksternal untuk pemrosesan algoritmanya, guna memenuhi standar integritas akademik dan penilaian portofolio digital.

---

## 🚀 Fitur Utama Aplikasi

Sesuai dengan spesifikasi fitur wajib pada modul tugas, aplikasi ini menyediakan:
1. **Mode Human vs AI:** Pemain (Koin Merah) dapat bertanding secara langsung dan *real-time* melawan AI (Koin Kuning).
2. **Toggle Mode Algoritma:** Tombol interaktif untuk berpindah dari mode Minimax Murni ke mode Minimax + Alpha-Beta Pruning guna melihat perbedaan kinerja secara langsung.
3. **Pengaturan Kedalaman (Depth):** Menu pilihan bagi pengguna untuk mengatur tingkat kedalaman pencarian pohon keputusan (*game tree*) mulai dari level 1 hingga level 5.
4. **Tampilan Panel Metrik (Counter):** Indikator presisi yang menampilkan jumlah node yang dievaluasi serta durasi waktu eksekusi komputasi dalam satuan milidetik (ms).
5. **Visualisasi Game Tree:** Komponen grafis di bagian bawah antarmuka yang menampilkan data pohon keputusan 3 level teratas dari langkah aktif beserta penanda cabang yang berhasil dipangkas (`PRUNED`).
6. **Desain Responsif (UI/UX):** Antarmuka modern bertema *Sophisticated Dark Mode* yang nyaman digunakan baik pada perangkat desktop maupun mobile.

---

## 🛠️ Stack Teknologi

* **Frontend Utama:** HTML5, CSS3 (CSS Grid & Flexbox), dan Vanilla JavaScript (ES6+).
* **Version Control & Hosting:** Git, GitHub (Public Repository), dan GitHub Pages (atau penyedia domain .my.id).

---

## 💻 Cara Menjalankan Program Secara Lokal

Untuk menjalankan aplikasi ini di komputer lokal Anda, ikuti langkah-langkah mudah berikut:

### Metode 1: Menggunakan Git (Direkomendasikan)
1. **Clone Repositori**
   Buka terminal atau command prompt, lalu jalankan perintah berikut:
   ```bash
   git clone [https://github.com/arimaludin/adversarial-search-301240044.git](https://github.com/arimaludin/adversarial-search-301240044.git)