'use client'

import { BodyShort, Button, Modal, Select, Textarea, TextField, VStack } from '@navikt/ds-react'
import { useState, type FormEvent } from 'react'
import { createMeetingSeries } from '~/utils/calendar'
import styles from './CalendarPlanner.module.css'

const exampleAgenda = `Hvordan går det?
Hva fungerer godt?
Hva trenger du hjelp med?`

function suggestedEndDate(startDate: string) {
    if (!startDate) return ''

    const [year, month, day] = startDate.split('-').map(Number)
    const targetMonth = month - 1 + 6
    const lastDay = new Date(Date.UTC(year, targetMonth + 1, 0)).getUTCDate()

    return new Date(Date.UTC(year, targetMonth, Math.min(day, lastDay))).toISOString().slice(0, 10)
}

export default function CalendarPlanner() {
    const [open, setOpen] = useState(false)
    const [startDate, setStartDate] = useState('')
    const [customEndDate, setCustomEndDate] = useState<string | null>(null)
    const endDate = customEndDate ?? suggestedEndDate(startDate)

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        const form = new FormData(event.currentTarget)
        const calendar = createMeetingSeries({
            startDate: String(form.get('startDate')),
            startTime: String(form.get('startTime')),
            endDate: String(form.get('endDate')),
            interval: form.get('interval') === '3' ? 3 : 2,
            agenda: String(form.get('agenda') ?? ''),
        })

        const url = URL.createObjectURL(
            new Blob([calendar], { type: 'text/calendar;charset=utf-8' })
        )
        const link = document.createElement('a')
        link.href = url
        link.download = 'oppfolgingssamtaler.ics'
        document.body.append(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
    }
    return (
        <>
            <Button type="button" onClick={() => setOpen(true)}>
                Planlegg oppfølgingssamtaler
            </Button>

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                header={{ heading: 'Planlegg oppfølgingssamtaler' }}>
                <Modal.Body>
                    <form onSubmit={handleSubmit}>
                        <VStack gap="space-16">
                            <BodyShort>
                                Hver samtale varer i 30 minutter. Du legger til deltakere i
                                kalenderen.
                            </BodyShort>
                            <label className={styles.dateField}>
                                Dato for første samtale
                                <input
                                    className={styles.dateInput}
                                    name="startDate"
                                    type="date"
                                    required
                                    value={startDate}
                                    onChange={(event) => setStartDate(event.currentTarget.value)}
                                />
                            </label>
                            <TextField
                                label="Klokkeslett"
                                description="Norsk tid"
                                name="startTime"
                                type="time"
                                required
                            />
                            <Select label="Hvor ofte?" name="interval" defaultValue="2">
                                <option value="2">Annenhver uke</option>
                                <option value="3">Hver tredje uke</option>
                            </Select>
                            <label className={styles.dateField}>
                                Sluttdato
                                <input
                                    className={styles.dateInput}
                                    name="endDate"
                                    type="date"
                                    required
                                    min={startDate || undefined}
                                    value={endDate}
                                    onChange={(event) =>
                                        setCustomEndDate(event.currentTarget.value)
                                    }
                                />
                            </label>
                            <Textarea
                                label="Agenda"
                                description="Unngå navn og personlige opplysninger."
                                name="agenda"
                                defaultValue={exampleAgenda}
                            />
                            <Button type="submit">Last ned møteserie</Button>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setOpen(false)}>
                                Lukk
                            </Button>
                        </VStack>
                    </form>
                </Modal.Body>
            </Modal>
        </>
    )
}
