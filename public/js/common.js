//запрос к серверу, при ошибке выбрасывает текст ошибки от сервера
async function api(url, options) {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || 'Что-то пошло не так. Попробуйте позже.');
    }
    return data;
} 

//меню в шапке, на главной странице гостю кнопки входа не показываем
async function initNav(showGuestLinks = true) {
    const nav = document.getElementById('nav');
    let user = null;
    try {
        const data = await api('/api/me');
        if (data.authenticated) user = data.user;
    } catch (error) {
        //без сервера покажем меню гостя
    }

    nav.innerHTML = '<a href="/">Игры</a>';
    if (user) {
        if (user.role === 'admin') {
            nav.innerHTML += '<a href="/admin">Админ-панель</a>';
        }
        const logout = document.createElement('button');
        logout.className = 'btn btn-light';
        logout.textContent = 'Выйти';
        logout.addEventListener('click', async () => {
            await fetch('/api/logout', { method: 'POST' });
            location.href = '/';
        });
        nav.appendChild(logout);
    } else if (showGuestLinks) {
        nav.innerHTML += '<a href="/login.html">Войти</a><a class="btn" href="/register.html">Регистрация</a>';
    }
    return user;
}
