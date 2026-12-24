import { getAmsterdamDateString } from "@/lib/time";

// Bron: https://www.formula1.com/en/racing/2027
// trackName verwijst naar de circuitnaam in lib/circuit-assets.js
const calendar2027 = [
  { round: 1, circuitName: "Bahrain", trackName: "Bahrain", startDate: "2027-03-12", endDate: "2027-03-14" },
  { round: 2, circuitName: "Saudi Arabia", trackName: "Jeddah", startDate: "2027-03-19", endDate: "2027-03-21" },
  { round: 3, circuitName: "Australia", trackName: "Albert Park", startDate: "2027-04-02", endDate: "2027-04-04" },
  { round: 4, circuitName: "Japan", trackName: "Suzuka", startDate: "2027-04-09", endDate: "2027-04-11" },
  { round: 5, circuitName: "China", trackName: "Shanghai International", startDate: "2027-04-16", endDate: "2027-04-18" },
  { round: 6, circuitName: "Miami", trackName: "Miami Autodrome", startDate: "2027-04-30", endDate: "2027-05-02" },
  { round: 7, circuitName: "Canada", trackName: "Gilles Villeneuve", startDate: "2027-05-21", endDate: "2027-05-23" },
  { round: 8, circuitName: "Monaco", trackName: "Monaco", startDate: "2027-06-04", endDate: "2027-06-06" },
  { round: 9, circuitName: "Portugal", trackName: "Portimão", startDate: "2027-06-18", endDate: "2027-06-20" },
  { round: 10, circuitName: "Great Britain", trackName: "Silverstone", startDate: "2027-07-02", endDate: "2027-07-04" },
  { round: 11, circuitName: "Austria", trackName: "Red Bull Ring", startDate: "2027-07-09", endDate: "2027-07-11" },
  { round: 12, circuitName: "Belgium", trackName: "Spa-Francorchamps", startDate: "2027-07-23", endDate: "2027-07-25" },
  { round: 13, circuitName: "Hungary", trackName: "Hungaroring", startDate: "2027-07-30", endDate: "2027-08-01" },
  { round: 14, circuitName: "Italy", trackName: "Monza", startDate: "2027-09-03", endDate: "2027-09-05" },
  { round: 15, circuitName: "Spain", trackName: "Madring", startDate: "2027-09-10", endDate: "2027-09-12" },
  { round: 16, circuitName: "Azerbaijan", trackName: "Baku", startDate: "2027-09-24", endDate: "2027-09-26" },
  { round: 17, circuitName: "Türkiye", trackName: "Istanbul Park", startDate: "2027-10-01", endDate: "2027-10-03" },
  { round: 18, circuitName: "Singapore", trackName: "Marina Bay", startDate: "2027-10-08", endDate: "2027-10-10" },
  { round: 19, circuitName: "United States", trackName: "Americas", startDate: "2027-10-22", endDate: "2027-10-24" },
  { round: 20, circuitName: "Mexico", trackName: "Hermanos Rodriguez", startDate: "2027-10-29", endDate: "2027-10-31" },
  { round: 21, circuitName: "Brazil", trackName: "Interlagos", startDate: "2027-11-05", endDate: "2027-11-07" },
  { round: 22, circuitName: "Las Vegas", trackName: "Las Vegas", startDate: "2027-11-18", endDate: "2027-11-20" },
  { round: 23, circuitName: "Qatar", trackName: "Lusail International", startDate: "2027-12-03", endDate: "2027-12-05" },
  { round: 24, circuitName: "Abu Dhabi", trackName: "Yas Marina", startDate: "2027-12-10", endDate: "2027-12-12" }
];

function toCalendarDate(dateString) {
  return new Date(`${dateString}T12:00:00Z`);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function isWithinRange(date, start, end) {
  return date.getTime() >= start.getTime() && date.getTime() <= end.getTime();
}

function getAmsterdamWeekBounds(dateValue = new Date()) {
  const amsterdamDateString = getAmsterdamDateString(dateValue);

  if (!amsterdamDateString) {
    return null;
  }

  const current = toCalendarDate(amsterdamDateString);
  const daysSinceMonday = (current.getUTCDay() + 6) % 7;
  const weekStart = addDays(current, -daysSinceMonday);
  const weekEnd = addDays(weekStart, 6);

  return {
    current,
    weekStart,
    weekEnd
  };
}

function formatDutchDate(dateString) {
  return new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Amsterdam"
  }).format(toCalendarDate(dateString));
}

export function formatRaceWeekend(startDate, endDate) {
  const startParts = new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Amsterdam"
  }).formatToParts(toCalendarDate(startDate));
  const endParts = new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Amsterdam"
  }).formatToParts(toCalendarDate(endDate));

  const startDay = startParts.find((part) => part.type === "day")?.value || "";
  const startMonth = startParts.find((part) => part.type === "month")?.value || "";
  const startYear = startParts.find((part) => part.type === "year")?.value || "";
  const endDay = endParts.find((part) => part.type === "day")?.value || "";
  const endMonth = endParts.find((part) => part.type === "month")?.value || "";
  const endYear = endParts.find((part) => part.type === "year")?.value || "";

  if (!startDay || !startMonth || !startYear || !endDay || !endMonth || !endYear) {
    return `${formatDutchDate(startDate)} t/m ${formatDutchDate(endDate)}`;
  }

  if (startMonth === endMonth && startYear === endYear) {
    return `${startDay} t/m ${endDay} ${startMonth} ${startYear}`;
  }

  if (startYear === endYear) {
    return `${startDay} ${startMonth} t/m ${endDay} ${endMonth} ${startYear}`;
  }

  return `${formatDutchDate(startDate)} t/m ${formatDutchDate(endDate)}`;
}

export function getFeaturedRace(dateValue = new Date()) {
  const bounds = getAmsterdamWeekBounds(dateValue);
  const current = bounds?.current || new Date(dateValue);

  const racesThisWeek = bounds
    ? calendar2027.filter((race) => {
        const start = toCalendarDate(race.startDate);
        const end = toCalendarDate(race.endDate);
        return isWithinRange(start, bounds.weekStart, bounds.weekEnd) || isWithinRange(end, bounds.weekStart, bounds.weekEnd) || (start <= bounds.weekStart && end >= bounds.weekEnd);
      })
    : [];

  const sortedUpcoming = [...calendar2027].sort((left, right) => {
    const leftStart = toCalendarDate(left.startDate).getTime();
    const rightStart = toCalendarDate(right.startDate).getTime();
    return leftStart - rightStart;
  });

  const currentTime = current.getTime();
  const thisWeekRace = racesThisWeek[0];
  const nextRace = sortedUpcoming.find((race) => toCalendarDate(race.startDate).getTime() > currentTime);
  const selectedRace = thisWeekRace || nextRace || null;

  if (!selectedRace) {
    return null;
  }

  const selectedStart = toCalendarDate(selectedRace.startDate);
  const isThisWeek = Boolean(thisWeekRace);

  return {
    ...selectedRace,
    isThisWeek,
    dateLabel: formatRaceWeekend(selectedRace.startDate, selectedRace.endDate),
    startDateLabel: formatDutchDate(selectedRace.startDate),
    endDateLabel: formatDutchDate(selectedRace.endDate),
    year: String(selectedStart.getUTCFullYear()),
    raceTypeLabel: isThisWeek ? "Deze week" : "Eerstvolgende race",
    noteLabel: isThisWeek
      ? "Deze race staat deze week op de kalender."
      : "Geen race deze week, dus dit is de eerstvolgende op de kalender."
  };
}
