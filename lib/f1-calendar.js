import { getAmsterdamDateString } from "@/lib/time";

// Bron: https://www.formula1.com/en/racing/2027
// De sessietijden staan in UTC en komen van de racepagina's op dezelfde site (gecontroleerd op 24-12-2026).
// trackName verwijst naar de circuitnaam in lib/circuit-assets.js
const calendar2027 = [
  {
    round: 1, circuitName: "Bahrain", trackName: "Bahrain", startDate: "2027-03-12", endDate: "2027-03-14",
    sessions: {
      fp1: "2027-03-12T11:30Z",
      sprintQualifying: "2027-03-12T15:30Z",
      sprint: "2027-03-13T12:00Z",
      qualifying: "2027-03-13T16:00Z",
      race: "2027-03-14T15:00Z"
    }
  },
  {
    round: 2, circuitName: "Saudi Arabia", trackName: "Jeddah", startDate: "2027-03-19", endDate: "2027-03-21",
    sessions: {
      fp1: "2027-03-19T13:30Z",
      fp2: "2027-03-19T17:00Z",
      fp3: "2027-03-20T13:30Z",
      qualifying: "2027-03-20T17:00Z",
      race: "2027-03-21T18:00Z"
    }
  },
  {
    round: 3, circuitName: "Australia", trackName: "Albert Park", startDate: "2027-04-02", endDate: "2027-04-04",
    sessions: {
      fp1: "2027-04-02T01:30Z",
      sprintQualifying: "2027-04-02T05:30Z",
      sprint: "2027-04-03T01:00Z",
      qualifying: "2027-04-03T05:00Z",
      race: "2027-04-04T05:00Z"
    }
  },
  {
    round: 4, circuitName: "Japan", trackName: "Suzuka", startDate: "2027-04-09", endDate: "2027-04-11",
    sessions: {
      fp1: "2027-04-09T02:30Z",
      sprintQualifying: "2027-04-09T06:30Z",
      sprint: "2027-04-10T02:00Z",
      qualifying: "2027-04-10T06:00Z",
      race: "2027-04-11T06:00Z"
    }
  },
  {
    round: 5, circuitName: "China", trackName: "Shanghai International", startDate: "2027-04-16", endDate: "2027-04-18",
    sessions: {
      fp1: "2027-04-16T05:30Z",
      fp2: "2027-04-16T09:00Z",
      fp3: "2027-04-17T04:30Z",
      qualifying: "2027-04-17T08:00Z",
      race: "2027-04-18T07:00Z"
    }
  },
  {
    round: 6, circuitName: "Miami", trackName: "Miami Autodrome", startDate: "2027-04-30", endDate: "2027-05-02",
    sessions: {
      fp1: "2027-04-30T17:30Z",
      fp2: "2027-04-30T21:00Z",
      fp3: "2027-05-01T16:30Z",
      qualifying: "2027-05-01T20:00Z",
      race: "2027-05-02T20:00Z"
    }
  },
  {
    round: 7, circuitName: "Canada", trackName: "Gilles Villeneuve", startDate: "2027-05-21", endDate: "2027-05-23",
    sessions: {
      fp1: "2027-05-21T16:30Z",
      sprintQualifying: "2027-05-21T20:30Z",
      sprint: "2027-05-22T16:00Z",
      qualifying: "2027-05-22T20:00Z",
      race: "2027-05-23T19:00Z"
    }
  },
  {
    round: 8, circuitName: "Monaco", trackName: "Monaco", startDate: "2027-06-04", endDate: "2027-06-06",
    sessions: {
      fp1: "2027-06-04T10:30Z",
      sprintQualifying: "2027-06-04T14:30Z",
      sprint: "2027-06-05T10:00Z",
      qualifying: "2027-06-05T14:00Z",
      race: "2027-06-06T13:00Z"
    }
  },
  {
    round: 9, circuitName: "Portugal", trackName: "Portimão", startDate: "2027-06-18", endDate: "2027-06-20",
    sessions: {
      fp1: "2027-06-18T12:30Z",
      fp2: "2027-06-18T16:00Z",
      fp3: "2027-06-19T11:30Z",
      qualifying: "2027-06-19T15:00Z",
      race: "2027-06-20T14:00Z"
    }
  },
  {
    round: 10, circuitName: "Great Britain", trackName: "Silverstone", startDate: "2027-07-02", endDate: "2027-07-04",
    sessions: {
      fp1: "2027-07-02T11:30Z",
      sprintQualifying: "2027-07-02T15:30Z",
      sprint: "2027-07-03T11:00Z",
      qualifying: "2027-07-03T15:00Z",
      race: "2027-07-04T14:00Z"
    }
  },
  {
    round: 11, circuitName: "Austria", trackName: "Red Bull Ring", startDate: "2027-07-09", endDate: "2027-07-11",
    sessions: {
      fp1: "2027-07-09T11:30Z",
      fp2: "2027-07-09T15:00Z",
      fp3: "2027-07-10T10:30Z",
      qualifying: "2027-07-10T14:00Z",
      race: "2027-07-11T13:00Z"
    }
  },
  {
    round: 12, circuitName: "Belgium", trackName: "Spa-Francorchamps", startDate: "2027-07-23", endDate: "2027-07-25",
    sessions: {
      fp1: "2027-07-23T11:30Z",
      fp2: "2027-07-23T15:00Z",
      fp3: "2027-07-24T10:30Z",
      qualifying: "2027-07-24T14:00Z",
      race: "2027-07-25T13:00Z"
    }
  },
  {
    round: 13, circuitName: "Hungary", trackName: "Hungaroring", startDate: "2027-07-30", endDate: "2027-08-01",
    sessions: {
      fp1: "2027-07-30T11:30Z",
      fp2: "2027-07-30T15:00Z",
      fp3: "2027-07-31T10:30Z",
      qualifying: "2027-07-31T14:00Z",
      race: "2027-08-01T13:00Z"
    }
  },
  {
    round: 14, circuitName: "Italy", trackName: "Monza", startDate: "2027-09-03", endDate: "2027-09-05",
    sessions: {
      fp1: "2027-09-03T10:30Z",
      sprintQualifying: "2027-09-03T14:30Z",
      sprint: "2027-09-04T10:00Z",
      qualifying: "2027-09-04T14:00Z",
      race: "2027-09-05T13:00Z"
    }
  },
  {
    round: 15, circuitName: "Spain", trackName: "Madring", startDate: "2027-09-10", endDate: "2027-09-12",
    sessions: {
      fp1: "2027-09-10T11:30Z",
      fp2: "2027-09-10T15:00Z",
      fp3: "2027-09-11T10:30Z",
      qualifying: "2027-09-11T14:00Z",
      race: "2027-09-12T13:00Z"
    }
  },
  {
    round: 16, circuitName: "Azerbaijan", trackName: "Baku", startDate: "2027-09-24", endDate: "2027-09-26",
    sessions: {
      fp1: "2027-09-24T08:30Z",
      fp2: "2027-09-24T12:00Z",
      fp3: "2027-09-25T08:30Z",
      qualifying: "2027-09-25T12:00Z",
      race: "2027-09-26T11:00Z"
    }
  },
  {
    round: 17, circuitName: "Türkiye", trackName: "Istanbul Park", startDate: "2027-10-01", endDate: "2027-10-03",
    sessions: {
      fp1: "2027-10-01T10:30Z",
      fp2: "2027-10-01T14:00Z",
      fp3: "2027-10-02T09:30Z",
      qualifying: "2027-10-02T13:00Z",
      race: "2027-10-03T12:00Z"
    }
  },
  {
    round: 18, circuitName: "Singapore", trackName: "Marina Bay", startDate: "2027-10-08", endDate: "2027-10-10",
    sessions: {
      fp1: "2027-10-08T09:30Z",
      fp2: "2027-10-08T13:00Z",
      fp3: "2027-10-09T09:30Z",
      qualifying: "2027-10-09T13:00Z",
      race: "2027-10-10T12:00Z"
    }
  },
  {
    round: 19, circuitName: "United States", trackName: "Americas", startDate: "2027-10-22", endDate: "2027-10-24",
    sessions: {
      fp1: "2027-10-22T17:30Z",
      fp2: "2027-10-22T21:00Z",
      fp3: "2027-10-23T17:30Z",
      qualifying: "2027-10-23T21:00Z",
      race: "2027-10-24T20:00Z"
    }
  },
  {
    round: 20, circuitName: "Mexico", trackName: "Hermanos Rodriguez", startDate: "2027-10-29", endDate: "2027-10-31",
    sessions: {
      fp1: "2027-10-29T17:30Z",
      fp2: "2027-10-29T21:00Z",
      fp3: "2027-10-30T17:30Z",
      qualifying: "2027-10-30T21:00Z",
      race: "2027-10-31T20:00Z"
    }
  },
  {
    round: 21, circuitName: "Brazil", trackName: "Interlagos", startDate: "2027-11-05", endDate: "2027-11-07",
    sessions: {
      fp1: "2027-11-05T14:30Z",
      sprintQualifying: "2027-11-05T18:30Z",
      sprint: "2027-11-06T14:00Z",
      qualifying: "2027-11-06T18:00Z",
      race: "2027-11-07T17:00Z"
    }
  },
  {
    round: 22, circuitName: "Las Vegas", trackName: "Las Vegas", startDate: "2027-11-18", endDate: "2027-11-20",
    sessions: {
      fp1: "2027-11-19T00:30Z",
      fp2: "2027-11-19T04:00Z",
      fp3: "2027-11-20T00:30Z",
      qualifying: "2027-11-20T04:00Z",
      race: "2027-11-21T04:00Z"
    }
  },
  {
    round: 23, circuitName: "Qatar", trackName: "Lusail International", startDate: "2027-12-03", endDate: "2027-12-05",
    sessions: {
      fp1: "2027-12-03T13:30Z",
      sprintQualifying: "2027-12-03T17:30Z",
      sprint: "2027-12-04T14:00Z",
      qualifying: "2027-12-04T18:00Z",
      race: "2027-12-05T16:00Z"
    }
  },
  {
    round: 24, circuitName: "Abu Dhabi", trackName: "Yas Marina", startDate: "2027-12-10", endDate: "2027-12-12",
    sessions: {
      fp1: "2027-12-10T09:30Z",
      sprintQualifying: "2027-12-10T13:30Z",
      sprint: "2027-12-11T10:00Z",
      qualifying: "2027-12-11T14:00Z",
      race: "2027-12-12T13:00Z"
    }
  }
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

function formatRaceWeekend(startDate, endDate) {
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

// Zet de sessies om naar Nederlandse tijd, inclusief zomer- en wintertijd.
function getDutchSessions(sessions) {
  const dayFormat = new Intl.DateTimeFormat("nl-NL", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Europe/Amsterdam"
  });
  const timeFormat = new Intl.DateTimeFormat("nl-NL", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Amsterdam"
  });

  return Object.entries(sessions).map(([type, startsAt]) => {
    const date = new Date(startsAt);
    return { type, startsAt, day: dayFormat.format(date), time: timeFormat.format(date) };
  });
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
    sessions: getDutchSessions(selectedRace.sessions),
    dateLabel: formatRaceWeekend(selectedRace.startDate, selectedRace.endDate),
    year: String(selectedStart.getUTCFullYear())
  };
}
