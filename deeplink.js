(function () {
  const PUBLIC_BASE_URL = 'https://ttanalizci-arch.github.io/Vhesap/';

  function parseQuery(search) {
    const params = new URLSearchParams(search || window.location.search);
    const out = {};
    params.forEach((value, key) => {
      if (value !== '') out[key] = value;
    });
    return out;
  }

  function resolvePublicPageUrl(baseUrl) {
    try {
      const parsed = new URL(baseUrl || window.location.href);
      const parts = parsed.pathname.split('/').filter(Boolean);
      const last = parts.length > 0 ? parts[parts.length - 1] : '';
      const pageFile = last && last.endsWith('.html') ? last : '';
      return new URL(pageFile, PUBLIC_BASE_URL);
    } catch (e) {
      return new URL(PUBLIC_BASE_URL);
    }
  }

  function buildShareUrl(baseUrl, data) {
    const url = resolvePublicPageUrl(baseUrl);
    url.search = '';
    Object.keys(data || {}).forEach((key) => {
      const val = data[key];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        url.searchParams.set(key, String(val).trim());
      }
    });
    return url.toString();
  }

  function buildWhatsAppUrl(shareUrl, summaryText) {
    const message = summaryText ? `${summaryText}\n${shareUrl}` : shareUrl;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function formatMaskedNumber(numStr) {
    const cleaned = String(numStr).replace(/[^\d]/g, '');
    if (!cleaned) return '';
    return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function formatDecimalInput(valStr) {
    return String(valStr).trim().replace('.', ',');
  }

  async function shareUrl(url, title, onSuccess, onFail) {
    try {
      const parsed = new URL(url);
      if (parsed.search) {
        window.history.replaceState(null, '', parsed.search);
      }
    } catch (e) {}

    const copied = await copyText(url);
    if (copied) {
      if (typeof onSuccess === 'function') onSuccess(url);
      return { copied: true, url };
    }

    if (navigator.share) {
      try {
        await navigator.share({ title: title || document.title, url });
        if (typeof onSuccess === 'function') onSuccess(url);
        return { copied: true, url };
      } catch (e) {}
    }

    if (typeof onFail === 'function') onFail(url);
    return { copied: false, url };
  }

  window.VhesapDeepLink = {
    PUBLIC_BASE_URL,
    parseQuery,
    resolvePublicPageUrl,
    buildShareUrl,
    buildWhatsAppUrl,
    copyText,
    shareUrl,
    formatMaskedNumber,
    formatDecimalInput
  };
})();
