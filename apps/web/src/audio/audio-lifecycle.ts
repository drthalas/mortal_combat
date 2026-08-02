import type { AudioEngine } from './audio-engine.js';

interface LifecycleWindowTarget {
  addEventListener(type: 'pagehide' | 'beforeunload', listener: EventListener): void;
  removeEventListener(type: 'pagehide' | 'beforeunload', listener: EventListener): void;
}

interface LifecycleDocumentTarget {
  readonly visibilityState: DocumentVisibilityState;
  addEventListener(type: 'visibilitychange', listener: EventListener): void;
  removeEventListener(type: 'visibilitychange', listener: EventListener): void;
}

export function installAudioPageLifecycle(
  audioProvider: () => AudioEngine | undefined,
  windowTarget: LifecycleWindowTarget = window,
  documentTarget: LifecycleDocumentTarget = document,
): () => void {
  const pageHide: EventListener = () => {
    void audioProvider()?.dispose('pagehide');
  };
  const beforeUnload: EventListener = () => {
    void audioProvider()?.dispose('beforeunload');
  };
  const visibilityChange: EventListener = () => {
    if (documentTarget.visibilityState === 'hidden') {
      audioProvider()?.pauseAmbient('visibility-hidden');
    }
  };

  windowTarget.addEventListener('pagehide', pageHide);
  windowTarget.addEventListener('beforeunload', beforeUnload);
  documentTarget.addEventListener('visibilitychange', visibilityChange);

  return () => {
    windowTarget.removeEventListener('pagehide', pageHide);
    windowTarget.removeEventListener('beforeunload', beforeUnload);
    documentTarget.removeEventListener('visibilitychange', visibilityChange);
  };
}
