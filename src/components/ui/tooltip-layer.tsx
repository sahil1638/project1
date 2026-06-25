'use client';

import { useEffect, useState } from 'react';

type TooltipState = {
  text: string;
  x: number;
  y: number;
  placement: 'bottom' | 'right';
};

const TOOLTIP_SELECTOR = '[data-tooltip]';

function getTooltipText(element: Element) {
  const dataTooltip = element.getAttribute('data-tooltip')?.trim();
  return dataTooltip || '';
}

function getPlacement(element: Element): TooltipState['placement'] {
  return element.closest('aside') ? 'right' : 'bottom';
}

function getPosition(element: Element) {
  const rect = element.getBoundingClientRect();
  const placement = getPlacement(element);

  if (placement === 'right') {
    return {
      x: rect.right + 10,
      y: rect.top + rect.height / 2,
      placement,
    };
  }

  return {
    x: rect.left + rect.width / 2,
    y: rect.bottom + 8,
    placement,
  };
}

export function TooltipLayer() {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  useEffect(() => {
    let activeElement: Element | null = null;

    const showTooltip = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;

      const element = target.closest(TOOLTIP_SELECTOR);
      if (!element) return;

      const text = getTooltipText(element);
      if (!text) return;

      activeElement = element;
      setTooltip({ text, ...getPosition(element) });
    };

    const moveTooltip = () => {
      if (!activeElement) return;
      const text = getTooltipText(activeElement);
      if (!text) return;
      setTooltip({ text, ...getPosition(activeElement) });
    };

    const hideTooltip = () => {
      activeElement = null;
      setTooltip(null);
    };

    const handlePointerOver = (event: PointerEvent) => showTooltip(event.target);
    const handleFocusIn = (event: FocusEvent) => showTooltip(event.target);

    document.addEventListener('pointerover', handlePointerOver);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('pointerout', hideTooltip);
    document.addEventListener('focusout', hideTooltip);
    document.addEventListener('scroll', hideTooltip, true);
    document.addEventListener('click', hideTooltip);
    window.addEventListener('resize', moveTooltip);

    return () => {
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('pointerout', hideTooltip);
      document.removeEventListener('focusout', hideTooltip);
      document.removeEventListener('scroll', hideTooltip, true);
      document.removeEventListener('click', hideTooltip);
      window.removeEventListener('resize', moveTooltip);
      hideTooltip();
    };
  }, []);

  if (!tooltip) return null;

  return (
    <div
      className={
        tooltip.placement === 'right'
          ? 'fixed z-[10000] -translate-y-1/2 rounded-md bg-slate-950 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-lg pointer-events-none'
          : 'fixed z-[10000] -translate-x-1/2 rounded-md bg-slate-950 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-lg pointer-events-none'
      }
      style={{ left: tooltip.x, top: tooltip.y }}
      role="tooltip"
    >
      {tooltip.text}
    </div>
  );
}
