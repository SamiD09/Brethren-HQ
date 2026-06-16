import os
from django.conf import settings
from django.http import FileResponse, Http404


def spa_view(request, *args, **kwargs):
    """Serve the SPA's index.html for all non-API frontend routes."""
    index_path = os.path.join(settings.STATIC_ROOT, 'index.html')
    if not os.path.exists(index_path):
        raise Http404('Frontend not built. Run `npm run build` in the frontend directory.')
    response = FileResponse(open(index_path, 'rb'), content_type='text/html')
    response['Content-Type'] = 'text/html; charset=utf-8'
    return response
