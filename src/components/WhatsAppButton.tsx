/**
 * WhatsApp Floating Button Component
 * 
 * Provides a floating WhatsApp chat button that:
 * - ONLY visible on Step 3 (RESULTS)
 * - Respects RTL/LTR layout (flips position)
 * - Uses i18n for all text
 * - Tracks analytics via GTM
 * - Validates phone configuration
 * - Responsive positioning (mobile vs desktop)
 * - Compact chat panel with proper spacing
 * - Client-side prefilled message
 * - NO notification bubbles (removed)
 */

import React, { useEffect, useState, useMemo, CSSProperties } from 'react';
import { FloatingWhatsApp } from 'react-floating-whatsapp';
import { useTranslation } from 'react-i18next';
import { ENV, validateWhatsAppPhone } from '../config/env';
import { useWhatsAppAnalytics } from '../hooks/useWhatsAppAnalytics';
import { useSearchContext } from '../features/search-flow/context/SearchProvider';
import avatarImage from '../assets/brand/partworld/logo.jpeg';

export const WhatsAppButton: React.FC = () => {
    const { t, i18n } = useTranslation();
    const { trackImpression, trackClick, trackChatOpened } = useWhatsAppAnalytics();
    const { state } = useSearchContext();
    const [isVisible, setIsVisible] = useState(false);

    // Validate phone number on mount
    useEffect(() => {
        const phone = ENV.whatsapp.phoneNumber;
        if (!validateWhatsAppPhone(phone)) {
            console.warn(
                `[WhatsApp] Invalid phone number: "${phone}". Button will not render. ` +
                `Expected 10-15 digits, got: ${phone}`
            );
            return;
        }
        setIsVisible(true);
    }, []);

    // Track impression once when button becomes visible
    useEffect(() => {
        if (isVisible) {
            trackImpression();
        }
    }, [isVisible, trackImpression]);

    // Handle button click (opens chatbox)
    const handleClick = () => {
        trackClick();
    };

    // Determine if mobile viewport
    const isMobile = useMemo(() => {
        return typeof window !== 'undefined' && window.innerWidth < 768;
    }, []);

    // Determine if RTL (Hebrew)
    const isRTL = i18n.language === 'he';

    // Calculate responsive positioning
    const buttonStyle: CSSProperties = useMemo(() => {
        const bottomOffset = isMobile ? '80px' : '24px';
        const sideOffset = isMobile ? '16px' : '24px';

        return {
            position: 'fixed',
            margin: 'auto',
            bottom: bottomOffset,
            [isRTL ? 'left' : 'right']: sideOffset,
            zIndex: 40,
        };
    }, [isMobile, isRTL]);

    // Don't render if phone validation failed
    if (!isVisible) {
        return null;
    }

    // Only show on Step 3 (RESULTS)
    if (state.currentStep !== 'RESULTS') {
        return null;
    }

    return (
        <>
            <style>{`

        /* Input del footer (mantiene grid y alinea) */
        .floating-whatsapp-chatbox footer form .styles-module_input__WFb9L {
        margin: 0 3% !important;
        direction: ${isRTL ? 'rtl' : 'ltr'} !important;
        text-align: ${isRTL ? 'right' : 'left'} !important;
        }

        /* Form del footer (mantiene grid y alinea) */
        .floating-whatsapp-chatbox footer form {
        display: grid !important;
        grid-template-columns: 1fr auto !important;
        align-items: center !important;
        }

        /* Botón enviar: centrar dentro de su celda */
        .floating-whatsapp-chatbox footer form > button[type="submit"] {
        justify-self: center !important; /* necesario en grid */
        margin: 0 auto !important;       /* por si cambia a block/inline-block */
        }

        /* Form del footer (mantiene grid y alinea) */
        .floating-whatsapp-chatbox footer form {
        display: grid !important;
        grid-template-columns: 1fr auto !important;
        align-items: center !important;
        }

        /* Botón enviar: centrar dentro de su celda */
        .floating-whatsapp-chatbox footer form > button[type="submit"] {
        justify-self: center !important; /* necesario en grid */
        margin: 3% auto !important;       /* por si cambia a block/inline-block */
        }


        /* Center the send button */
        .floating-whatsapp-chatbox form button[role="button"] {
            margin: auto !important;
        }

        /* Compact chatbox with improved spacing */
        .floating-whatsapp-chatbox {
          direction: ${isRTL ? 'rtl' : 'ltr'} !important;
        }
        
        /* Input and send button spacing */
        .floating-whatsapp-input-container {
          padding: 12px !important;
          gap: 12px !important;
        }
        
        .floating-whatsapp-input {
          margin-inline-end: 12px !important;
        }
        
        .floating-whatsapp-send-button {
          min-width: 44px !important;
          min-height: 44px !important;
          padding: 10px !important;
        }
        
        /* Focus ring for accessibility */
        .floating-whatsapp-send-button:focus-visible {
          outline: 3px solid rgba(59, 130, 246, 0.5) !important;
          outline-offset: 2px !important;
        }
        
        .floating-whatsapp-input:focus-visible {
          outline: 2px solid rgba(59, 130, 246, 0.5) !important;
          outline-offset: 1px !important;
        }
        
        /* Respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .floating-whatsapp * {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
            <div
                className="whatsapp-button-container"
                style={buttonStyle}
                onClick={handleClick}
            >
                <FloatingWhatsApp
                    phoneNumber={ENV.whatsapp.phoneNumber}
                    accountName={t('whatsapp.button.accountName')}
                    statusMessage={t('whatsapp.button.statusMessage')}
                    chatMessage={t('whatsapp.button.prefill')}
                    placeholder={t('whatsapp.button.placeholder')}
                    avatar={avatarImage}
                    chatboxHeight={380}
                    allowClickAway={true}
                    allowEsc={true}
                    notification={false}
                    notificationSound={false}
                    darkMode={false}
                    style={{
                        '--button-bg-color': '#2563eb',
                        '--button-hover-bg-color': '#1d4ed8',
                        '--header-bg-color': '#2563eb',
                        '--text-color': '#1f2937',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                        borderRadius: '2rem'
                    } as CSSProperties}
                    aria-label={t('whatsapp.button.ariaLabel')}
                    onSubmit={() => trackChatOpened()}
                />
            </div>
        </>
    );
};

export default WhatsAppButton;

