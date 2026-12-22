type MeetingSeries = {
    startDate: string
    startTime: string
    endDate: string
    interval: 2 | 3
    agenda: string
}

const osloTimezone = [
    'BEGIN:VTIMEZONE',
    'TZID:Europe/Oslo',
    'BEGIN:DAYLIGHT',
    'DTSTART:19960331T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
    'TZOFFSETFROM:+0100',
    'TZOFFSETTO:+0200',
    'TZNAME:CEST',
    'END:DAYLIGHT',
    'BEGIN:STANDARD',
    'DTSTART:19961027T030000',
    'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
    'TZOFFSETFROM:+0200',
    'TZOFFSETTO:+0100',
    'TZNAME:CET',
    'END:STANDARD',
    'END:VTIMEZONE',
]

function escapeText(value: string) {
    return value
        .replaceAll('\\', '\\\\')
        .replace(/\r\n|\r|\n/g, '\\n')
        .replaceAll(',', '\\,')
        .replaceAll(';', '\\;')
}

function foldLine(line: string) {
    const encoder = new TextEncoder()
    let result = ''
    let bytes = 0

    for (const char of line) {
        const length = encoder.encode(char).length

        if (bytes + length > 75) {
            result += '\r\n '
            bytes = 1
        }

        result += char
        bytes += length
    }

    return result
}

export function createMeetingSeries({
    startDate,
    startTime,
    endDate,
    interval,
    agenda,
}: MeetingSeries) {
    // Regn på kalenderdager, slik at sommertid ikke endrer antall møter.
    const days = (Date.parse(endDate) - Date.parse(startDate)) / 86_400_000
    const count = Math.floor(days / (7 * interval)) + 1
    const start = `${startDate.replaceAll('-', '')}T${startTime.replace(':', '')}00`
    const timestamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')

    return (
        [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Idebanken//Oppfolgingssamtaler//NO',
            'CALSCALE:GREGORIAN',
            ...osloTimezone,
            'BEGIN:VEVENT',
            `UID:${crypto.randomUUID()}@idebanken.org`,
            `DTSTAMP:${timestamp}`,
            `DTSTART;TZID=Europe/Oslo:${start}`,
            'DURATION:PT30M',
            `RRULE:FREQ=WEEKLY;INTERVAL=${interval};COUNT=${count}`,
            'SUMMARY:Oppfølgingssamtale',
            `DESCRIPTION:${escapeText(agenda)}`,
            'TRANSP:OPAQUE',
            'BEGIN:VALARM',
            'TRIGGER:-PT15M',
            'ACTION:DISPLAY',
            'DESCRIPTION:Oppfølgingssamtale om 15 minutter',
            'END:VALARM',
            'END:VEVENT',
            'END:VCALENDAR',
        ]
            .map(foldLine)
            .join('\r\n') + '\r\n'
    )
}
