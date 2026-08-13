from django.contrib.auth.decorators import login_required
from django.http import HttpResponse
from .models import *
from .permissions import can_upload

@login_required
def upload_model(request):
    if request.method == 'POST':
        name = request.POST.get('name')
        description = request.POST.get('description')
        obj_file = request.FILES.get('file')
        tag_names = request.POST.getlist('tags')  # expects multiple 'tags' fields

        if not obj_file:
            return HttpResponse("No file uploaded", status=400)
        if not name:
            return HttpResponse("Name is required", status=400)
        if not obj_file.name.endswith('.obj'):
            return HttpResponse("File must be a .obj file", status=400)

        first_bytes = obj_file.read(1024).decode('utf-8', errors='ignore')
        obj_file.seek(0)  # reset pointer so it can be read again later (e.g. when saving)

        if not any(line.strip().startswith(('v ', 'vn ', 'vt ', 'f ')) for line in first_bytes.splitlines()):
            return HttpResponse("File does not appear to be a valid .obj file", status=400)

        if not can_upload(request.user):
            return HttpResponse("You don't have permission to upload this", status=403)

        model = Model3D.objects.create(
            name=name,
            description=description,
            file=obj_file,
            uploaded_by=request.user,
        )

        tags = Tag.objects.filter(name__in=tag_names)
        model.tags.set(tags)

        return HttpResponse("Uploaded successfully")
    return HttpResponse("Send a POST request with a file")