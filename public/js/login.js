//страница входа
initNav().then((user) => {
    if (user) location.replace('/'); //уже вошёл
});

const form = document.getElementById('loginForm');
const errorBox = document.getElementById('formError');

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.textContent = '';
    try {
        await api('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: form.elements.email.value.trim(), password: form.elements.password.value }),
        });
        location.href = '/';
    } catch (error) {
        errorBox.textContent = error.message;
    }
});
 