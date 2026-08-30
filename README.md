# PULSE MARATHON — Django + GSAP Motion Landing Page

Landing page bertema **sport / endurance running** dengan motion berbasis
GSAP 3 + ScrollTrigger, dibangun di atas Django 5.

---

## 1. Menjalankan

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

python manage.py migrate
python manage.py seed_race         # isi data contoh
python manage.py runserver
```

Buka `http://127.0.0.1:8000/`.

Admin (opsional): `python manage.py createsuperuser` lalu `/admin/` —
semua konten halaman (event, kategori, atlet, agenda, titik rute, sponsor)
bisa diedit dari sana tanpa menyentuh template.

---

## 2. Struktur

```
pulsemarathon/
├─ manage.py
├─ requirements.txt
├─ pulsemarathon/
│  ├─ settings.py            # app "race", templates/, staticfiles
│  └─ urls.py
├─ templates/
│  └─ base.html              # shell: preloader, cursor, progress bar, <script>
└─ race/
   ├─ models.py              # RaceEvent, RaceCategory, Athlete, ScheduleItem,
   │                         # RoutePoint, Sponsor
   ├─ views.py               # index() — satu view, semua konteks
   ├─ urls.py
   ├─ admin.py
   ├─ management/commands/seed_race.py
   ├─ templates/race/index.html
   └─ static/race/
      ├─ css/main.css        # 21 blok bernomor: token → reset → komponen
      ├─ js/motion.js        # 13 modul motion, satu fungsi per fitur
      └─ vendor/gsap/        # gsap, ScrollTrigger, ScrollToPlugin (lokal)
```

---

## 3. Daftar fitur motion (`race/static/race/js/motion.js`)

| # | Modul | Teknik |
|---|-------|--------|
| 1 | `initPreloader` | Split-char reveal + counter 0–100 + panel wipe dua arah (`scaleY`) |
| 2 | `initCursor` | Cursor kustom dua lapis, `gsap.quickTo` (dot cepat, ring lambat), label kontekstual via `data-cursor`, efek **magnetik** pada tombol bulat |
| 3 | `initHero` | Judul dipecah per karakter → stagger `yPercent` + `rotate`, ease `expo.out`; garis SVG "stride" digambar via `stroke-dashoffset`; parallax multi-layer `data-parallax` |
| 4 | `initCountdown` | Hitung mundur live ke `event.start_at`, angka detik flip tiap tick |
| 5 | `initReveals` | `data-reveal` (fade-up) & `data-lines` (baris judul dibungkus mask lalu slide-up berurutan) |
| 6 | `initCounters` | Angka statistik menghitung naik + progress bar kuota |
| 7 | `initHorizontal` | **Pinned horizontal scroll** kategori: section di-pin, track digeser `x` mengikuti scroll vertikal (`scrub`, `invalidateOnRefresh`) |
| 8 | `initRoute` | **Pinned SVG path drawing**: garis rute digambar mengikuti progress scroll, titik `<circle>` bergerak persis di atas path via `getPointAtLength()`, readout KM/nama/detail ikut sinkron |
| 9 | `initTimeline` | Rail agenda terisi gradien seiring scroll, marker menyala saat item aktif |
| 10 | `initMarquee` | Marquee infinite pakai `modifiers`; **kecepatan & arah mengikuti kecepatan scroll** (`ScrollTrigger.getVelocity`) |
| 11 | `initTilt` | Tilt 3D pointer-tracking pada kartu kategori & atlet |
| 12 | `initNav` | Nav auto-hide saat scroll turun, overlay menu `clip-path` + stagger, smooth anchor via ScrollToPlugin, progress bar scroll |
| 13 | `initFooter` | Wordmark besar scale-in |

---

## 4. Catatan teknis

**GSAP di-vendor lokal** (`race/static/race/vendor/gsap/`) supaya proyek jalan
tanpa internet. Mau CDN? Ganti tiga `<script>` di `templates/base.html` dengan:

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js"></script>
```

**`from` vs `fromTo`.** Elemen `[data-reveal]` / `[data-fade]` sengaja
`opacity: 0` dari CSS (anti-FOUC). Untuk elemen seperti ini **wajib pakai
`gsap.fromTo`** — `gsap.from` akan membaca nilai akhir dari CSS (yaitu 0) dan
animasinya jadi 0 → 0 alias elemen tak pernah muncul.

**Pinning + responsive.** Section horizontal pakai `ScrollTrigger.matchMedia`:
di ≥861px jadi pinned horizontal scroll, di bawah itu turun jadi carousel
`scroll-snap` biasa. Semua trigger pakai `invalidateOnRefresh: true` agar
jarak dihitung ulang saat resize.

**Aksesibilitas.** `prefers-reduced-motion: reduce` mematikan preloader,
cursor kustom, dan seluruh transisi (blok 21 di `main.css`); konten tetap
tampil penuh. Ada skip-link, `:focus-visible` ring, dan `aria-expanded` pada
tombol menu.

**Performa.** Yang dianimasikan hanya `transform` dan `opacity`
(+ `stroke-dashoffset` untuk SVG). `will-change` dipasang hanya pada elemen
yang benar-benar bergerak terus (track marquee, track horizontal, cursor).

---

## 5. Palet & tipografi

| Token | Nilai | Pakai untuk |
|---|---|---|
| `--orange` | `#ff4d19` | aksen utama, CTA |
| `--lime` | `#c8ff2e` | state aktif, highlight angka |
| `--cyan` | `#25e5d0` | aksen kategori 10K |
| `--violet` | `#8b5cf6` | aksen kategori 5K |
| `--bg` | `#08090c` | latar |

Display: **Archivo Black** · Body: **Archivo** · Mono: **JetBrains Mono**
(Google Fonts). Kalau butuh offline penuh, unduh ketiganya ke
`static/race/vendor/fonts/` dan ganti `<link>` di `base.html` dengan `@font-face`.

---

## 6. Ganti konten

Semua teks halaman datang dari database, bukan hardcode. Edit lewat `/admin/`
atau ubah `race/management/commands/seed_race.py` lalu jalankan ulang
`python manage.py seed_race` (perintah ini menghapus data lama dulu).

Warna aksen tiap kartu kategori/atlet diambil dari field `accent` dan
diteruskan ke CSS sebagai custom property `--accent` di inline style.
