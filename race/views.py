from django.shortcuts import render
from django.utils import timezone

from .models import (
    Athlete,
    RaceCategory,
    RaceEvent,
    RoutePoint,
    ScheduleItem,
    Sponsor,
)


def index(request):
    """Landing page utama Pulse Marathon."""
    event = RaceEvent.objects.filter(is_active=True).first()

    categories = list(RaceCategory.objects.all())
    athletes = list(Athlete.objects.all())
    schedule = list(ScheduleItem.objects.all())
    route_points = list(RoutePoint.objects.all())
    sponsors = list(Sponsor.objects.all())

    total_slots = sum(c.slots for c in categories)
    total_taken = sum(c.slots_taken for c in categories)

    context = {
        "event": event,
        "categories": categories,
        "athletes": athletes,
        "schedule": schedule,
        "route_points": route_points,
        "sponsors": sponsors,
        "stats": [
            {"value": event.total_runners if event else 0, "suffix": "+",
             "label": "Pelari terdaftar", "note": "dari seluruh dunia"},
            {"value": event.total_countries if event else 0, "suffix": "",
             "label": "Negara peserta", "note": "lintas benua"},
            {"value": event.editions_held if event else 0, "suffix": "",
             "label": "Edisi terselenggara", "note": "sejak 2015"},
            {"value": (event.prize_pool_usd // 1000) if event else 0, "suffix": "K",
             "label": "Total hadiah (USD)", "note": "prize pool elite"},
        ],
        "fill_percent": round(total_taken / total_slots * 100) if total_slots else 0,
        "slots_left": max(total_slots - total_taken, 0),
        "now": timezone.now(),
    }
    return render(request, "race/index.html", context)
