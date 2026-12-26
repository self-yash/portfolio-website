import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface ProjectCaseStudy {
  id: string;
  index: string;
  category: string;
  title: string;
  summary: string;
  repoUrl?: string;
  repoLabel?: string;
  image?: string;
  imageAlt?: string;
  imageBg?: string;
  specs: Array<{ label: string; value: string }>;
  tags: string[];
  sections: Array<{ heading: string; body: string }>;
  highlights: string[];
}

interface ProjectCaseStudyModalProps {
  project: ProjectCaseStudy | null;
  hasPrev: boolean;
  hasNext: boolean;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export const ProjectCaseStudyModal: React.FC<ProjectCaseStudyModalProps> = ({
  project,
  hasPrev,
  hasNext,
  onClose,
  onNavigate,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [showHeaderTitle, setShowHeaderTitle] = useState(false);

  const handleNav = useCallback(
    (direction: 'prev' | 'next') => {
      if (direction === 'prev' && !hasPrev) return;
      if (direction === 'next' && !hasNext) return;
      onNavigate(direction);
    },
    [hasPrev, hasNext, onNavigate]
  );

  // Reset scroll position and header title visibility whenever switching projects
  useEffect(() => {
    setShowHeaderTitle(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [project?.id]);

  // Show the project name in the top ribbon ONLY after scrolling past the in-body heading
  const handleBodyScroll = useCallback(() => {
    const scroller = scrollContainerRef.current;
    const titleEl = titleRef.current;
    if (!scroller || !titleEl) {
      setShowHeaderTitle(false);
      return;
    }
    const scrollerRect = scroller.getBoundingClientRect();
    const titleRect = titleEl.getBoundingClientRect();
    setShowHeaderTitle(titleRect.bottom <= scrollerRect.top + 8);
  }, []);

  useEffect(() => {
    if (!project) return;

    const lenisInstance = (window as unknown as { __lenis?: { stop?: () => void; start?: () => void } }).__lenis;
    if (lenisInstance && typeof lenisInstance.stop === 'function') {
      lenisInstance.stop();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && hasNext) {
        onNavigate('next');
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onNavigate('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.paddingRight = prevBodyPaddingRight;

      if (lenisInstance && typeof lenisInstance.start === 'function') {
        lenisInstance.start();
      }
    };
  }, [Boolean(project), hasPrev, hasNext, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {project && (
        <div
          key="case-study-modal-root"
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-md"
          />

          {/* Static Modal Container (stays mounted while switching projects) */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
            }}
            exit={{
              opacity: 0,
              y: 18,
              scale: 0.96,
              transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
            }}
            className="relative z-10 w-full max-w-[1050px] max-h-[88dvh] bg-[#F7F7F8] text-black rounded-[24px] sm:rounded-[28px] border border-[#DCDCE2] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden"
            onWheel={(e) => e.stopPropagation()}
          >
            {/* Top Ribbon: Project index count always shown; project name appears once scrolled past it */}
            <div className="shrink-0 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 sm:py-5 border-b border-black/10 bg-[#F7F7F8]/95 backdrop-blur-sm">
              <div className="min-w-0 flex items-center gap-3 h-6 overflow-hidden">
                <span className="font-['Geist_Mono',monospace] text-[11.5px] sm:text-[12px] tracking-wider text-black/55 shrink-0 select-none">
                  {project.index}
                </span>
                <AnimatePresence mode="wait">
                  {showHeaderTitle && (
                    <motion.span
                      key={project.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="font-['Geist',sans-serif] font-medium text-[15px] sm:text-[16px] text-black tracking-tight truncate pl-3 border-l border-black/15"
                    >
                      {project.title}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNav('prev')}
                  disabled={!hasPrev}
                  aria-label="Previous project"
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                    hasPrev
                      ? 'bg-black/5 hover:bg-black/12 active:bg-black/25 text-black/70 hover:text-black cursor-pointer'
                      : 'bg-black/[0.03] text-black/25 cursor-not-allowed'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('next')}
                  disabled={!hasNext}
                  aria-label="Next project"
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                    hasNext
                      ? 'bg-black/5 hover:bg-black/12 active:bg-black/25 text-black/70 hover:text-black cursor-pointer'
                      : 'bg-black/[0.03] text-black/25 cursor-not-allowed'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/5 hover:bg-black/12 active:bg-black/25 flex items-center justify-center text-black/70 hover:text-black transition-colors cursor-pointer ml-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div
              ref={scrollContainerRef}
              onScroll={handleBodyScroll}
              className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 sm:py-8"
            >
              <div key={project.id} className="space-y-7">
                {/* Title Row */}
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div>
                    <h2
                      ref={titleRef}
                      id="case-study-title"
                      className="text-3xl sm:text-4xl md:text-[44px] font-['Cal_Sans',sans-serif] font-normal tracking-tight text-black leading-[1.05]"
                    >
                      {project.title}
                    </h2>
                    <p className="mt-3 font-['Geist',sans-serif] text-[14px] sm:text-[15px] leading-relaxed text-black/75 max-w-2xl">
                      {project.summary}
                    </p>
                  </div>

                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-['Geist_Mono',monospace] text-[12px] tracking-wide transition-colors w-fit focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2"
                    >
                      <span>{project.repoLabel || 'View Source'}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>

                {/* Preview Window (if image exists) */}
                {project.image && (
                  <div
                    className="w-full rounded-2xl border border-black/15 overflow-hidden"
                    style={{ backgroundColor: project.imageBg || '#0A1F6E' }}
                  >
                    <div className="bg-white px-3.5 py-2.5 flex items-center gap-1.5 border-b border-black/10">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                      <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                      <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                    </div>
                    <div className="relative w-full aspect-video overflow-hidden">
                      <img
                        src={project.image}
                        alt={project.imageAlt || project.title}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                )}

                {/* Specs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {project.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-[16px] bg-[#E7E7EC] border border-[#DCDBE2] px-4 py-3.5 flex flex-col gap-1"
                    >
                      <span className="font-['Geist_Mono',monospace] text-[10.5px] uppercase tracking-wider text-[#4F46E5]">
                        {spec.label}
                      </span>
                      <span className="font-['Geist',sans-serif] text-[13.5px] text-black leading-snug">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Narrative Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                  {project.sections.map((section) => (
                    <div
                      key={section.heading}
                      className="rounded-[18px] bg-[#FAFAFC] border border-[#E2E2E8] p-5"
                    >
                      <h3 className="font-['Geist_Mono',monospace] text-[11px] uppercase tracking-wider text-[#4F46E5] mb-2">
                        {section.heading}
                      </h3>
                      <p className="font-['Geist',sans-serif] text-[13.5px] sm:text-[14px] leading-relaxed text-[#2D2D2D]">
                        {section.body}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Highlights */}
                <div className="rounded-[18px] bg-[#FAFAFC] border border-[#E2E2E8] p-5">
                  <h3 className="font-['Geist_Mono',monospace] text-[11px] uppercase tracking-wider text-[#4F46E5] mb-3">
                    Key Highlights
                  </h3>
                  <ul className="space-y-2">
                    {project.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-['Geist',sans-serif] text-[13.5px] sm:text-[14px] text-[#2D2D2D] leading-relaxed"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] shrink-0 mt-[7px]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tech Stack Pills (non-selectable, matching Projects section hover style) */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3.5 py-1 rounded-full border border-black/25 text-[11.5px] font-['Geist_Mono',monospace] font-normal text-black/80 bg-transparent hover:bg-black/[2.5%] transition-colors cursor-default select-none"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Navigation (no bounce/indigo animation, darker grey on active press, non-cycling) */}
            <div className="shrink-0 flex items-center justify-between px-5 sm:px-8 py-3.5 border-t border-black/10 bg-[#F7F7F8]">
              <button
                type="button"
                onClick={() => handleNav('prev')}
                disabled={!hasPrev}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-['Geist_Mono',monospace] text-[12px] transition-colors select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                  hasPrev
                    ? 'text-black/70 hover:text-black hover:bg-black/10 active:bg-black/25 cursor-pointer'
                    : 'text-black/25 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="font-['Geist_Mono',monospace] text-[11px] text-black/45 hidden sm:inline select-none">
                Use ← → keys or Esc to close
              </span>
              <button
                type="button"
                onClick={() => handleNav('next')}
                disabled={!hasNext}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-['Geist_Mono',monospace] text-[12px] transition-colors select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                  hasNext
                    ? 'text-black/70 hover:text-black hover:bg-black/10 active:bg-black/25 cursor-pointer'
                    : 'text-black/25 cursor-not-allowed'
                }`}
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
