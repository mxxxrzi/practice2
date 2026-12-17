//админ-панель: тексты игры разбиты на группы, изменённые поля подсвечиваются
initNav();

const tabs = document.querySelectorAll('.tab');
const editor = document.getElementById('editor');
const saveButton = document.getElementById('saveButton');
const statusBox = document.getElementById('status');
const openGame = document.getElementById('openGame');
let currentGame = 'game3';
let dirty = false;

function setDirty(value) {
    dirty = value;
    statusBox.className = value ? 'hint' : 'ok';
    statusBox.textContent = value ? 'Есть несохранённые изменения' : '';
}

//одно поле: подпись, поле ввода и ссылка для возврата исходного текста
function makeField(node, saved) {
    const key = node.dataset.edit;
    const original = node.textContent.trim().replace(/\s+/g, ' ');
    const isLong = node.tagName === 'P';

    const wrap = document.createElement('div');
    wrap.className = 'field';
    const head = document.createElement('div');
    head.className = 'field-head';
    const label = document.createElement('label');
    label.textContent = node.dataset.label || key;
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'reset';
    reset.textContent = 'Вернуть исходный текст';

    const input = document.createElement(isLong ? 'textarea' : 'input');
    if (!isLong) input.type = 'text';
    input.dataset.key = key;
    input.value = saved[key] !== undefined ? saved[key] : original;

    function refresh() {
        const changed = input.value !== original;
        wrap.classList.toggle('changed', changed);
        reset.classList.toggle('hidden', !changed);
        if (isLong) input.rows = Math.max(2, Math.ceil(input.value.length / 70));
    }
    input.addEventListener('input', () => { refresh(); setDirty(true); });
    reset.addEventListener('click', () => { input.value = original; refresh(); setDirty(true); });

    head.append(label, reset);
    wrap.append(head, input);
    refresh();
    return wrap;
}

async function loadGame(game) {
    currentGame = game;
    openGame.href = '/game/' + game;
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.game === game));
    editor.textContent = 'Загрузка...';
    try {
        //берём html игры и находим в нём элементы с data-edit
        const html = await (await fetch('/game/' + game)).text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const data = await api('/api/texts/' + game);

        //группируем поля по data-group
        const groups = {};
        doc.querySelectorAll('[data-edit]').forEach((node) => {
            const name = node.dataset.group || 'Тексты';
            if (!groups[name]) groups[name] = [];
            groups[name].push(node);
        });

        editor.innerHTML = '';
        for (const name in groups) {
            const card = document.createElement('div');
            card.className = 'card';
            const title = document.createElement('h3');
            title.textContent = name;
            card.appendChild(title);
            groups[name].forEach((node) => card.appendChild(makeField(node, data.texts)));
            editor.appendChild(card);
        }
        setDirty(false);
    } catch (error) {
        editor.textContent = error.message;
    }
}

tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
        if (tab.dataset.game === currentGame) return;
        if (dirty && !confirm('Есть несохранённые изменения. Перейти без сохранения?')) return;
        loadGame(tab.dataset.game);
    });
});

saveButton.addEventListener('click', async () => {
    const texts = {};
    editor.querySelectorAll('[data-key]').forEach((field) => { texts[field.dataset.key] = field.value; });
    try {
        await api('/api/admin/texts/' + currentGame, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texts }),
        });
        setDirty(false);
        statusBox.textContent = 'Сохранено';
    } catch (error) {
        statusBox.className = 'error';
        statusBox.textContent = error.message;
    }
});

window.addEventListener('beforeunload', (event) => {
    if (dirty) event.preventDefault();
});

loadGame(currentGame);
 