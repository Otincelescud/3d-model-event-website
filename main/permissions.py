from django.contrib.auth import User, Group

# tags, size, and other permissions for uploading files
def can_upload(user):
    if user.is_authenticated:
        return True

# returns list of id's user can download, or None if user is not authenticated
def can_download(user, ids=None):
    if not user.is_authenticated:
        return None
    
    if user.groups.filter(name='User').exists():
        if ids is None:
            return None
        can_download_set = {1, 2, 3}  # Example set of downloadable model IDs
        validated_set = can_download_set.intersection(set(ids))
        if len(validated_set) != len(ids):
            return None  # User requested IDs they don't have permission for
        else:
            return ids  # User can download all requested IDs
        
    if user.groups.filter(name='Admin').exists():
        return ids  # Admin can download all requested IDs
    if user.groups.filter(name='Printer').exists():
        return ids # This is gonna have to be modified thoug