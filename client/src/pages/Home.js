import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const Home = () => {
    const [events, setEvents] = useState([]);
    const [activeCategory, setActiveCategory] = useState('ALL'); // Состояние фильтра

    // Список категорий должен совпадать с теми, что ты добавляешь в Dashboard
    const categories = ['ALL', 'CONCERT', 'THEATER', 'EXHIBITION', 'RAVE', 'CINEMA'];

    useEffect(() => {
        axios.get('http://localhost:5005/api/events')
            .then(res => setEvents(res.data))
            .catch(err => console.error("Ошибка загрузки событий", err));
    }, []);

    // Логика фильтрации
    const filteredEvents = activeCategory === 'ALL'
        ? events
        : events.filter(ev => ev.category === activeCategory);

    return (
        <div className="p-8 max-w-7xl mx-auto min-h-screen bg-black text-white">
            <header className="flex justify-between items-end mb-12">
                <h1 className="text-7xl font-black italic uppercase leading-none">
                    Next <br />
                    <span className="text-red-600">Events</span>
                </h1>

                <motion.div
                    animate={{ x: [0, -50, 0], rotate: [0, 90, 0], scale: [1, 1.2, 1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="w-16 h-16 border-4 border-red-600 hidden md:block"
                />
            </header>

            {/* ПАНЕЛЬ ФИЛЬТРОВ */}
            <div className="flex flex-wrap gap-3 mb-12 border-b border-zinc-900 pb-8">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-6 py-2 text-xs font-black tracking-[0.2em] uppercase transition-all duration-300 border
                            ${activeCategory === cat
                                ? 'bg-red-600 border-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.3)]'
                                : 'border-zinc-800 text-zinc-500 hover:border-white hover:text-white'}`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* СЕТКА СОБЫТИЙ С АНИМАЦИЕЙ ПОЯВЛЕНИЯ */}
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence mode='popLayout'>
                    {filteredEvents.map(ev => (
                        <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.3 }}
                            key={ev.id}
                            className="bg-zinc-900 border-l-4 border-red-600 flex flex-col justify-between group hover:border-white transition-all duration-300"
                        >
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-mono text-red-600 uppercase tracking-widest">
                                        {ev.category || 'Event'}
                                    </span>
                                    <span className="text-xs font-mono text-zinc-500">
                                        ID: {String(ev.id).padStart(3, '0')}
                                    </span>
                                </div>

                                <h3 className="text-3xl font-black mb-3 uppercase leading-tight group-hover:text-red-600 transition">
                                    {ev.title}
                                </h3>

                                <p className="text-zinc-400 text-sm mb-6 line-clamp-3 font-medium">
                                    {ev.description}
                                </p>

                                <div className="space-y-1 mb-6">
                                    <p className="text-sm font-bold uppercase">📍 {ev.location}</p>
                                    <p className="text-sm font-bold uppercase text-zinc-300">
                                        📅 {new Date(ev.date).toLocaleDateString('ru-RU', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-auto">
                                <div className="px-6 py-2 border-t border-zinc-800 flex justify-between items-center">
                                    <span className="text-xl font-black italic">{ev.price || 0} BYN</span>
                                </div>
                                <button className="w-full py-4 bg-white text-black font-black uppercase text-sm group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
                                    Get Ticket
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </motion.div>

            {/* ЕСЛИ ПУСТО */}
            {filteredEvents.length === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20 border-2 border-dashed border-zinc-800"
                >
                    <p className="text-zinc-500 uppercase font-black tracking-widest">
                        No {activeCategory !== 'ALL' ? activeCategory : ''} events found_
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default Home;