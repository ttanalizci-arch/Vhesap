(function () {
  let deferredPrompt = null;

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      document.referrer.includes('android-app://')
    );
  }

  function detectPlatform() {
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/Chrome|CriOS|Edg|OPR/i.test(ua);
    const isEdge = /Edg/i.test(ua);
    const isChrome = /Chrome|CriOS/i.test(ua) && !isEdge;
    return {
      isIOS,
      isAndroid,
      isDesktop: !isIOS && !isAndroid,
      isSafari,
      isEdge,
      isChrome
    };
  }

  function updateInstallButtons() {
    const installed = isStandalone();
    const btns = document.querySelectorAll('[data-pwa-install-btn]');
    const dividers = document.querySelectorAll('[data-pwa-install-divider]');
    btns.forEach((btn) => {
      btn.style.display = installed ? 'none' : '';
      const label = btn.querySelector('[data-pwa-install-label]');
      if (label) {
        label.textContent = deferredPrompt ? 'Uygulamayı Yükle' : 'Masaüstüne Ekle';
      }
    });
    dividers.forEach((div) => {
      div.style.display = installed ? 'none' : '';
    });
  }

  // Register Service Worker cleanly (no longer unregisters on load)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch((err) => {
          console.warn('ServiceWorker kaydı başlatılamadı:', err);
        });
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    updateInstallButtons();
    window.dispatchEvent(new CustomEvent('vhesap:pwa-ready'));
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    updateInstallButtons();
    if (typeof window.gtagTrack === 'function') {
      window.gtagTrack('pwa_installed', 'PWA', 'App_Installed');
    }
    window.dispatchEvent(new CustomEvent('vhesap:pwa-installed'));
  });

  async function triggerInstall(fallbackCallback) {
    if (isStandalone()) {
      return { status: 'already-installed' };
    }

    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        updateInstallButtons();
        return { status: choice.outcome === 'accepted' ? 'accepted' : 'dismissed' };
      } catch (err) {
        console.warn('PWA yükleme penceresi açılamadı:', err);
      }
    }

    if (typeof fallbackCallback === 'function') {
      fallbackCallback(detectPlatform());
    }
    return { status: 'guide-shown', platform: detectPlatform() };
  }

  window.VhesapPWA = {
    isStandalone,
    detectPlatform,
    hasNativePrompt: () => Boolean(deferredPrompt),
    triggerInstall,
    refreshUI: updateInstallButtons
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateInstallButtons);
  } else {
    updateInstallButtons();
  }
})();
