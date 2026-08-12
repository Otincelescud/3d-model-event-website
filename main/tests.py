# Create your tests here.
# main/tests.py
from django.test import TestCase, Client
from django.contrib.auth.models import User, Group
from django.urls import reverse
from main.models import Tag, TagName, Model3D, SizeCategory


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