import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ru } from 'date-fns/locale';
import './App.css';
import logo from './logo.jpg';

registerLocale('ru', ru);

const BRAND_RED = "#FF4D4D";

// --- ОКНО КОРЗИНЫ ---
const CartModal = ({ isOpen, onClose, cart, setCart }) => {
  const [isPaying, setIsPaying] = useState(false);

  if (!isOpen) return null;

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item =>
      item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
    ).filter(item => item.quantity > 0));
  };

  const removeItem = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const total = cart.reduce((sum, item) => {
    const price = parseFloat(String(item.price).replace(',', '.').replace(/[^0-9.]/g, '')) || 0;
    return sum + (price * item.quantity);
  }, 0);

  const handlePayment = () => {
    if (cart.length === 0) return;
    setIsPaying(true);
    setTimeout(() => {
      alert(`ОПЛАТА НА СУММУ ${total} РУБ. ПРОШЛА УСПЕШНО!\nЭЛЕКТРОННЫЕ БИЛЕТЫ ОТПРАВЛЕНЫ НА ВАШ EMAIL.`);
      setCart([]);
      setIsPaying(false);
      onClose();
    }, 2000);
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ background: '#111', border: `2px solid ${BRAND_RED}`, padding: '30px', width: '400px', textAlign: 'center' }}>
        <h2 style={{ color: BRAND_RED, textTransform: 'uppercase', marginBottom: '20px' }}>КОРЗИНА</h2>
        <div className="hide-scrollbar" style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '20px', textAlign: 'left' }}>
          {cart.length === 0 ? <p style={{ textAlign: 'center' }}>ПУСТО</p> : cart.map((item, i) => (
            <div key={i} style={{ borderBottom: '1px solid #222', padding: '10px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', flex: 1 }}>{item.title} ({new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => updateQuantity(item.id, -1)} disabled={isPaying} style={{ background: '#222', color: '#fff', border: '1px solid #333', cursor: 'pointer', width: '20px' }}>-</button>
                <span style={{ fontSize: '12px' }}>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, 1)} disabled={isPaying} style={{ background: '#222', color: '#fff', border: '1px solid #333', cursor: 'pointer', width: '20px' }}>+</button>
                <span onClick={() => !isPaying && removeItem(item.id)} style={{ color: BRAND_RED, cursor: 'pointer', fontWeight: 'bold', marginLeft: '10px', fontSize: '16px', opacity: isPaying ? 0.5 : 1 }}>×</span>
              </div>
            </div>
          ))}
        </div>
        <p style={{ fontWeight: 'bold' }}>ИТОГО: {total} РУБ.</p>
        <button onClick={handlePayment} disabled={isPaying || cart.length === 0} className="add-btn" style={{ backgroundColor: BRAND_RED, width: '100%', marginTop: '10px', cursor: isPaying ? 'not-allowed' : 'pointer', opacity: isPaying ? 0.7 : 1 }}>
          {isPaying ? 'ОБРАБОТКА ТРАНЗАКЦИИ...' : 'ОПЛАТИТЬ'}
        </button>
        <button onClick={onClose} disabled={isPaying} style={{ background: 'none', border: 'none', color: '#555', marginTop: '10px', cursor: 'pointer' }}>ЗАКРЫТЬ</button>
      </div>
    </div>
  );
};

// --- СТРАНИЦА АВТОРИЗАЦИИ ---
const AuthPage = ({ type, setToken, setUserRole }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const isLogin = type === 'login';
  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isLogin ? '/api/login' : '/api/register';
    try {
      const response = await fetch(`http://localhost:5006${url}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (data.success) {
        if (isLogin) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('userRole', data.role);
          setToken(data.token);
          setUserRole(data.role);
        } else {
          alert("РЕГИСТРАЦИЯ УСПЕШНА!");
          window.location.href = '/login';
        }
      } else { alert("ОШИБКА ДОСТУПА"); }
    } catch (err) { alert("СЕРВЕР НЕ ОТВЕЧАЕТ"); }
  };

  return (
    <div className="admin-container">
      <h2 className="admin-title">{isLogin ? 'ВХОД В ЛОЖУ' : 'РЕГИСТРАЦИЯ'}</h2>
      <form onSubmit={handleSubmit} className="event-form">
        <input type="email" placeholder="EMAIL" onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="ПАРОЛЬ" onChange={e => setPassword(e.target.value)} required />
        <button type="submit" className="add-btn" style={{ backgroundColor: BRAND_RED }}>{isLogin ? 'ВОЙТИ' : 'СОЗДАТЬ'}</button>
        <Link to={isLogin ? "/register" : "/login"} className="switch-auth" style={{ color: '#555', marginTop: '15px', textDecoration: 'none', fontSize: '11px', textAlign: 'center', display: 'block' }}>
          {isLogin ? "ЕЩЕ НЕ С НАМИ? РЕГИСТРАЦИЯ" : "УЖЕ ЕСТЬ БИЛЕТ? ВОЙТИ"}
        </Link>
      </form>
    </div>
  );
};

// --- СТРАНИЦА АДМИНА ---
const AdminPage = ({ onAddEvent, editingEvent, onUpdateEvent, setEditingEvent }) => {
  const [startDate, setStartDate] = useState(new Date());
  const [form, setForm] = useState({ title: '', location: '', description: '', price: '', category: 'CONCERT', image_url: '' });

  useEffect(() => {
    if (editingEvent) {
      setForm({
        title: editingEvent.title,
        location: editingEvent.location,
        description: editingEvent.description || '',
        price: editingEvent.price,
        category: editingEvent.category,
        image_url: editingEvent.imageUrl || editingEvent.image_url || ''
      });
      setStartDate(new Date(editingEvent.date));
    }
  }, [editingEvent]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const eventData = { ...form, date: startDate };
    if (editingEvent) {
      onUpdateEvent(editingEvent.id, eventData);
    } else {
      onAddEvent(eventData);
    }
    setForm({ title: '', location: '', description: '', price: '', category: 'CONCERT', image_url: '' });
    setEditingEvent(null);
  };

  return (
    <div className="admin-container">
      <h2 className="admin-title">{editingEvent ? 'РЕДАКТИРОВАНИЕ' : 'НОВОЕ ПРЕДСТАВЛЕНИЕ'}</h2>
      <form onSubmit={handleSubmit} className="event-form">
        <input placeholder="НАЗВАНИЕ" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
        <div style={{ textAlign: 'left', marginBottom: '15px' }}>
          <label style={{ color: BRAND_RED, fontSize: '10px', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>ДАТА И ВРЕМЯ:</label>
          <DatePicker selected={startDate} onChange={date => setStartDate(date)} showTimeSelect timeFormat="HH:mm" timeIntervals={15} dateFormat="d MMMM yyyy, HH:mm" locale="ru" className="custom-datepicker" />
        </div>
        <input placeholder="МЕСТО ДЕЙСТВИЯ" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required />
        <input placeholder="ЦЕНА (ОТ 500, 1200.50)" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="category-select" style={{ width: '100%', padding: '12px', background: '#111', color: '#fff', border: '1px solid #333', marginBottom: '15px' }}>
          <option value="CONCERT">КОНЦЕРТ</option>
          <option value="CINEMA">КИНОТЕАТР</option>
          <option value="THEATER">ТЕАТР</option>
          <option value="EXHIBITION">ВЫСТАВКА</option>
        </select>
        <input placeholder="АФИША (URL)" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
        <textarea placeholder="ОПИСАНИЕ" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <button type="submit" className="add-btn" style={{ backgroundColor: BRAND_RED }}>{editingEvent ? 'СОХРАНИТЬ' : 'ОПУБЛИКОВАТЬ'}</button>
        {editingEvent && <button type="button" onClick={() => setEditingEvent(null)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', marginTop: '10px' }}>ОТМЕНИТЬ</button>}
      </form>
    </div>
  );
};

// --- ГЛАВНАЯ СТРАНИЦА ---
const HomePage = ({ events, loading, userRole, onDeleteEvent, setEditingEvent, searchQuery, cart, onAddToCart, setCart }) => {
  const [filter, setFilter] = useState('ALL');
  const [selectedDate, setSelectedDate] = useState(null);
  const [sortType, setSortType] = useState('DEFAULT');
  const navigate = useNavigate();

  const handleBuyTicket = (item) => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/register'); return; }
    onAddToCart(item);
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item).filter(item => item.quantity > 0));
  };

  const parsePrice = (p) => {
    if (!p) return 0;
    let s = String(p).replace(',', '.').replace(/[^0-9.]/g, '');
    return parseFloat(s) || 0;
  };

  const categories = [{ id: 'ALL', name: 'ВСЕ' }, { id: 'CONCERT', name: 'КОНЦЕРТЫ' }, { id: 'CINEMA', name: 'КИНОТЕАТР' }, { id: 'THEATER', name: 'ТЕАТР' }, { id: 'EXHIBITION', name: 'ВЫСТАВКИ' }];

  const safeEvents = Array.isArray(events) ? events : [];
  const filtered = safeEvents.filter(event => {
    const categoryMatch = filter === 'ALL' || event.category === filter;
    let dateMatch = true;
    if (selectedDate) dateMatch = new Date(event.date).toDateString() === selectedDate.toDateString();
    const sQuery = (searchQuery || "").toLowerCase();
    return categoryMatch && dateMatch && (event.title.toLowerCase().includes(sQuery) || event.location.toLowerCase().includes(sQuery));
  });

  const displayEvents = (() => {
    let finalArray = [];
    const cinemaGroups = {};
    filtered.forEach(event => {
      if (event.category === 'CINEMA') {
        const dayKey = new Date(event.date).toDateString();
        const groupKey = `${event.title.trim()}_${dayKey}`;
        if (!cinemaGroups[groupKey]) cinemaGroups[groupKey] = { ...event, isGrouped: true, allSessions: [] };
        cinemaGroups[groupKey].allSessions.push(event);
      } else finalArray.push({ ...event, isGrouped: false });
    });
    let combined = [...finalArray, ...Object.values(cinemaGroups)];
    combined.sort((a, b) => {
      if (sortType === 'PRICE_ASC') return parsePrice(a.price) - parsePrice(b.price);
      if (sortType === 'PRICE_DESC') return parsePrice(b.price) - parsePrice(a.price);
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    return combined;
  })();

  const commonFilterStyle = { background: '#000', border: `1px solid ${BRAND_RED}`, padding: '0 12px', fontSize: '11px', textTransform: 'uppercase', outline: 'none', height: '40px', cursor: 'pointer', borderRadius: '0px', boxSizing: 'border-box', appearance: 'none', WebkitAppearance: 'none' };

  return (
    <main className="container" style={{ background: 'transparent' }}>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { width: 0px; height: 0px; background: transparent; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      <h1 className="main-title">ТЕКУЩИЙ <span className="highlight" style={{ color: BRAND_RED }}>РЕПЕРТУАР</span></h1>

      <div className="filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', gap: '20px', flexWrap: 'wrap', borderBottom: '1px solid #222', paddingBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              style={{
                background: filter === cat.id ? BRAND_RED : 'transparent',
                color: '#fff',
                border: `1px solid ${BRAND_RED}`,
                padding: '0 30px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                height: '55px'
              }}
            >
              {cat.name}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '11px', color: BRAND_RED, fontWeight: 'bold', textTransform: 'uppercase' }}>ЦЕНА:</span>
            <select value={sortType} onChange={(e) => setSortType(e.target.value)} style={{ ...commonFilterStyle, width: '160px', color: sortType === 'DEFAULT' ? '#757575' : '#fff' }}>
              <option value="DEFAULT">ПО УМОЛЧАНИЮ</option>
              <option value="PRICE_ASC">ОТ ДЕШЕВЫХ</option>
              <option value="PRICE_DESC">ОТ ДОРОГИХ</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '11px', color: BRAND_RED, fontWeight: 'bold', textTransform: 'uppercase' }}>ДАТА:</span>
            <div style={{ width: '140px' }}>
              <DatePicker selected={selectedDate} onChange={(date) => setSelectedDate(date)} dateFormat="d MMMM" locale="ru" isClearable placeholderText="ДЕНЬ Х" customInput={<input style={{ ...commonFilterStyle, width: '140px', color: selectedDate ? '#fff' : '#757575' }} />} />
            </div>
          </div>
        </div>
      </div>

      <div className="events-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px' }}>
        {loading ? <p className="status-text">ЗАГРУЗКА...</p> : displayEvents.map(item => {
          const uniqueId = item.id || `${item.title}-${item.date}`;
          return <EventCard
            key={uniqueId}
            item={item}
            cart={cart}
            userRole={userRole}
            handleBuyTicket={handleBuyTicket}
            updateQuantity={updateQuantity}
            onDeleteEvent={onDeleteEvent}
            setEditingEvent={setEditingEvent}
          />;
        })}
      </div>
    </main>
  );
};

// --- КОМПОНЕНТ КАРТОЧКИ ---
const EventCard = ({ item, cart, userRole, handleBuyTicket, updateQuantity, onDeleteEvent, setEditingEvent }) => {
  const [selectedSession, setSelectedSession] = useState(item.isGrouped ? item.allSessions[0] : item);
  const cartItem = cart.find(c => c.id === selectedSession.id);
  const navigate = useNavigate();

  return (
    <div className="event-card" style={{ height: '620px', display: 'flex', flexDirection: 'column', background: '#111', border: '1px solid #222', overflow: 'hidden', position: 'relative' }}>
      {userRole === 'ADMIN' && (
        <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 10, display: 'flex', gap: '5px' }}>
          <button
            onClick={() => { setEditingEvent(selectedSession); navigate('/admin'); }}
            style={{ background: '#333', color: '#fff', border: 'none', padding: '5px 10px', fontSize: '10px', cursor: 'pointer' }}
          >РЕД.</button>
          <button
            onClick={() => onDeleteEvent(selectedSession.id)}
            style={{ background: BRAND_RED, color: '#fff', border: 'none', padding: '5px 10px', fontSize: '10px', cursor: 'pointer' }}
          >УДАЛИТЬ</button>
        </div>
      )}

      <div style={{ height: '230px', flexShrink: 0 }}>
        <img src={item.imageUrl || item.image_url || 'https://via.placeholder.com/400x600'} alt="poster" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className="hide-scrollbar" style={{ height: '44px', overflowY: 'auto', marginBottom: '5px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '17px', margin: 0, textAlign: 'center', lineHeight: '1.2' }}>{item.title}</h3>
        </div>
        <p style={{ color: BRAND_RED, fontSize: '12px', fontWeight: 'bold', marginBottom: '12px', textAlign: 'center' }}>
          {new Date(selectedSession.date).toLocaleString('ru', { day: 'numeric', month: 'long' })}
        </p>

        <div style={{ flexShrink: 0, borderTop: '1px solid #222', borderBottom: '1px solid #222', padding: '10px 0', marginBottom: '10px' }}>
          {item.isGrouped ? (
            <div className="hide-scrollbar" style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '5px 0' }}>
              {item.allSessions.sort((a, b) => new Date(a.date) - new Date(b.date)).map(s => (
                <button key={s.id} onClick={() => setSelectedSession(s)} style={{ flexShrink: 0, background: selectedSession.id === s.id ? BRAND_RED : '#222', color: '#fff', border: 'none', padding: '5px 10px', fontSize: '10px', cursor: 'pointer', fontWeight: 'bold' }}>
                  {new Date(s.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', fontSize: '12px', textTransform: 'uppercase' }}>
              <div style={{ color: '#fff', marginBottom: '2px' }}>{selectedSession.location}</div>
              <div style={{ color: BRAND_RED, fontWeight: 'bold' }}>{selectedSession.price} РУБ.</div>
            </div>
          )}
        </div>

        {item.isGrouped && <div style={{ textAlign: 'center', fontSize: '10px', color: '#555', marginBottom: '10px' }}>{selectedSession.location} — {selectedSession.price} РУБ.</div>}

        <div className="hide-scrollbar" style={{ flex: 1, fontSize: '11px', color: '#666', lineHeight: '1.4', overflowY: 'auto', fontStyle: 'italic', textAlign: 'center' }}>
          {item.description || "ДЕТАЛИ УТОЧНЯЮТСЯ"}
        </div>

        <div style={{ marginTop: '15px', flexShrink: 0 }}>
          {cartItem ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', height: '44px', background: '#000', border: `2px solid ${BRAND_RED}` }}>
              <button onClick={() => updateQuantity(selectedSession.id, -1)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer' }}>-</button>
              <span style={{ fontWeight: 'bold', color: BRAND_RED }}>{cartItem.quantity}</span>
              <button onClick={() => updateQuantity(selectedSession.id, 1)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer' }}>+</button>
            </div>
          ) : (
            <button onClick={() => handleBuyTicket(selectedSession)} className="go-button" style={{ backgroundColor: BRAND_RED, width: '100%', fontWeight: '900', height: '44px', border: 'none', color: '#fff', cursor: 'pointer', textTransform: 'uppercase' }}>КУПИТЬ БИЛЕТ</button>
          )}
        </div>
      </div>
    </div>
  );
};

// --- APP ---
function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole'));
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const fetchData = () => {
    setLoading(true);
    fetch('http://localhost:5006/api/events')
      .then(r => r.json())
      .then(d => { setEvents(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    setTimeout(() => setCurtainOpen(true), 500);
    fetchData();
  }, []);

  const handleAddToCart = (item) => {
    setCart(prev => {
      const exists = prev.find(c => c.id === item.id);
      if (exists) return prev.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const handleAddEvent = async (data) => {
    try {
      await fetch('http://localhost:5006/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
      });
      fetchData();
    } catch (e) { alert("ОШИБКА ПРИ ДОБАВЛЕНИИ"); }
  };

  const handleUpdateEvent = async (id, data) => {
    try {
      await fetch(`http://localhost:5006/api/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(data)
      });
      fetchData();
    } catch (e) { alert("ОШИБКА ПРИ ОБНОВЛЕНИИ"); }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm("УДАЛИТЬ ЭТО МЕРОПРИЯТИЕ?")) return;
    try {
      await fetch(`http://localhost:5006/api/events/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData();
    } catch (e) { alert("ОШИБКА ПРИ УДАЛЕНИИ"); }
  };

  return (
    <Router>
      <div className={`App ${curtainOpen ? 'curtain-opened' : ''}`} style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        /* Анимация теперь здесь, прямо на главном контейнере */
        background: 'linear-gradient(-45deg, #000000, #1a0b2e, #0b1a2e, #000000)',
        backgroundSize: '400% 400%',
        animation: 'gradientBG 15s ease infinite',
      }}>

        {/* КРИТИЧЕСКИ ВАЖНО: Добавляем описание анимации */}
        <style>{`
          @keyframes gradientBG {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          /* Обнуляем все фоны, которые могут мешать */
          #root, body { background: black !important; margin: 0; }
          .container, main, .events-grid { background: transparent !important; }
          
          /* Делаем карточки "стеклянными", чтобы они не перекрывали фон */
          .event-card { 
            background: rgba(20, 20, 20, 0.7) !important; 
            backdrop-filter: blur(10px);
          }
        `}</style>

        {/* Шторы */}
        <div className="curtain curtain-left" style={{ backgroundColor: BRAND_RED }}></div>
        <div className="curtain curtain-right" style={{ backgroundColor: BRAND_RED }}></div>

        {/* Контент сайта */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1 }}>
          <header className="header" style={{ background: 'rgba(0,0,0,0.3)' }}>
            <Link to="/" className="logo-link" onClick={() => { setEditingEvent(null); setSearchQuery(''); }}>
              <div className="logo-circle" style={{ borderColor: BRAND_RED }}>
                <img src={logo} alt="LOGO" className="app-logo-img" />
              </div>
              <div className="logo-text" style={{ color: BRAND_RED }}>АФИША МЕРОПРИЯТИЙ</div>
            </Link>

            <div className="search-box">
              <input
                type="text"
                placeholder="ПОИСК..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>

            <nav className="nav-menu">
              <button onClick={() => setIsCartOpen(true)} style={{ background: 'none', border: `1px solid ${BRAND_RED}`, color: BRAND_RED, cursor: 'pointer', padding: '5px 10px' }}>
                🛒 ({cart.reduce((a, b) => a + b.quantity, 0)})
              </button>
              <Link to="/">ГЛАВНАЯ</Link>
              {token && userRole === 'ADMIN' && <Link to="/admin" style={{ color: BRAND_RED }}>АДМИН</Link>}
              {token ? (
                <button className="login-btn" onClick={() => { localStorage.clear(); window.location.reload(); }}>ВЫХОД</button>
              ) : (
                <Link to="/login" className="login-btn">ВХОД</Link>
              )}
            </nav>
          </header>

          <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cart={cart} setCart={setCart} />

          <div style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={
                <HomePage
                  events={events}
                  searchQuery={searchQuery}
                  loading={loading}
                  userRole={userRole}
                  cart={cart}
                  onAddToCart={handleAddToCart}
                  setCart={setCart}
                  onDeleteEvent={handleDeleteEvent}
                  setEditingEvent={setEditingEvent}
                />
              } />
              <Route path="/login" element={<AuthPage type="login" setToken={setToken} setUserRole={setUserRole} />} />
              <Route path="/register" element={<AuthPage type="register" />} />
              <Route path="/admin" element={
                token && userRole === 'ADMIN'
                  ? <AdminPage onAddEvent={handleAddEvent} onUpdateEvent={handleUpdateEvent} editingEvent={editingEvent} setEditingEvent={setEditingEvent} />
                  : <Navigate to="/login" />
              } />
            </Routes>
          </div>

          <footer className="footer" style={{ background: 'rgba(10, 10, 10, 0.5)' }}>
            <div style={{ textAlign: 'center', color: '#555', fontSize: '10px' }}>© 2026 RAVE AFISHA. 18+</div>
          </footer>
        </div>
      </div>
    </Router>
  );
}

export default App;