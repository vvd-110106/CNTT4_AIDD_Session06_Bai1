import {createServer} from 'node:http';
import {db} from './db.js';

const CURRENT_USER = 'Nam';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const getTodayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

const mapBooking = (row) => ({
  id: row.id,
  roomId: row.room_id,
  roomName: row.room_name,
  owner: row.owner,
  title: row.title,
  date: row.date,
  startTime: row.start_time,
  endTime: row.end_time,
  status: row.status,
});

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/default-date') {
    const today = getTodayISO();
    const upcoming = db
      .prepare("SELECT MIN(date) AS date FROM bookings WHERE status != 'cancelled' AND date >= ?")
      .get(today);
    if (upcoming?.date) return send(response, 200, {date: upcoming.date});

    const latest = db
      .prepare("SELECT MAX(date) AS date FROM bookings WHERE status != 'cancelled'")
      .get();
    return send(response, 200, {date: latest?.date || today});
  }

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    const date = url.searchParams.get('date');
    if (!date) return send(response, 200, rooms);

    if (!DATE_RE.test(date)) {
      return send(response, 400, {error: 'Ngày không hợp lệ'});
    }

    const activeBookings = db
      .prepare(
        `SELECT id, room_id, owner, title, date, start_time, end_time
         FROM bookings
         WHERE date = ? AND status != 'cancelled'
         ORDER BY start_time ASC, end_time ASC`,
      )
      .all(date);

    const byRoom = new Map();
    for (const booking of activeBookings) {
      if (!byRoom.has(booking.room_id)) byRoom.set(booking.room_id, []);
      byRoom.get(booking.room_id).push({
        id: booking.id,
        owner: booking.owner,
        title: booking.title,
        date: booking.date,
        startTime: booking.start_time,
        endTime: booking.end_time,
      });
    }

    return send(
      response,
      200,
      rooms.map((room) => ({...room, bookings: byRoom.get(room.id) || []})),
    );
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    const conditions = [];
    const params = [];

    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (date) {
      if (!DATE_RE.test(date)) {
        return send(response, 400, {error: 'Ngày không hợp lệ'});
      }
      conditions.push('b.date = ?');
      params.push(date);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(
        `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${where}
         ORDER BY CASE WHEN b.status = 'cancelled' THEN 1 ELSE 0 END ASC, b.date ASC, b.start_time ASC`,
      )
      .all(...params);

    return send(response, 200, rows.map(mapBooking));
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let body;
    try {
      body = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const roomId = Number(body.roomId);
    const owner = String(body.owner || CURRENT_USER).trim();
    const title = String(body.title || '').trim();
    const date = String(body.date || '').trim();
    const startTime = String(body.startTime || '').trim();
    const endTime = String(body.endTime || '').trim();

    if (
      !Number.isInteger(roomId) ||
      !owner ||
      !title ||
      !DATE_RE.test(date) ||
      !TIME_RE.test(startTime) ||
      !TIME_RE.test(endTime) ||
      endTime <= startTime
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 404, {error: 'Phòng họp không tồn tại'});
    }

    const clash = db
      .prepare(
        "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?",
      )
      .get(roomId, date, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }

    const result = db
      .prepare(
        "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'active')",
      )
      .run(roomId, owner, title, date, startTime, endTime);

    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const booking = db.prepare('SELECT id, owner, status FROM bookings WHERE id = ?').get(id);
    if (!booking) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    if (booking.owner !== CURRENT_USER) {
      return send(response, 403, {error: 'Bạn chỉ có thể hủy lịch của mình'});
    }
    if (booking.status === 'cancelled') {
      return send(response, 409, {error: 'Lịch này đã được hủy trước đó'});
    }

    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
    return send(response, 200, {ok: true, id, status: 'cancelled'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
