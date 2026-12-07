'use client'

import { useState } from 'react'
import { Button, Modal } from '@navikt/ds-react'
import { EyeIcon } from '@navikt/aksel-icons'
import Image from 'next/image'

type DownloadPreviewProps = {
    imageUrl: string
    fileName: string
}

export const DownloadPreview = ({ imageUrl, fileName }: DownloadPreviewProps) => {
    const [open, setOpen] = useState(false)

    return (
        <>
            <Button
                type="button"
                variant="secondary"
                icon={<EyeIcon aria-hidden />}
                aria-label={`Forhåndsvis ${fileName}`}
                title="Forhåndsvis"
                onClick={() => setOpen(true)}
            />

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                header={{ heading: `Forhåndsvisning av ${fileName}` }}>
                <Modal.Body>
                    {open && (
                        <div className="relative h-[65vh] w-full">
                            <Image
                                src={imageUrl}
                                alt={`Forhåndsvisning av ${fileName}`}
                                fill
                                sizes="100vw"
                                className="object-contain"
                                unoptimized
                            />
                        </div>
                    )}
                </Modal.Body>
            </Modal>
        </>
    )
}
