const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const app = express();
const JWT_SECRET = 'rave_app_secret_key_2026';

app.use(cors());
app.use(express.json());

// --- МИДЛВАР ДЛЯ ПРОВЕРКИ АДМИНА ---
const authenticateAdmin = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: "Доступ запрещен. Нет токена." });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role !== 'ADMIN') {
            return res.status(403).json({ error: "Недостаточно прав. Нужна роль ADMIN." });
        }
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ error: "Невалидный токен" });
    }
};

// --- 1. РЕГИСТРАЦИЯ ---
app.post('/api/register', async (req, res) => {
    const { email, password, name } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name: name || "Пользователь"
            }
        });
        res.json({ success: true, message: "Аккаунт создан" });
    } catch (error) {
        res.status(400).json({ success: false, message: "Email уже занят или данные неверны" });
    }
});

// --- 2. ВХОД ---
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            return res.status(401).json({ success: false, message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            const token = jwt.sign(
                { userId: user.id, role: user.role },
                JWT_SECRET,
                { expiresIn: '24h' }
            );
            res.json({ success: true, token, role: user.role });
        } else {
            res.status(401).json({ success: false, message: "Wrong password" });
        }
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
});

// --- 3. ПОЛУЧЕНИЕ СОБЫТИЙ (Публично) ---
app.get('/api/events', async (req, res) => {
    try {
        const events = await prisma.event.findMany({
            orderBy: {
                date: 'asc' // 'asc' — от ближайших к будущим, 'desc' — от новых к старым
            }
        });
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- 4. ДОБАВЛЕНИЕ (Только ADMIN) ---
app.post('/api/events', async (req, res) => {
    const { title, price, ...otherData } = req.body;
    try {
        const newEvent = await prisma.event.create({
            data: {
                title: req.body.title,
                location: req.body.location,
                description: req.body.description,
                price: String(req.body.price), // Сохраняем как строку!
                category: req.body.category,
                imageUrl: req.body.image_url,
                date: new Date(req.body.date)
            }
        });
        res.json(newEvent);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- 5. УДАЛЕНИЕ (Только ADMIN) ---
app.delete('/api/events/:id', authenticateAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await prisma.event.delete({ where: { id: Number(id) } });
        console.log(`Event ID ${id} deleted`);
        res.json({ success: true, message: "Событие удалено" });
    } catch (err) {
        console.error("Delete Error:", err);
        res.status(500).json({ error: "Ошибка удаления. Возможно, ивент уже удален." });
    }
});

const PORT = 5005;
app.listen(PORT, () => {
    console.log(`--- RAVE SERVER STARTED ---`);
    console.log(`URL: http://localhost:${PORT}`);
});
// --- 6. ОБНОВЛЕНИЕ СОБЫТИЯ ---
app.put('/api/events/:id', authenticateAdmin, async (req, res) => {
    const { id } = req.params;
    console.log("Запрос на обновление ID:", id); // Увидишь в терминале

    try {
        const updatedEvent = await prisma.event.update({
            where: { id: Number(id) },
            data: {
                title: req.body.title,
                location: req.body.location,
                description: req.body.description,
                price: String(req.body.price),
                category: req.body.category,
                imageUrl: req.body.image_url || req.body.imageUrl, // Проверка обоих имен
                date: new Date(req.body.date)
            }
        });
        res.json(updatedEvent);
    } catch (error) {
        console.error("Prisma Error:", error);
        res.status(500).json({ error: "Ошибка базы данных при обновлении" });
    }
});