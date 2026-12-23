## Endpoints da API

### Autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| POST | /api/auth/register/ | Cadastrar usuário |
| POST | /api/auth/login/ | Realizar login |
| POST | /api/auth/token/refresh/ | Renovar token JWT |

### Tarefas

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/tasks/ | Listar tarefas |
| POST | /api/tasks/ | Criar tarefa |
| GET | /api/tasks/{id}/ | Consultar tarefa |
| PUT | /api/tasks/{id}/ | Substituir tarefa |
| PATCH | /api/tasks/{id}/ | Atualizar parcialmente |
| DELETE | /api/tasks/{id}/ | Excluir tarefa |

### Categorias

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/categories/ | Listar categorias |
| POST | /api/categories/ | Criar categoria |
| GET | /api/categories/{id}/ | Consultar categoria |
| PUT | /api/categories/{id}/ | Substituir categoria |
| PATCH | /api/categories/{id}/ | Atualizar parcialmente |
| DELETE | /api/categories/{id}/ | Excluir categoria |

### Filtros de tarefas

A API permite filtrar tarefas utilizando:

- status: `?status=pending`
- prioridade: `?priority=high`
- categoria: `?category=1`

Também é possível combinar filtros.

### Autenticação JWT

Os endpoints protegidos exigem autenticação utilizando JWT (JSON Web Token).

Para acessar esses endpoints, envie o token de acesso no cabeçalho HTTP:

```http

Authorization: Bearer SEU_ACCESS_TOKEN

### Ordenação

A ordenação pode ser realizada por:

- `?ordering=due_date`
- `?ordering=-due_date`
- `?ordering=created_at`
- `?ordering=title`