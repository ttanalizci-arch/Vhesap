// analytics.js
// Vhesap Dynamic Google Analytics 4 (GA4) Integration
// Generated / Synchronized with Vhesap Enterprise Admin Panel

window.VHESAP_ANALYTICS_DEFAULT = {
    enabled: true,
    measurementId: 'G-H0WX0KCEM6',
    propertyId: '539908008',
    oauthClientId: '192875788685-4jjcnail09heeq2aoppt614efgnp9f6q.apps.googleusercontent.com',
    events: {
        page_view: true,
        calculation_complete: true,
        payment_plan_view: true,
        payment_plan_download_pdf: true,
        ad_impression: true,
        ad_click: true,
        share_deeplink: true,
        share_whatsapp: true,
        bireysel_compare_add: true,
        pwa_install_accepted: true
    }
};

(function initDynamicAnalytics() {
    const cfg = Object.assign({}, window.VHESAP_ANALYTICS_DEFAULT, {
        events: Object.assign({}, window.VHESAP_ANALYTICS_DEFAULT.events)
    });

    try {
        const storedRaw = localStorage.getItem('vhesap_analytics_config');
        if (storedRaw) {
            const stored = JSON.parse(storedRaw);
            if (stored && typeof stored === 'object') {
                if (typeof stored.enabled === 'boolean') cfg.enabled = stored.enabled;
                if (stored.measurementId) cfg.measurementId = String(stored.measurementId).trim();
                if (stored.propertyId) cfg.propertyId = String(stored.propertyId).trim();
                if (stored.oauthClientId) cfg.oauthClientId = String(stored.oauthClientId).trim();
                if (stored.events && typeof stored.events === 'object') {
                    Object.keys(stored.events).forEach((k) => {
                        const val = stored.events[k];
                        cfg.events[k] = typeof val === 'object' ? val.enabled !== false : val !== false;
                    });
                }
            }
        }
    } catch (e) {
        console.warn('Analytics ayarları okunamadı, varsayılan ayarlara dönülüyor.', e);
    }

    window.vhesapAnalyticsMeta = cfg;

    if (cfg.enabled && cfg.measurementId) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.measurementId)}`;
        document.head.appendChild(script);

        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', cfg.measurementId, {
            send_page_view: cfg.events.page_view !== false
        });
    }
})();

window.trackEvent = function (eventName, eventParams) {
    try {
        const meta = window.vhesapAnalyticsMeta || window.VHESAP_ANALYTICS_DEFAULT;
        if (!meta || meta.enabled === false) return;
        if (meta.events && Object.prototype.hasOwnProperty.call(meta.events, eventName) && meta.events[eventName] === false) {
            return;
        }
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, eventParams || {});
        }
    } catch (_) {}
};
