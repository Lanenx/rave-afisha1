import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Исправлен порт на 5005 и путь на /api/login
            const res = await axios.post('http://localhost:5005/api/login', {
                email,
                password
            });

            if (res.data.success) {
                // Сохраняем токен и роль для проверки доступа
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('role', res.data.role);

                // Если админ — в панель управления, если юзер — на главную
                if (res.data.role === 'ADMIN') {
                    navigate('/dashboard');
                } else {
                    navigate('/');
                }
            }
        } catch (err) {
            console.error(err);
            alert('AUTH FAILED: CHECK YOUR CREDENTIALS');
        }
    };

    return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4">
            <div className="w-full max-w-sm p-10 bg-zinc-900 border-t-8 border-red-600 shadow-2xl">
                <h2 className="text-5xl font-black mb-8 uppercase italic tracking-tighter text-white">
                    Login
                </h2>
                <form onSubmit={handleLogin} className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-xs uppercase font-bold text-zinc-500 ml-1">Identity</label>
                        <input
                            className="bg-black p-4 border border-zinc-800 text-white focus:border-red-600 outline-none transition-colors"
                            type="email"
                            placeholder="EMAIL_ADDRESS"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs uppercase font-bold text-zinc-500 ml-1">Access Code</label>
                        <input
                            className="bg-black p-4 border border-zinc-800 text-white focus:border-red-600 outline-none transition-colors"
                            type="password"
                            placeholder="PASSWORD"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button className="mt-4 bg-red-600 hover:bg-white hover:text-black text-white p-4 font-black uppercase tracking-widest transition-all duration-300">
                        Enter the Rave
                    </button>
                </form>
                <p className="mt-8 text-center text-[10px] text-zinc-600 uppercase tracking-[0.2em]">
                    Authorized access only / 2026 systems
                </p>
            </div>
        </div>
    );
};

export default Auth;