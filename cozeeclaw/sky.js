/* The time of day for every world (meadow, ocean, forest), shared so they always agree (9 Dec 2026, her ask: "it should work for any world").
   It follows the real sun where the PERSON LOOKING is, not where Cozeeclaw was made. Their place is guessed from their computer's time zone
   (no location permission is asked): a city in that zone, or, for a zone not in the list below, the zone's own longitude and a middle latitude.
   SKY.now() gives 'dawn' (from a little before sunrise), 'day', 'dusk' (from about an hour before sunset) or 'night' (soon after sunset).
   The worlds ask once when they open and again every 30 seconds, by the same rule, so the sky never jumps back. ?t=dawn|day|dusk|night still forces one. */
window.SKY = (function () {
  /* a city for each common time zone: [latitude, longitude] */
  const PLACES = {
    'America/Los_Angeles': [37.77, -122.42], 'America/Vancouver': [49.28, -123.12], 'America/Tijuana': [32.51, -117.04], 'America/Phoenix': [33.45, -112.07],
    'America/Denver': [39.74, -104.99], 'America/Edmonton': [53.55, -113.49], 'America/Boise': [43.62, -116.2], 'America/Chicago': [41.88, -87.63],
    'America/Mexico_City': [19.43, -99.13], 'America/Winnipeg': [49.9, -97.14], 'America/New_York': [40.71, -74.01], 'America/Toronto': [43.65, -79.38],
    'America/Detroit': [42.33, -83.05], 'America/Montreal': [45.5, -73.57], 'America/Halifax': [44.65, -63.57], 'America/St_Johns': [47.56, -52.71],
    'America/Anchorage': [61.22, -149.9], 'Pacific/Honolulu': [21.31, -157.86], 'America/Bogota': [4.71, -74.07], 'America/Lima': [-12.05, -77.04],
    'America/Caracas': [10.48, -66.9], 'America/Santiago': [-33.45, -70.67], 'America/Sao_Paulo': [-23.55, -46.63], 'America/Argentina/Buenos_Aires': [-34.6, -58.38],
    'America/Buenos_Aires': [-34.6, -58.38], 'America/Montevideo': [-34.9, -56.16], 'America/Puerto_Rico': [18.47, -66.11], 'America/Panama': [8.98, -79.52],
    'Europe/London': [51.51, -0.13], 'Europe/Dublin': [53.35, -6.26], 'Europe/Lisbon': [38.72, -9.14], 'Europe/Paris': [48.86, 2.35], 'Europe/Madrid': [40.42, -3.7],
    'Europe/Berlin': [52.52, 13.4], 'Europe/Amsterdam': [52.37, 4.9], 'Europe/Brussels': [50.85, 4.35], 'Europe/Zurich': [47.37, 8.54], 'Europe/Rome': [41.9, 12.5],
    'Europe/Vienna': [48.21, 16.37], 'Europe/Prague': [50.08, 14.44], 'Europe/Warsaw': [52.23, 21.01], 'Europe/Stockholm': [59.33, 18.07], 'Europe/Oslo': [59.91, 10.75],
    'Europe/Copenhagen': [55.68, 12.57], 'Europe/Helsinki': [60.17, 24.94], 'Europe/Athens': [37.98, 23.73], 'Europe/Istanbul': [41.01, 28.98], 'Europe/Kiev': [50.45, 30.52],
    'Europe/Kyiv': [50.45, 30.52], 'Europe/Moscow': [55.76, 37.62], 'Atlantic/Reykjavik': [64.15, -21.94], 'Africa/Lagos': [6.52, 3.38], 'Africa/Cairo': [30.04, 31.24],
    'Africa/Nairobi': [-1.29, 36.82], 'Africa/Johannesburg': [-26.2, 28.05], 'Africa/Casablanca': [33.57, -7.59], 'Asia/Dubai': [25.2, 55.27], 'Asia/Jerusalem': [31.77, 35.21],
    'Asia/Tel_Aviv': [32.09, 34.78], 'Asia/Riyadh': [24.71, 46.68], 'Asia/Tehran': [35.69, 51.39], 'Asia/Karachi': [24.86, 67.01], 'Asia/Kolkata': [19.08, 72.88],
    'Asia/Calcutta': [19.08, 72.88], 'Asia/Dhaka': [23.81, 90.41], 'Asia/Bangkok': [13.76, 100.5], 'Asia/Jakarta': [-6.21, 106.85], 'Asia/Ho_Chi_Minh': [10.82, 106.63],
    'Asia/Singapore': [1.35, 103.82], 'Asia/Kuala_Lumpur': [3.14, 101.69], 'Asia/Manila': [14.6, 120.98], 'Asia/Shanghai': [31.23, 121.47], 'Asia/Hong_Kong': [22.32, 114.17],
    'Asia/Taipei': [25.03, 121.57], 'Asia/Seoul': [37.57, 126.98], 'Asia/Tokyo': [35.68, 139.69], 'Australia/Perth': [-31.95, 115.86], 'Australia/Adelaide': [-34.93, 138.6],
    'Australia/Darwin': [-12.46, 130.84], 'Australia/Brisbane': [-27.47, 153.03], 'Australia/Sydney': [-33.87, 151.21], 'Australia/Melbourne': [-37.81, 144.96],
    'Australia/Hobart': [-42.88, 147.33], 'Pacific/Auckland': [-36.85, 174.76],
  };
  /* a zone not listed: the middle of its standard-time band, on the side of the equator its region is mostly on */
  const SOUTH = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Noumea|Efate)|^America\/(Argentina|Sao_Paulo|Santiago|Montevideo|Asuncion|La_Paz|Lima)|^Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane)|^Indian\/(Mauritius|Reunion|Antananarivo)/;
  const place = () => {
    let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (PLACES[tz]) return PLACES[tz];
    const y = new Date().getFullYear(), std = Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset());      // minutes behind UTC outside summer time
    return [SOUTH.test(tz) ? -30 : 40, -std / 4];
  };
  const now = () => {
    const [lat, lon] = place(), d = new Date(), n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), rad = Math.PI / 180;
    const dec = -23.44 * Math.cos(rad * 360 / 365 * (n + 10)), B = rad * 360 / 365 * (n - 81), eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const ha = Math.acos(Math.max(-1, Math.min(1, (Math.cos(rad * 90.83) - Math.sin(rad * lat) * Math.sin(rad * dec)) / (Math.cos(rad * lat) * Math.cos(rad * dec))))) / rad / 15;      // half the day's daylight, in hours (0 or 12 in polar night or midnight sun)
    const noon = 12 - eot / 60 - lon / 15 - d.getTimezoneOffset() / 60, rise = noon - ha, set = noon + ha, h = d.getHours() + d.getMinutes() / 60;      // solar noon on the viewer's own clock
    if (ha <= 0) return 'night'; if (ha >= 12) return 'day';
    return h >= rise - .6 && h < rise + 2 ? 'dawn' : h >= rise + 2 && h < set - 1.1 ? 'day' : h >= set - 1.1 && h < set + .6 ? 'dusk' : 'night';
  };
  return { now, place };
})();
