
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category, Task


class TaskSecurityTests(APITestCase):

    def test_task_list_returns_expected_fields(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.get('/api/tasks/')

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn('id', response.data[0])
        self.assertIn('title', response.data[0])
        self.assertIn('status', response.data[0])
        self.assertIn('priority', response.data[0])
        self.assertIn('category', response.data[0])

    def test_task_not_found_returns_404(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.get('/api/tasks/99999/')

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_task_requires_title(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.post(
            '/api/tasks/',
            {
                'description': 'Tarefa sem título',
                'status': 'pending',
                'priority': 'medium',
                'category': self.category1.id
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn('title', response.data)

    def test_task_rejects_invalid_status(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.post(
            '/api/tasks/',
            {
                'title': 'Tarefa inválida',
                'description': 'Teste de status',
                'status': 'cancelled',
                'priority': 'medium',
                'category': self.category1.id
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn('status', response.data)

    def test_task_rejects_invalid_priority(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.post(
            '/api/tasks/',
            {
                'title': 'Tarefa com prioridade inválida',
                'description': 'Teste de prioridade',
                'status': 'pending',
                'priority': 'critical',
                'category': self.category1.id
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn('priority', response.data)

    def test_user_can_login_with_valid_credentials(self):
        response = self.client.post(
            '/api/auth/login/',
            {
                'username': 'usuario_principal',
                'password': 'SenhaTeste123!'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_user_cannot_login_with_invalid_password(self):
        response = self.client.post(
            '/api/auth/login/',
            {
                'username': 'usuario_principal',
                'password': 'SenhaIncorreta123!'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )
    
    def test_user_can_create_task(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.post(
            '/api/tasks/',
            {
                'title': 'Nova tarefa automatizada',
                'description': 'Teste de criação',
                'status': 'pending',
                'priority': 'high',
                'category': self.category1.id
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            Task.objects.filter(
                title='Nova tarefa automatizada',
                user=self.user1
            ).exists()
        )

    def test_user_can_update_own_task(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.patch(
            f'/api/tasks/{self.task1.id}/',
            {
                'title': 'Tarefa atualizada',
                'priority': 'urgent'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.task1.refresh_from_db()

        self.assertEqual(self.task1.title, 'Tarefa atualizada')
        self.assertEqual(self.task1.priority, 'urgent')

    def setUp(self):
        # Cria dois usuários para os testes
        self.user1 = User.objects.create_user(
            username='usuario_principal',
            password='SenhaTeste123!'
        )

        self.user2 = User.objects.create_user(
            username='usuario_teste',
            password='SenhaTeste456!'
        )

        # Cria uma categoria para cada usuário
        self.category1 = Category.objects.create(
            user=self.user1,
            name='Estudos'
        )

        self.category2 = Category.objects.create(
            user=self.user2,
            name='Trabalho'
        )

        # Cria uma tarefa para cada usuário
        self.task1 = Task.objects.create(
            user=self.user1,
            title='Estudar Django REST Framework',
            description='Minha tarefa principal',
            category=self.category1
        )

        self.task2 = Task.objects.create(
            user=self.user2,
            title='Testar isolamento',
            description='Tarefa de teste',
            category=self.category2
        )

    def test_unauthenticated_user_cannot_list_tasks(self):
        response = self.client.get('/api/tasks/')

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_user_sees_only_own_tasks(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.get('/api/tasks/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.task1.id)

    def test_user_cannot_access_another_users_task(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.get(
            f'/api/tasks/{self.task2.id}/'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_user_sees_only_own_categories(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.get('/api/categories/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.category1.id)

    def test_user_cannot_access_another_users_category(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.get(
            f'/api/categories/{self.category2.id}/'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_user_cannot_use_another_users_category(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.post(
            '/api/tasks/',
            {
                'title': 'Tentativa de acesso',
                'description': 'Teste de seguranca',
                'status': 'pending',
                'category': self.category2.id
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn('category', response.data)

# Create your tests here.
