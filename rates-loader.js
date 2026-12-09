// Vhesap Merkezi Faiz, Vergi (KKDF/BSMV), Komisyon ve Stopaj Motoru
// Hibrit Mimari: Firestore (Anlık Canlı) -> Yerel Admin Taslağı -> Statik rates.json -> Varsayılan

(function (global) {
  const DRAFT_KEY = 'vhesap_rates_draft_v3';
  const LEGACY_DRAFT_KEY = 'vhesap_rates_draft_v2';
  const ADMIN_CONFIG_KEY = 'vhesap_rates_config';
  const FIRESTORE_RATES_URL = 'https://firestore.googleapis.com/v1/projects/vhesap-tr/databases/(default)/documents/vhesap_config/rates';

  const DEFAULT_RATES = {
    meta: { version: '2026.11.29', updatedAt: '2026-11-29', savedAt: 1 },
    bireysel: {
      ihtiyac: { rate: '4.09', type: 'aylik', kkdf: '15', bsmv: '15' },
      konut: { rate: '2.89', type: 'aylik', kkdf: '0', bsmv: '0', kkdfIkinci: '0', bsmvIkinci: '15' },
      arac: { rate: '3.89', type: 'aylik', kkdf: '15', bsmv: '15' },
      ekhesap: { rate: '4.25', type: 'aylik', kkdf: '15', bsmv: '15' }
    },
    ticari: {
      taksitli: { rate: '48.00', type: 'yillik', kkdf: '0', bsmv: '5' },
      rotatif: { rate: '45.00', type: 'yillik', kkdf: '0', bsmv: '5', komisyon: '1.20', komisyonBsmv: '5' },
      spot: { rate: '47.00', type: 'yillik', kkdf: '0', bsmv: '5', komisyon: '1.00', komisyonBsmv: '5' },
      iskonto: { rate: '49.00', type: 'yillik', kkdf: '0', bsmv: '5', komisyon: '1.00', komisyonBsmv: '5' }
    },
    vadeli: {
      tl: {
        rate: '41.00',
        type: 'yillik',
        stopaj: { ay0_6: '17.5', ay6_12: '15', ay12Uzeri: '10' }
      },
      usd: { rate: '2.50', type: 'yillik', stopaj: '25' },
      eur: { rate: '1.50', type: 'yillik', stopaj: '25' },
      altin: { rate: '0.50', type: 'yillik', stopaj: '25' }
    },
    vanaliz: { beklenenEnflasyon: '50' }
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function isPlainObject(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  function deepMerge(defaults, incoming) {
    const out = clone(defaults);
    if (!isPlainObject(incoming)) return out;
    Object.keys(incoming).forEach(key => {
      const val = incoming[key];
      if (isPlainObject(val) && isPlainObject(out[key])) {
        out[key] = deepMerge(out[key], val);
      } else if (val !== undefined && val !== null) {
        out[key] = val;
      }
    });
    return out;
  }

  function parseNum(val, fallback) {
    if (val === undefined || val === null || val === '') return fallback;
    if (typeof val === 'number') return isNaN(val) ? fallback : val;
    const n = parseFloat(String(val).trim().replace(',', '.'));
    return isNaN(n) ? fallback : n;
  }

  function formatPct(val) {
    const rounded = Math.round(parseNum(val, 0) * 100) / 100;
    return String(rounded).replace('.', ',');
  }

  function formatInput(val, decimals) {
    const d = typeof decimals === 'number' ? decimals : 2;
    return parseNum(val, 0).toFixed(d).replace('.', ',');
  }

  function toMonthly(rate, type) {
    const n = parseNum(rate, 0);
    return type === 'yillik' ? n / 12 : n;
  }

  function toAnnual(rate, type) {
    const n = parseNum(rate, 0);
    return type === 'aylik' ? n * 12 : n;
  }

  function getCached() {
    return (global.GLOBAL_RATES && isPlainObject(global.GLOBAL_RATES)) ? global.GLOBAL_RATES : clone(DEFAULT_RATES);
  }

  function readDraftPayload() {
    try {
      const adminRaw = localStorage.getItem(ADMIN_CONFIG_KEY);
      if (adminRaw) {
        const parsedAdmin = JSON.parse(adminRaw);
        if (isPlainObject(parsedAdmin) && parsedAdmin.bireysel) {
          return { data: parsedAdmin, savedAt: parseNum(parsedAdmin.meta?.savedAt, 0), liveSnapshot: null };
        }
      }
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && isPlainObject(parsed.data)) return parsed;
      if (isPlainObject(parsed) && parsed.bireysel) {
        return { data: parsed, savedAt: parseNum(parsed.meta?.savedAt, 0), liveSnapshot: null };
      }
    } catch (e) {}
    return null;
  }

  function notifyUpdate(action) {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('vhesap_rates_channel');
        ch.postMessage({ type: action || 'updated', ts: Date.now() });
        ch.close();
      }
    } catch (e) {}
  }

  function onUpdate(callback) {
    if (typeof callback !== 'function') return;
    global.addEventListener('storage', e => {
      if (e.key === DRAFT_KEY || e.key === ADMIN_CONFIG_KEY) callback();
    });
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('vhesap_rates_channel');
        ch.onmessage = () => callback();
      }
    } catch (e) {}
  }

  function saveDraft(ratesObj, liveSnapshot) {
    const merged = deepMerge(DEFAULT_RATES, ratesObj);
    const payload = {
      data: merged,
      savedAt: merged.meta?.savedAt || Date.now(),
      liveSnapshot: typeof liveSnapshot === 'string' ? liveSnapshot : (global.VHESAP_LIVE_RATES_RAW || null)
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
      localStorage.setItem(ADMIN_CONFIG_KEY, JSON.stringify(merged));
      localStorage.removeItem(LEGACY_DRAFT_KEY);
    } catch (e) {}
    global.GLOBAL_RATES = merged;
    global.VHESAP_RATES_SOURCE = 'draft';
    notifyUpdate('draft_saved');
    return merged;
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem(ADMIN_CONFIG_KEY);
      localStorage.removeItem(LEGACY_DRAFT_KEY);
    } catch (e) {}
    notifyUpdate('draft_cleared');
  }

  async function fetchLiveRaw() {
    const resp = await fetch('rates.json?v=' + Date.now(), { cache: 'no-store' });
    if (!resp.ok) throw new Error('rates.json HTTP ' + resp.status);
    const text = await resp.text();
    return { text: text.trim(), json: JSON.parse(text) };
  }

  async function fetchFirestoreRates() {
    if (typeof AbortController === 'undefined') return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1800);
    try {
      const resp = await fetch(FIRESTORE_RATES_URL, { cache: 'no-store', signal: ctrl.signal });
      if (!resp.ok) return null;
      const doc = await resp.json();
      const rawPayload = doc?.fields?.payload?.stringValue;
      if (!rawPayload) return null;
      const parsed = JSON.parse(rawPayload);
      if (isPlainObject(parsed) && parsed.bireysel && parsed.ticari && parsed.vadeli) {
        return { json: parsed, savedAt: parseNum(parsed.meta?.savedAt, 0) };
      }
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
    return null;
  }

  async function load(options) {
    const opts = options || {};
    const [liveResult, fsResult] = await Promise.all([
      fetchLiveRaw().catch(() => null),
      opts.skipFirestore ? Promise.resolve(null) : fetchFirestoreRates()
    ]);

    if (liveResult) {
      global.VHESAP_LIVE_RATES_RAW = liveResult.text;
      try { localStorage.removeItem(LEGACY_DRAFT_KEY); } catch (_) {}
    }

    const liveSavedAt = parseNum(liveResult?.json?.meta?.savedAt, 0);
    const fsSavedAt = parseNum(fsResult?.savedAt, 0);

    // 1) Firestore Hibrit Önceliği (Canlı anlık güncelleme, deploy beklemeden)
    if (fsResult && fsSavedAt >= liveSavedAt) {
      const mergedFs = deepMerge(DEFAULT_RATES, fsResult.json);
      global.GLOBAL_RATES = mergedFs;
      global.VHESAP_RATES_SOURCE = 'firestore';
      return mergedFs;
    }

    const draft = opts.preferLiveOnly ? null : readDraftPayload();
    if (liveResult && draft) {
      const draftSavedAt = parseNum(draft.savedAt || draft.data?.meta?.savedAt, 0);
      const snapshotChanged = Boolean(draft.liveSnapshot && draft.liveSnapshot !== liveResult.text);
      if (snapshotChanged || (liveSavedAt > 0 && liveSavedAt >= draftSavedAt)) {
        clearDraft();
        const mergedLive = deepMerge(DEFAULT_RATES, liveResult.json);
        global.GLOBAL_RATES = mergedLive;
        global.VHESAP_RATES_SOURCE = 'live';
        return mergedLive;
      }
      const mergedDraft = deepMerge(DEFAULT_RATES, draft.data);
      global.GLOBAL_RATES = mergedDraft;
      global.VHESAP_RATES_SOURCE = 'draft';
      return mergedDraft;
    }

    if (liveResult) {
      const mergedLive = deepMerge(DEFAULT_RATES, liveResult.json);
      global.GLOBAL_RATES = mergedLive;
      global.VHESAP_RATES_SOURCE = 'live';
      return mergedLive;
    }

    if (draft) {
      const mergedDraft = deepMerge(DEFAULT_RATES, draft.data);
      global.GLOBAL_RATES = mergedDraft;
      global.VHESAP_RATES_SOURCE = 'draft';
      return mergedDraft;
    }

    const fallback = clone(DEFAULT_RATES);
    global.GLOBAL_RATES = fallback;
    global.VHESAP_RATES_SOURCE = 'default';
    return fallback;
  }

  function getBireyselItem(sub) {
    const rates = getCached();
    const key = sub === 'tasit' ? 'arac' : sub;
    const def = DEFAULT_RATES.bireysel[key] || DEFAULT_RATES.bireysel.ihtiyac;
    const item = deepMerge(def, rates.bireysel?.[key]);
    const rateNum = parseNum(item.rate, parseNum(def.rate, 4.09));
    const type = item.type === 'yillik' ? 'yillik' : 'aylik';
    const kkdfPct = parseNum(item.kkdf, parseNum(def.kkdf, 15));
    const bsmvPct = parseNum(item.bsmv, parseNum(def.bsmv, 15));
    const kkdfIkinciPct = parseNum(item.kkdfIkinci, parseNum(def.kkdfIkinci, 0));
    const bsmvIkinciPct = parseNum(item.bsmvIkinci, parseNum(def.bsmvIkinci, 15));
    return {
      key, rate: String(item.rate), rateNum, type,
      monthly: toMonthly(rateNum, type), annual: toAnnual(rateNum, type),
      kkdfPct, bsmvPct, kkdf: kkdfPct / 100, bsmv: bsmvPct / 100,
      kkdfIkinciPct, bsmvIkinciPct, kkdfIkinci: kkdfIkinciPct / 100, bsmvIkinci: bsmvIkinciPct / 100
    };
  }

  function getBireyselTaxes(sub, mulkiyet) {
    const item = getBireyselItem(sub);
    if (item.key === 'konut') {
      const isIlk = !mulkiyet || mulkiyet === 'ilk';
      const kkdfPct = isIlk ? item.kkdfPct : item.kkdfIkinciPct;
      const bsmvPct = isIlk ? item.bsmvPct : item.bsmvIkinciPct;
      return { kkdf: kkdfPct / 100, bsmv: bsmvPct / 100, kkdfPct, bsmvPct };
    }
    return { kkdf: item.kkdf, bsmv: item.bsmv, kkdfPct: item.kkdfPct, bsmvPct: item.bsmvPct };
  }

  function getTicariItem(sub) {
    const rates = getCached();
    const key = String(sub || 'taksitli').replace('ticari-', '');
    const def = DEFAULT_RATES.ticari[key] || DEFAULT_RATES.ticari.taksitli;
    const item = deepMerge(def, rates.ticari?.[key]);
    const rateNum = parseNum(item.rate, parseNum(def.rate, 48));
    const type = item.type === 'aylik' ? 'aylik' : 'yillik';
    const kkdfPct = parseNum(item.kkdf, parseNum(def.kkdf, 0));
    const bsmvPct = parseNum(item.bsmv, parseNum(def.bsmv, 5));
    const komisyonPct = parseNum(item.komisyon, parseNum(def.komisyon, 0));
    const komisyonBsmvPct = parseNum(item.komisyonBsmv, parseNum(def.komisyonBsmv, bsmvPct));
    return {
      key, rate: String(item.rate), rateNum, type,
      monthly: toMonthly(rateNum, type), annual: toAnnual(rateNum, type),
      kkdfPct, bsmvPct, kkdf: kkdfPct / 100, bsmv: bsmvPct / 100,
      komisyon: item.komisyon !== undefined ? String(item.komisyon) : String(komisyonPct.toFixed(2)),
      komisyonPct, komisyonBsmvPct, komisyonBsmv: komisyonBsmvPct / 100
    };
  }

  function getTicariTaxes(sub) {
    const item = getTicariItem(sub);
    return {
      kkdf: item.kkdf, bsmv: item.bsmv, komisyonBsmv: item.komisyonBsmv,
      kkdfPct: item.kkdfPct, bsmvPct: item.bsmvPct, komisyonBsmvPct: item.komisyonBsmvPct
    };
  }

  function getVadeliItem(sub) {
    const rates = getCached();
    const key = String(sub || 'tl').replace('vadeli-', '');
    const def = DEFAULT_RATES.vadeli[key] || DEFAULT_RATES.vadeli.tl;
    const item = deepMerge(def, rates.vadeli?.[key]);
    const rateNum = parseNum(item.rate, parseNum(def.rate, 41));
    const type = item.type === 'aylik' ? 'aylik' : 'yillik';

    if (key === 'tl') {
      const sObj = isPlainObject(item.stopaj) ? item.stopaj : DEFAULT_RATES.vadeli.tl.stopaj;
      const ay0_6Pct = parseNum(sObj.ay0_6, 17.5);
      const ay6_12Pct = parseNum(sObj.ay6_12, 15);
      const ay12UzeriPct = parseNum(sObj.ay12Uzeri, 10);
      return {
        key, rate: String(item.rate), rateNum, type,
        monthly: toMonthly(rateNum, type), annual: toAnnual(rateNum, type),
        stopaj: {
          ay0_6: ay0_6Pct / 100, ay6_12: ay6_12Pct / 100, ay12Uzeri: ay12UzeriPct / 100,
          ay0_6Pct, ay6_12Pct, ay12UzeriPct
        }
      };
    }

    const stopajPct = parseNum(item.stopaj, parseNum(def.stopaj, 25));
    return {
      key, rate: String(item.rate), rateNum, type,
      monthly: toMonthly(rateNum, type), annual: toAnnual(rateNum, type),
      stopajPct, stopaj: stopajPct / 100
    };
  }

  function getVadeliStopaj(sub, days) {
    const item = getVadeliItem(sub);
    if (item.key === 'tl') {
      const g = parseNum(days, 32);
      const pct = g < 180 ? item.stopaj.ay0_6Pct : (g < 365 ? item.stopaj.ay6_12Pct : item.stopaj.ay12UzeriPct);
      return { rate: pct / 100, pct, tiers: item.stopaj };
    }
    return { rate: item.stopaj, pct: item.stopajPct, tiers: null };
  }

  function getVanalizConfig() {
    const rates = getCached();
    const ihtiyac = getBireyselItem('ihtiyac');
    const tl = getVadeliItem('tl');
    const beklenenEnflasyon = parseNum(rates.vanaliz?.beklenenEnflasyon, 50);
    return {
      kkdf: ihtiyac.kkdf, bsmv: ihtiyac.bsmv, kkdfPct: ihtiyac.kkdfPct, bsmvPct: ihtiyac.bsmvPct,
      vergiCarpani: 1 + ihtiyac.kkdf + ihtiyac.bsmv,
      birlestirmeAylik: ihtiyac.monthly, birlestirmeYillik: ihtiyac.annual,
      birlestirmeType: ihtiyac.type, birlestirmeRaw: ihtiyac.rateNum,
      mevduatYillik: tl.annual, mevduatAylik: tl.monthly,
      mevduatType: tl.type, mevduatRaw: tl.rateNum,
      stopaj: tl.stopaj, beklenenEnflasyon
    };
  }

  function formatTaxSummary(kkdfPct, bsmvPct) {
    const parts = [];
    if (kkdfPct > 0) parts.push('KKDF %' + formatPct(kkdfPct));
    if (bsmvPct > 0) parts.push('BSMV %' + formatPct(bsmvPct));
    return parts.length > 0 ? parts.join(' + ') : 'Muaf';
  }

  global.VHESAP_DEFAULT_RATES = clone(DEFAULT_RATES);
  global.VhesapRates = {
    DRAFT_KEY, LEGACY_DRAFT_KEY, ADMIN_CONFIG_KEY, FIRESTORE_RATES_URL,
    DEFAULT_RATES: clone(DEFAULT_RATES),
    deepMerge, parseNum, formatPct, formatInput, toMonthly, toAnnual,
    load, saveDraft, clearDraft, onUpdate, getCached, fetchFirestoreRates,
    getBireyselItem, getBireyselTaxes, getTicariItem, getTicariTaxes,
    getVadeliItem, getVadeliStopaj, getVanalizConfig, formatTaxSummary
  };
})(window);
