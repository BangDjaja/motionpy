"""Isi database dengan data contoh Pulse Marathon.

Jalankan:  python manage.py seed_race
"""

from datetime import datetime

from django.core.management.base import BaseCommand
from django.utils import timezone

from race.models import (
    Athlete,
    RaceCategory,
    RaceEvent,
    RoutePoint,
    ScheduleItem,
    Sponsor,
)

ORANGE = "#ff4d19"
LIME = "#c8ff2e"
CYAN = "#25e5d0"
VIOLET = "#8b5cf6"


class Command(BaseCommand):
    help = "Seed data contoh untuk landing page Pulse Marathon"

    def handle(self, *args, **options):
        for model in (RaceEvent, RaceCategory, Athlete, ScheduleItem, RoutePoint, Sponsor):
            model.objects.all().delete()

        start = timezone.make_aware(datetime(2027, 5, 16, 5, 0, 0))
        RaceEvent.objects.create(
            name="PULSE MARATHON",
            edition="2027",
            city="Jakarta",
            country="Indonesia",
            headline="LARI MELAMPAUI BATAS",
            subheadline=(
                "42.195 kilometer menembus jantung kota. Satu garis start, "
                "ribuan detak, dan satu versi dirimu yang belum pernah kamu temui."
            ),
            start_at=start,
            total_runners=25400,
            total_countries=48,
            prize_pool_usd=250000,
            editions_held=12,
        )

        categories = [
            dict(
                name="FULL MARATHON", distance_km=42.195, accent=ORANGE, order=1,
                tagline="Ujian sesungguhnya. 42K tanpa ampun.",
                description=(
                    "Rute berstandar internasional dengan sertifikasi jarak. "
                    "Menembus kawasan kota tua, jalur protokol, dan finish di stadion utama."
                ),
                price_idr=850000, elevation_gain=312, cut_off_hours=7.0,
                slots=8000, slots_taken=7240,
            ),
            dict(
                name="HALF MARATHON", distance_km=21.097, accent=LIME, order=2,
                tagline="Setengah jarak, seluruh nyali.",
                description=(
                    "Pilihan favorit pelari intermediate. Cepat, padat, "
                    "dan penuh dukungan penonton di sepanjang jalur protokol."
                ),
                price_idr=550000, elevation_gain=168, cut_off_hours=4.0,
                slots=9000, slots_taken=8115,
            ),
            dict(
                name="10K RACE", distance_km=10.0, accent=CYAN, order=3,
                tagline="Kecepatan murni. Tanpa basa-basi.",
                description=(
                    "Jalur datar dan cepat, cocok untuk mengejar personal best "
                    "atau lompatan pertama dari 5K ke jarak menengah."
                ),
                price_idr=350000, elevation_gain=64, cut_off_hours=2.0,
                slots=6000, slots_taken=4380,
            ),
            dict(
                name="5K COMMUNITY", distance_km=5.0, accent=VIOLET, order=4,
                tagline="Untuk siapa pun yang berani memulai.",
                description=(
                    "Kategori terbuka untuk keluarga, komunitas, dan pelari pemula. "
                    "Tanpa tekanan waktu, penuh perayaan."
                ),
                price_idr=200000, elevation_gain=22, cut_off_hours=1.5,
                slots=4000, slots_taken=2610,
            ),
        ]
        for data in categories:
            RaceCategory.objects.create(**data)

        athletes = [
            dict(
                name="Rani Wulandari", country="Indonesia", country_code="IDN",
                discipline="Full Marathon", personal_best="2:28:41", accent=ORANGE, order=1,
                quote="Kaki bisa lelah, tapi keputusan untuk terus melangkah selalu ada di kepala.",
            ),
            dict(
                name="Josiah Kiptoo", country="Kenya", country_code="KEN",
                discipline="Full Marathon", personal_best="2:04:12", accent=LIME, order=2,
                quote="Kecepatan itu hasil dari ribuan pagi yang membosankan.",
            ),
            dict(
                name="Mei Tanaka", country="Jepang", country_code="JPN",
                discipline="Half Marathon", personal_best="1:07:53", accent=CYAN, order=3,
                quote="Aku tidak lari melawan orang lain. Aku lari melawan versi kemarin.",
            ),
            dict(
                name="Bayu Prakoso", country="Indonesia", country_code="IDN",
                discipline="10K Track", personal_best="28:44", accent=VIOLET, order=4,
                quote="Sepuluh kilometer cukup untuk tahu siapa dirimu sebenarnya.",
            ),
            dict(
                name="Amara Osei", country="Ghana", country_code="GHA",
                discipline="Half Marathon", personal_best="1:09:20", accent=ORANGE, order=5,
                quote="Garis finish itu bonus. Yang kukejar adalah ritme.",
            ),
            dict(
                name="Diego Ferrari", country="Italia", country_code="ITA",
                discipline="Full Marathon", personal_best="2:09:37", accent=LIME, order=6,
                quote="Kilometer ke-32 adalah tempat semua alasan mati.",
            ),
        ]
        for data in athletes:
            Athlete.objects.create(**data)

        schedule = [
            dict(order=1, day_label="Jumat, 14 Mei", time_label="10:00",
                 title="Race Expo Dibuka", location="Hall A, JIExpo Kemayoran",
                 description="Pengambilan race pack, booth brand, dan clinic bersama pelatih nasional."),
            dict(order=2, day_label="Jumat, 14 Mei", time_label="16:00",
                 title="Elite Athlete Press Conference", location="Media Room, JIExpo",
                 description="Sesi tanya jawab bersama para elite runner internasional."),
            dict(order=3, day_label="Sabtu, 15 Mei", time_label="07:00",
                 title="Shakeout Run 3K", location="Plaza Utara GBK",
                 description="Lari santai bersama komunitas sebagai pemanasan race day."),
            dict(order=4, day_label="Sabtu, 15 Mei", time_label="19:00",
                 title="Carbo Loading Night", location="Rooftop Arena",
                 description="Makan malam bersama, live music, dan briefing teknis terakhir."),
            dict(order=5, day_label="Minggu, 16 Mei", time_label="05:00",
                 title="START — Full Marathon", location="Gerbang Utama GBK",
                 description="Flag off wave A untuk kategori 42K. Wave berikutnya tiap 10 menit."),
            dict(order=6, day_label="Minggu, 16 Mei", time_label="12:30",
                 title="Awarding & Closing Party", location="Main Stadium",
                 description="Penyerahan hadiah, penampilan musik, dan penutupan resmi."),
        ]
        for data in schedule:
            ScheduleItem.objects.create(**data)

        route = [
            dict(order=1, km_mark=0, name="Start — Gerbang Utama GBK",
                 detail="Flag off pukul 05.00 WIB, suhu rata-rata 26°C.", is_landmark=True),
            dict(order=2, km_mark=7.5, name="Bundaran HI",
                 detail="Zona penonton terpadat, live drumline sepanjang 400 m.", is_landmark=True),
            dict(order=3, km_mark=14, name="Kota Tua",
                 detail="Jalur batu bersejarah, water station 04 dan gel station.", is_landmark=True),
            dict(order=4, km_mark=21.1, name="Half Split",
                 detail="Timing mat kedua. Titik balik untuk kategori 21K.", is_landmark=False),
            dict(order=5, km_mark=28, name="Tanjakan Semanggi",
                 detail="Elevasi +38 m dalam 1.2 km — segmen paling menentukan.", is_landmark=True),
            dict(order=6, km_mark=35, name="Sudirman Straight",
                 detail="Jalur lurus 4 km, angin punggung, tempat mengejar negative split.", is_landmark=False),
            dict(order=7, km_mark=42.195, name="Finish — Main Stadium",
                 detail="Masuk lewat terowongan atlet, finish di lintasan tartan.", is_landmark=True),
        ]
        for data in route:
            RoutePoint.objects.create(**data)

        sponsors = [
            ("VELOCITA", "Title Sponsor", 1),
            ("NORTHPACE", "Official Apparel", 2),
            ("HYDRAFUEL", "Hydration Partner", 3),
            ("CHRONOS", "Official Timing", 4),
            ("AERO LAB", "Performance Lab", 5),
            ("KOTA JAKARTA", "Host City", 6),
        ]
        for name, tier, order in sponsors:
            Sponsor.objects.create(name=name, tier=tier, order=order)

        self.stdout.write(self.style.SUCCESS(
            "Seed selesai: 1 event, %d kategori, %d atlet, %d agenda, %d titik rute, %d sponsor."
            % (
                RaceCategory.objects.count(),
                Athlete.objects.count(),
                ScheduleItem.objects.count(),
                RoutePoint.objects.count(),
                Sponsor.objects.count(),
            )
        ))
