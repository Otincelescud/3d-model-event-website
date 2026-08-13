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

#@login_required
#def dashboard(request):
#    return render(request, 'dashboard.html')