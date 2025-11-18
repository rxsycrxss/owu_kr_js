// Оголошення константи для контейнера користувачів
const usersContainer = document.getElementById('users-container');

// Запит на API для отримання користувачів
fetch('https://jsonplaceholder.typicode.com/users')
    .then(response => {
        // Перевірка на успішність відповіді
        if (!response.ok) throw new Error('Не вдалося завантажити користувачів');
        return response.json(); // Парсинг JSON
    })
    .then(users => {
        // Обробка масиву користувачів
        users.forEach(user => {
            // Створення блоку для користувача
            const userBlock = document.createElement('div');
            userBlock.className = 'user-block';

            // Захист текстових полів від вставки HTML (конвертація в рядок)
            const id = String(user.id);
            const name = String(user.name);

            // Вставка HTML з даними користувача
            userBlock.innerHTML = `
                <strong>ID:</strong> ${id} <br>
                <strong>Name:</strong> ${name}
            `;

            // Створення посилання на деталі користувача
            const link = document.createElement('a');
            link.textContent = 'Переглянути деталі';
            link.href = `user-details.html?userId=${encodeURIComponent(user.id)}`; // Кодування ID для URL

            // Додавання посилання та блоку до контейнера
            userBlock.appendChild(link);
            usersContainer.appendChild(userBlock);
        });
    })
    .catch(err => {
        // Обробка помилок
        console.error(err); // Логування помилки в консоль
        // Відображення повідомлення про помилку в контейнері
        usersContainer.innerHTML = `
            <div style="color:#900;padding:12px">
                Сталася помилка: ${err.message}
            </div>`;
    });