from django.contrib import admin

# Register your models here.
from .models import Model3D, Tag
admin.site.register(Model3D)
admin.site.register(Tag)