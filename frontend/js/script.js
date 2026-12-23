// Elementos do HTML
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');

const loginSection = document.getElementById('login-section');
const taskSection = document.getElementById('task-section');

const logoutButton = document.getElementById('logout-button');

// Estado inicial da interface
loginSection.hidden = false;
taskSection.hidden = true;

const addTaskButton = document.getElementById('add-task-button');
const taskList = document.getElementById('task-list');
const taskForm = document.getElementById('task-form');
const categorySelect = document.getElementById('category');
const taskIdInput = document.getElementById('task-id');

const feedbackMessage = document.getElementById('feedback-message');

let feedbackTimeout;

function showFeedback(message, type = 'success') {
    feedbackMessage.textContent = message;
    feedbackMessage.className = type;
    feedbackMessage.hidden = false;

    clearTimeout(feedbackTimeout);

    feedbackTimeout = setTimeout(() => {
        feedbackMessage.hidden = true;
    }, 4000);
}

const taskFormTitle = document.getElementById('task-form-title');
const saveTaskButton = document.getElementById('save-task-button');

// URL base da API
const API_URL = 'https://sistema-backend-api.onrender.com/api';

// LOGIN
loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_URL}/auth/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error('Usuário ou senha incorretos.');
        }

        // Guardar token durante a sessão
        sessionStorage.setItem('accessToken', data.access);
        sessionStorage.setItem('refreshToken', data.refresh);

        loginMessage.textContent = 'Login realizado com sucesso!';

        loginSection.hidden = true;
        taskSection.hidden = false;

        loadCategories();

        loadTasks();

    } catch (error) {
        loginMessage.textContent = error.message;
        console.error(error);
    }
});

// ABRIR E FECHAR FORMULÁRIO
addTaskButton.addEventListener('click', () => {

    if (taskForm.hidden) {
        taskForm.reset();

        taskIdInput.value = '';
        taskFormTitle.textContent = 'Nova Tarefa';
        saveTaskButton.textContent = 'Salvar tarefa';

        taskForm.hidden = false;

    } else {
        taskForm.hidden = true;
    }

    addTaskButton.textContent = taskForm.hidden
        ? 'Adicionar Tarefa'
        : 'Fechar Formulário';
});

// CARREGAR CATEGORIAS
async function loadCategories() {
    const token = sessionStorage.getItem('accessToken');

    try {
        const response = await fetch(`${API_URL}/categories/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        const categories = await response.json();

        categorySelect.innerHTML =
            '<option value="">Selecione uma categoria</option>';

        categories.forEach(category => {
            const option = document.createElement('option');

            option.value = category.id;
            option.textContent = category.name;

            categorySelect.appendChild(option);
        });

    } catch (error) {
        console.error('Erro ao carregar categorias:', error);
    }
}

// CADASTRAR NOVA TAREFA
taskForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const token = sessionStorage.getItem('accessToken');

    const taskData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        status: document.getElementById('status').value,
        priority: document.getElementById('priority').value,
        due_date: document.getElementById('due_date').value || null,
        category: Number(categorySelect.value)
    };

    try {
        const taskId = taskIdInput.value;
        const method = taskId ? 'PATCH' : 'POST';
        
        const url = taskId
            ? `${API_URL}/tasks/${taskId}/`
            : `${API_URL}/tasks/`;

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(taskData)
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Detalhes do erro:', data);
            throw new Error('Não foi possível cadastrar a tarefa.');
        }
        showFeedback(
            taskId
                ? 'Tarefa atualizada com sucesso!'
                : 'Tarefa cadastrada com sucesso!',
            'success'
);
            
            taskForm.reset();
            
            taskIdInput.value = '';
            taskFormTitle.textContent = 'Nova Tarefa';
            saveTaskButton.textContent = 'Salvar tarefa';
            
            taskForm.hidden = true;
            addTaskButton.textContent = 'Adicionar Tarefa';
            
            loadTasks();

    } catch (error) {
        console.error('Erro ao cadastrar tarefa:', error);
        showFeedback(error.message, 'error');    }
});

// CARREGAR TAREFAS
async function loadTasks() {
    const token = sessionStorage.getItem('accessToken');

    try {
        const response = await fetch(`${API_URL}/tasks/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        const tasks = await response.json();

        taskList.innerHTML = '';

        if (tasks.length === 0) {
            taskList.innerHTML = '<p>Nenhuma tarefa cadastrada.</p>';
            return;
        }

        // Data atual no formato YYYY-MM-DD
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');

        const todayString = `${year}-${month}-${day}`;

        tasks.forEach(task => {
            const taskElement = document.createElement('article');

            // Verificar se a tarefa está atrasada
            const isOverdue =
                task.due_date &&
                task.due_date < todayString &&
                task.status !== 'completed';

            taskElement.classList.add('task-card');

            if (isOverdue) {
                taskElement.classList.add('overdue');
            }

            taskElement.classList.add(`status-${task.status}`);

            taskElement.innerHTML = `
                <h3>${task.title}</h3>

                <p>${task.description || 'Sem descrição'}</p>

                <p>Status: ${task.status}</p>

                <p>Prioridade: ${task.priority}</p>

                <p>Categoria: ${task.category}</p>

                <p>Vencimento: ${task.due_date || 'Não definido'}</p>

                ${isOverdue
                    ? '<p class="overdue-label">⚠️ PRAZO VENCIDO</p>'
                    : ''}
            `;

            const editButton = document.createElement('button');
            
            editButton.type = 'button';
            editButton.textContent = 'Editar';
            
            editButton.addEventListener('click', () => {
                editTask(task);
            });
            
            taskElement.appendChild(editButton);

            const deleteButton = document.createElement('button');
            
            deleteButton.type = 'button';
            deleteButton.textContent = 'Excluir';
            
            deleteButton.style.backgroundColor = '#dc2626';
            
            deleteButton.addEventListener('click', async () => {
                const confirmation = confirm(
        `Tem certeza que deseja excluir a tarefa "${task.title}"?`
    );

    if (!confirmation) {
        return;
    }

    const token = sessionStorage.getItem('accessToken');

    try {
        const response = await fetch(
            `${API_URL}/tasks/${task.id}/`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        showFeedback('Tarefa excluída com sucesso!', 'success');

        loadTasks();

    } catch (error) {
        console.error('Erro ao excluir tarefa:', error);
        showFeedback('Não foi possível excluir a tarefa.', 'error');
    }
});

taskElement.appendChild(deleteButton);

            taskList.appendChild(taskElement);
        });

    } catch (error) {
        console.error('Erro ao carregar tarefas:', error);
    }
}

// EDITAR TAREFA
function editTask(task) {
    taskIdInput.value = task.id;

    document.getElementById('title').value = task.title;
    document.getElementById('description').value = task.description || '';
    document.getElementById('status').value = task.status;
    document.getElementById('priority').value = task.priority;
    document.getElementById('due_date').value = task.due_date || '';

    categorySelect.value = typeof task.category === 'object'
        ? task.category.id
        : task.category;

    taskFormTitle.textContent = 'Editar Tarefa';
    saveTaskButton.textContent = 'Salvar alterações';

    taskForm.hidden = false;
    addTaskButton.textContent = 'Fechar Formulário';

    taskForm.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

logoutButton.addEventListener('click', () => {
sessionStorage.removeItem('accessToken');
sessionStorage.removeItem('refreshToken');

    taskSection.hidden = true;
    loginSection.hidden = false;

    loginForm.reset();
    taskList.innerHTML = '';

});