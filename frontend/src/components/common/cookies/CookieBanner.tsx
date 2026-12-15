'use client'

import React, { useMemo, useEffect, useRef } from 'react'
import { Box, Stack } from '@navikt/ds-react'
import { useCookieBanner } from '~/components/common/cookies/CookieBannerContext'
import { ButtonView } from '~/components/parts/Button'
import { MetaData, RENDER_MODE } from '@enonic/nextjs-adapter'
import { htmlRichTextReplacer } from '~/utils/richText/html-rich-text-replacer'
import RichTextView from '@enonic/nextjs-adapter/views/RichTextView'
import { HeadlessCms } from '~/types/generated'
import { dispatchCookieConsentEvent } from '~/components/common/cookies/cookieUtils'

const sendBannerPassedPing = async () => {
    try {
        const response = await fetch('/api/consentping', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            keepalive: true,
            body: JSON.stringify({ event: 'banner_passed' }),
        })

        if (!response.ok) {
            console.error(`consentping: Request failed with HTTP ${response.status}`)
        }
    } catch {
        console.error('consentping: Request failed')
    }
}

export function CookieBanner({ meta, common }: { meta: MetaData; common?: HeadlessCms }) {
    const { closeCookieBanner, showCookieBanner, setShowCookieBanner } = useCookieBanner()

    // Detect bots on the client
    const isBot = useMemo(() => {
        if (typeof navigator === 'undefined') return false
        const ua = navigator.userAgent || ''
        return [/crawler|spider|bot/i].some((p) => p.test(ua))
    }, [])

    const bannerRef = useRef<HTMLElement>(null)
    const choiceMade = useRef(false)
    const isBannerVisible = showCookieBanner && meta.renderMode === RENDER_MODE.NEXT && !isBot

    useEffect(() => {
        const banner = bannerRef.current
        if (!isBannerVisible || !banner) return

        choiceMade.current = false

        const isInViewport = (rect: DOMRect) => rect.bottom > 0 && rect.top < window.innerHeight

        let wasVisible = isInViewport(banner.getBoundingClientRect())
        let previousScrollY = window.scrollY

        const handleScroll = () => {
            if (choiceMade.current || !banner.isConnected) return

            const scrollY = window.scrollY
            const rect = banner.getBoundingClientRect()
            const scrolledDown = scrollY > previousScrollY
            previousScrollY = scrollY

            if (wasVisible && scrolledDown && rect.bottom <= 0) {
                window.removeEventListener('scroll', handleScroll)
                void sendBannerPassedPing()
                return
            }

            if (isInViewport(rect)) {
                wasVisible = true
            }
        }

        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [isBannerVisible])
    if (!isBannerVisible) return null

    const handleNecessaryOnlyClick = () => {
        choiceMade.current = true
        closeCookieBanner()
        setShowCookieBanner(false)
        dispatchCookieConsentEvent({ analytics: false, surveys: false, videoAnalytics: false })
    }

    const handleAcceptAllClick = () => {
        choiceMade.current = true
        closeCookieBanner()
        setShowCookieBanner(false)
        dispatchCookieConsentEvent({ analytics: true, surveys: true, videoAnalytics: true })
    }
    const buttonClassName =
        'w-28! max-sm:w-full! min-h-14! rounded-full! whitespace-normal! ' +
        'text-lg! font-semibold! text-white! ' +
        '[--ax-border-default:#fff]! [--ax-border-strong:#fff]! ' +
        'hover:bg-white/10! active:bg-white/20! ' +
        'focus-visible:outline-2 focus-visible:outline-white ' +
        'focus-visible:outline-offset-4'

    return (
        <Box
            as="section"
            ref={bannerRef}
            aria-label="Informasjonskapsler"
            data-testid="cookie-banner"
            className="relative z-10 w-full bg-(--ib-bg-cookie-banner) text-white">
            <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-8 md:py-6">
                <RichTextView
                    data={{ processedHtml: common?.siteConfiguration?.cookieInfoText ?? '' }}
                    meta={meta}
                    customReplacer={htmlRichTextReplacer}
                    className={
                        '*:mb-3 mb-0 [&>*:last-child]:mb-0 [&_*]:text-white! ' +
                        '[&_h1]:text-2xl! [&_h2]:text-2xl! [&_h3]:text-2xl! ' +
                        '[&_h1]:leading-snug! [&_h2]:leading-snug! [&_h3]:leading-snug! ' +
                        '[&_a]:underline [&_a]:hover:no-underline ' +
                        '[&_a]:focus-visible:outline-2 ' +
                        '[&_a]:focus-visible:outline-white ' +
                        '[&_a]:focus-visible:outline-offset-4'
                    }
                />

                <Stack
                    id="cookie-banner-buttons"
                    className="pt-4"
                    gap="space-12"
                    direction={{ xs: 'column', sm: 'row' }}
                    role="group"
                    aria-label="Samtykke til informasjonskapsler">
                    <ButtonView
                        data-color="accent"
                        type="submit"
                        className={buttonClassName}
                        config={{ variant: 'secondary', size: 'medium' }}
                        onClick={handleAcceptAllClick}
                        meta={meta}>
                        Ja
                    </ButtonView>
                    <ButtonView
                        data-color="accent"
                        type="submit"
                        className={buttonClassName}
                        config={{ variant: 'secondary', size: 'medium' }}
                        onClick={handleNecessaryOnlyClick}
                        meta={meta}>
                        Nei
                    </ButtonView>
                </Stack>
                <p className="mt-4 mb-0">
                    Vi lagrer alltid informasjon som er nødvendig for at idebanken.no skal fungere
                    og være sikkert.
                </p>
            </div>
        </Box>
    )
}
