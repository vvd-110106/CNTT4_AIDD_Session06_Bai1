import {useEffect, useState} from 'react';
import DateField from './components/DateField.jsx';

export default function RoomsPage({selectedDate, onDateChange, onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedDate) return;
    let active = true;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách phòng họp');
        return data;
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Không thể tải danh sách phòng họp');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  return (
    <section>
      <h1 className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <DateField
          id="rooms-date-picker"
          value={selectedDate}
          onChange={onDateChange}
          prefix="Ngày:"
          variant="pill"
          ariaLabel="Chọn ngày xem phòng họp"
        />
      </div>

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải danh sách phòng họp...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const bookings = room.bookings || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>

                {bookings.length > 0 ? (
                  <ul className="slot-list">
                    {bookings.map((slot) => (
                      <li key={slot.id} className="slot-item">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="card-meta">Còn trống cả ngày</p>
                )}

                <div className="card-action">
                  <button type="button" className="btn-primary" onClick={() => onBookRoom(room.id, selectedDate)}>
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
