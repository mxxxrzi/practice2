//страница регистрации
initNav().then((user) => {
    if (user) location.replace('/'); //уже вошёл
});

const form = document.getElementById('registerForm');
const errorBox = document.getElementById('formError');

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.textContent = '';
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;

    if (password !== form.elements.password2.value) {
        errorBox.textContent = 'Пароли не совпадают';
        return;
    }
 
    try {
        await api('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        location.href = '/';
    } catch (error) {
        errorBox.textContent = error.message;
    }
});
