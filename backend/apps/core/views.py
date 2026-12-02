from django.db import connection
from django.http import JsonResponse
from django.utils import timezone


def health_check(request):
    database = "ok"
    try:
        connection.ensure_connection()
    except Exception:
        database = "unavailable"

    status = 200 if database == "ok" else 503
    return JsonResponse(
        {
            "status": "ok" if status == 200 else "degraded",
            "service": "flagship-commerce-api",
            "database": database,
            "timestamp": timezone.now().isoformat(),
        },
        status=status,
    )
