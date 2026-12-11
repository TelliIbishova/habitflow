// Tarixi "YYYY-MM-DD" mətninə çevirir (UTC əsasında)
const toDateString = (date) => date.toISOString().slice(0, 10);

// Verilən tarixdən bir gün əvvəlki/sonrakı tarixi qaytarır
const shiftDay = (dateStr, days) => {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return toDateString(d);
};

// dates: ["2026-12-09", "2026-12-10", "2026-12-11"] kimi tarixlər massivi
// today: "2026-12-11" kimi bu günün tarixi
const calculateStreaks = (dates, today) => {
  if (!dates.length) return { current: 0, longest: 0 };

  const set = new Set(dates);

  // Cari streak: bu gündən (və ya bu gün işarələnməyibsə dünəndən) geriyə say
  let current = 0;
  let cursor = set.has(today) ? today : shiftDay(today, -1);
  while (set.has(cursor)) {
    current++;
    cursor = shiftDay(cursor, -1);
  }

  // Ən uzun streak: tarixləri sıralayıb ardıcıl olanları say
  const sorted = [...set].sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === shiftDay(sorted[i - 1], 1)) {
      run++;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
  }

  return { current, longest };
};

module.exports = { toDateString, shiftDay, calculateStreaks };