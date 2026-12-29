'use client';

import React, { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

const emptySubscribe = () => () => {};

const FRAME_IDS = [
  'ecosystem-mobile-frame',
  'mad-phone-frame',
  'ecosystem-pc-frame',
] as const;

export function getActivePhoneFrame(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  for (const id of FRAME_IDS) {
    const el = document.getElementById(id);
    if (el) return el;
  }
  return null;
}

interface PhoneFramePortalProps {
  children: (inFrame: boolean) => React.ReactNode;
}

/**
 * Mounts overlays inside the active 430px phone frame (or PC ecosystem frame)
 * so dialogs, sheets, and toasts never escape the frame on desktop viewports.
 */
export function PhoneFramePortal({ children }: PhoneFramePortalProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  if (!mounted) return null;

  const frameEl = getActivePhoneFrame();
  const content = children(Boolean(frameEl));
  return createPortal(content, frameEl || document.body);
}
