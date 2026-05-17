const bcrypt = require('bcryptjs');

const password = '123'; // Твой пароль, который хочешь захешировать
const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
    if (err) {
        console.error('Ошибка:', err);
        return;
    }
    console.log('--- КОПИРУЙ СТРОКУ НИЖЕ ---');
    console.log(hash);
    console.log('---------------------------');
});