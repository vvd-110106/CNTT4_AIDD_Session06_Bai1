import {useCallback, useEffect, useState} from 'react';
import {formatDateVN} from './utils/date.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({type: '', text: ''});
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/bookings?owner=Nam');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách lịch đặt phòng');
      setBookings(data);
    } catch (err) {
      setFeedback({type: 'error', text: err.message || 'Không thể tải danh sách lịch đặt phòng'});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!pendingCancel) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) setPendingCancel(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingCancel, cancelling]);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setFeedback({type: '', text: ''});
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setFeedback({type: 'error', text: result.error || 'Không thể hủy lịch'});
      } else {
        setFeedback({type: 'success', text: 'Đã hủy lịch đặt phòng.'});
        await loadBookings();
      }
      setPendingCancel(null);
    } catch {
      setFeedback({type: 'error', text: 'Không thể kết nối tới máy chủ'});
      setPendingCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section>
      <h1 className="page-title">Lịch của tôi</h1>

      {feedback.text && (
        <p className={`notice notice-${feedback.type} page-notice`} role="status">
          {feedback.text}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải lịch đặt phòng...</p>
      ) : bookings.length === 0 ? (
        <p className="state-text">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>

                <span className={`badge ${isCancelled ? 'badge-cancelled' : 'badge-booked'}`}>
                  {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                </span>

                {!isCancelled && (
                  <div className="card-action">
                    <button type="button" className="btn-outline" onClick={() => setPendingCancel(booking)}>
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="modal-backdrop"
          onClick={() => {
            if (!cancelling) setPendingCancel(null);
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-modal-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc muốn hủy lịch &ldquo;{pendingCancel.title}&rdquo; tại {pendingCancel.roomName} ngày{' '}
              {formatDateVN(pendingCancel.date)} ({pendingCancel.startTime}–{pendingCancel.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setPendingCancel(null)}
                disabled={cancelling}
              >
                Không, giữ lại
              </button>
              <button type="button" className="btn-primary" onClick={confirmCancel} disabled={cancelling}>
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
