# 📊 Time Tracking Explained - Bahasa Normal

## Pertanyaan: "Gimana Database Bisa Handle Waktu Untuk Rekor?"

### Jawaban Singkat:
**Database simpan 2 angka:**
1. `best_time` = Waktu tercepat pernah direkam (dalam detik)
2. `times_played` = Berapa kali puzzle udah dimainin

**Saat player selesai puzzle:**
1. Client kirim waktu yang baru
2. Server bandingkan: "Ini lebih cepat dari rekor lama?"
3. Kalau ya → update best_time
4. Kalau tidak → tetap pakai yang lama

---

## Analogi (Supaya Mudah Dipahami)

Bayangkan **kompetisi lari**:

**Sebelum (tanpa database):**
```
Peserta 1: Selesai 2:30
Peserta 2: Selesai 2:15
Peserta 3: Selesai 2:45
```
Panitia hafal di kepala aja → bisa lupa!

**Sesudah (dengan database):**
```
Database: "Rekor tercepat = 2:15, main 3 kali"
```
Selalu inget rekor karena di-record!

---

## Implementasi (Step by Step)

### Step 1: Database Table Design

```sql
CREATE TABLE puzzles (
  url_id TEXT,
  title TEXT,
  best_time INTEGER,    -- <-- Simpan rekor tercepat (detik)
  times_played INTEGER  -- <-- Hitung berapa kali main
);
```

**Kenapa INTEGER untuk waktu?**
- 156 = 2 menit 36 detik
- Lebih simple daripada "2:36" (string)
- Bisa di-sort pake SQL: `ORDER BY best_time ASC` (tercepat dulu)

### Step 2: Saat Player Mulai Main

```javascript
// PlayerPage.tsx
const [time, setTime] = useState(0);

useEffect(() => {
  if (done) return;  // Stop timer kalau selesai
  const interval = setInterval(() => {
    setTime(t => t + 1);  // Naik 1 detik per detik
  }, 1000);
  return () => clearInterval(interval);
}, [done]);
```

**Hasil:** Timer jalan: 0 → 1 → 2 → 3 ... sampai puzzle selesai

### Step 3: Saat Player Klik "Check"

```javascript
const check = () => {
  // Cek jawaban benar apa salah
  if (jawaban === benar) {
    setDone(true);
    
    // Kirim ke server
    api.recordSolve(puzzleId, time)  // time = 156 (contoh)
  }
};
```

### Step 4: Server Proses

```javascript
// server.cjs
app.post('/api/puzzles/:id/solve', async (req, res) => {
  const { solveTime } = req.body;  // Terima 156
  
  // Ambil data lama
  const row = await db.query(
    'SELECT best_time, times_played FROM puzzles WHERE id = $1',
    [id]
  );
  
  const oldBestTime = row.best_time;  // Contoh: 200
  const oldPlayCount = row.times_played;  // Contoh: 5
  
  // Hitung yang baru
  const newBestTime = Math.min(oldBestTime, solveTime);
  // Math.min(200, 156) = 156 ← Ini lebih cepat!
  
  const newPlayCount = oldPlayCount + 1;
  // 5 + 1 = 6
  
  // Update database
  await db.query(
    'UPDATE puzzles SET best_time = $1, times_played = $2 WHERE id = $3',
    [newBestTime, newPlayCount, id]
  );
  
  // Balik info ke client
  res.json({
    isNewRecord: (newBestTime === solveTime),  // true = rekor baru
    bestTime: newBestTime,
    timesPlayed: newPlayCount
  });
});
```

**Penjelasan:**
- `Math.min()` = Ambil yang lebih kecil (lebih cepat)
- Update database dengan nilai baru
- Return info: "Apakah ini rekor baru?"

### Step 5: Client Terima Balasan

```javascript
// PlayerPage.tsx
const { isNewRecord, bestTime, timesPlayed } = res;

if (isNewRecord) {
  showMessage("Record saved! 🎉");  // Rekor baru!
}
```

---

## Contoh Skenario Konkret

### Scenario 1: Pertama Kali Main

```
User mainkan puzzle "HELLO"
Selesai dalam 2:30 (150 detik)
Klik Check

Database SEBELUM:
- best_time: NULL (belum ada)
- times_played: 0

Server process:
- newBestTime = 150 (pertama kali)
- newPlayCount = 1

Database SESUDAH:
- best_time: 150
- times_played: 1

Client dapat: { isNewRecord: true, bestTime: 150, timesPlayed: 1 }
UI tampil: "Record saved! 🎉"
Card tampil: "🏆 Best: 2:30s (1 plays)"
```

### Scenario 2: Kedua Kali Main (Lebih Cepat)

```
User main puzzle "HELLO" lagi
Selesai dalam 2:00 (120 detik)

Database SEBELUM:
- best_time: 150
- times_played: 1

Server process:
- newBestTime = Math.min(150, 120) = 120 ← Lebih cepat!
- newPlayCount = 2

Database SESUDAH:
- best_time: 120
- times_played: 2

Client dapat: { isNewRecord: true, bestTime: 120, timesPlayed: 2 }
UI tampil: "Record saved! 🎉"
Card tampil: "🏆 Best: 2:00s (2 plays)"
```

### Scenario 3: Kedua Kali Main (Lebih Lambat)

```
User main puzzle "HELLO" lagi
Selesai dalam 3:15 (195 detik)

Database SEBELUM:
- best_time: 120
- times_played: 2

Server process:
- newBestTime = Math.min(120, 195) = 120 ← Tetap rekor lama
- newPlayCount = 3

Database SESUDAH:
- best_time: 120 (tidak berubah)
- times_played: 3

Client dapat: { isNewRecord: false, bestTime: 120, timesPlayed: 3 }
UI tampil: Nothing special (rekor lama tetap)
Card tampil: "🏆 Best: 2:00s (3 plays)" (time sama, counter naik)
```

---

## Query SQL Explanation

### Query 1: Ambil Puzzle & Rekornya
```sql
SELECT 
  url_id, 
  title, 
  best_time, 
  times_played 
FROM puzzles 
WHERE url_id = 'abc123';
```

**Hasil:**
```
url_id  | title  | best_time | times_played
--------|--------|-----------|-------------
abc123  | HELLO  | 120       | 3
```

### Query 2: Ranking Puzzle (Tercepat)
```sql
SELECT 
  title, 
  best_time, 
  times_played 
FROM puzzles 
ORDER BY best_time ASC;
```

**Hasil (tercepat di atas):**
```
title      | best_time | times_played
-----------|-----------|-------------
QUICK      | 45        | 8
MEDIUM     | 120       | 3
HARD       | 256       | 1
SLOW       | 500       | 2
```

### Query 3: Paling Popular (Paling Dimainkan)
```sql
SELECT 
  title, 
  best_time, 
  times_played 
FROM puzzles 
ORDER BY times_played DESC;
```

**Hasil:**
```
title      | best_time | times_played
-----------|-----------|-------------
QUICK      | 45        | 8       ← Paling main
MEDIUM     | 120       | 3
SLOW       | 500       | 2
HARD       | 256       | 1
```

---

## Why This Approach?

### Advantages ✅
1. **Simple** - Hanya 2 field
2. **Fast** - Satu UPDATE query, tidak perlu join
3. **Efficient** - Tidak simpan data yang tidak perlu
4. **Scalable** - Bisa handle ribuan puzzle & plays
5. **Clear** - Mudah dipahami code-nya

### Disadvantages ❌
1. **No history** - Tidak bisa lihat semua waktu lama
2. **No granular tracking** - Tidak tahu kapan exactly main
3. **No comparison** - Tidak bisa lihat trend improvement

### When This is Good:
- ✅ Puzzle app (simple)
- ✅ Leaderboard (ambil best time)
- ✅ Play count (tracking popularity)

### When You Need More:
- ❌ Detailed analytics
- ❌ User improvement tracking
- ❌ Time-series analysis

---

## Implementation Checklist

- ✅ Database field: `best_time` (INTEGER)
- ✅ Database field: `times_played` (INTEGER)
- ✅ Timer di client: count up setiap detik
- ✅ On completion: POST /solve dengan time
- ✅ Server: Math.min() untuk bandingkan
- ✅ Server: UPDATE database
- ✅ Client: Show record notification
- ✅ UI: Display best_time di card
- ✅ UI: Display times_played counter

---

## Testing Tanpa Database (If Needed)

```typescript
// Bisa test logic di browser console
const best_time = 150;
const new_time = 120;

const newBest = Math.min(best_time, new_time);
console.log(newBest);  // Output: 120 ✅

const isRecord = (newBest === new_time);
console.log(isRecord);  // Output: true ✅
```

---

## Summary

Database handle waktu dengan:
1. **Store** best_time (rekor tercepat)
2. **Store** times_played (counter main)
3. **Compare** waktu baru vs lama
4. **Update** jika lebih cepat
5. **Return** apakah ada rekor baru
6. **Display** di UI untuk user feedback

Simple, efficient, clear! 🎉
