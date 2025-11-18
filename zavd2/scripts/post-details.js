// Оголошення змінних для параметрів URL та елементів DOM
const urlParams = new URLSearchParams(window.location.search);
const postId = urlParams.get('postId');

const authorAndPost = document.getElementById('author-and-post'); // Контейнер для автора та посту
const commentsContainer = document.getElementById('comments-container'); // Контейнер для коментарів

// Перевірка наявності postId у URL
if (!postId) {
    document.body.innerHTML = '<div style="padding:20px;color:#900">Помилка: не вказано postId у URL.</div>'; // Відображення помилки, якщо postId відсутній
    throw new Error('postId not provided'); // Генерація помилки
}

// Асинхронна функція для завантаження посту та пов'язаних даних
async function loadPostAndRelated() {
    try {
        // Запит на пост за ID
        const postResp = await fetch(`https://jsonplaceholder.typicode.com/posts/${encodeURIComponent(postId)}`);
        if (!postResp.ok) throw new Error('Post not found'); // Перевірка успішності запиту
        const post = await postResp.json(); // Парсинг JSON посту

        // Запит на користувача (автора) за userId
        const userResp = await fetch(`https://jsonplaceholder.typicode.com/users/${encodeURIComponent(post.userId)}`);
        const user = userResp.ok ? await userResp.json() : null; // Парсинг JSON користувача, якщо успішно

        renderAuthorBlock(user); // Рендеринг блоку автора
        renderPostBlock(post); // Рендеринг блоку посту
        loadComments(); // Завантаження коментарів
    } catch (err) {
        console.error(err); // Логування помилки
        // Відображення помилки у контейнері
        authorAndPost.innerHTML = `
            <div style="padding:16px;background:#ffdede;border-radius:8px">
                Не вдалося завантажити пост: ${escapeHtml(err.message)}
            </div>
        `;
    }
}

// Функція для рендерингу блоку автора
function renderAuthorBlock(user) {
    const userBlock = document.createElement('div'); // Створення елемента для блоку користувача
    userBlock.className = 'user-block'; // Встановлення класу

    if (user) {
        // Вставка HTML з даними користувача (з екрануванням)
        userBlock.innerHTML = `
            <h3>${escapeHtml(user.name)} <span style="font-weight:400">(@${escapeHtml(user.username)})</span></h3>
            <div><strong>ID:</strong> ${escapeHtml(user.id)}</div>
            <div><strong>Email:</strong> ${escapeHtml(user.email)}</div>
            <div><strong>Phone:</strong> ${escapeHtml(user.phone)}</div>

            <div style="margin-top:8px"><strong>Address:</strong>
                <div style="font-size:13px;color:#555;margin-top:6px">
                    ${escapeHtml(user.address.street)}, ${escapeHtml(user.address.suite)}<br>
                    ${escapeHtml(user.address.city)} • ${escapeHtml(user.address.zipcode)}
                </div>
            </div>

            <div style="margin-top:8px"><strong>Company:</strong>
                <div style="font-size:13px;color:#555;margin-top:6px">
                    ${escapeHtml(user.company.name)}<br>
                    <em style="font-size:13px;color:#666">${escapeHtml(user.company.catchPhrase)}</em>
                </div>
            </div>
        `;
    } else {
        userBlock.innerHTML = `<div>Інформація про автора недоступна</div>`; // Якщо користувач не знайдений
    }

    authorAndPost.appendChild(userBlock); // Додавання блоку до контейнера
}

// Функція для рендерингу блоку посту
function renderPostBlock(post) {
    const postBlock = document.createElement('div'); // Створення елемента для блоку посту
    postBlock.className = 'post-info'; // Встановлення класу

    // Вставка HTML з даними посту (з екрануванням)
    postBlock.innerHTML = `
        <div class="title">${escapeHtml(post.title)}</div>
        <div class="post-meta">
            <div><strong>Post ID:</strong> ${escapeHtml(post.id)}</div>
            <div><strong>User ID:</strong> ${escapeHtml(post.userId)}</div>
        </div>

        <div style="margin-top:12px"><strong>Body:</strong>
            <div style="margin-top:8px;line-height:1.45">${nl2br(escapeHtml(post.body))}</div>
        </div>
    `;

    authorAndPost.appendChild(postBlock); // Додавання блоку до контейнера
}

// Асинхронна функція для завантаження коментарів
async function loadComments() {
    try {
        // Запит на коментарі до посту
        const resp = await fetch(`https://jsonplaceholder.typicode.com/posts/${encodeURIComponent(postId)}/comments`);
        if (!resp.ok) throw new Error('Comments not loaded'); // Перевірка успішності

        const comments = await resp.json(); // Парсинг JSON коментарів
        commentsContainer.innerHTML = ''; // Очищення контейнера

        // Обробка кожного коментаря
        comments.forEach(c => {
            const cb = document.createElement('div'); // Створення блоку коментаря
            cb.className = 'comment-block'; // Встановлення класу

            // Вставка HTML коментаря (з екрануванням)
            cb.innerHTML = `
                <div>
                    <strong>${escapeHtml(c.name)}</strong>
                    <div style="margin-top:8px;line-height:1.4">${nl2br(escapeHtml(c.body))}</div>
                </div>
                <div class="email">${escapeHtml(c.email)}</div>
            `;

            commentsContainer.appendChild(cb); // Додавання до контейнера
        });
    } catch (err) {
        console.error(err); // Логування помилки
        // Відображення помилки у контейнері
        commentsContainer.innerHTML = `
            <div style="padding:12px;background:#ffdede;border-radius:8px">
                Не вдалося завантажити коментарі.
            </div>
        `;
    }
}

// Функція для екранування HTML-символів
function escapeHtml(str) {
    return String(str)
        .replace(/&/g,'&amp;')
        .replace(/</g,'&lt;')
        .replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;')
        .replace(/'/g,'&#039;');
}

// Функція для заміни переносів рядків на <br>
function nl2br(s) {
    return String(s).replace(/\n/g,'<br>');
}

// Виклик функції завантаження даних
loadPostAndRelated();