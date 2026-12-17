const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const session = require('express-session');

const app = express();
const PORT = 3000;

//подключение к бд
const conn = mysql.createPool({
    host: '8bjwep.h.filess.io',
    port: 3306,
    user: 'praticeData_willlandme',
    password: 'd57f5f3b24f1fde20968084d706bc422fe03be11',
    database: 'praticeData_willlandme',
    connectionLimit: 5
});

app.use(express.json());
app.use(session({
    secret: 'psy-games-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true }
}));
app.use(express.static(__dirname + '/public'));

//если пользователь не вошёл, отправляем его на страницу входа
function checkAuth(req, res, next) {
    if (req.session.user) {
        next();
    }
    else if (req.originalUrl.startsWith('/api/')) {
        res.status(401).json({ error: 'Сначала войдите в аккаунт' });
    }
    else {
        res.redirect('/login.html');
    }
}

//доступ только для администратора
function checkAdmin(req, res, next) {
    if (req.session.user && req.session.user.role === 'admin') {
        next();
    }
    else if (req.originalUrl.startsWith('/api/')) {
        res.status(403).json({ error: 'Доступно только администратору' });
    }
    else {
        res.redirect('/login.html');
    }
}

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

//страница игры берётся из папки games, например /game/game3
app.get('/game/:name', checkAuth, (req, res) => {
    const name = req.params.name;
    if (!/^[a-z0-9_]+$/.test(name)) {
        return res.status(404).send('Игра не найдена');
    }
    res.sendFile(__dirname + '/games/' + name + '.html', (err) => {
        if (err) res.status(404).send('Игра не найдена');
    });
});

app.get('/admin', checkAdmin, (req, res) => {
    res.sendFile(__dirname + '/views/admin.html');
});

//регистрация
app.post('/api/register', (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    if (!email || !password || password.length < 8) {
        return res.status(400).json({ error: 'Введите email и пароль (не менее 8 символов)' });
    }
    bcrypt.hash(password, 10, (err, hashPassword) => {
        if (err) {
            return res.status(500).json({ error: 'Ошибка хэширования пароля' });
        }
        conn.query('INSERT INTO users(email, password_hash) VALUES (?, ?)', [email, hashPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ error: 'Этот email уже зарегистрирован' });
                }
                console.error('Ошибка БД:', err.message);
                return res.status(500).json({ error: 'Ошибка базы данных' });
            }
            req.session.user = { id: result.insertId, email: email, role: 'user' };
            res.json({ ok: true });
        });
    });
});

//авторизация
app.post('/api/login', (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    conn.query('SELECT id, email, password_hash, role FROM users WHERE email = ?', [email], (err, results) => {
        if (err) {
            console.error('Ошибка БД:', err.message);
            return res.status(500).json({ error: 'Ошибка базы данных' });
        }
        if (results.length === 0) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        const user = results[0];
        bcrypt.compare(password || '', user.password_hash, (err, isMatch) => {
            if (err || !isMatch) {
                return res.status(401).json({ error: 'Неверный email или пароль' });
            }
            req.session.user = { id: user.id, email: user.email, role: user.role };
            res.json({ ok: true });
        });
    });
});

//выход из аккаунта
app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({ ok: true });
    });
});

//нужно страницам, чтобы показать нужное меню
app.get('/api/me', (req, res) => {
    if (req.session.user) {
        res.json({ authenticated: true, user: { email: req.session.user.email, role: req.session.user.role } });
    }
    else {
        res.json({ authenticated: false });
    }
});

//тексты игры, которые изменил администратор
app.get('/api/texts/:game', checkAuth, (req, res) => {
    conn.query('SELECT text_key, value FROM game_texts WHERE game_key = ?', [req.params.game], (err, results) => {
        if (err) {
            console.error('Ошибка БД:', err.message);
            return res.status(500).json({ error: 'Ошибка базы данных' });
        }
        const texts = {};
        results.forEach((r) => { texts[r.text_key] = r.value; });
        res.json({ texts: texts });
    });
});

//сохранение текстов игры
app.put('/api/admin/texts/:game', checkAdmin, (req, res) => {
    const texts = req.body.texts;
    if (!texts || typeof texts !== 'object') {
        return res.status(400).json({ error: 'Нет данных для сохранения' });
    }
    const rows = Object.entries(texts).map(([key, value]) => [req.params.game, key, String(value)]);
    if (rows.length === 0) {
        return res.status(400).json({ error: 'Нет данных для сохранения' });
    }
    //если текст уже есть, обновляем его, если нет, добавляем
    conn.query('INSERT INTO game_texts(game_key, text_key, value) VALUES ? ON DUPLICATE KEY UPDATE value = VALUES(value)', [rows], (err) => {
        if (err) {
            console.error('Ошибка БД:', err.message);
            return res.status(500).json({ error: 'Ошибка базы данных' });
        }
        res.json({ ok: true });
    }); 
});

app.listen(PORT, () => {
    console.log(`Сайт запущен: http://localhost:${PORT}`);
    conn.query('SELECT 1', (err) => {
        if (err) console.error('Нет подключения к MySQL:', err.message);
        else console.log('Подключение к БД успешно');
    });
});
