// Логіка підсумкової роботи для 8 класу (Python)
// Теми: Поняття об'єкта, його властивості та методи; Текстові поля;
//       Написи та зображення; Списки; Використання перемикачів; Глобальні змінні.
// Оцінювання: 5 практичних завдань * 3 б. = 15 б.; 16 тестів = 21 б.; разом 36 б. = 12 шкільних балів.

const STORAGE_KEY = 'py_gui_lists_globals_8grade_v2';

const defaultState = {
    studentName: '',
    studentClass: '',
    startTime: null,
    elapsedSeconds: 0,
    timerRunning: false,
    practice: {
        p1: { solved: false, userAnswer: '', attempts: 0 },
        p2: { solved: false, userAnswer: '', attempts: 0 },
        p3: { solved: false, userAnswer: '', attempts: 0 },
        p4: { solved: false, userAnswer: '', attempts: 0 },
        p5: { solved: false, userAnswer: '', attempts: 0 }
    },
    quiz: {
        submitted: false,
        single: {},   // { q1: 0, ... }
        match: {},    // { q11: [0, 1, 2, 3], ... }
        open: {},     // { q14: '...', ... }
        score: 0,
        details: {}
    }
};

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return JSON.parse(JSON.stringify(defaultState));
        const parsed = JSON.parse(raw);
        return {
            ...defaultState,
            ...parsed,
            practice: { ...defaultState.practice, ...(parsed.practice || {}) },
            quiz: {
                ...defaultState.quiz,
                ...(parsed.quiz || {}),
                single: (parsed.quiz && parsed.quiz.single) || {},
                match: (parsed.quiz && parsed.quiz.match) || {},
                open: (parsed.quiz && parsed.quiz.open) || {},
                details: (parsed.quiz && parsed.quiz.details) || {}
            }
        };
    } catch (e) {
        return JSON.parse(JSON.stringify(defaultState));
    }
}

function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetAllProgress() {
    if (confirm('Ви дійсно бажаєте очистити всі відповіді, ПІБ та обнулити таймер?')) {
        localStorage.removeItem(STORAGE_KEY);
        window.location.href = 'index.html';
    }
}

function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function calculateScores(state) {
    let practicePoints = 0;
    let practiceSolvedCount = 0;
    ['p1', 'p2', 'p3', 'p4', 'p5'].forEach(key => {
        if (state.practice[key] && state.practice[key].solved) {
            practicePoints += 3;
            practiceSolvedCount += 1;
        }
    });

    const quizPoints = state.quiz.submitted ? Number(state.quiz.score) : 0;
    const totalPoints = Number((practicePoints + quizPoints).toFixed(1)); // макс. 36
    const schoolGrade = Math.round((totalPoints / 36) * 12); // макс. 12

    return {
        practicePoints,
        practiceMax: 15,
        practiceSolvedCount,
        quizPoints,
        quizMax: 21,
        totalPoints,
        totalMax: 36,
        schoolGrade,
        schoolMax: 12
    };
}

let timerInterval = null;

function updateHeaderScore(state) {
    const scoreDisplay = document.getElementById('header-score-info');
    if (scoreDisplay) {
        const s = calculateScores(state);
        scoreDisplay.textContent = `${s.totalPoints} / 36 б. (${s.schoolGrade} / 12)`;
    }
}

function initHeaderAndTimer(activePageIndex) {
    const state = loadState();

    const studentDisplay = document.getElementById('header-student-info');
    if (studentDisplay) {
        if (state.studentName && state.studentClass) {
            studentDisplay.textContent = `${state.studentName} (${state.studentClass})`;
        } else {
            studentDisplay.textContent = 'Не вказано';
        }
    }

    updateHeaderScore(state);

    const timerDisplay = document.getElementById('header-timer');
    if (state.studentName && !state.timerRunning && activePageIndex < 4) {
        state.timerRunning = true;
        saveState(state);
    }

    if (activePageIndex === 4 && state.timerRunning) {
        state.timerRunning = false;
        saveState(state);
    }

    if (timerDisplay) {
        timerDisplay.textContent = formatTime(state.elapsedSeconds);
    }

    if (state.timerRunning) {
        timerInterval = setInterval(() => {
            const current = loadState();
            if (!current.timerRunning) {
                clearInterval(timerInterval);
                return;
            }
            current.elapsedSeconds += 1;
            saveState(current);
            if (timerDisplay) {
                timerDisplay.textContent = formatTime(current.elapsedSeconds);
            }
        }, 1000);
    }
}

// ==================== СТОРІНКА 1: РЕЄСТРАЦІЯ УЧНЯ ====================
function initPage1() {
    const state = loadState();
    const nameInput = document.getElementById('student-name');
    const classSelect = document.getElementById('student-class');
    const form = document.getElementById('student-form');
    const statusBox = document.getElementById('registration-status');

    if (nameInput && state.studentName) nameInput.value = state.studentName;
    if (classSelect && state.studentClass) classSelect.value = state.studentClass;

    if (statusBox && state.studentName && state.studentClass) {
        statusBox.innerHTML = `<div class="feedback-msg success" style="display:block;">
            Ви зареєстровані як <strong>${state.studentName}</strong>, клас <strong>${state.studentClass}</strong>. Можете переходити до практичних завдань.
        </div>`;
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameVal = nameInput.value.trim();
            const classVal = classSelect.value.trim();

            if (nameVal.length < 3) {
                alert('Будь ласка, введіть прізвище та ім’я учня (мінімум 3 символи).');
                return;
            }
            if (!classVal) {
                alert('Будь ласка, оберіть клас зі списку.');
                return;
            }

            const current = loadState();
            current.studentName = nameVal;
            current.studentClass = classVal;
            if (!current.startTime) {
                current.startTime = new Date().toISOString();
            }
            current.timerRunning = true;
            saveState(current);

            window.location.href = 'practice.html';
        });
    }
}

// ==================== СТОРІНКА 2: 5 ПРАКТИЧНИХ ЗАВДАНЬ (по 3 бали = 15 балів) ====================
const PRACTICE_TASKS = {
    p1: {
        // Списки: індексація та довжина: items = ["мітка", "поле", "кнопка", "перемикач"] -> items[1] + " " + str(len(items)) -> "поле 4"
        validate: (ans) => {
            const cleaned = ans.trim().replace(/^['"]|['"]$/g, '');
            return cleaned === 'поле 4';
        },
        successText: 'Правильно! items[1] — це "поле" (індексація з 0), а len(items) дорівнює 4. Результат: поле 4. (+3 бали)',
        errorText: 'Невірно. Перевірте індекс [1] у списку items та довжину списку len(items).'
    },
    p2: {
        // Текстове поле / об'єкт та метод: отримати текст із текстового поля entry та видалити зайві пробіли по краях -> entry.get().strip()
        validate: (ans) => {
            const cleaned = ans.replace(/\s+/g, '');
            return cleaned === 'entry.get().strip()';
        },
        successText: 'Вірно! Спочатку викликаємо метод entry.get() для зчитування рядка з текстового поля, а потім .strip() для очищення пробілів. (+3 бали)',
        errorText: 'Помилка. Запишіть ланцюжок викликів методів для об’єкта entry: спочатку отримання тексту, потім очищення пробілів.'
    },
    p3: {
        // Глобальні змінні у функції: score = 10; def add(): global score; score += 5 -> результат після виклику add() і print(score): 15
        validate: (ans) => ans.trim() === '15',
        successText: 'Чудово! Ключове слово global дозволяє змінювати глобальну змінну score всередині функції: 10 + 5 = 15. (+3 бали)',
        errorText: 'Неправильно. Зверніть увагу на оголошення global score всередині функції add().'
    },
    p4: {
        // Написи та зображення: оновлення властивості напису label та зображення img -> label["text"] = "Готово" та img.config(image=pic) або img["image"] = pic
        validate: (ans) => {
            const norm = ans.trim().replace(/'/g, '"').replace(/\s+/g, '');
            return norm === 'label["text"]="Готово"' || norm === 'label.config(text="Готово")';
        },
        successText: 'Бездоганно! Змінити текст напису (властивість text) об’єкта label можна через label["text"] = "Готово" або label.config(text="Готово"). (+3 бали)',
        errorText: 'Невірно. Вкажіть звернення до властивості text об’єкта label зі значенням "Готово".'
    },
    p5: {
        // Перемикачі та список: modes = ["Легкий", "Середній", "Складний"]; choice = 2 -> modes[choice] -> "Складний"
        validate: (ans) => {
            const cleaned = ans.trim().replace(/^['"]|['"]$/g, '');
            return cleaned === 'Складний';
        },
        successText: 'Правильно! Змінна перемикача choice має значення 2, що відповідає елементу modes[2] — "Складний". (+3 бали)',
        errorText: 'Невірно. Визначте, який елемент списку modes має індекс choice = 2.'
    }
};

function initPracticePage() {
    const state = loadState();

    Object.keys(PRACTICE_TASKS).forEach(taskId => {
        const input = document.getElementById(`input-${taskId}`);
        const btn = document.getElementById(`btn-${taskId}`);
        const hintBtn = document.getElementById(`hint-btn-${taskId}`);
        const hintBox = document.getElementById(`hint-${taskId}`);
        const feedback = document.getElementById(`fb-${taskId}`);

        if (!input || !btn) return;

        if (state.practice[taskId] && state.practice[taskId].userAnswer) {
            input.value = state.practice[taskId].userAnswer;
        }
        if (state.practice[taskId] && state.practice[taskId].solved) {
            feedback.className = 'feedback-msg success';
            feedback.textContent = PRACTICE_TASKS[taskId].successText;
        }

        if (hintBtn && hintBox) {
            hintBtn.addEventListener('click', () => {
                hintBox.style.display = hintBox.style.display === 'block' ? 'none' : 'block';
            });
        }

        btn.addEventListener('click', () => {
            const current = loadState();
            const val = input.value;
            if (!val.trim()) {
                feedback.className = 'feedback-msg error';
                feedback.textContent = 'Будь ласка, введіть відповідь перед перевіркою.';
                return;
            }

            current.practice[taskId].userAnswer = val;
            current.practice[taskId].attempts = (current.practice[taskId].attempts || 0) + 1;

            if (PRACTICE_TASKS[taskId].validate(val)) {
                current.practice[taskId].solved = true;
                feedback.className = 'feedback-msg success';
                feedback.textContent = PRACTICE_TASKS[taskId].successText;
            } else {
                feedback.className = 'feedback-msg error';
                feedback.textContent = PRACTICE_TASKS[taskId].errorText;
            }

            saveState(current);
            updateHeaderScore(current);
        });
    });
}

// ==================== СТОРІНКА 3: 16 ТЕСТОВИХ ЗАВДАНЬ (21 бал) ====================
// 1. Питання з вибором однієї правильної відповіді (10 шт. по 1 балу = 10 балів)
const SINGLE_QUESTIONS = [
    {
        id: 'q1',
        question: '1. Що таке об’єкт у програмуванні?',
        options: [
            'Лише ціле число, оголошене на початку програми',
            'Сутність, яка об’єднує дані (властивості) та дії над ними (методи)',
            'Зовнішній файл зображення на диску',
            'Коментар, який ігнорується інтерпретатором'
        ],
        correct: 1
    },
    {
        id: 'q2',
        question: '2. Чим властивість об’єкта відрізняється від його методу?',
        options: [
            'Властивість — це характеристика/стан об’єкта, а метод — це дія (функція), пов’язана з об’єктом',
            'Властивість завжди пишеться з дужками (), а метод — без дужок',
            'Метод не може повертати або змінювати стан об’єкта',
            'Різниці немає, це синоніми'
        ],
        correct: 0
    },
    {
        id: 'q3',
        question: '3. Для чого у віконному інтерфейсі використовують текстове поле (Entry)?',
        options: [
            'Для виведення лише графічних зображень',
            'Для введення або редагування користувачем короткого текстового рядка',
            'Для завершення роботи операційної системи',
            'Для створення звукових ефектів'
        ],
        correct: 1
    },
    {
        id: 'q4',
        question: '4. Яке призначення елемента інтерфейсу «Напис» (Label)?',
        options: [
            'Відображати статичний або динамічний текст чи зображення на вікні',
            'Зберігати списки файлів на жорсткому диску',
            'Замінювати цикли for та while',
            'Компілювати вихідний код у машинний'
        ],
        correct: 0
    },
    {
        id: 'q5',
        question: '5. Який формат графічних файлів зазвичай підтримується стандартним класом PhotoImage у tkinter без сторонніх бібліотек?',
        options: ['PNG / GIF (та PGM/PPM)', 'DOCX / XLSX', 'MP3 / WAV', 'EXE / BAT'],
        correct: 0
    },
    {
        id: 'q6',
        question: '6. Який метод списку (list) у Python додає новий елемент у кінець списку?',
        options: ['append()', 'pop()', 'clear()', 'sort()'],
        correct: 0
    },
    {
        id: 'q7',
        question: '7. Яку особливість мають перемикачі (Radiobutton), об’єднані однією спільною змінною?',
        options: [
            'Можна обрати одночасно всі перемикачі в групі',
            'Одночасно активним (обраним) може бути лише один варіант із групи',
            'Перемикачі не можуть зберігати числові або текстові значення',
            'Вони працюють лише без змінної стану'
        ],
        correct: 1
    },
    {
        id: 'q8',
        question: '8. Де оголошується глобальна змінна у програмі на Python?',
        options: [
            'Усередині циклу for',
            'На основному рівні модуля (поза межами функцій)',
            'Тільки всередині оператора return',
            'У тексті напису Label'
        ],
        correct: 1
    },
    {
        id: 'q9',
        question: '9. Яке ключове слово потрібно вказати всередині функції, щоб змінити значення глобальної змінної?',
        options: ['static', 'global', 'public', 'const'],
        correct: 1
    },
    {
        id: 'q10',
        question: '10. Який індекс має перший елемент списку colors = ["сірий", "бежевий", "оливковий"]?',
        options: ['1', '-1', '0', '3'],
        correct: 2
    }
];

// 2. Питання на встановлення відповідності (3 шт. по 2 бали = 6 балів; 4 пари по 0.5 б.)
const MATCH_QUESTIONS = [
    {
        id: 'q11',
        question: '11. Встановіть відповідність між елементом / поняттям та його призначенням:',
        left: [
            'А) Властивість об’єкта',
            'Б) Метод об’єкта',
            'В) Текстове поле (Entry)',
            'Г) Перемикач (Radiobutton)'
        ],
        rightOptions: [
            '1) Вибір одного взаємовиключного параметра з кількох',
            '2) Параметр стану або вигляду об’єкта (наприклад, текст чи колір)',
            '3) Віджет для введення текстових даних користувачем',
            '4) Функція, яка виконує дію над об’єктом або з ним'
        ],
        correctIndices: [1, 3, 2, 0]
    },
    {
        id: 'q12',
        question: '12. Встановіть відповідність між операцією зі списком у Python та її результатом:',
        left: [
            'А) lst.append(x)',
            'Б) lst.pop()',
            'В) len(lst)',
            'Г) lst[0]'
        ],
        rightOptions: [
            '1) Повертає кількість елементів у списку',
            '2) Звертається до першого елемента списку',
            '3) Додає елемент x у кінець списку',
            '4) Видаляє та повертає останній елемент списку'
        ],
        correctIndices: [2, 3, 0, 1]
    },
    {
        id: 'q13',
        question: '13. Встановіть відповідність між концепцією роботи з даними / віджетами та її описом:',
        left: [
            'А) Глобальна змінна',
            'Б) Ключове слово global',
            'В) Напис (Label)',
            'Г) Зображення (PhotoImage)'
        ],
        rightOptions: [
            '1) Дозволяє функції змінювати змінну рівня модуля',
            '2) Об’єкт для завантаження та відображення графіки',
            '3) Змінна, доступна в усьому модулі',
            '4) Віджет для виведення тексту або картинки у вікні'
        ],
        correctIndices: [2, 0, 3, 1]
    }
];

// 3. Питання з відкритою відповіддю (3 шт.: 1 б. + 2 б. + 2 б. = 5 балів)
const OPEN_QUESTIONS = [
    {
        id: 'q14',
        points: 1,
        question: '14. Як називається ключове слово у Python, яке дозволяє всередині функції змінювати глобальну змінну? (Введіть одне англійське слово)',
        placeholder: 'Введіть ключове слово...',
        validate: (ans) => ans.trim().toLowerCase() === 'global',
        correctDisplay: 'global'
    },
    {
        id: 'q15',
        points: 2,
        question: '15. Яке число виведе програма: nums = [4, 8, 12, 16]; nums.append(20); print(len(nums))?',
        placeholder: 'Введіть число...',
        validate: (ans) => ans.trim() === '5',
        correctDisplay: '5 (було 4 елементи, додали ще 1 методом append)'
    },
    {
        id: 'q16',
        points: 2,
        question: '16. Яке значення змінної x буде виведено: x = 3; def f(): global x; x = x * 4; f(); print(x)?',
        placeholder: 'Введіть число...',
        validate: (ans) => ans.trim() === '12',
        correctDisplay: '12 (3 * 4 = 12 зі збереженням у глобальній змінній x)'
    }
];

function initQuizPage() {
    const singleContainer = document.getElementById('quiz-single-container');
    const matchContainer = document.getElementById('quiz-match-container');
    const openContainer = document.getElementById('quiz-open-container');
    const submitBtn = document.getElementById('quiz-submit-btn');
    const retryBtn = document.getElementById('quiz-retry-btn');
    const resultBanner = document.getElementById('quiz-result-banner');

    if (!singleContainer || !matchContainer || !openContainer) return;

    const state = loadState();

    function renderAllQuiz() {
        // 1. Питання з вибором однієї правильної відповіді
        singleContainer.innerHTML = '';
        SINGLE_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            let optsHtml = '';

            item.options.forEach((optText, optIdx) => {
                const checked = state.quiz.single[item.id] === optIdx ? 'checked' : '';
                const disabled = state.quiz.submitted ? 'disabled' : '';
                let cls = '';
                if (state.quiz.submitted) {
                    if (optIdx === item.correct) cls = 'correct-ans';
                    else if (state.quiz.single[item.id] === optIdx) cls = 'wrong-ans';
                }
                optsHtml += `
                    <label class="quiz-option ${cls}">
                        <input type="radio" name="${item.id}" value="${optIdx}" ${checked} ${disabled}>
                        <span>${optText}</span>
                    </label>
                `;
            });

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">1 бал</span>
                </div>
                <div class="quiz-options">${optsHtml}</div>
            `;
            singleContainer.appendChild(div);
        });

        // 2. Питання на встановлення відповідності
        matchContainer.innerHTML = '';
        MATCH_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            const savedArr = state.quiz.match[item.id] || [-1, -1, -1, -1];
            const disabled = state.quiz.submitted ? 'disabled' : '';

            let rowsHtml = '';
            item.left.forEach((leftText, rowIdx) => {
                const selectedVal = savedArr[rowIdx];
                let rowCls = '';
                if (state.quiz.submitted) {
                    rowCls = (selectedVal === item.correctIndices[rowIdx]) ? 'match-ok' : 'match-bad';
                }

                let selectOptions = `<option value="-1">-- Оберіть відповідність --</option>`;
                item.rightOptions.forEach((rText, rIdx) => {
                    const sel = selectedVal === rIdx ? 'selected' : '';
                    selectOptions += `<option value="${rIdx}" ${sel}>${rText}</option>`;
                });

                const hintRight = state.quiz.submitted && selectedVal !== item.correctIndices[rowIdx]
                    ? `<div style="font-size:0.83rem; color:var(--success-text); margin-top:4px;">Правильно: ${item.rightOptions[item.correctIndices[rowIdx]]}</div>`
                    : '';

                rowsHtml += `
                    <div class="match-row ${rowCls}">
                        <div class="match-left">${leftText}</div>
                        <div>
                            <select class="match-select" data-qid="${item.id}" data-row="${rowIdx}" ${disabled}>
                                ${selectOptions}
                            </select>
                            ${hintRight}
                        </div>
                    </div>
                `;
            });

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">2 бали</span>
                </div>
                <div class="match-grid">${rowsHtml}</div>
            `;
            matchContainer.appendChild(div);
        });

        // 3. Питання з відкритою відповіддю
        openContainer.innerHTML = '';
        OPEN_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            const savedVal = state.quiz.open[item.id] || '';
            const disabled = state.quiz.submitted ? 'disabled' : '';

            let statusHtml = '';
            if (state.quiz.submitted) {
                const isOk = item.validate(savedVal);
                if (isOk) {
                    statusHtml = `<div class="feedback-msg success" style="display:block;">Правильно! (+${item.points} б.)</div>`;
                } else {
                    statusHtml = `<div class="feedback-msg error" style="display:block;">Невірно. Правильна відповідь: <strong>${item.correctDisplay}</strong></div>`;
                }
            }

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">${item.points} ${item.points === 1 ? 'бал' : 'бали'}</span>
                </div>
                <input type="text" class="open-input" data-qid="${item.id}" value="${savedVal.replace(/"/g, '&quot;')}" placeholder="${item.placeholder}" ${disabled}>
                ${statusHtml}
            `;
            openContainer.appendChild(div);
        });

        if (state.quiz.submitted) {
            resultBanner.style.display = 'block';
            resultBanner.className = 'feedback-msg success';
            resultBanner.innerHTML = `Тестування завершено! Ваш результат за тест: <strong>${state.quiz.score} з 21 бала</strong>. Перейдіть на сторінку 4 для перегляду загального звіту та завантаження PDF.`;
            if (submitBtn) submitBtn.style.display = 'none';
            if (retryBtn) retryBtn.style.display = 'inline-flex';
        } else {
            resultBanner.style.display = 'none';
            if (submitBtn) submitBtn.style.display = 'inline-flex';
            if (retryBtn) retryBtn.style.display = 'none';
        }
    }

    singleContainer.addEventListener('change', (e) => {
        if (e.target.type === 'radio') {
            const current = loadState();
            if (!current.quiz.submitted) {
                current.quiz.single[e.target.name] = parseInt(e.target.value, 10);
                saveState(current);
            }
        }
    });

    matchContainer.addEventListener('change', (e) => {
        if (e.target.classList.contains('match-select')) {
            const current = loadState();
            if (!current.quiz.submitted) {
                const qid = e.target.dataset.qid;
                const row = parseInt(e.target.dataset.row, 10);
                if (!current.quiz.match[qid]) current.quiz.match[qid] = [-1, -1, -1, -1];
                current.quiz.match[qid][row] = parseInt(e.target.value, 10);
                saveState(current);
            }
        }
    });

    openContainer.addEventListener('input', (e) => {
        if (e.target.classList.contains('open-input')) {
            const current = loadState();
            if (!current.quiz.submitted) {
                current.quiz.open[e.target.dataset.qid] = e.target.value;
                saveState(current);
            }
        }
    });

    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            const current = loadState();

            let singleScore = 0;
            SINGLE_QUESTIONS.forEach(q => {
                if (current.quiz.single[q.id] === q.correct) {
                    singleScore += 1;
                }
            });

            let matchScore = 0;
            MATCH_QUESTIONS.forEach(q => {
                const arr = current.quiz.match[q.id] || [-1, -1, -1, -1];
                q.correctIndices.forEach((corrIdx, idx) => {
                    if (arr[idx] === corrIdx) {
                        matchScore += 0.5;
                    }
                });
            });

            let openScore = 0;
            OPEN_QUESTIONS.forEach(q => {
                const val = current.quiz.open[q.id] || '';
                if (q.validate(val)) {
                    openScore += q.points;
                }
            });

            const totalQuizScore = Number((singleScore + matchScore + openScore).toFixed(1));
            current.quiz.score = totalQuizScore;
            current.quiz.details = { singleScore, matchScore, openScore };
            current.quiz.submitted = true;
            saveState(current);

            Object.assign(state, current);
            renderAllQuiz();
            updateHeaderScore(current);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (retryBtn) {
        retryBtn.addEventListener('click', () => {
            const current = loadState();
            current.quiz.submitted = false;
            current.quiz.single = {};
            current.quiz.match = {};
            current.quiz.open = {};
            current.quiz.score = 0;
            current.quiz.details = {};
            saveState(current);

            Object.assign(state, current);
            renderAllQuiz();
            updateHeaderScore(current);
        });
    }

    renderAllQuiz();
}

// ==================== СТОРІНКА 4: ЗВІТ ТА ЗАВАНТАЖЕННЯ PDF ====================
function initReportPage() {
    const state = loadState();
    const scores = calculateScores(state);

    const setElText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    setElText('rep-student-name', state.studentName || 'Не вказано (поверніться на сторінку 1)');
    setElText('rep-student-class', state.studentClass || 'Не вказано');
    setElText('rep-date', new Date().toLocaleDateString('uk-UA'));
    setElText('rep-time', formatTime(state.elapsedSeconds));

    setElText('rep-practice-score', `${scores.practicePoints} / 15`);
    setElText('rep-quiz-score', `${scores.quizPoints} / 21`);
    setElText('rep-total-score', `${scores.totalPoints} / 36`);
    setElText('rep-school-grade', `${scores.schoolGrade} / 12`);

    const practiceTbody = document.getElementById('rep-practice-tbody');
    if (practiceTbody) {
        const titles = [
            'Завдання 1: Списки — індексація та довжина',
            'Завдання 2: Текстове поле — отримання й очищення тексту',
            'Завдання 3: Глобальні змінні у функції (global)',
            'Завдання 4: Написи та зображення — зміна властивості',
            'Завдання 5: Перемикачі та список — вибір елемента'
        ];
        practiceTbody.innerHTML = ['p1', 'p2', 'p3', 'p4', 'p5'].map((key, idx) => {
            const t = state.practice[key];
            const status = t.solved ? 'Виконано правильно' : 'Не виконано';
            const pts = t.solved ? '3 / 3' : '0 / 3';
            return `<tr>
                <td>${titles[idx]}</td>
                <td><code>${t.userAnswer || '—'}</code></td>
                <td>${status}</td>
                <td><strong>${pts}</strong></td>
            </tr>`;
        }).join('');
    }

    const quizTbody = document.getElementById('rep-quiz-tbody');
    if (quizTbody) {
        const d = state.quiz.details || { singleScore: 0, matchScore: 0, openScore: 0 };
        const statusText = state.quiz.submitted ? 'Завершено' : 'Тест ще не здано';
        quizTbody.innerHTML = `
            <tr>
                <td>Частина А: Вибір однієї правильної відповіді (питання 1–10)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.singleScore : 0} / 10</strong></td>
            </tr>
            <tr>
                <td>Частина Б: Встановлення відповідності (питання 11–13)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.matchScore : 0} / 6</strong></td>
            </tr>
            <tr>
                <td>Частина В: Завдання з відкритою відповіддю (питання 14–16)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.openScore : 0} / 5</strong></td>
            </tr>
        `;
    }

    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', () => {
            const reportElement = document.getElementById('report-printable-area');
            if (typeof html2pdf !== 'undefined') {
                const safeName = (state.studentName || 'Uchen_8klas').replace(/\s+/g, '_');
                const opt = {
                    margin:       10,
                    filename:     `Pidsumkova_8klas_${safeName}.pdf`,
                    image:        { type: 'jpeg', quality: 0.98 },
                    html2canvas:  { scale: 2, useCORS: true },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };
                downloadPdfBtn.disabled = true;
                downloadPdfBtn.textContent = 'Формування PDF...';
                html2pdf().set(opt).from(reportElement).save().then(() => {
                    downloadPdfBtn.disabled = false;
                    downloadPdfBtn.textContent = 'Завантажити звіт у PDF';
                }).catch(() => {
                    downloadPdfBtn.disabled = false;
                    downloadPdfBtn.textContent = 'Завантажити звіт у PDF';
                    window.print();
                });
            } else {
                window.print();
            }
        });
    }
}
