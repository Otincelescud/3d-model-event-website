from django.shortcuts import render
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.http import HttpResponse
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import Group
from .models import *
from .permissions import can_upload, can_download
from .upload_view import upload_model
from .download_view import download_models
from django.http import JsonResponse

# Create your views here.
def login_view(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return HttpResponse("Login successful")
        else:
            return HttpResponse("Invalid credentials")
    return HttpResponse("Send a POST request with username and password")

def logout_view(request):
    logout(request)
    return HttpResponse("Logged out successfully")

def register_view(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            user.groups.add(Group.objects.get(name='User'))
            return HttpResponse("Registration successful")
        else:
            return HttpResponse(f"Invalid form: {form.errors}")
    return HttpResponse("Send a POST request with username, password1, and password2")

def advertising_models(request):
    models = Model3D.objects.filter(is_advertising=True)
    data = [
        {
            "id": m.id,
            "name": m.name,
            "tags": list(m.tags.values_list("name", flat=True)),
            "size_category": m.size_category,
            "filament_quantity": m.filament_quantity,
            "footprint_size": m.footprint_size,
            "file_url": request.build_absolute_uri(m.file.url),
        }
        for m in models
    ]
    return JsonResponse(data, safe=False)

#@login_required
#def dashboard(request):
#    return render(request, 'dashboard.html')