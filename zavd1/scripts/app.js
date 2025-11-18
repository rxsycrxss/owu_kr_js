// Оголошення констант
const input = document.getElementById('nv-input'); // Поле вводу для пари ім'я=значення
const addBtn = document.getElementById('add-btn'); // Кнопка додавання
const list = document.getElementById('nv-list'); // Список (select) для відображення пар
const sortNameBtn = document.getElementById('sort-name-btn'); // Кнопка сортування за іменем
const sortValueBtn = document.getElementById('sort-value-btn'); // Кнопка сортування за значенням
const deleteBtn = document.getElementById('delete-btn'); // Кнопка видалення
const errorDiv = document.getElementById('error'); // Елемент для відображення помилок

// Регулярний вираз для перевірки алфавітно-цифрових символів
const alphaNumRegex = /^[A-Za-z0-9]+$/;

// Функція для показу помилки з таймером зникнення
function showError(msg) {
    errorDiv.textContent = msg; // Встановлюємо текст помилки
    errorDiv.style.display = 'block'; // Показуємо блок помилки
    setTimeout(() => { errorDiv.style.display = 'none'; }, 4000); // Ховаємо через 4 секунди
}

// Функція для парсингу рядка на пару ім'я=значення
function parsePair(raw) {
    if (!raw) return null; // Якщо рядок порожній, повертаємо null
    const parts = raw.split('='); // Розділяємо по '='
    if (parts.length !== 2) return null; // Якщо не рівно 2 частини, невалідно

    const name = parts[0].trim(); // Очищаємо пробіли для імені
    const value = parts[1].trim(); // Очищаємо пробіли для значення

    if (!name || !value) return null; // Якщо будь-яка частина порожня, невалідно
    if (!alphaNumRegex.test(name) || !alphaNumRegex.test(value)) return null; // Перевіряємо на алфавітно-цифрові символи

    return { name, value }; // Повертаємо об'єкт пари
}

// Функція для додавання пари до списку
function addPairToList(pair) {
    const text = pair.name + '=' + pair.value; // Формуємо текст опції
    const option = document.createElement('option'); // Створюємо елемент <option>
    option.text = text; // Встановлюємо текст
    option.value = text; // Встановлюємо значення
    list.add(option); // Додаємо до списку
}

// Обробник додавання пари
function handleAdd() {
    const raw = input.value; // Отримуємо значення з поля вводу
    const pair = parsePair(raw); // Парсимо пару

    if (!pair) {
        showError('Invalid format. Use Name=Value with alpha-numeric characters only.'); // Помилка, якщо невалідно
        return;
    }

    // Перевірка на дублікати (регістронезалежна)
    for (const opt of list.options) {
        if (opt.value.toLowerCase() === (pair.name + '=' + pair.value).toLowerCase()) {
            showError('This pair already exists.'); // Помилка, якщо вже існує
            return;
        }
    }

    addPairToList(pair); // Додаємо пару
    input.value = ''; // Очищаємо поле вводу
    input.focus(); // Фокусуємося на полі вводу
}

// Функція для розділення тексту опції на ім'я та значення
function splitOptionText(text) {
    const idx = text.indexOf('='); // Знаходимо позицію '='
    return { name: text.slice(0, idx), value: text.slice(idx + 1) }; // Повертаємо об'єкт
}

// Функція для сортування списку
function sortList(by = 'name') {
    const arr = Array.from(list.options).map(o => o.value); // Отримуємо масив значень опцій

    // Сортуємо масив за вказаним полем (name або value)
    arr.sort((a, b) => {
        const A = splitOptionText(a)[by].toLowerCase(); // Отримуємо значення для A
        const B = splitOptionText(b)[by].toLowerCase(); // Отримуємо значення для B
        return A.localeCompare(B); // Порівнюємо регістронезалежно
    });

    list.innerHTML = ''; // Очищаємо список
    for (const txt of arr) { // Додаємо відсортовані опції назад
        const opt = document.createElement('option');
        opt.text = txt;
        opt.value = txt;
        list.add(opt);
    }
}

// Функція для видалення вибраних елементів
function deleteSelected() {
    const selected = Array.from(list.options)
        .filter(o => o.selected) // Фільтруємо вибрані опції
        .map(o => o.value); // Отримуємо їх значення

    if (selected.length === 0) {
        showError('No items selected to delete.'); // Помилка, якщо нічого не вибрано
        return;
    }

    // Фільтруємо елементи, які залишаються
    const keep = Array.from(list.options)
        .map(o => o.value)
        .filter(v => !selected.includes(v));

    list.innerHTML = ''; // Очищаємо список
    keep.forEach(txt => { // Додаємо елементи, що залишилися
        const opt = document.createElement('option');
        opt.text = txt;
        opt.value = txt;
        list.add(opt);
    });
}

// Додаємо обробники подій
addBtn.addEventListener('click', handleAdd); // Клік на кнопку додавання
sortNameBtn.addEventListener('click', () => sortList('name')); // Сортування за іменем
sortValueBtn.addEventListener('click', () => sortList('value')); // Сортування за значенням
deleteBtn.addEventListener('click', deleteSelected); // Видалення вибраного

// Обробник натискання Enter у полі вводу
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault(); // Запобігаємо стандартній поведінці
        handleAdd(); // Викликаємо додавання
    }
});

// Обробник подвійного кліку на елементі списку (для редагування)
list.addEventListener('dblclick', () => {
    const sel = list.selectedIndex; // Отримуємо індекс вибраного
    if (sel >= 0) {
        input.value = list.options[sel].value; // Вставляємо значення в поле вводу
        input.focus(); // Фокусуємося на полі
    }
});