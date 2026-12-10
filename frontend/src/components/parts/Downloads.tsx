import { BodyShort, HStack, VStack } from '@navikt/ds-react'
import { DownloadIcon, FileIcon, FilePdfIcon, FileWordIcon } from '@navikt/aksel-icons'
import { RENDER_MODE, type PartProps } from '@enonic/nextjs-adapter'
import { toFilename } from '~/utils/documentFilename'
import { ButtonView } from './Button'
import { HeadingView } from './Heading'
import Image from 'next/image'
import { getUrl } from '@enonic/nextjs-adapter'
import { DownloadPreview } from './DownloadPreview'

type DownloadItem = {
    displayName: string
    _path: string
    mediaUrl?: string | null
    attachments?: ({ size?: number | null } | null)[] | null
}

type DownloadsConfig = {
    title?: string
    ingress?: string
    removeSidePadding?: boolean
    selectedFiles?: (DownloadItem | null)[] | null
    previews?: {
        file?: { _path: string }
        image?: {
            imageUrl?: string
            largeImageUrl?: string
        }
    }[]
}

/**
 * Derive a simple file extension for icon / aria labels.
 */
function getExt(name?: string | null): string | undefined {
    return name?.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase()
}

/**
 * Choose an icon based on the file extension.
 */
function pickIcon(ext?: string) {
    switch (ext) {
        case 'pdf':
            return <FilePdfIcon aria-hidden className="text-brand-black" fontSize="2.5rem" />
        case 'doc':
        case 'docx':
            return <FileWordIcon aria-hidden className="text-brand-black" fontSize="2.5rem" />
        default:
            return <FileIcon aria-hidden className="text-brand-black" fontSize="2.5rem" />
    }
}

function toKb(bytes: number, decimals = 0): number {
    const div = 1024
    return parseFloat((bytes / div).toFixed(decimals))
}

export const Downloads = ({ part, meta }: PartProps) => {
    const config: DownloadsConfig = part.config
    const files = config?.selectedFiles
    if (!files?.length) return null

    return (
        <>
            <VStack
                gap="space-28"
                className={`list-none m-0 rounded-[20px] ${config.removeSidePadding ? '' : 'md:px-6'}`}>
                {(config.title || config.ingress) && (
                    <VStack gap="space-16">
                        {config.title && (
                            <HeadingView level="3" size="medium">
                                {config?.title}
                            </HeadingView>
                        )}
                        {config.ingress && (
                            <BodyShort size="small" textColor="subtle">
                                {config?.ingress}
                            </BodyShort>
                        )}
                    </VStack>
                )}

                <VStack as="ul" gap="space-28" className="@container/downloads">
                    {files.map((item) => {
                        if (!item?._path || !item.mediaUrl) return null

                        const size = item.attachments?.[0]?.size
                        const ext =
                            getExt(item.mediaUrl) || getExt(item._path) || getExt(item.displayName)
                        const icon = pickIcon(ext)
                        const fileName = `${item.displayName}${ext ? `.${ext}` : ''}`
                        const documentName = item._path.slice(item._path.lastIndexOf('/') + 1)
                        const isPublic =
                            meta.renderMode === RENDER_MODE.NEXT ||
                            meta.renderMode === RENDER_MODE.LIVE

                        const downloadUrl = isPublic
                            ? `/dokumenter/${toFilename(documentName)}`
                            : item.mediaUrl
                        const preview = config.previews?.find(
                            (entry) => entry.file?._path === item._path
                        )
                        const imageUrl = preview?.image?.imageUrl
                        const previewUrl = imageUrl ? getUrl(imageUrl, meta) : undefined
                        const largeImageUrl = preview?.image?.largeImageUrl
                        const largePreviewUrl = largeImageUrl
                            ? getUrl(largeImageUrl, meta)
                            : previewUrl

                        return (
                            <HStack
                                as="li"
                                key={item._path}
                                justify="space-between"
                                align="center"
                                gap="space-6"
                                paddingInline="space-12"
                                paddingBlock="space-16"
                                className="flex-col flex-nowrap @min-[32rem]/downloads:flex-row rounded-xl bg-dark-blue-100 border border-dark-blue-400">
                                <HStack
                                    align="center"
                                    gap="space-16"
                                    className="w-full min-w-0 flex-col flex-nowrap @min-[32rem]/downloads:flex-row @min-[32rem]/downloads:flex-1">
                                    {previewUrl ? (
                                        <Image
                                            src={previewUrl}
                                            alt=""
                                            width={64}
                                            height={64}
                                            className="h-16 w-16 shrink-0 object-contain"
                                            unoptimized={meta.renderMode !== RENDER_MODE.NEXT}
                                        />
                                    ) : (
                                        <HStack
                                            aria-hidden="true"
                                            justify="center"
                                            align="center"
                                            className="flex h-12 w-12 shrink-0 rounded-full bg-pink-200 text-brand-black shadow-sm">
                                            {icon}
                                        </HStack>
                                    )}

                                    <div className="w-full min-w-0 @min-[32rem]/downloads:flex-1">
                                        <BodyShort
                                            title={fileName}
                                            className="font-light wrap-break-word leading-normal">
                                            {fileName}
                                        </BodyShort>
                                        {size != null && (
                                            <BodyShort className="font-light leading-normal">
                                                {toKb(size)}kb
                                            </BodyShort>
                                        )}
                                    </div>
                                </HStack>
                                <div className="flex w-full max-w-full shrink-0 flex-wrap items-center justify-center gap-3 @min-[32rem]/downloads:w-auto @min-[32rem]/downloads:justify-end">
                                    {largePreviewUrl && (
                                        <DownloadPreview
                                            imageUrl={largePreviewUrl}
                                            fileName={fileName}
                                        />
                                    )}
                                    <ButtonView
                                        className="md:justify-self-center"
                                        config={{
                                            url: downloadUrl,
                                            external: !isPublic,
                                            variant: 'primary',
                                            size: 'medium',
                                            linkText: 'Last ned',
                                        }}
                                        download={ext !== 'pdf'}
                                        meta={meta}
                                        icon={<DownloadIcon aria-hidden />}
                                    />
                                </div>
                            </HStack>
                        )
                    })}
                </VStack>
            </VStack>
        </>
    )
}
