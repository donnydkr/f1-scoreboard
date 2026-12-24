// Bron: racepagina's op https://www.formula1.com/en/racing/2027 (24-12-2026).
// Imola: seizoen 2025. Barcelona-Catalunya en Zandvoort: seizoen 2026.
// lapRecord is de snelste ronde in een F1-race, dus niet in de kwalificatie.
const circuitFacts = {
  "Albert Park": { country: "Australië", firstGrandPrix: 1996, lengthKm: 5.278, lapRecord: "1:19.813", lapRecordDriver: "Charles Leclerc", lapRecordYear: 2024 },
  "Shanghai International": { country: "China", firstGrandPrix: 2004, lengthKm: 5.451, lapRecord: "1:32.238", lapRecordDriver: "Michael Schumacher", lapRecordYear: 2004 },
  Suzuka: { country: "Japan", firstGrandPrix: 1987, lengthKm: 5.807, lapRecord: "1:30.965", lapRecordDriver: "Kimi Antonelli", lapRecordYear: 2025 },
  Bahrain: { country: "Bahrein", firstGrandPrix: 2004, lengthKm: 5.412, lapRecord: "1:31.447", lapRecordDriver: "Pedro de la Rosa", lapRecordYear: 2005 },
  Jeddah: { country: "Saoedi-Arabië", firstGrandPrix: 2021, lengthKm: 6.175, lapRecord: "1:30.734", lapRecordDriver: "Lewis Hamilton", lapRecordYear: 2021 },
  "Miami Autodrome": { country: "Verenigde Staten", firstGrandPrix: 2022, lengthKm: 5.412, lapRecord: "1:29.708", lapRecordDriver: "Max Verstappen", lapRecordYear: 2023 },
  Imola: { country: "Italië", firstGrandPrix: 1980, lengthKm: 4.909, lapRecord: "1:15.484", lapRecordDriver: "Lewis Hamilton", lapRecordYear: 2020 },
  Monaco: { country: "Monaco", firstGrandPrix: 1950, lengthKm: 3.337, lapRecord: "1:12.909", lapRecordDriver: "Lewis Hamilton", lapRecordYear: 2021 },
  "Barcelona-Catalunya": { country: "Spanje", firstGrandPrix: 1991, lengthKm: 4.657, lapRecord: "1:15.743", lapRecordDriver: "Oscar Piastri", lapRecordYear: 2025 },
  "Gilles Villeneuve": { country: "Canada", firstGrandPrix: 1978, lengthKm: 4.361, lapRecord: "1:13.078", lapRecordDriver: "Valtteri Bottas", lapRecordYear: 2019 },
  "Red Bull Ring": { country: "Oostenrijk", firstGrandPrix: 1970, lengthKm: 4.326, lapRecord: "1:07.924", lapRecordDriver: "Oscar Piastri", lapRecordYear: 2025 },
  Silverstone: { country: "Verenigd Koninkrijk", firstGrandPrix: 1950, lengthKm: 5.891, lapRecord: "1:27.097", lapRecordDriver: "Max Verstappen", lapRecordYear: 2020 },
  "Spa-Francorchamps": { country: "België", firstGrandPrix: 1950, lengthKm: 7.004, lapRecord: "1:44.701", lapRecordDriver: "Sergio Perez", lapRecordYear: 2024 },
  Hungaroring: { country: "Hongarije", firstGrandPrix: 1986, lengthKm: 4.381, lapRecord: "1:16.627", lapRecordDriver: "Lewis Hamilton", lapRecordYear: 2020 },
  Zandvoort: { country: "Nederland", firstGrandPrix: 1952, lengthKm: 4.259, lapRecord: "1:11.097", lapRecordDriver: "Lewis Hamilton", lapRecordYear: 2021 },
  Monza: { country: "Italië", firstGrandPrix: 1950, lengthKm: 5.793, lapRecord: "1:20.901", lapRecordDriver: "Lando Norris", lapRecordYear: 2025 },
  Baku: { country: "Azerbeidzjan", firstGrandPrix: 2016, lengthKm: 6.003, lapRecord: "1:43.009", lapRecordDriver: "Charles Leclerc", lapRecordYear: 2019 },
  "Marina Bay": { country: "Singapore", firstGrandPrix: 2008, lengthKm: 4.927, lapRecord: "1:33.808", lapRecordDriver: "Lewis Hamilton", lapRecordYear: 2025 },
  Americas: { country: "Verenigde Staten", firstGrandPrix: 2012, lengthKm: 5.513, lapRecord: "1:36.169", lapRecordDriver: "Charles Leclerc", lapRecordYear: 2019 },
  "Hermanos Rodriguez": { country: "Mexico", firstGrandPrix: 1963, lengthKm: 4.304, lapRecord: "1:17.774", lapRecordDriver: "Valtteri Bottas", lapRecordYear: 2021 },
  Interlagos: { country: "Brazilië", firstGrandPrix: 1973, lengthKm: 4.309, lapRecord: "1:10.540", lapRecordDriver: "Valtteri Bottas", lapRecordYear: 2018 },
  "Las Vegas": { country: "Verenigde Staten", firstGrandPrix: 2023, lengthKm: 6.201, lapRecord: "1:33.365", lapRecordDriver: "Max Verstappen", lapRecordYear: 2025 },
  "Lusail International": { country: "Qatar", firstGrandPrix: 2021, lengthKm: 5.419, lapRecord: "1:22.384", lapRecordDriver: "Lando Norris", lapRecordYear: 2024 },
  "Yas Marina": { country: "Verenigde Arabische Emiraten", firstGrandPrix: 2009, lengthKm: 5.281, lapRecord: "1:25.637", lapRecordDriver: "Kevin Magnussen", lapRecordYear: 2024 },
  Portimão: { country: "Portugal", firstGrandPrix: 2020, lengthKm: 4.653, lapRecord: "1:18.750", lapRecordDriver: "Lewis Hamilton", lapRecordYear: 2020 },
  Madring: { country: "Spanje", firstGrandPrix: 2026, lengthKm: 5.414, lapRecord: "1:35.587", lapRecordDriver: "George Russell", lapRecordYear: 2026 },
  "Istanbul Park": { country: "Turkije", firstGrandPrix: 2005, lengthKm: 5.338, lapRecord: "1:24.770", lapRecordDriver: "Juan Pablo Montoya", lapRecordYear: 2005 }
};

export function getCircuitFacts(circuitName) {
  return circuitFacts[circuitName] || null;
}
