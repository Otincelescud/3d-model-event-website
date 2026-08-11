from django.db import migrations

def create_groups(apps, schema_editor):
    Group = apps.get_model('auth', 'Group')
    Group.objects.get_or_create(name='Admin')
    Group.objects.get_or_create(name='User')
    Group.objects.get_or_create(name='Printer')

def remove_groups(apps, schema_editor):
    Group = apps.get_model('auth', 'Group')
    Group.objects.filter(name='Admin').delete()
    Group.objects.filter(name='User').delete()
    Group.objects.filter(name='Printer').delete()

class Migration(migrations.Migration):
    dependencies = [('main', '0001_initial')]
    operations = [migrations.RunPython(create_groups, remove_groups)]