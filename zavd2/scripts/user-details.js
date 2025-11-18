// Оголошення змінних для параметрів URL та елементів DOM
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get('userId'); // Отримання userId з URL

const userInfoDiv = document.getElementById('user-info'); // Контейнер для інформації про користувача
const postsContainer = document.getElementById('posts-container'); // Контейнер для постів
const loadPostsBtn = document.getElementById('load-posts-btn'); // Кнопка завантаження постів

// Перевірка наявності userId у URL
if (!userId) {
    document.body.innerHTML = '<div style="padding:20px;color:#900">Помилка: не вказано userId у URL.</div>'; // Відображення помилки, якщо userId відсутній
    throw new Error('userId not provided'); // Генерація помилки
}

// Функція для екранування HTML-символів
function escapeHtml(s){
    return String(s)
        .replace(/&/g,'&amp;')
        .replace(/</g,'&lt;')
        .replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;')
        .replace(/'/g,'&#039;');
}

// Функція для створення підблоку з об'єктом (наприклад, адреса або компанія)
function createSubBlock(title, obj){
    const div = document.createElement('div'); // Створення елемента div
    div.className = 'sub-block'; // Встановлення класу
    const rows = []; // Масив для рядків даних
    for(const [k,v] of Object.entries(obj || {})){ // Ітерація по властивостям об'єкта
        if (v && typeof v === 'object') {
            // Якщо значення - об'єкт, створюємо вкладені рядки
            const inner = Object.entries(v).map(([ik,iv]) =>
                `<div><strong>${escapeHtml(ik)}:</strong> ${escapeHtml(iv)}</div>`
            ).join('');
            rows.push(`<div style="margin-left:8px"><strong>${escapeHtml(k)}:</strong>${inner}</div>`);
        } else {
            // Для простих значень
            rows.push(`<div><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</div>`);
        }
    }
    div.innerHTML = `<strong>${escapeHtml(title)}:</strong>` + rows.join(''); // Вставка HTML
    return div; // Повернення блоку
}

// Запит на дані користувача
fetch(`https://jsonplaceholder.typicode.com/users/${encodeURIComponent(userId)}`)
    .then(r => {
        if (!r.ok) throw new Error('User not found'); // Перевірка успішності запиту
        return r.json(); // Парсинг JSON
    })
    .then(user => {
        // Вставка основної інформації про користувача
        userInfoDiv.innerHTML = `
            <h2>${escapeHtml(user.name)} (ID: ${escapeHtml(user.id)})</h2>
            <div><strong>Username:</strong> ${escapeHtml(user.username)}</div>
            <div><strong>Email:</strong> ${escapeHtml(user.email)}</div>
            <div><strong>Phone:</strong> ${escapeHtml(user.phone)}</div>
            <div><strong>Website:</strong> ${escapeHtml(user.website)}</div>
        `;
        userInfoDiv.appendChild(createSubBlock('Address', user.address)); // Додавання блоку адреси
        userInfoDiv.appendChild(createSubBlock('Company', user.company)); // Додавання блоку компанії
    })
    .catch(e => {
        console.error(e); // Логування помилки
        // Відображення помилки у контейнері
        userInfoDiv.innerHTML = `<div style="padding:12px;background:#ffdede;border-radius:8px">Не вдалося завантажити користувача.</div>`;
    });

// Функція для рендерингу постів
function renderPosts(posts){
    postsContainer.innerHTML = ''; // Очищення контейнера
    posts.forEach(post => { // Обробка кожного посту
        const postBlock = document.createElement('div'); // Створення блоку посту
        postBlock.className = 'post-block'; // Встановлення класу
        // Створення уривку тексту посту
        const excerpt = post.body && post.body.length > 120 ? post.body.slice(0,120) + '…' : post.body;
        postBlock.innerHTML = `
            <div>
                <strong>${escapeHtml(post.title)}</strong>
                <div style="margin-top:8px;font-size:13px;color:#444">${escapeHtml(excerpt)}</div>
                <div style="margin-top:8px;font-size:12px;color:#666">ID: ${escapeHtml(post.id)} • userId: ${escapeHtml(post.userId)}</div>
            </div>
        `;
        // Створення посилання на деталі посту
        const link = document.createElement('a');
        link.textContent = 'Деталі посту';
        link.href = `post-details.html?postId=${encodeURIComponent(post.id)}`;
        postBlock.appendChild(link); // Додавання посилання
        postsContainer.appendChild(postBlock); // Додавання блоку до контейнера
    });
}

// Обробник кліку на кнопку завантаження постів
loadPostsBtn.addEventListener('click', () => {
    // Запит на пости користувача
    fetch(`https://jsonplaceholder.typicode.com/users/${encodeURIComponent(userId)}/posts`)
        .then(r => {
            if (!r.ok) throw new Error('Posts not loaded'); // Перевірка успішності
            return r.json(); // Парсинг JSON
        })
        .then(renderPosts) // Виклик рендерингу постів
        .catch(e => {
            console.error(e); // Логування помилки
            // Відображення помилки у контейнері
            postsContainer.innerHTML = `<div style="padding:12px;background:#ffdede;border-radius:8px">Не вдалося завантажити пости.</div>`;
        });
});