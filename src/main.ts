import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { initMobileApi } from './mobile_api';

declare global {
  interface Window {
    __PC_QR__?: {
      startScan: (elementId: string, onSuccess: (raw: string) => void, onError?: (err: string) => void) => Promise<void>;
      stopScan: () => Promise<void>;
    };
  }
}

initMobileApi();

let activeScanner: Html5Qrcode | null = null;

window.__PC_QR__ = {
  startScan: async (elementId: string, onSuccess: (raw: string) => void, onError?: (err: string) => void) => {
    await window.__PC_QR__?.stopScan();
    try {
      if (window.__PC_NATIVE__?.ensureCameraPermission) {
        await window.__PC_NATIVE__.ensureCameraPermission();
      }
      const scanner = new Html5Qrcode(elementId, {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.DATA_MATRIX,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
        ],
        verbose: false,
      });
      activeScanner = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 12, qrbox: { width: 240, height: 180 } },
        (decodedText) => {
          const raw = String(decodedText || '').trim();
          if (raw) onSuccess(raw);
        },
        () => {},
      );
    } catch (err: any) {
      if (onError) onError(err?.message || 'Camera unavailable');
    }
  },
  stopScan: async () => {
    if (!activeScanner) return;
    const sc = activeScanner;
    activeScanner = null;
    try {
      await sc.stop();
    } catch {}
    try {
      sc.clear();
    } catch {}
  },
};

function mountAiStudioPreviewDownload() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const isDevServer = Boolean((import.meta as any).env?.DEV);
  const cap = (window as any).Capacitor;
  const isCapacitorNative = Boolean(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  if (!isDevServer || isCapacitorNative) return;
  if (document.getElementById('aistudio-dl-wrap')) return;

  const wrap = document.createElement('div');
  wrap.id = 'aistudio-dl-wrap';
  wrap.style.cssText = 'position:fixed;bottom:74px;right:14px;z-index:2147483647;display:flex;align-items:center;gap:6px;background:#0f172a;color:#fff;padding:6px 10px;border-radius:999px;box-shadow:0 8px 24px rgba(15,23,42,.35);border:1px solid rgba(255,255,255,.18);font-family:system-ui,-apple-system,sans-serif;font-size:12px;';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = '⬇️ Download Updated Project (.zip)';
  btn.style.cssText = 'background:#059669;color:#fff;border:none;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;margin:0;min-height:auto;line-height:1.2;';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.title = 'Hide';
  closeBtn.style.cssText = 'background:transparent;color:#94a3b8;border:none;padding:2px 6px;font-size:13px;font-weight:700;cursor:pointer;margin:0;min-height:auto;line-height:1;';
  closeBtn.onclick = () => wrap.remove();

  btn.onclick = async () => {
    const orig = '⬇️ Download Updated Project (.zip)';
    btn.disabled = true;
    btn.textContent = '⏳ Preparing ZIP...';
    try {
      const resp = await fetch('./downloads/pharmacare-pro-android-project.zip?t=' + Date.now(), {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pharmacare-pro-android-project.zip';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 4000);
      btn.textContent = '✅ ZIP Downloaded!';
      setTimeout(() => {
        btn.disabled = false;
        btn.textContent = orig;
      }, 2500);
    } catch {
      btn.disabled = false;
      btn.textContent = orig;
      const a = document.createElement('a');
      a.href = './downloads/pharmacare-pro-android-project.zip';
      a.download = 'pharmacare-pro-android-project.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  wrap.appendChild(btn);
  wrap.appendChild(closeBtn);
  document.body.appendChild(wrap);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountAiStudioPreviewDownload, { once: true });
} else {
  mountAiStudioPreviewDownload();
}


