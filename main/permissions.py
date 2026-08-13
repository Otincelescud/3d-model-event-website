from django.contrib.auth.models import User, Group
from .models import Model3D

# tags, size, and other permissions for uploading files
def can_upload(user):
    if user.is_authenticated:
        return True
    return False

# returns list of id's user can download, or None if user is not authenticated
def can_download(user, ids=None):
    if not user.is_authenticated:
        return None
    
    if user.groups.filter(name='User').exists():
        if ids is None:
            return None
        can_download_set = set(Model3D.objects.filter(is_advertising=True).values_list("id", flat=True))
        validated_set = can_download_set.intersection(set(ids))
        if len(validated_set) != len(ids):
            return None  # User requested IDs they don't have permission for
        else:
            return ids  # User can download all requested IDs
        
    if user.groups.filter(name='Admin').exists():
        return ids  # Admin can download all requested IDs
    if user.groups.filter(name='Printer').exists():
        return ids # This is gonna have to be modified thoug
    return None