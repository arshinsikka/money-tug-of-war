// Minimal quick parser for strings like:
// "Gym 7pm daily" or "Read 8am" or "Leetcode 22:30"
export function parseQuickTask(input: string) {
  const now = new Date();
  let title = input.trim();
  let hour = 23, minute = 59; // default midnight-ish deadline
  let recurrence: 'DAILY' | 'NONE' = 'NONE';
  let pomodoro_minutes = 25;

  if (/daily/i.test(input)) { recurrence = 'DAILY'; title = title.replace(/daily/ig, '').trim(); }

  const m24 = input.match(/\b(\d{1,2}):(\d{2})\b/);
  const m12 = input.match(/\b(\d{1,2})\s*(am|pm)\b/i);

  if (m24) { hour = Math.min(23, parseInt(m24[1],10)); minute = Math.min(59, parseInt(m24[2],10)); title = title.replace(m24[0],'').trim(); }
  else if (m12) {
    let h = parseInt(m12[1],10); const ap = m12[2].toLowerCase(); if (ap==='pm' && h<12) h+=12; if (ap==='am' && h===12) h=0; hour = h; minute = 0; title = title.replace(m12[0],'').trim();
  }

  const mpomo = input.match(/(\d{2})\s*m(in)?\b/i) || input.match(/x(\d{2})/i);
  if (mpomo) pomodoro_minutes = Math.max(15, Math.min(60, parseInt(mpomo[1],10)));

  const due = new Date(now);
  due.setHours(hour, minute, 0, 0);
  if (due.getTime() < now.getTime()) { due.setDate(due.getDate() + 1); }

  return { title: title || 'Untitled Task', due_at: due, recurrence, pomodoro_minutes };
}
