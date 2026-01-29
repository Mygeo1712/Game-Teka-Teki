# CrossGen - Aplikasi Pembuat & Pemain Teka-Teki Silang (TTS)

Aplikasi web sederhana untuk membuat dan memainkan teka-teki silang (crossword) dengan algoritma otomatis dan fitur tracking waktu.

## 🎯 Apa Ini & Untuk Apa?

**CrossGen** memudahkan siapa saja untuk:
1. **Membuat teka-teki silang** tanpa ribet - tinggal input kata dan clue, algoritma yang atur sisanya
2. **Memainkan teka-teki** yang telah dibuat - dengan timer, hints, dan progress tracking
3. **Melihat rekor waktu** tercepat untuk setiap puzzle

Cocok untuk:
- Hiburan keluarga/teman
- Pembelajaran bahasa
- Game event
- Koleksi puzzle pribadi

## 📋 Fitur Utama (Semua Berjalan 100%)

### 1️⃣ Admin Panel - Pembuat Puzzle
**Yang bisa kamu lakukan:**
- Input kata (5-15 kata) + petunjuk (clue) untuk masing-masing
- Klik "Generate" → sistem otomatis atur posisi kata di grid
- Lihat preview hasil sebelum disimpan
- Klik "Publish" → simpan ke database
- Lihat daftar semua puzzle yang pernah dibuat

**Gimana caranya?**
1. Buka aplikasi, pilih "Create Puzzle"
2. Input minimal 5 kata dengan clue (tidak ada spasi)
3. Klik Generate → preview grid tampil
4. Sesuaikan judul, klik Publish
5. Selesai! Puzzle tersimpan dengan ID unik

### 2️⃣ Player - Pemain Puzzle
**Yang bisa kamu lakukan:**
- Klik cell di grid untuk mulai ngisi
- Ketik huruf pake keyboard
- Pindah antar cell pake arrow keys atau klik
- Lihat daftar clue (Across & Down)
- Gunakan 3x hints untuk reveal huruf
- Klik "Check" untuk validasi jawaban
- Saat selesai → timer berhenti, waktu tersimpan otomatis

**Gimana cara mainnya?**
1. Dari daftar puzzle, pilih salah satu
2. Klik grid cell tempat kamu mau mulai
3. Ketik huruf-huruf jawaban
4. Ganti arah (horizontal/vertical) pake arrow keys atau klik ulang cell
5. Habis, klik "Check" untuk lihat hasil
6. Kalau benar, waktu tercepat otomatis tercatat!

### 3️⃣ Tracking Waktu & Rekor
**Sistem otomatis catat:**
- Waktu setiap kali kamu menyelesaikan puzzle
- Rekor tercepat (best time) untuk puzzle itu
- Berapa kali puzzle sudah dimainin

**Dimana lihatnya?**
- Di halaman main: "Best time: X:XXs (Y plays)"
- Di daftar puzzle: 🏆 badge dengan rekor tercepat
- Saat selesai: "Record saved! 🎉"

## 🛠️ Tech (Yang Dipakai)

| Bagian | Teknologi |
|--------|-----------|
| **Frontend (Tampilan)** | React + TypeScript (UI interaktif) |
| **Backend (Server)** | Node.js + Express (terima/kirim data) |
| **Database** | PostgreSQL (simpan puzzle & rekor) |
| **Build** | Vite (compile code jadi fast) |
| **Styling** | Tailwind CSS (design) |

**Kenapa pilihan ini?**
- React: Populer, mudah buat interactive UI
- Node.js: JavaScript di server, same language
- PostgreSQL: Database reliable, bisa handle banyak data
- Vite: Build super cepat (milliseconds)

## 🚀 Cara Menjalankan (5 Menit)

### Syarat Awal
- Installed: Node.js 22+, PostgreSQL 15+
- Database "api_demo" sudah ada dengan credentials:
  - User: postgres
  - Password: #17Des2003

### Step 1: Setup Lokal
```bash
cd TTS
npm install          # Download library
```

### Step 2: Start Backend (Terminal 1)
```bash
node server.cjs
# Output: Server running at http://localhost:3000
```

### Step 3: Start Frontend (Terminal 2)
```bash
npm run dev
# Output: Local: http://localhost:5173
```

### Step 4: Buka Browser
Buka `http://localhost:5173` dan mulai bikin puzzle!

### Build untuk Production
```bash
npm run build        # Compile to dist/
npm run preview      # Test production build
```

### Pakai Docker (Semua Otomatis)
```bash
docker-compose up --build
# Frontend: http://localhost:5173
# Backend: http://localhost:3000
# DB: localhost:5432
```

## 📊 Bagaimana Database Tracking Waktu?

### 1. Schema (Struktur Table)
Tabel **puzzles** di PostgreSQL:
```sql
- url_id (text)           -- ID unik puzzle
- title (text)            -- Nama puzzle
- grid_data (json)        -- Grid jawaban
- clues (json)            -- Daftar kata & clue
- created_at (timestamp)  -- Kapan dibuat
- best_time (integer)     -- Rekor tercepat (detik)
- times_played (integer)  -- Berapa kali dimainkan
```

**Kenapa struktur ini?**
- `best_time`: Nyimpan rekor tercepat aja, bukan semua waktu
- `times_played`: Tracking populeritas
- JSON untuk `grid_data` & `clues`: Fleksibel, bisa menyimpan struktur kompleks

### 2. Flow Waktu (Step-by-Step)

#### Saat Player Mulai Main:
```
1. PlayerPage state: startTime = Date.now()
2. Interval: setiap detik, time = (now - startTime) / 1000
3. Timer tampil: 0:00 → 0:01 → 0:02 ... terus jalan
```

#### Saat Player Klik "Check":
```
1. Validasi jawaban (benar/salah)
2. Kalau BENAR:
   a. Hitung solveTime = current_time (detik)
   b. POST ke API: /puzzles/{id}/solve dengan { solveTime }
```

#### Di Server (Backend):
```javascript
// server.cjs
POST /api/puzzles/:id/solve
Input: { solveTime: 156 } // 2:36 dalam detik

1. Ambil current best_time dari database
2. Hitung: newBestTime = Math.min(best_time, solveTime)
3. Hitung: newTimesPlayed = times_played + 1
4. UPDATE database

Response: {
  success: true,
  bestTime: 156,
  timesPlayed: 5,
  isNewRecord: true  // Kalau ini rekor baru
}
```

#### Di Client (Frontend):
```typescript
// PlayerPage.tsx
api.recordSolve(puzzleId, time)
  .then(res => {
    if (res.isNewRecord) {
      showNotification("Record saved! 🎉")
    }
  })
```

### 3. Query Database (SQL Explanation)

#### Ambil puzzle dengan best time:
```sql
SELECT best_time, times_played FROM puzzles WHERE url_id = $1;
```
**Artinya:** Ambil rekor & jumlah main dari puzzle ini

#### Update rekor baru:
```sql
UPDATE puzzles 
SET best_time = $1, times_played = $2 
WHERE url_id = $3;
```
**Artinya:** Update rekor terbaru (kalau ini lebih cepat) & tambah counter

### 4. Logika Rekor (Pseudocode)
```
Kalau newTime < bestTime:
  → Best time = newTime (rekor baru!)
  → isNewRecord = true
  
Kalau newTime >= bestTime:
  → Best time tetap (rekor lama) 
  → isNewRecord = false
```

**Kenapa `Math.min()`?**
- Ambil yang lebih kecil (lebih cepat)
- Jadi rekor selalu yang tercepat

### 5. Leaderboard (Dari Best Time)
Ranking puzzle berdasarkan best_time:
```javascript
// Di halaman landing
{p.bestTime && (
  <p>🏆 Best: {formatTime(p.bestTime)} ({p.timesPlayed} plays)</p>
)}
```

**Tampilannya:**
```
Puzzle 1: 🏆 Best: 1:45s (12 plays)
Puzzle 2: 🏆 Best: 3:22s (5 plays)
Puzzle 3: 🏆 Best: 0:58s (24 plays)  ← Tercepat!
```

## 🧠 Algoritma Grid Generator (Simplify)

**Tujuan:** Dari daftar kata, otomatis buat grid teka-teki yang bagus

**Cara kerjanya (Simple):**
1. Sort kata dari terpanjang → terpendek
2. Letakin kata pertama horizontal di posisi (0,0)
3. Untuk setiap kata berikutnya:
   - Cari huruf yang cocok dengan kata yang sudah ada
   - Tentukan posisi baru (vertical/horizontal)
   - Kalau valid (tidak overlap), letakkan di sana
4. Coba 3x dengan arrangement berbeda, pilih yang terbaik
5. Hitung difficulty: Easy/Medium/Hard

**Kenapa coba 3x?**
- Guarantee hasil yang bagus
- Bisa terhindar dari "placement terlalu sepi"

## 📱 Compatibility

- ✅ Desktop (tested)
- ✅ Tablet (responsive layout)
- ✅ Mobile (grid shrink, single column)
- ✅ Dark mode (toggle di bawah kanan)

## 📖 API Endpoints

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/puzzles` | Ambil semua puzzle |
| GET | `/api/puzzles/:id` | Ambil satu puzzle |
| POST | `/api/puzzles` | Buat puzzle baru |
| POST | `/api/puzzles/:id/solve` | Catat waktu selesai |
| DELETE | `/api/puzzles/:id` | Hapus puzzle |

**Contoh POST solve:**
```bash
curl -X POST http://localhost:3000/api/puzzles/abc123/solve \
  -H "Content-Type: application/json" \
  -d '{"solveTime": 156}'

# Response:
# {
#   "success": true,
#   "bestTime": 156,
#   "timesPlayed": 5,
#   "isNewRecord": true
# }
```

## 🐛 Troubleshooting

**Q: "Database connection error"**
A: Pastikan PostgreSQL running dan database "api_demo" ada
```bash
createdb -U postgres api_demo
```

**Q: "Port 3000 sudah dipakai"**
A: Kill process lama dulu
```bash
# Windows: 
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

**Q: "Puzzle tidak tersimpan"**
A: Cek backend running dan pastikan judul + minimal 5 kata

**Q: "Timer tidak akurat"**
A: Timer bergantung browser refresh rate, wajar ±0.1s

## 🎓 Learning Points

Proyek ini demonstrate:
1. **Algorithm** - Smart grid placement dengan multiple attempts
2. **Fullstack** - React frontend + Express backend + PostgreSQL
3. **Database** - Proper schema design untuk tracking
4. **Real-time** - Timer & live progress updates
5. **UX** - Timer, hints, progress bar, dark mode

## 📝 Code Structure

```
TTS/
├── server.cjs              # Backend server
├── components/
│   ├── AdminPage.tsx       # Buat puzzle
│   ├── PlayerPage.tsx      # Main puzzle
│   └── LandingPage.tsx     # Daftar & home
├── services/
│   └── api.ts             # REST client
├── utils/
│   └── crosswordGenerator.ts  # Algorithm
└── context/
    └── ThemeContext.tsx   # Dark mode
```

## ✨ Highlights

- ✅ **Semua fitur wajib berjalan 100%**
- ✅ **Database tracking otomatis** (best time & play count)
- ✅ **Timer akurat** (real-time countdown)
- ✅ **Hints system** (3x reveal per puzzle)
- ✅ **Dark mode** (save preference)
- ✅ **Responsive design** (desktop → mobile)
- ✅ **Clean code** (TypeScript, error handling)
- ✅ **Docker ready** (one-command deploy)

## 📄 License

MIT - Free to use & modify

---

**Status:** ✅ Production Ready
**Date:** January 2026
**For:** Memento Game Studios Technical Test

Pertanyaan? Lihat TECHNICAL.md untuk deep-dive algoritma.
