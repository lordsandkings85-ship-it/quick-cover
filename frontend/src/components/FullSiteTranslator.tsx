import { useEffect } from 'react';
import { useUiStore } from '../lib/uiStore';

const GOOGLE_LANG_MAP: Record<string, string> = {
  HI: 'hi',
  MR: 'mr',
  BN: 'bn',
  TE: 'te',
  TA: 'ta',
  UR: 'ur',
  GU: 'gu',
  KN: 'kn',
  ML: 'ml',
  OR: 'or',
  PA: 'pa',
  MAI: 'mai',
  AS: 'as',
};

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CODE',
  'PRE',
  'SVG',
  'PATH',
  'TEXTAREA',
  'INPUT',
  'OPTION',
  'CANVAS',
]);

const SEP = ' ||| ';
const CACHE_PREFIX = 'quickcover.tx.v1.';
const MAX_CACHE_ENTRIES = 1200;

const originalTexts = new WeakMap<Text, string>();
const appliedTexts = new WeakMap<Text, string>();

const memoryCaches = new Map<string, Map<string, string>>();

function getLangCache(code: string): Map<string, string> {
  const existing = memoryCaches.get(code);
  if (existing) return existing;
  const map = new Map<string, string>();
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${code}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string') map.set(k, v);
      }
    }
  } catch {
    // ignore storage errors
  }
  memoryCaches.set(code, map);
  return map;
}

function saveLangCache(code: string, cache: Map<string, string>) {
  try {
    const entries = Array.from(cache.entries()).slice(-MAX_CACHE_ENTRIES);
    window.localStorage.setItem(
      `${CACHE_PREFIX}${code}`,
      JSON.stringify(Object.fromEntries(entries)),
    );
  } catch {
    // ignore quota errors
  }
}

/** Determine whether a DOM text node should be translated from English. */
export function shouldTranslateText(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 2) return false;
  // Must contain at least two Latin letters (avoids translating currency codes, single symbols, numbers)
  if (!/[a-zA-Z]{2}/.test(trimmed)) return false;
  // Skip URLs and emails
  if (/^https?:\/\//i.test(trimmed) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
  // Skip exact brand/code identifiers
  if (/^(QuickCover|IDV|NCB|GST|EMI|SIP|PPF|EPF|HRA|OTP|PAN|KYC|IRDAI|UPI|RTL|URL|API|PDF)$/i.test(trimmed)) {
    return false;
  }
  // Skip strings that already contain Indic / Arabic / Urdu script characters (already translated natively)
  if (/[\u0600-\u06FF\u0900-\u0D7F]/.test(trimmed)) return false;
  return true;
}

function isInsideSkippedElement(node: Node): boolean {
  let el: Element | null = node.parentElement;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (
      el.hasAttribute('data-no-translate') ||
      el.getAttribute('translate') === 'no' ||
      el.classList.contains('notranslate')
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function collectTextNodes(root: Node): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (isInsideSkippedElement(node)) return NodeFilter.FILTER_REJECT;
      const val = node.nodeValue ?? '';
      if (!val.trim()) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let current: Node | null;
  while ((current = walker.nextNode())) {
    nodes.push(current as Text);
  }
  return nodes;
}

function restoreEnglish(root: Node) {
  const nodes = collectTextNodes(root);
  for (const node of nodes) {
    const orig = originalTexts.get(node);
    if (orig !== undefined && node.nodeValue !== orig) {
      node.nodeValue = orig;
      appliedTexts.delete(node);
    }
  }
}

function preserveWhitespace(source: string, translated: string): string {
  const leading = source.match(/^\s*/)?.[0] ?? '';
  const trailing = source.match(/\s*$/)?.[0] ?? '';
  return `${leading}${translated.trim()}${trailing}`;
}

async function fetchTranslationsBatch(
  texts: string[],
  targetLang: string,
  signal: AbortSignal,
): Promise<string[]> {
  if (texts.length === 0) return [];
  const joined = texts.join(SEP);
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=` +
    encodeURIComponent(joined);
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as [Array<[string, string]>];
  const full = (data?.[0] ?? []).map((chunk) => chunk?.[0] ?? '').join('');
  const parts = full.split(/\s*\|\|\|\s*/);
  if (parts.length === texts.length) return parts;

  // Fallback to individual calls if the separator count drifted
  const out: string[] = [];
  for (const t of texts) {
    if (signal.aborted) break;
    const singleUrl =
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=` +
      encodeURIComponent(t);
    const r = await fetch(singleUrl, { signal });
    if (!r.ok) {
      out.push(t);
      continue;
    }
    const j = (await r.json()) as [Array<[string, string]>];
    out.push((j?.[0] ?? []).map((c) => c?.[0] ?? '').join('') || t);
  }
  return out;
}

/**
 * React-19-safe full-site translator.
 *
 * Updates `Text.nodeValue` directly instead of wrapping nodes in `<font>` tags
 * (unlike the Google Translate widget, which crashes React reconciliation).
 * Does zero work and zero network calls when English (`EN`) is active.
 */
export function FullSiteTranslator() {
  const languageCode = useUiStore((s) => s.languageCode);

  useEffect(() => {
    const code = languageCode.toUpperCase();
    const targetLang = GOOGLE_LANG_MAP[code];
    const root = document.getElementById('root');
    if (!root) return;

    if (code === 'EN' || !targetLang) {
      restoreEnglish(root);
      return;
    }

    const controller = new AbortController();
    const cache = getLangCache(code);
    let inFlight = false;
    let queued = false;
    let timer: number | null = null;

    const translatePage = async () => {
      if (controller.signal.aborted) return;
      if (inFlight) {
        queued = true;
        return;
      }
      inFlight = true;
      try {
        const nodes = collectTextNodes(root);
        const missingSet = new Set<string>();
        const targets: Array<{ node: Text; orig: string; key: string }> = [];

        for (const node of nodes) {
          const current = node.nodeValue ?? '';
          const lastApplied = appliedTexts.get(node);
          // Track fresh original if React replaced the text content
          let orig = originalTexts.get(node);
          if (orig === undefined || (lastApplied !== undefined && current !== lastApplied)) {
            orig = current;
            originalTexts.set(node, current);
            appliedTexts.delete(node);
          }

          if (!shouldTranslateText(orig)) continue;
          const key = orig.trim();
          const cached = cache.get(key);
          if (cached !== undefined) {
            const nextVal = preserveWhitespace(orig, cached);
            if (node.nodeValue !== nextVal) {
              node.nodeValue = nextVal;
              appliedTexts.set(node, nextVal);
            }
          } else {
            missingSet.add(key);
            targets.push({ node, orig, key });
          }
        }

        const missing = Array.from(missingSet);
        if (missing.length > 0) {
          // Batch by ~1,400 chars per request for fast, reliable responses
          const batches: string[][] = [];
          let batch: string[] = [];
          let batchLen = 0;
          for (const item of missing) {
            if (batch.length > 0 && (batchLen + item.length + SEP.length > 1400 || batch.length >= 25)) {
              batches.push(batch);
              batch = [];
              batchLen = 0;
            }
            batch.push(item);
            batchLen += item.length + SEP.length;
          }
          if (batch.length > 0) batches.push(batch);

          for (const b of batches) {
            if (controller.signal.aborted) break;
            try {
              const translated = await fetchTranslationsBatch(b, targetLang, controller.signal);
              for (let i = 0; i < b.length; i += 1) {
                const value = translated[i];
                if (value && value.trim()) cache.set(b[i], value.trim());
              }
            } catch {
              // Offline or rate-limited: keep already-translated native UI & cached phrases
            }
          }
          saveLangCache(code, cache);

          if (!controller.signal.aborted) {
            for (const { node, orig, key } of targets) {
              const translated = cache.get(key);
              if (!translated) continue;
              const nextVal = preserveWhitespace(orig, translated);
              if (node.isConnected && node.nodeValue !== nextVal) {
                node.nodeValue = nextVal;
                appliedTexts.set(node, nextVal);
              }
            }
          }
        }
      } finally {
        inFlight = false;
        if (queued && !controller.signal.aborted) {
          queued = false;
          schedule();
        }
      }
    };

    const schedule = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        void translatePage();
      }, 120);
    };

    // First restore originals when switching directly between two non-EN languages
    restoreEnglish(root);
    void translatePage();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList' && m.addedNodes.length > 0) {
          schedule();
          return;
        }
      }
    });
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      controller.abort();
      observer.disconnect();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [languageCode]);

  return null;
}
