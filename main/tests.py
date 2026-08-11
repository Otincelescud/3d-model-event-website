# Create your tests here.
# main/tests.py
from django.test import TestCase, Client
from django.contrib.auth.models import User, Group
from django.urls import reverse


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