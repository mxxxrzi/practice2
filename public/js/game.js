//движок игры, сама игра написана в html-файле
initNav();

const root = document.querySelector('[data-game]');
const intro = root.querySelector('.intro');
const steps = root.querySelectorAll('.step');
const results = root.querySelectorAll('.result');
const listMode = root.dataset.mode === 'list';
const stepWord = root.dataset.stepLabel || 'Вопрос';
let current = 0;
let counts = {}; 
let chosen = [];

//подставляем тексты, которые изменил администратор
async function loadTexts() {
    try {
        const data = await api('/api/texts/' + root.dataset.game);
        root.querySelectorAll('[data-edit]').forEach((node) => {
            const saved = data.texts[node.dataset.edit];
            if (saved !== undefined) node.textContent = saved;
        });
    } catch (error) {
        //остаётся текст из html
    }
}

function hideAll() {
    intro.classList.add('hidden');
    steps.forEach((s) => s.classList.add('hidden'));
    results.forEach((r) => r.classList.add('hidden'));
}

function showStep() {
    hideAll();
    steps[current].classList.remove('hidden');
    steps[current].querySelector('.progress').textContent = stepWord + ' ' + (current + 1) + ' из ' + steps.length;
}

function showResult() {
    hideAll();
    if (listMode) {
        //показываем описание каждого выбранного предмета
        const box = root.querySelector('.result');
        box.classList.remove('hidden');
        chosen.forEach((button) => {
            const meaning = box.querySelector('.meaning[data-for="' + button.dataset.id + '"]');
            if (!meaning) return;
            const title = meaning.querySelector('.meaning-title');
            title.textContent = (title.dataset.part ? title.dataset.part + ': ' : '') + button.textContent.trim();
            meaning.classList.remove('hidden');
        });
        return;
    }
    //ищем результат, который выбрали чаще всего
    let best = null;
    for (const key in counts) {
        if (best === null || counts[key] > counts[best]) best = key;
    }
    const result = root.querySelector('.result[data-result="' + best + '"]');
    if (result) result.classList.remove('hidden');
    else root.querySelector('.result').classList.remove('hidden');
}

function start() {
    current = 0;
    counts = {};
    chosen = [];
    showStep();
}

root.querySelectorAll('.option').forEach((button) => {
    button.addEventListener('click', () => {
        chosen.push(button);
        const key = button.dataset.result;
        if (key) counts[key] = (counts[key] || 0) + 1;
        current++;
        if (current < steps.length) showStep();
        else showResult();
    });
});

root.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', start));
root.querySelectorAll('[data-restart]').forEach((b) => b.addEventListener('click', () => {
    hideAll();
    intro.classList.remove('hidden');
}));

hideAll();
intro.classList.remove('hidden');
loadTexts();
