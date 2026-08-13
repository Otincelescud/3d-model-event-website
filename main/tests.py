# Create your tests here.
# main/tests.py
from django.test import TestCase, Client
from django.contrib.auth.models import User, Group
from django.urls import reverse
from main.models import Tag, TagName, Model3D, SizeCategory
from django.core.files.uploadedfile import SimpleUploadedFile

class AuthTests(TestCase):
    def setUp(self):
        # Runs before every test method — fresh state each time
        self.client = Client()
        Group.objects.get_or_create(name='Admin')
        Group.objects.get_or_create(name='User')
        Group.objects.get_or_create(name='Printer')

    def test_register_success(self):
        response = self.client.post('/register/', {
            'username': 'testuser1',
            'password1': 'StrongPass123!',
            'password2': 'StrongPass123!',
        })
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Registration successful")

        # Verify the user actually exists and is in the User group
        user = User.objects.get(username='testuser1')
        self.assertTrue(user.groups.filter(name='User').exists())

    def test_register_password_mismatch(self):
        response = self.client.post('/register/', {
            'username': 'testuser2',
            'password1': 'StrongPass123!',
            'password2': 'DIFFERENT!',
        })
        self.assertContains(response, "Invalid form")
        self.assertFalse(User.objects.filter(username='testuser2').exists())

    def test_login_success(self):
        User.objects.create_user(username='testuser1', password='StrongPass123!')
        response = self.client.post('/login/', {
            'username': 'testuser1',
            'password': 'StrongPass123!',
        })
        self.assertContains(response, "Login successful")

    def test_login_invalid_credentials(self):
        User.objects.create_user(username='testuser1', password='StrongPass123!')
        response = self.client.post('/login/', {
            'username': 'testuser1',
            'password': 'WrongPassword',
        })
        self.assertContains(response, "Invalid credentials")

    def test_logout(self):
        user = User.objects.create_user(username='testuser1', password='StrongPass123!')
        self.client.login(username='testuser1', password='StrongPass123!')
        response = self.client.get('/logout/')
        self.assertContains(response, "Logged out successfully")

    def test_csrf_rejected_without_token(self):
        # enforce_csrf_checks=True makes this client behave like a real browser
        csrf_client = Client(enforce_csrf_checks=True)
        response = csrf_client.post('/login/', {
            'username': 'testuser1',
            'password': 'StrongPass123!',
        })
        self.assertEqual(response.status_code, 403)

class Model3DTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='pass123')

    def test_create_tag(self):
        tag = Tag.objects.create(name=TagName.ROBOT)
        self.assertEqual(tag.name, 'ROBOT')

    def test_tag_str_representation(self):
        tag = Tag.objects.create(name=TagName.GEAR)
        self.assertEqual(str(tag), 'Gear')  # will fail until get_display_name() typo is fixed

    def test_tag_unique_constraint(self):
        Tag.objects.create(name=TagName.HOLDER)
        with self.assertRaises(Exception):
            Tag.objects.create(name=TagName.HOLDER)  # duplicate should fail

    def test_create_model3d_with_tags(self):
        model = Model3D.objects.create(
            name='Test Gear',
            description='A simple test gear',
            file='models/test.obj',
            uploaded_by=self.user,
            size_category=SizeCategory.SMALL,
            file_size=1024,
            filament_quantity=15.5,
            footprint_size=50.0,
        )
        tag1 = Tag.objects.create(name=TagName.GEAR)
        tag2 = Tag.objects.create(name=TagName.PROTOTYPE)
        model.tags.add(tag1, tag2)

        self.assertEqual(model.tags.count(), 2)
        self.assertTrue(model.tags.filter(name=TagName.GEAR).exists())

    def test_model3d_uploaded_by_set_null_on_user_delete(self):
        model = Model3D.objects.create(
            name='Orphan Test',
            description='desc',
            file='models/orphan.obj',
            uploaded_by=self.user,
            size_category=SizeCategory.MEDIUM,
            file_size=2048,
            filament_quantity=30.0,
            footprint_size=100.0,
        )
        self.user.delete()
        model.refresh_from_db()
        self.assertIsNone(model.uploaded_by)

    def test_model3d_filter_by_size_category(self):
        Model3D.objects.create(
            name='Small One', description='d', file='m/a.obj', uploaded_by=self.user,
            size_category=SizeCategory.SMALL, file_size=100, filament_quantity=5, footprint_size=20,
        )
        Model3D.objects.create(
            name='Large One', description='d', file='m/b.obj', uploaded_by=self.user,
            size_category=SizeCategory.LARGE, file_size=9000, filament_quantity=200, footprint_size=500,
        )
        small_models = Model3D.objects.filter(size_category=SizeCategory.SMALL)
        self.assertEqual(small_models.count(), 1)
        self.assertEqual(small_models.first().name, 'Small One')

class UploadDownloadTests(TestCase):
    def setUp(self):
        self.client = Client()
        Group.objects.get_or_create(name='Admin')
        Group.objects.get_or_create(name='User')
        Group.objects.get_or_create(name='Printer')

        self.user = User.objects.create_user(username='uploader', password='pass123')
        self.user.groups.add(Group.objects.get(name='User'))

        self.admin_user = User.objects.create_user(username='adminuser', password='pass123')
        self.admin_user.groups.add(Group.objects.get(name='Admin'))

        Tag.objects.get_or_create(name=TagName.GEAR)
        Tag.objects.get_or_create(name=TagName.ROBOT)

        self.obj_content = b"v 0.0 0.0 0.0\nv 1.0 0.0 0.0\nf 1 2\n"

    def make_obj_file(self, name='test.obj'):
        return SimpleUploadedFile(name, self.obj_content, content_type='text/plain')

    def make_model(self, owner, is_advertising=False, name='Model'):
        return Model3D.objects.create(
            name=name, description='d', file=self.make_obj_file(),
            uploaded_by=owner, size_category=SizeCategory.SMALL,
            file_size=100, filament_quantity=5, footprint_size=20,
            is_advertising=is_advertising,
        )

    # --- Upload tests ---

    def test_upload_requires_login(self):
        response = self.client.post('/upload/', {
            'name': 'Test Model', 'description': 'desc', 'file': self.make_obj_file(),
        })
        self.assertEqual(response.status_code, 302)

    def test_upload_success(self):
        self.client.login(username='uploader', password='pass123')
        response = self.client.post('/upload/', {
            'name': 'Test Model', 'description': 'desc', 'file': self.make_obj_file(),
        })
        self.assertEqual(response.status_code, 200)
        self.assertTrue(Model3D.objects.filter(name='Test Model', uploaded_by=self.user).exists())

    def test_upload_missing_file(self):
        self.client.login(username='uploader', password='pass123')
        response = self.client.post('/upload/', {'name': 'Test Model', 'description': 'desc'})
        self.assertEqual(response.status_code, 400)
        self.assertContains(response, "No file uploaded", status_code=400)

    def test_upload_missing_name(self):
        self.client.login(username='uploader', password='pass123')
        response = self.client.post('/upload/', {'description': 'desc', 'file': self.make_obj_file()})
        self.assertEqual(response.status_code, 400)
        self.assertContains(response, "Name is required", status_code=400)

    def test_upload_rejects_non_obj_extension(self):
        self.client.login(username='uploader', password='pass123')
        bad_file = SimpleUploadedFile('test.txt', b"not an obj", content_type='text/plain')
        response = self.client.post('/upload/', {
            'name': 'Bad File', 'description': 'desc', 'file': bad_file,
        })
        self.assertEqual(response.status_code, 400)
        self.assertContains(response, "must be a .obj file", status_code=400)

    def test_upload_rejects_invalid_obj_content(self):
        self.client.login(username='uploader', password='pass123')
        fake_obj = SimpleUploadedFile('fake.obj', b"this is not real obj content", content_type='text/plain')
        response = self.client.post('/upload/', {
            'name': 'Fake Obj', 'description': 'desc', 'file': fake_obj,
        })
        self.assertEqual(response.status_code, 400)
        self.assertContains(response, "valid .obj file", status_code=400)

    def test_upload_with_tags(self):
        self.client.login(username='uploader', password='pass123')
        response = self.client.post('/upload/', {
            'name': 'Tagged Model', 'description': 'desc', 'file': self.make_obj_file(),
            'tags': [TagName.GEAR, TagName.ROBOT],
        })
        self.assertEqual(response.status_code, 200)
        model = Model3D.objects.get(name='Tagged Model')
        self.assertEqual(model.tags.count(), 2)

    # --- Download tests ---

    def test_download_requires_login(self):
        model = self.make_model(self.admin_user, is_advertising=True)
        response = self.client.get(f'/download/{model.id}/')
        self.assertEqual(response.status_code, 302)

    def test_user_can_download_advertising_model(self):
        model = self.make_model(self.admin_user, is_advertising=True)
        self.client.login(username='uploader', password='pass123')
        response = self.client.get(f'/download/{model.id}/')
        self.assertEqual(response.status_code, 200)

    def test_user_cannot_download_non_advertising_model(self):
        model = self.make_model(self.admin_user, is_advertising=False)
        self.client.login(username='uploader', password='pass123')
        response = self.client.get(f'/download/{model.id}/')
        self.assertEqual(response.status_code, 404)

    def test_user_requesting_mixed_valid_and_invalid_ids_is_rejected(self):
        ad_model = self.make_model(self.admin_user, is_advertising=True)
        other_model = self.make_model(self.admin_user, is_advertising=False)
        self.client.login(username='uploader', password='pass123')
        response = self.client.get(f'/download/{ad_model.id},{other_model.id}/')
        self.assertEqual(response.status_code, 404)

    def test_admin_can_download_any_model(self):
        model = self.make_model(self.user, is_advertising=False)
        self.client.login(username='adminuser', password='pass123')
        response = self.client.get(f'/download/{model.id}/')
        self.assertEqual(response.status_code, 200)

    def test_download_nonexistent_model(self):
        self.client.login(username='uploader', password='pass123')
        response = self.client.get('/download/9999/')
        self.assertEqual(response.status_code, 404)