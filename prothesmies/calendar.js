(() => {
  const section = document.querySelector('.deadline-edition');
  const checked = section.querySelector('[data-source-checked]').dateTime.replaceAll('-', '');
  const encoder = new TextEncoder();

  // Calendar content lines are limited to 75 UTF-8 bytes, including continuation spaces.
  function foldLine(value) {
    let line = '';
    let bytes = 0;
    const lines = [];
    for (const char of value) {
      const size = encoder.encode(char).length;
      if (bytes + size > 75) {
        lines.push(line);
        line = ' ';
        bytes = 1;
      }
      line += char;
      bytes += size;
    }
    lines.push(line);
    return lines.join('\r\n');
  }

  function escapeText(text) {
    return text.replaceAll('\\', '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/([,;])/g, '\\$1');
  }

  for (const row of section.querySelectorAll('.deadline-row')) {
    const link = row.querySelector('.deadline-download');
    const date = row.querySelector('.deadline-day').dateTime;
    const source = row.querySelector('.deadline-source').href;
    const title = row.querySelector('h3').textContent.trim();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Georgitsos//Public deadlines//EL',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + row.id + '@georgitsos-calendar',
      'DTSTAMP:' + checked + 'T000000Z',
      // A DATE event without a DTEND lasts one calendar day, including across time zones.
      'DTSTART;VALUE=DATE:' + date.replaceAll('-', ''),
      'SUMMARY:' + escapeText(title),
      'DESCRIPTION:' + escapeText('Δημόσια προθεσμία ΑΑΔΕ. ' + source),
      'URL:' + source,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    const file = lines.map(foldLine).join('\r\n') + '\r\n';
    link.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(file);
    link.download = row.id + '.ics';
    link.hidden = false;
  }
})();
