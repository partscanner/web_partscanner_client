/**
 * WhatsApp Analytics Hook
 * 
 * Tracks WhatsApp button engagement via GTM
 */

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { pushGTMEvent } from '../utils/gtm';

export const useWhatsAppAnalytics = () => {
  const { i18n } = useTranslation();

  const trackImpression = useCallback(() => {
    pushGTMEvent('whatsapp_button_impression', {
      event_category: 'engagement',
      event_label: 'whatsapp_button',
      page_location: window.location.pathname,
      user_language: i18n.language,
    });
  }, [i18n.language]);

  const trackClick = useCallback(() => {
    pushGTMEvent('whatsapp_button_click', {
      event_category: 'engagement',
      event_label: 'whatsapp_button_open',
      page_location: window.location.pathname,
      user_language: i18n.language,
    });
  }, [i18n.language]);

  const trackChatOpened = useCallback(() => {
    pushGTMEvent('whatsapp_chat_opened', {
      event_category: 'conversion',
      event_label: 'whatsapp_chat_started',
      page_location: window.location.pathname,
      user_language: i18n.language,
      value: 1,
    });
  }, [i18n.language]);

  return { trackImpression, trackClick, trackChatOpened };
};

