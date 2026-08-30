from django.contrib import admin

from .models import (
    Athlete,
    RaceCategory,
    RaceEvent,
    RoutePoint,
    ScheduleItem,
    Sponsor,
)


@admin.register(RaceEvent)
class RaceEventAdmin(admin.ModelAdmin):
    list_display = ("name", "edition", "city", "start_at", "is_active")
    list_filter = ("is_active",)


@admin.register(RaceCategory)
class RaceCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "distance_km", "price_idr", "slots", "slots_taken", "order")
    list_editable = ("order",)


@admin.register(Athlete)
class AthleteAdmin(admin.ModelAdmin):
    list_display = ("name", "country", "discipline", "personal_best", "order")
    search_fields = ("name", "country")


@admin.register(ScheduleItem)
class ScheduleItemAdmin(admin.ModelAdmin):
    list_display = ("day_label", "time_label", "title", "order")


@admin.register(RoutePoint)
class RoutePointAdmin(admin.ModelAdmin):
    list_display = ("km_mark", "name", "is_landmark", "order")


@admin.register(Sponsor)
class SponsorAdmin(admin.ModelAdmin):
    list_display = ("name", "tier", "order")
