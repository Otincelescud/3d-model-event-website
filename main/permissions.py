from django.contrib.auth import User, Group

# tags, size, and other permissions for uploading files
def can_upload(user):
    if user.is_authenticated:
        return True

def can_download(user, ids=None):
    if user.is_authenticated:
        return True