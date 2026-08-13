from django.contrib.auth.decorators import login_required
from django.http import HttpResponse, Http404, FileResponse
from .models import *
from .permissions import can_download
import zipfile
import io

def get_models_by_ids(model_ids):
    return Model3D.objects.filter(id__in=model_ids)

def get_oldest_models_by_size_category(size_category, limit):
    return Model3D.objects.filter(
        size_category=size_category
    ).order_by('uploaded_at')[:limit]

@login_required
def download_models(request, model_ids):
    ids = [int(i) for i in model_ids.split(',')]

    # do verification of ids and permissions here
    new_ids = can_download(request.user, ids)
    if new_ids is None:
        raise Http404("No models found or you don't have permission")
    ids = new_ids

    models = get_models_by_ids(ids)

    if not models.exists():
        raise Http404("No models found")

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, 'w') as zip_file:
        for model in models:
            zip_file.writestr(model.file.name, model.file.read())

    buffer.seek(0)
    return FileResponse(buffer, as_attachment=True, filename='models.zip')