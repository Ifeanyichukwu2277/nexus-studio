const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Working Hours Middleware ─────────────────────────────────────────────────
function workingHoursMiddleware(req, res, next) {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();

  const isWeekday = day >= 1 && day <= 5;
  const isWorkingHour = hour >= 9 && hour < 17;

  if (isWeekday && isWorkingHour) {
    return next();
  }

  let nextOpen = new Date(now);
  if (day === 0) nextOpen.setDate(now.getDate() + 1);
  else if (day === 6) nextOpen.setDate(now.getDate() + 2);
  else if (hour < 9) { /* same day */ }
  else {
    if (day === 5) nextOpen.setDate(now.getDate() + 3);
    else nextOpen.setDate(now.getDate() + 1);
  }
  nextOpen.setHours(9, 0, 0, 0);

  res.status(503).render('closed', {
    now: now.toLocaleString('en-US', { hour12: true }),
    nextOpen: nextOpen.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
  });
}

app.use(workingHoursMiddleware);

// ─── Routes ──────────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.render('home'));
app.get('/services', (req, res) => res.render('services'));
app.get('/contact', (req, res) => res.render('contact'));

app.listen(PORT, () => {
  console.log(`Nexus Studio running at http://localhost:${PORT}`);
});