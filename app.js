// Логіка підсумкової роботи з теми «Алгоритми та програми» (Python), 8 клас
// Система оцінювання:
// - 5 практичних завдань по 3 бали = 15 балів
// - 16 тестових завдань = 21 бал:
//     * 10 питань з вибором однієї правильної відповіді (по 1 балу = 10 балів)
//     * 3 питання на встановлення відповідності (по 2 бали = 6 балів, по 0.5 б. за кожну пару)
//     * 3 питання з відкритою відповіддю (1 бал + 2 бали + 2 бали = 5 балів)
// Загальна сума: 15 + 21 = 36 балів = 12 шкільних балів (1 шкільний бал = 3 бали роботи)

const STORAGE_KEY = 'py_algo_8grade_v1';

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
        // Лінійний алгоритм: a = 15, b = 4 -> a // b + a % b -> 3 + 3 = 6
        validate: (ans) => ans.trim() === '6',
        successText: 'Правильно! 15 // 4 = 3 (цілочисельне ділення), 15 % 4 = 3 (остача), сума = 6. (+3 бали)',
        errorText: 'Невірно. Пригадайте: // знаходить цілу частину від ділення, а % — остачу від ділення.'
    },
    p2: {
        // Розгалуження: x = 12; if x % 2 == 0 and x > 10: y = x * 2 else: y = x + 5 -> 24
        validate: (ans) => ans.trim() === '24',
        successText: 'Вірно! Число 12 парне (12 % 2 == 0) і більше за 10, тому виконується гілка if: 12 * 2 = 24. (+3 бали)',
        errorText: 'Помилка. Перевірте обидві умови складеного виразу (x % 2 == 0 та x > 10) для x = 12.'
    },
    p3: {
        // Цикл з лічильником: s = 0; for i in range(1, 6): s += i -> 1+2+3+4+5 = 15
        validate: (ans) => ans.trim() === '15',
        successText: 'Чудово! range(1, 6) генерує числа 1, 2, 3, 4, 5. Їхня сума дорівнює 15. (+3 бали)',
        errorText: 'Неправильно. Зверніть увагу, що верхня межа 6 у функції range(1, 6) не включається.'
    },
    p4: {
        // Цикл while: n = 32; k = 0; while n > 2: n = n // 2; k += 1 -> n: 16(1), 8(2), 4(3), 2(4) -> 4
        validate: (ans) => ans.trim() === '4',
        successText: 'Бездоганно! Значення n змінюється так: 32 → 16 → 8 → 4 → 2. Цикл виконається 4 рази. (+3 бали)',
        errorText: 'Помилка. Покроково простежте зміну змінних n та k на кожній ітерації циклу while.'
    },
    p5: {
        // Дописати умову перевірки кратності числа x числу 5: x % 5 == 0
        validate: (ans) => {
            const cleaned = ans.replace(/\s+/g, '');
            return cleaned === 'x%5==0' || cleaned === '0==x%5';
        },
        successText: 'Правильно! Вираз x % 5 == 0 перевіряє, чи ділиться число x на 5 без остачі. (+3 бали)',
        errorText: 'Невірно. Використайте оператор остачі від ділення % та оператор порівняння ==.'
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
// 1. Питання з однією правильною відповіддю (10 шт. по 1 балу = 10 балів)
const SINGLE_QUESTIONS = [
    {
        id: 'q1',
        question: '1. Як називається властивість алгоритму, що означає його розбиття на окремі послідовні кроки?',
        options: ['Масовість', 'Дискретність', 'Результативність', 'Визначеність'],
        correct: 1
    },
    {
        id: 'q2',
        question: '2. Яка геометрична фігура на блок-схемі використовується для позначення умови (розгалуження)?',
        options: ['Прямокутник', 'Овал', 'Ромб', 'Паралелограм'],
        correct: 2
    },
    {
        id: 'q3',
        question: '3. Який тип даних повертає функція input() у мові Python за замовчуванням?',
        options: ['int (ціле число)', 'float (дійсне число)', 'str (текстовий рядок)', 'bool (логічний тип)'],
        correct: 2
    },
    {
        id: 'q4',
        question: '4. Яка конструкція мови Python реалізує неповне розгалуження?',
        options: ['if ... else ...', 'if ...', 'for ... in ...', 'while ...'],
        correct: 1
    },
    {
        id: 'q5',
        question: '5. Яке ключове слово використовується в Python для додавання додаткової умови («інакше якщо»)?',
        options: ['elseif', 'else if', 'elif', 'switch'],
        correct: 2
    },
    {
        id: 'q6',
        question: '6. Який цикл доцільно використати, якщо кількість повторень заздалегідь невідома, а задана лише умова продовження?',
        options: ['Цикл while', 'Цикл for', 'Лінійний алгоритм', 'Розгалуження if'],
        correct: 0
    },
    {
        id: 'q7',
        question: '7. Яку послідовність чисел створить виклик range(2, 10, 3)?',
        options: ['2, 3, 4, 5, 6, 7, 8, 9', '2, 5, 8', '2, 5, 8, 10', '3, 6, 9'],
        correct: 1
    },
    {
        id: 'q8',
        question: '8. Який оператор у Python позначає логічне «І» (кон’юнкцію)?',
        options: ['or', 'not', 'and', '&&'],
        correct: 2
    },
    {
        id: 'q9',
        question: '9. Що робить інструкція break усередині циклу?',
        options: [
            'Пропускає поточну ітерацію та переходить до наступної',
            'Достроково припиняє виконання циклу',
            'Починає цикл спочатку',
            'Викликає синтаксичну помилку'
        ],
        correct: 1
    },
    {
        id: 'q10',
        question: '10. Який символ обов’язково ставиться в кінці заголовка операторів if, elif, else, for та while у Python?',
        options: ['Крапка з комою (;)', 'Фігурна дужка ({)', 'Двокрапка (:)', 'Крапка (.)'],
        correct: 2
    }
];

// 2. Питання на встановлення відповідності (3 шт. по 2 бали = 6 балів; 4 пари по 0.5 б.)
const MATCH_QUESTIONS = [
    {
        id: 'q11',
        question: '11. Встановіть відповідність між оператором мови Python та його призначенням:',
        left: [
            'А) //',
            'Б) %',
            'В) **',
            'Г) !='
        ],
        rightOptions: [
            '1) Піднесення до степеня',
            '2) Перевірка на нерівність',
            '3) Цілочисельне ділення',
            '4) Знаходження остачі від ділення'
        ],
        // Індекси правильних відповідей у rightOptions для А, Б, В, Г:
        correctIndices: [2, 3, 0, 1]
    },
    {
        id: 'q12',
        question: '12. Встановіть відповідність між функцією перетворення типів у Python та прикладом її результату:',
        left: [
            'А) int("25")',
            'Б) float("2.5")',
            'В) str(100)',
            'Г) bool(0)'
        ],
        rightOptions: [
            '1) Логічне значення False',
            '2) Текстовий рядок "100"',
            '3) Ціле число 25',
            '4) Дійсне число 2.5'
        ],
        correctIndices: [2, 3, 1, 0]
    },
    {
        id: 'q13',
        question: '13. Встановіть відповідність між базовою алгоритмічною структурою та її сутністю:',
        left: [
            'А) Слідування',
            'Б) Розгалуження',
            'В) Повторення з лічильником',
            'Г) Повторення з передумовою'
        ],
        rightOptions: [
            '1) Вибір одного з варіантів дій залежно від істинності умови',
            '2) Послідовне виконання команд одна за одною',
            '3) Багаторазове виконання команд, поки умова істинна',
            '4) Виконання тіла циклу задану кількість разів'
        ],
        correctIndices: [1, 0, 3, 2]
    }
];

// 3. Питання з відкритою відповіддю (3 шт.: 1 б. + 2 б. + 2 б. = 5 балів)
const OPEN_QUESTIONS = [
    {
        id: 'q14',
        points: 1,
        question: '14. Як називається помилка в алгоритмі або програмі, через яку програма працює, але видає неправильний результат? (Введіть одне слово, наприклад: логічна)',
        placeholder: 'Введіть слово...',
        validate: (ans) => {
            const norm = ans.trim().toLowerCase();
            return norm === 'логічна' || norm === 'логічна помилка' || norm === 'семантична';
        },
        correctDisplay: 'логічна'
    },
    {
        id: 'q15',
        points: 2,
        question: '15. Яке число виведе на екран фрагмент програми: a = 7; b = 3; print(a * 2 - b ** 2)?',
        placeholder: 'Введіть число...',
        validate: (ans) => ans.trim() === '5',
        correctDisplay: '5 (оскільки 7 * 2 - 9 = 5)'
    },
    {
        id: 'q16',
        points: 2,
        question: '16. Скільки разів виконається тіло циклу: for k in range(3, 9): print(k)?',
        placeholder: 'Введіть кількість повторень...',
        validate: (ans) => ans.trim() === '6',
        correctDisplay: '6 (для значень k = 3, 4, 5, 6, 7, 8)'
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
        // 1. Рендер питань з однією відповіддю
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

        // 2. Рендер питань на відповідність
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

        // 3. Рендер питань з відкритою відповіддю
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

        // Стан кнопок та банера результату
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

    // Збереження вибору в процесі проходження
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

    // Перевірка всього тесту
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

    // Деталізація 5 практичних завдань
    const practiceTbody = document.getElementById('rep-practice-tbody');
    if (practiceTbody) {
        const titles = [
            'Завдання 1: Арифметичні операції (// та %)',
            'Завдання 2: Умовний оператор if ... else',
            'Завдання 3: Цикл з лічильником for',
            'Завдання 4: Цикл з передумовою while',
            'Завдання 5: Складання умови кратності'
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

    // Деталізація 16 тестових завдань
    const quizTbody = document.getElementById('rep-quiz-tbody');
    if (quizTbody) {
        const d = state.quiz.details || { singleScore: 0, matchScore: 0, openScore: 0 };
        const statusText = state.quiz.submitted ? 'Завершено' : 'Тест ще не здано';
        quizTbody.innerHTML = `
            <tr>
                <td>Блок 1: Вибір однієї правильної відповіді (питання 1–10)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.singleScore : 0} / 10</strong></td>
            </tr>
            <tr>
                <td>Блок 2: Встановлення відповідності (питання 11–13)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.matchScore : 0} / 6</strong></td>
            </tr>
            <tr>
                <td>Блок 3: Завдання з відкритою відповіддю (питання 14–16)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.openScore : 0} / 5</strong></td>
            </tr>
        `;
    }

    // Завантаження PDF
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', () => {
            const reportElement = document.getElementById('report-printable-area');
            if (typeof html2pdf !== 'undefined') {
                const safeName = (state.studentName || 'Uchen_8klas').replace(/\s+/g, '_');
                const opt = {
                    margin:       10,
                    filename:     `Pidsumkova_Python_8klas_${safeName}.pdf`,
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
