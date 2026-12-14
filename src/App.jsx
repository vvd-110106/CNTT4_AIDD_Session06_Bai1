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

export default function App() {
  const [activeTab, setActiveTab] = useState('booking');
  const [selectedDate, setSelectedDate] = useState('');
  const [bookingPrefill, setBookingPrefill] = useState(null);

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
    setActiveTab('booking');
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
                onClick={() => setActiveTab(item.id)}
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
