import { useEffect, useRef } from 'react';

interface HoverCursorProps {
  disabled?: boolean;
}

/**
 * Hardware-accelerated floating flat indigo circle cursor for interactive zones
 * tagged with `data-cursor-label` (e.g., "GitHub").
 */
export default function HoverCursor({ disabled = false }: HoverCursorProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const disabledRef = useRef(disabled);
  const activeTargetRef = useRef<HTMLElement | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  disabledRef.current = disabled;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const circle = circleRef.current;
    const labelEl = labelRef.current;
    if (!wrapper || !circle || !labelEl) return;

    let currentLabel = '';
    // Start false so the initial hideCursor() on mount/disable ALWAYS resets the DOM,
    // while subsequent idle mousemoves skip redundant style mutations completely.
    let isKnownHidden = false;
    let lastCheckedTarget: EventTarget | null = null;
    let lastZone: HTMLElement | null = null;

    const applyLabel = (rawLabel: string) => {
      const upperLabel = rawLabel.toUpperCase();
      if (upperLabel === currentLabel) return;
      currentLabel = upperLabel;
      labelEl.textContent = upperLabel;

      const size = upperLabel.length >= 8 ? 92 : upperLabel.length >= 6 ? 72 : 64;
      circle.style.width = `${size}px`;
      circle.style.height = `${size}px`;
      circle.style.marginLeft = `${-size / 2}px`;
      circle.style.marginTop = `${-size / 2}px`;
    };

    const hideCursor = (force = false) => {
      if (!force && isKnownHidden) return;
      isKnownHidden = true;
      activeTargetRef.current = null;
      lastZone = null;
      circle.style.opacity = '0';
      circle.style.transform = 'scale(0.35)';
    };

    const updateFromPoint = (
      clientX: number,
      clientY: number,
      eventTarget?: EventTarget | null,
      forceLookup = false
    ) => {
      if (disabledRef.current || window.innerWidth < 768) {
        hideCursor();
        return;
      }

      let zone: HTMLElement | null = lastZone;
      if (forceLookup || eventTarget !== lastCheckedTarget) {
        lastCheckedTarget = eventTarget ?? null;
        const el =
          (eventTarget instanceof Element
            ? eventTarget
            : document.elementFromPoint(clientX, clientY)) as Element | null;
        zone = (el?.closest('[data-cursor-label]') as HTMLElement | null) ?? null;
        lastZone = zone;
      }

      if (!zone) {
        hideCursor();
        return;
      }

      const nextLabel = zone.getAttribute('data-cursor-label') || '';
      if (!nextLabel) {
        hideCursor();
        return;
      }

      // Only update GPU transform when the circle is actually visible/active
      wrapper.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;

      activeTargetRef.current = zone;
      applyLabel(nextLabel);

      if (isKnownHidden) {
        isKnownHidden = false;
        circle.style.opacity = '1';
        circle.style.transform = 'scale(1)';
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      updateFromPoint(e.clientX, e.clientY, e.target);
    };

    const handleScroll = () => {
      if (!lastPointerRef.current) return;
      updateFromPoint(lastPointerRef.current.x, lastPointerRef.current.y, null, true);
    };

    const handleCursorUpdateEvent = (e: Event) => {
      if (disabledRef.current) {
        hideCursor(true);
        return;
      }
      const custom = e as CustomEvent<{ label?: string }>;
      if (custom.detail?.label && activeTargetRef.current) {
        applyLabel(custom.detail.label);
        isKnownHidden = false;
        circle.style.opacity = '1';
        circle.style.transform = 'scale(1)';
      } else if (lastPointerRef.current) {
        updateFromPoint(lastPointerRef.current.x, lastPointerRef.current.y, null, true);
      }
    };

    const handleForceHide = () => {
      hideCursor(true);
    };

    // Always force DOM reset when effect mounts with disabled=true
    if (disabled) {
      hideCursor(true);
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('blur', handleForceHide);
    window.addEventListener('custom-cursor-label-update', handleCursorUpdateEvent);
    window.addEventListener('custom-cursor-hide', handleForceHide);
    document.addEventListener('mouseleave', handleForceHide);
    document.addEventListener('visibilitychange', handleForceHide);

    return () => {
      hideCursor(true);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('blur', handleForceHide);
      window.removeEventListener('custom-cursor-label-update', handleCursorUpdateEvent);
      window.removeEventListener('custom-cursor-hide', handleForceHide);
      document.removeEventListener('mouseleave', handleForceHide);
      document.removeEventListener('visibilitychange', handleForceHide);
    };
  }, [disabled]);

  return (
    <div
      ref={wrapperRef}
      className="hidden md:block fixed top-0 left-0 z-[99990] pointer-events-none"
      style={{
        transform: 'translate3d(-200px, -200px, 0)',
        willChange: 'transform',
      }}
    >
      <div
        ref={circleRef}
        className="flex items-center justify-center rounded-full bg-[#4F46E5] text-white text-center select-none"
        style={{
          width: '64px',
          height: '64px',
          marginLeft: '-32px',
          marginTop: '-32px',
          opacity: 0,
          transform: 'scale(0.35)',
          transition:
            'opacity 0.16s ease-out, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), width 0.22s cubic-bezier(0.16, 1, 0.3, 1), height 0.22s cubic-bezier(0.16, 1, 0.3, 1), margin 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <span className="inline-flex items-center justify-center gap-1 whitespace-nowrap font-['Space_Grotesk',sans-serif] font-light text-[10px] tracking-[0.08em] uppercase leading-none text-white">
          <span ref={labelRef} />
          <svg
            className="w-[10px] h-[10px] shrink-0"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="3.5" y1="12.5" x2="12.5" y2="3.5" />
            <polyline points="5.5 3.5 12.5 3.5 12.5 10.5" />
          </svg>
        </span>
      </div>
    </div>
  );
}
