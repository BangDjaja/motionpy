from django.db import models
from django.utils import timezone


class RaceCategory(models.Model):
    """Kategori lomba: 5K, 10K, Half Marathon, Full Marathon."""

    name = models.CharField("Nama kategori", max_length=60)
    distance_km = models.DecimalField("Jarak (km)", max_digits=6, decimal_places=3)
    tagline = models.CharField("Tagline", max_length=140, blank=True)
    description = models.TextField("Deskripsi", blank=True)
    price_idr = models.PositiveIntegerField("Harga (IDR)", default=0)
    elevation_gain = models.PositiveIntegerField("Elevasi (m)", default=0)
    cut_off_hours = models.DecimalField(
        "Cut off time (jam)", max_digits=4, decimal_places=1, default=0
    )
    slots = models.PositiveIntegerField("Kuota peserta", default=0)
    slots_taken = models.PositiveIntegerField("Kuota terisi", default=0)
    accent = models.CharField(
        "Warna aksen (hex)", max_length=7, default="#ff4d19",
        help_text="Dipakai sebagai warna aksen kartu di halaman depan.",
    )
    order = models.PositiveSmallIntegerField("Urutan", default=0)

    class Meta:
        verbose_name = "Kategori Lomba"
        verbose_name_plural = "Kategori Lomba"
        ordering = ["order", "distance_km"]

    def __str__(self):
        return self.name

    @property
    def slots_left(self):
        return max(self.slots - self.slots_taken, 0)

    @property
    def fill_percent(self):
        if not self.slots:
            return 0
        return round(self.slots_taken / self.slots * 100)

    @property
    def price_display(self):
        return f"Rp {self.price_idr:,.0f}".replace(",", ".")


class Athlete(models.Model):
    """Elite runner / ambassador yang tampil di section 'The Pack'."""

    name = models.CharField("Nama", max_length=90)
    country = models.CharField("Negara", max_length=60)
    country_code = models.CharField("Kode negara", max_length=3, default="IDN")
    discipline = models.CharField("Disiplin", max_length=60, default="Marathon")
    personal_best = models.CharField("Personal best", max_length=20, blank=True)
    quote = models.CharField("Kutipan", max_length=200, blank=True)
    accent = models.CharField("Warna aksen (hex)", max_length=7, default="#ff4d19")
    order = models.PositiveSmallIntegerField("Urutan", default=0)

    class Meta:
        verbose_name = "Atlet"
        verbose_name_plural = "Atlet"
        ordering = ["order", "name"]

    def __str__(self):
        return f"{self.name} ({self.country_code})"

    @property
    def initials(self):
        parts = [p for p in self.name.split() if p]
        return "".join(p[0] for p in parts[:2]).upper()


class ScheduleItem(models.Model):
    """Rundown acara race weekend."""

    day_label = models.CharField("Label hari", max_length=40)
    time_label = models.CharField("Jam", max_length=20)
    title = models.CharField("Judul agenda", max_length=120)
    location = models.CharField("Lokasi", max_length=120, blank=True)
    description = models.CharField("Keterangan", max_length=200, blank=True)
    order = models.PositiveSmallIntegerField("Urutan", default=0)

    class Meta:
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"
        ordering = ["order"]

    def __str__(self):
        return f"{self.day_label} · {self.title}"


class RoutePoint(models.Model):
    """Titik penting sepanjang rute untuk section peta animatif."""

    km_mark = models.DecimalField("KM", max_digits=5, decimal_places=1)
    name = models.CharField("Nama titik", max_length=90)
    detail = models.CharField("Detail", max_length=160, blank=True)
    is_landmark = models.BooleanField("Landmark utama", default=False)
    order = models.PositiveSmallIntegerField("Urutan", default=0)

    class Meta:
        verbose_name = "Titik Rute"
        verbose_name_plural = "Titik Rute"
        ordering = ["order", "km_mark"]

    def __str__(self):
        return f"KM {self.km_mark} — {self.name}"


class Sponsor(models.Model):
    name = models.CharField("Nama sponsor", max_length=80)
    tier = models.CharField("Tier", max_length=30, default="Partner")
    order = models.PositiveSmallIntegerField("Urutan", default=0)

    class Meta:
        verbose_name = "Sponsor"
        verbose_name_plural = "Sponsor"
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class RaceEvent(models.Model):
    """Data utama event yang dipakai hero + countdown."""

    name = models.CharField("Nama event", max_length=120, default="Pulse Marathon")
    edition = models.CharField("Edisi", max_length=40, default="2027")
    city = models.CharField("Kota", max_length=80, default="Jakarta")
    country = models.CharField("Negara", max_length=80, default="Indonesia")
    headline = models.CharField(
        "Headline", max_length=120, default="LARI MELAMPAUI BATAS"
    )
    subheadline = models.CharField(
        "Subheadline", max_length=240,
        default="42.195 km menembus jantung kota. Satu garis start, ribuan detak.",
    )
    start_at = models.DateTimeField("Waktu start", default=timezone.now)
    total_runners = models.PositiveIntegerField("Total pelari", default=25000)
    total_countries = models.PositiveIntegerField("Jumlah negara", default=48)
    prize_pool_usd = models.PositiveIntegerField("Total hadiah (USD)", default=250000)
    editions_held = models.PositiveIntegerField("Edisi terselenggara", default=12)
    is_active = models.BooleanField("Aktif", default=True)

    class Meta:
        verbose_name = "Event"
        verbose_name_plural = "Event"

    def __str__(self):
        return f"{self.name} {self.edition}"

    @property
    def start_iso(self):
        return self.start_at.isoformat()
