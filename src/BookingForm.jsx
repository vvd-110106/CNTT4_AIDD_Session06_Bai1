import {useEffect, useState} from 'react';
import DateField from './components/DateField.jsx';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({prefill, onBooked}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(prefill?.roomId ? {roomId: String(prefill.roomId)} : {}),
    ...(prefill?.date ? {date: prefill.date} : {}),
  }));
  const [status, setStatus] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {
        if (active) setStatus({type: 'error', text: 'Không thể tải danh sách phòng họp'});
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setForm((prev) => ({
      ...prev,
      roomId: prefill.roomId ? String(prefill.roomId) : prev.roomId,
      date: prefill.date || prev.date,
    }));
    setStatus({type: '', text: ''});
  }, [prefill]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...form, owner: 'Nam'}),
      });
      const result = await response.json();
      if (response.ok) {
        setStatus({type: 'success', text: 'Đã đặt phòng'});
        setForm((prev) => ({...prev, title: ''}));
        onBooked?.(form.date);
      } else {
        setStatus({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setStatus({type: 'error', text: 'Không thể kết nối tới máy chủ'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1 className="page-title">Đặt phòng</h1>
      <div className="form-card">
        <form className="booking-form" onSubmit={submit}>
          <div className="form-group">
            <label htmlFor="booking-room">Phòng</label>
            <select id="booking-room" className="form-control" {...field('roomId')}>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="booking-title">Nội dung</label>
            <input
              id="booking-title"
              type="text"
              className="form-control"
              placeholder="Nhập nội dung cuộc họp"
              {...field('title')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="booking-date">Ngày</label>
            <DateField
              id="booking-date"
              value={form.date}
              onChange={(date) => setForm({...form, date})}
              variant="input"
              ariaLabel="Ngày đặt phòng"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="booking-start">Từ</label>
              <input id="booking-start" type="time" className="form-control" {...field('startTime')} />
            </div>
            <div className="form-group">
              <label htmlFor="booking-end">Đến</label>
              <input id="booking-end" type="time" className="form-control" {...field('endTime')} />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Đang đặt phòng...' : 'Đặt phòng'}
            </button>
          </div>

          {status.text && (
            <p className={`notice notice-${status.type}`} role="status">
              {status.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
