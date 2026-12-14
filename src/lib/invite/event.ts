const CALENDAR_PARAMS = new URLSearchParams({
  action: "TEMPLATE",
  text: "AUTOTOUR: BRAND NEW DAY",
  dates: "20261222T170000Z/20261222T210000Z",
  location: "Кінотеатр STARMAX",
  details: "Презентація нового обличчя AUTO TOUR",
});

export const EVENT = {
  title: "AUTOTOUR: BRAND NEW DAY",
  date: "22.12",
  time: "19:00",
  venue: "STARMAX",
  venueFull: "Кінотеатр STARMAX",
  startsAt: Date.parse("2026-12-22T19:00:00+02:00"),
  calendarUrl: `https://calendar.google.com/calendar/render?${CALENDAR_PARAMS.toString()}`,
} as const;
