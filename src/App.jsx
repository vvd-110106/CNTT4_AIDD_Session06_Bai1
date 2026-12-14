import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import {getTodayISO} from './utils/date.js';

const NAV_ITEMS = [
  {id: 'booking', label: 'Đặt phòng'},
  {id: 'rooms', label: 'Phòng họp'},
  {id: 'my-bookings', label: 'Lịch của tôi'},
];

const VALID_TABS = new Set(NAV_ITEMS.map((item) => item.id));

function readTabFromHash() {
  const hash = window.location.hash.replace(/^#/, '');
  return VALID_TABS.has(hash) ? hash : 'booking';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(readTabFromHash);
  const [selectedDate, setSelectedDate] = useState('');
  const [bookingPrefill, setBookingPrefill] = useState(null);

  const navigate = (tabId) => {
    setActiveTab(tabId);
    if (window.location.hash !== `#${tabId}`) {
      window.history.replaceState(null, '', `#${tabId}`);
    }
  };

  useEffect(() => {
    const onHashChange = () => setActiveTab(readTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/default-date')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!active) return;
        setSelectedDate((current) => current || data?.date || getTodayISO());
      })
      .catch(() => {
        if (active) setSelectedDate((current) => current || getTodayISO());
      });
    return () => {
      active = false;
    };
  }, []);

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill({roomId: String(roomId), date, token: Date.now()});
    navigate('booking');
  };

  const handleBooked = (bookedDate) => {
    if (bookedDate) setSelectedDate(bookedDate);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="topnav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-item${activeTab === item.id ? ' active' : ''}`}
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => navigate(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {activeTab === 'booking' && <BookingForm prefill={bookingPrefill} onBooked={handleBooked} />}
        {activeTab === 'rooms' && (
          <RoomsPage
            selectedDate={selectedDate || getTodayISO()}
            onDateChange={setSelectedDate}
            onBookRoom={handleBookRoom}
          />
        )}
        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
