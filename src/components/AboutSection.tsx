import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { MorphIcon } from 'morphicons/react';
import { ArrowUpRight as ArrowUpRightData, Copy as CopyData } from 'lucide';
import ProjectsSection from './ProjectsSection';
import StackSection from './StackSection';
import FooterSection from './FooterSection';
import { ToolboxOverlay } from './ToolboxOverlay';
import CardSwap, { Card } from './CardSwap';
import fh6Img from '../assets/images/fh6.jpg';
import genshinImg from '../assets/images/GenshinImpact.jpg';
import valorantImg from '../assets/images/valorant.jpg';
import tlouImg from '../assets/images/tlou.jpg';

interface GameCard {
  id: string;
  title: string;
  tag: string;
  image: string;
  glow: string;
  borderColor: string;
  tagColor: string;
}

const gameCards: GameCard[] = [
  {
    id: 'forza',
    title: 'Forza Horizon 6',
    tag: 'RACING',
    image: fh6Img,
    glow: 'rgba(255, 255, 255, 0.4)',
    borderColor: '#FFFFFF',
    tagColor: '#FFFFFF',
  },
  {
    id: 'valorant',
    title: 'Valorant',
    tag: 'FPS',
    image: valorantImg,
    glow: 'rgba(255, 70, 85, 0.4)',
    borderColor: '#FF4655',
    tagColor: '#FF4655',
  },
  {
    id: 'genshin',
    title: 'Genshin Impact',
    tag: 'RPG',
    image: genshinImg,
    glow: 'rgba(245, 158, 11, 0.4)',
    borderColor: '#F59E0B',
    tagColor: '#F59E0B',
  },
  {
    id: 'tlou',
    title: 'The Last of Us',
    tag: 'ADVENTURE',
    image: tlouImg,
    glow: 'rgba(224, 122, 43, 0.4)',
    borderColor: '#E07A2B',
    tagColor: '#E07A2B',
  },
];

interface AboutSectionProps {
  isToolboxOpen?: boolean;
  setIsToolboxOpen?: (open: boolean) => void;
  onCaseStudyOpenChange?: (open: boolean) => void;
}

function getIstGreeting(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const rawHour = parseInt(parts.find((p) => p.type === 'hour')?.value ?? '12', 10);
    const hour = rawHour === 24 ? 0 : rawHour;
    const minute = parseInt(parts.find((p) => p.type === 'minute')?.value ?? '0', 10);
    const totalMinutes = hour * 60 + minute;

    if (totalMinutes < 210) return 'Happy Midnight!'; // 12:00 AM - 3:29 AM
    if (totalMinutes < 720) return 'Good Morning!'; // 3:30 AM - 11:59 AM
    if (totalMinutes < 1020) return 'Good Afternoon!'; // 12:00 PM - 4:59 PM
    return 'Good Evening!'; // 5:00 PM - 11:59 PM
  } catch {
    return 'Good Afternoon!';
  }
}

export default function AboutSection({
  isToolboxOpen: externalIsToolboxOpen,
  setIsToolboxOpen: externalSetIsToolboxOpen,
  onCaseStudyOpenChange,
}: AboutSectionProps = {}) {
  const [internalIsToolboxOpen, setInternalIsToolboxOpen] = useState(false);
  const isToolboxOpen = externalIsToolboxOpen !== undefined ? externalIsToolboxOpen : internalIsToolboxOpen;
  const setIsToolboxOpen = externalSetIsToolboxOpen || setInternalIsToolboxOpen;
  const [triggerRect, setTriggerRect] = useState<DOMRect | null>(null);
  const [isGamesHovered, setIsGamesHovered] = useState(false);
  const [greeting, setGreeting] = useState<string>(getIstGreeting);
  const [discordCopied, setDiscordCopied] = useState(false);
  const toolboxCardRef = useRef<HTMLDivElement>(null);
  const tickerRef = useRef<HTMLDivElement>(null);
  const discordTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setGreeting(getIstGreeting());
    const interval = window.setInterval(() => {
      setGreeting(getIstGreeting());
    }, 60000);
    return () => {
      window.clearInterval(interval);
      if (discordTimerRef.current) window.clearTimeout(discordTimerRef.current);
    };
  }, []);

  const handleCopyDiscord = async () => {
    const handle = '@festerrrr';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(handle);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = handle;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setDiscordCopied(true);
      if (discordTimerRef.current) window.clearTimeout(discordTimerRef.current);
      discordTimerRef.current = window.setTimeout(() => {
        setDiscordCopied(false);
      }, 2000);
    } catch {
      // ignore clipboard denial gracefully
    }
  };

  const handleOpenToolbox = () => {
    if (toolboxCardRef.current) {
      setTriggerRect(toolboxCardRef.current.getBoundingClientRect());
    }
    setIsToolboxOpen(true);
  };
  const { scrollYProgress } = useScroll({
    target: tickerRef,
    offset: ["start end", "end start"]
  });

  // Directly scrubbed on scroll (starts blank on the right, glides cleanly left across both sequences)
  const x = useTransform(scrollYProgress, [0, 1], ["100vw", "-340vw"]);

  return (
    <section id="about" className="relative w-full min-h-screen bg-[#E5E5E5] text-black pt-0 overflow-hidden selection:bg-blue-500/30">
      
      {/* Wrapper that cuts off the diagonal background and creates the full-width horizontal line */}
      <div className="relative w-full border-b border-[#757575]">
        {/* Subtle Diagonal Pattern Background */}
        <div 
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage: 'repeating-linear-gradient(55deg, transparent 0, transparent 4px, rgba(0, 0, 0, 0.13) 4px, rgba(0, 0, 0, 0.13) 5px)'
          }}
        />

        <div className="relative z-10 mx-6 sm:mx-10 md:mx-16 lg:mx-auto lg:max-w-[1050px] flex flex-col items-center border-x border-[#757575]">
        
        {/* Header Grid */}
        <div className="w-full flex flex-col items-center">
          {/* Proportional top spacing - moved down to give breathing room and clear navbar */}
          <div className="w-full h-[80px] sm:h-[90px] md:h-[105px] lg:h-[115px]"></div>
          
          {/* About row */}
          <div className="w-full py-[2px] md:py-[3px] flex justify-center border-y border-[#757575] bg-[#E1E1E2]">
            <span className="text-[#4F46E5] font-['Geist_Mono',monospace] text-base md:text-lg font-semibold tracking-wide leading-tight">
              About
            </span>
          </div>

          {/* Thin gap row */}
          <div className="w-full h-3 md:h-4 border-b border-[#757575] bg-[#E1E1E2]"></div>

          {/* Heading row */}
          <div className="w-full pt-2 pb-2.5 flex justify-center border-b border-[#757575] bg-[#E1E1E2]">
            <h2 
              className="text-2xl sm:text-3xl md:text-[34px] lg:text-[38px] font-['Geist',sans-serif] font-normal tracking-[-0.04em] text-center leading-[1.08] text-black m-0 p-0"
              style={{ letterSpacing: '-0.04em' }}
            >
              Here's what sets me apart<br />and makes me unique
            </h2>
          </div>
          
          {/* Box below heading with height of 55px and solid #E1E1E2 color */}
          <div className="w-full h-[55px] border-b border-[#757575] bg-[#E1E1E2]"></div>
        </div>

        {/* Background Box of color #E1E1E2 behind all bento cards - Side lines stop exactly at bottom card */}
        <div className="w-full bg-[#E1E1E2] border-b border-[#757575]">
          {/* Bento Grid - Flush with border on all 4 sides (sides, top, and bottom) with -mx-[1px] and -my-[1px] so strokes merge seamlessly without doubling or overlapping */}
          <div className="w-[calc(100%+2px)] -mx-[1px] -my-[1px] grid grid-cols-1 lg:grid-cols-2 gap-3">
            
            {/* Left Column */}
            <div className="flex flex-col gap-3">
              
              {/* Bio Card - Scaled proportional height: 190px with crisp #757575 border and 18px radius */}
              <div className="bg-[#F8F8F9] rounded-[18px] p-5 md:p-6 border border-[#757575] h-auto lg:h-[190px] flex flex-col justify-start">
                <h3 className="text-[16px] font-['Geist',sans-serif] font-medium text-black mb-3">
                  Learn more about me!
                </h3>
                <div className="font-['Geist',sans-serif] font-normal text-black/70 leading-relaxed max-w-sm text-[14px]">
                  {greeting}<br/>
                  I'm Yash Mehta, a final year student at<br/>
                  Sir Padampat Singhania University,<br/>
                  Udaipur
                </div>
              </div>

              {/* Games Card - Reduced length: 240px with crisp #757575 border and 18px radius */}
              <div 
                onMouseEnter={() => setIsGamesHovered(true)}
                onMouseLeave={() => setIsGamesHovered(false)}
                className="bg-[#F8F8F9] rounded-[18px] p-5 md:p-6 border border-[#757575] relative overflow-hidden h-auto min-h-[210px] lg:h-[240px] games-bento-card group cursor-pointer select-none"
              >
                <h3 className="text-[16px] font-['Geist',sans-serif] font-medium text-black mb-2 relative z-10">
                  My kind of games
                </h3>
                <p className="font-['Geist',sans-serif] font-normal text-black/70 leading-relaxed max-w-[150px] sm:max-w-[180px] text-[14px] relative z-10">
                  A collection of games I enjoy, replay, and occasionally get way too competitive about.
                </p>
                
                {/* 3D Stacked Game Cards using React Bits <CardSwap /> */}
                <div className="absolute right-0 sm:right-3 md:right-5 lg:right-6 top-1/2 -translate-y-1/2 w-[160px] sm:w-[190px] h-[220px] flex items-center justify-end pointer-events-auto">
                  <CardSwap
                    width={128}
                    height={172}
                    cardDistance={22}
                    verticalDistance={25}
                    delay={2800}
                    swapOnHoverOnly={true}
                    isHovered={isGamesHovered}
                    skewAmount={5}
                    easing="elastic"
                  >
                    {gameCards.map((card) => (
                      <Card 
                        key={card.id} 
                        borderColor={card.borderColor}
                        style={{
                          boxShadow: `0 8px 24px -4px ${card.glow}, 0 2px 8px rgba(0,0,0,0.2)`
                        }}
                        className="cursor-pointer select-none transition-shadow duration-300"
                      >
                        <img 
                          src={card.image} 
                          alt={card.title} 
                          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 p-2.5 sm:p-3 flex flex-col justify-end gap-0.5 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none">
                          <span 
                            style={{ color: card.tagColor }}
                            className="text-[8px] sm:text-[9px] font-bold tracking-wider font-['Geist_Mono',monospace] uppercase"
                          >
                            {card.tag}
                          </span>
                          <span className="text-[12px] sm:text-[13px] font-extrabold text-white leading-tight font-['Geist',sans-serif] truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
                            {card.title}
                          </span>
                        </div>
                      </Card>
                    ))}
                  </CardSwap>
                </div>
              </div>

            </div>

            {/* Right Column */}
            <div className="flex flex-col gap-3">
              
              {/* Toolbox Card - Reduced length: 240px with crisp #757575 border, 18px radius, more breathing space, expands into overlay */}
              <div 
                ref={toolboxCardRef}
                onClick={handleOpenToolbox}
                tabIndex={0}
                role="button"
                aria-label="Open Toolbox overlay"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenToolbox();
                  }
                }}
                className="bg-[#F8F8F9] rounded-[18px] p-5 md:p-6 border border-[#757575] flex flex-col items-center justify-center overflow-hidden relative h-auto min-h-[210px] lg:h-[240px] group cursor-pointer active:scale-[0.985] transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
              >
                <h3 className="text-[16px] font-['Geist',sans-serif] font-medium text-black mb-1.5 z-10 text-center">
                  Toolbox
                </h3>
                <p className="font-['Geist',sans-serif] font-normal text-black/70 text-center mb-5 z-10 text-[14px] max-w-md">
                  Check out my favourite tools and spots around the web
                </p>

                {/* Tools Row: precisely overflowing, center aligned, fading edges to 26% opacity */}
                <div className="flex items-center justify-center gap-3 sm:gap-4 w-full py-1 z-10 relative left-0 right-0">
                  
                  {/* 1. Premiere Pr - Outer Left (69% scale), exactly 26% opacity to fade out */}
                  <div 
                    className="shrink-0 w-[82px] h-[82px] sm:w-[88px] sm:h-[88px] rounded-[20px] p-[5px] flex items-center justify-center cursor-pointer opacity-[0.26] transition-all duration-500 group-hover:delay-150 group-hover:-translate-y-[7px] border-[1.4px] border-[#D6DADE] group-hover:border-[#818CF8]"
                    style={{
                      backgroundColor: '#F7F7F8',
                    }}
                  >
                    <div 
                      className="w-full h-full rounded-[16px] flex items-center justify-center"
                      style={{
                        backgroundColor: 'rgba(237, 238, 240, 0.85)',
                        border: '1.85px solid rgba(230, 231, 234, 0.5)',
                        boxShadow: 'inset 0px 3.7px 3.7px rgba(0, 0, 0, 0.18)',
                      }}
                    >
                      <img 
                        src="/images/premiere.svg" 
                        alt="Premiere Pro" 
                        className="w-7 h-7 sm:w-7.5 sm:h-7.5 object-contain rounded-[7px]"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {/* 2. Figma - Mid Left (77% scale) */}
                  <div 
                    className="shrink-0 w-[90px] h-[90px] sm:w-[96px] sm:h-[96px] rounded-[20px] p-[5px] flex items-center justify-center cursor-pointer transition-all duration-500 group-hover:delay-75 group-hover:-translate-y-[10px] border-[1.4px] border-[#D6DADE] group-hover:border-[#818CF8]"
                    style={{
                      backgroundColor: '#F7F7F8',
                    }}
                  >
                    <div 
                      className="w-full h-full rounded-[16px] flex items-center justify-center"
                      style={{
                        backgroundColor: 'rgba(237, 238, 240, 0.85)',
                        border: '1.85px solid rgba(230, 231, 234, 0.5)',
                        boxShadow: 'inset 0px 3.7px 3.7px rgba(0, 0, 0, 0.18)',
                      }}
                    >
                      <img 
                        src="/images/figma.svg" 
                        alt="Figma" 
                        className="w-8 h-8 sm:w-8.5 sm:h-8.5 object-contain rounded-[8px]"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {/* 3. VS Code - Center Hero size (100% scale) */}
                  <div 
                    className="shrink-0 w-[112px] h-[112px] sm:w-[120px] sm:h-[120px] rounded-[20px] p-[5px] sm:p-[6px] flex items-center justify-center cursor-pointer z-20 transition-all duration-500 group-hover:-translate-y-[12px] border-[1.4px] border-[#D6DADE] group-hover:border-[#818CF8]"
                    style={{
                      backgroundColor: '#F7F7F8',
                    }}
                  >
                    <div 
                      className="w-full h-full rounded-[16px] flex items-center justify-center"
                      style={{
                        backgroundColor: 'rgba(237, 238, 240, 0.85)',
                        border: '1.85px solid rgba(230, 231, 234, 0.5)',
                        boxShadow: 'inset 0px 3.7px 3.7px rgba(0, 0, 0, 0.18)',
                      }}
                    >
                      <img 
                        src="/images/vscode.svg" 
                        alt="VS Code" 
                        className="w-9 h-9 sm:w-10 sm:h-10 object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {/* 4. Postman - Mid Right (77% scale) */}
                  <div 
                    className="shrink-0 w-[90px] h-[90px] sm:w-[96px] sm:h-[96px] rounded-[20px] p-[5px] flex items-center justify-center cursor-pointer transition-all duration-500 group-hover:delay-75 group-hover:-translate-y-[10px] border-[1.4px] border-[#D6DADE] group-hover:border-[#818CF8]"
                    style={{
                      backgroundColor: '#F7F7F8',
                    }}
                  >
                    <div 
                      className="w-full h-full rounded-[16px] flex items-center justify-center"
                      style={{
                        backgroundColor: 'rgba(237, 238, 240, 0.85)',
                        border: '1.85px solid rgba(230, 231, 234, 0.5)',
                        boxShadow: 'inset 0px 3.7px 3.7px rgba(0, 0, 0, 0.18)',
                      }}
                    >
                      <img 
                        src="/images/postman.svg" 
                        alt="Postman" 
                        className="w-8 h-8 sm:w-8.5 sm:h-8.5 object-contain rounded-full"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {/* 5. Spotify - Outer Right (69% scale), exactly 26% opacity to fade out */}
                  <div 
                    className="shrink-0 w-[82px] h-[82px] sm:w-[88px] sm:h-[88px] rounded-[20px] p-[5px] flex items-center justify-center cursor-pointer opacity-[0.26] transition-all duration-500 group-hover:delay-150 group-hover:-translate-y-[7px] border-[1.4px] border-[#D6DADE] group-hover:border-[#818CF8]"
                    style={{
                      backgroundColor: '#F7F7F8',
                    }}
                  >
                    <div 
                      className="w-full h-full rounded-[16px] flex items-center justify-center"
                      style={{
                        backgroundColor: 'rgba(237, 238, 240, 0.85)',
                        border: '1.85px solid rgba(230, 231, 234, 0.5)',
                        boxShadow: 'inset 0px 3.7px 3.7px rgba(0, 0, 0, 0.18)',
                      }}
                    >
                      <img 
                        src="/images/spotify.svg" 
                        alt="Spotify" 
                        className="w-7 h-7 sm:w-7.5 sm:h-7.5 object-contain rounded-full"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                </div>

                {/* Hover Arrow */}
                <div className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-[#C7D2FE] flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 pointer-events-none">
                  <ArrowUpRight className="w-5 h-5 text-[#4F46E5]" strokeWidth={2.5} />
                </div>
              </div>

              {/* Marquee Card - Solid white #F8F8F9 background and crisp #757575 border, 18px radius; ONLY text fades on edges */}
              <div className="bg-[#F8F8F9] rounded-[18px] h-[62px] px-3 overflow-hidden border border-[#757575] flex items-center relative">
                <div 
                  className="w-full h-full flex items-center overflow-hidden"
                  style={{
                    maskImage: 'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
                  }}
                >
                  <div className="flex whitespace-nowrap animate-marquee w-fit font-['Geist',sans-serif] [animation-duration:55s] select-none">
                    <div className="flex items-center shrink-0">
                      {[...Array(8)].map((_, i) => (
                        <span key={i} className="inline-flex items-center text-sm sm:text-[15px] text-black">
                          <span className="font-[300]">PERSONAL</span>
                          <span className="font-semibold ml-1.5 mr-2">PORTFOLIO</span>
                          <span className="text-xs sm:text-sm select-none mr-2">✹</span>
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center shrink-0">
                      {[...Array(8)].map((_, i) => (
                        <span key={i} className="inline-flex items-center text-sm sm:text-[15px] text-black">
                          <span className="font-[300]">PERSONAL</span>
                          <span className="font-semibold ml-1.5 mr-2">PORTFOLIO</span>
                          <span className="text-xs sm:text-sm select-none mr-2">✹</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Socials Grid Card - Scaled proportional height: 116px with crisp #757575 border and 18px radius */}
              <div className="grid grid-cols-2 grid-rows-2 bg-[#F8F8F9] rounded-[18px] overflow-hidden border border-[#757575] h-[116px]">
                {/* Discord */}
                <button 
                  type="button"
                  onClick={handleCopyDiscord}
                  onMouseLeave={() => {
                    if (discordTimerRef.current) window.clearTimeout(discordTimerRef.current);
                    setDiscordCopied(false);
                  }}
                  aria-label="Copy Discord handle @festerrrr"
                  className="px-4 py-2 border-r border-b border-[#757575] hover:bg-white transition-colors group flex items-center justify-between cursor-pointer text-left bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F46E5]"
                >
                  <div className="flex flex-col justify-center gap-[6px]">
                    <span className="inline-flex items-center gap-1.5 text-[#5B5B5B] font-['Geist',sans-serif] font-normal text-[9px] tracking-[0.06em] leading-none h-[9px] overflow-hidden">
                      <span className="inline-grid items-center">
                        <span className="col-start-1 row-start-1 invisible select-none pointer-events-none" aria-hidden="true">
                          DISCORD
                        </span>
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={discordCopied ? 'copied' : 'discord'}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.16, ease: 'easeOut' }}
                            className={`col-start-1 row-start-1 whitespace-nowrap ${
                              discordCopied
                                ? 'flex w-full justify-between text-[#4F46E5] font-medium tracking-normal'
                                : 'inline-block'
                            }`}
                          >
                            {discordCopied
                              ? 'COPIED!'.split('').map((char, idx) => <span key={idx}>{char}</span>)
                              : 'DISCORD'}
                          </motion.span>
                        </AnimatePresence>
                      </span>
                      <svg 
                        viewBox="-1 -1 258 201" 
                        fill="#5B5B5B" 
                        className="w-[11px] h-[9px] shrink-0 self-center overflow-visible"
                      >
                        <path d="M216.856 16.597A208.5 208.5 0 0 0 164.042 0c-2.275 4.113-4.933 9.645-6.766 14.046q-29.538-4.442-58.533 0c-1.832-4.4-4.55-9.933-6.846-14.046a207.8 207.8 0 0 0-52.855 16.638C5.618 67.147-3.443 116.4 1.087 164.956c22.169 16.555 43.653 26.612 64.775 33.193A161 161 0 0 0 79.735 175.3a136.4 136.4 0 0 1-21.846-10.632a109 109 0 0 0 5.356-4.237c42.122 19.702 87.89 19.702 129.51 0a132 132 0 0 0 5.355 4.237a136 136 0 0 1-21.886 10.653c4.006 8.02 8.638 15.67 13.873 22.848c21.142-6.58 42.646-16.637 64.815-33.213c5.316-56.288-9.08-105.09-38.056-148.36M85.474 135.095c-12.645 0-23.015-11.805-23.015-26.18s10.149-26.2 23.015-26.2s23.236 11.804 23.015 26.2c.02 14.375-10.148 26.18-23.015 26.18m85.051 0c-12.645 0-23.014-11.805-23.014-26.18s10.148-26.2 23.014-26.2c12.867 0 23.236 11.804 23.015 26.2c0 14.375-10.148 26.18-23.015 26.18"/>
                      </svg>
                    </span>
                    <div className="font-['Geist',sans-serif] font-medium text-black text-xs sm:text-[13px] leading-none">
                      @festerrrr
                    </div>
                  </div>
                  <MorphIcon
                    icon={discordCopied ? CopyData : ArrowUpRightData}
                    size={20}
                    strokeWidth={1.4}
                    className={`shrink-0 ml-2 transition-all ${
                      discordCopied
                        ? 'text-[#4F46E5]'
                        : 'text-black group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                    }`}
                  />
                </button>

                {/* GitHub */}
                <a 
                  href="https://github.com/self-yash" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 border-b border-[#757575] hover:bg-white transition-colors group flex items-center justify-between"
                >
                  <div className="flex flex-col justify-center gap-[6px]">
                    <span className="inline-flex items-center gap-1.5 text-[#5B5B5B] font-['Geist',sans-serif] font-normal text-[9px] tracking-[0.06em] leading-none h-[9px]">
                      <span>GITHUB</span>
                      <svg 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="#5B5B5B" 
                        strokeWidth="2.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        className="w-[10px] h-[10px] shrink-0 self-center"
                      >
                        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77A5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.4 13.4 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                      </svg>
                    </span>
                    <div className="font-['Geist',sans-serif] font-medium text-black text-xs sm:text-[13px] leading-none">
                      @self-yash
                    </div>
                  </div>
                  <svg 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    className="w-5 h-5 text-black stroke-[1.4] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-2"
                  >
                    <path d="M7 17L17 7M17 7H9M17 7V15" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>

                {/* LinkedIn */}
                <a 
                  href="https://www.linkedin.com/in/yashhmehta/" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 border-r border-[#757575] hover:bg-white transition-colors group flex items-center justify-between"
                >
                  <div className="flex flex-col justify-center gap-[6px]">
                    <span className="inline-flex items-center gap-1.5 text-[#5B5B5B] font-['Geist',sans-serif] font-normal text-[9px] tracking-[0.06em] leading-none h-[9px]">
                      <span>LINKEDIN</span>
                      <svg 
                        viewBox="0 0 256 256" 
                        fill="#5B5B5B" 
                        className="w-[10px] h-[10px] shrink-0 self-center -translate-y-px"
                      >
                        <path d="M218.123 218.127h-37.931v-59.403c0-14.165-.253-32.4-19.728-32.4c-19.756 0-22.779 15.434-22.779 31.369v60.43h-37.93V95.967h36.413v16.694h.51a39.91 39.91 0 0 1 35.928-19.733c38.445 0 45.533 25.288 45.533 58.186zM56.955 79.27c-12.157.002-22.014-9.852-22.016-22.009s9.851-22.014 22.008-22.016c12.157-.003 22.014 9.851 22.016 22.008A22.013 22.013 0 0 1 56.955 79.27m18.966 138.858H37.95V95.967h37.97zM237.033.018H18.89C8.58-.098.125 8.161-.001 18.471v219.053c.122 10.315 8.576 18.582 18.89 18.474h218.144c10.336.128 18.823-8.139 18.966-18.474V18.454c-.147-10.33-8.635-18.588-18.966-18.453"/>
                      </svg>
                    </span>
                    <div className="font-['Geist',sans-serif] font-medium text-black text-xs sm:text-[13px] leading-none">
                      @yashhmehta
                    </div>
                  </div>
                  <svg 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    className="w-5 h-5 text-black stroke-[1.4] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-2"
                  >
                    <path d="M7 17L17 7M17 7H9M17 7V15" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>

                {/* Monkeytype */}
                <a 
                  href="https://monkeytype.com/profile/Festerrr" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 hover:bg-white transition-colors group flex items-center justify-between"
                >
                  <div className="flex flex-col justify-center gap-[6px]">
                    <span className="inline-flex items-center gap-1.5 text-[#5B5B5B] font-['Geist',sans-serif] font-normal text-[9px] tracking-[0.06em] leading-none h-[9px]">
                      <span>MONKEYTYPE</span>
                      <svg 
                        viewBox="0 0 24 24" 
                        fill="currentColor" 
                        className="w-[11px] h-[11px] text-[#5B5B5B] shrink-0 self-center"
                      >
                        <path d="M20 14.4a.8.8 0 1 1 0 1.6a.8.8 0 0 1 0-1.6m-11.2 0h4.8a.8.8 0 1 1 0 1.6H8.8a.8.8 0 1 1 0-1.6M7.2 9.6a.8.8 0 0 1 .8.8V12a.8.8 0 1 1-1.6 0v-1.6a.8.8 0 0 1 .8-.8m-3.999.759A2.4 2.4 0 0 1 7.2 8.612a2.4 2.4 0 0 1 4 1.788V12a.8.8 0 1 1-1.6 0v-1.6a.8.8 0 1 0-1.6 0V12a.8.8 0 1 1-1.6 0v-1.6a.8.8 0 1 0-1.6 0V12a.8.8 0 1 1-1.6 0v-1.6zM17.6 12.8v2.4a.8.8 0 1 1-1.6 0v-2.4h-2.306c-.493 0-.894-.358-.894-.8s.401-.8.894-.8h6.212c.493 0 .894.358.894.8s-.401.8-.894.8zM16.8 8H20a.8.8 0 1 1 0 1.6h-3.2a.8.8 0 1 1 0-1.6M4 14.4h1.6a.8.8 0 1 1 0 1.6H4a.8.8 0 1 1 0-1.6M13.2 8h.4a.8.8 0 1 1 0 1.6h-.4a.8.8 0 1 1 0-1.6M1.6 14.4H0V8.8c0-2.208 1.792-4 4-4h16c2.208 0 4 1.792 4 4v6.4c0 2.208-1.792 4-4 4H4c-2.208 0-4-1.792-4-4v-1.6h1.6v1.6A2.4 2.4 0 0 0 4 17.6h16a2.4 2.4 0 0 0 2.4-2.4V8.8A2.4 2.4 0 0 0 20 6.4H4a2.4 2.4 0 0 0-2.4 2.4z"/>
                      </svg>
                    </span>
                    <div className="font-['Geist',sans-serif] font-medium text-black text-xs sm:text-[13px] leading-none">
                      @Festerrr
                    </div>
                  </div>
                  <svg 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    className="w-5 h-5 text-black stroke-[1.4] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-2"
                  >
                    <path d="M7 17L17 7M17 7H9M17 7V15" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>

            </div>
          </div>
        </div>

        {/* Extension of side lines */}
        <div className="w-full h-[28px] sm:h-[36px] md:h-[44px] bg-transparent"></div>
      </div>
      
    </div>
      
      {/* Huge Bottom Text (Scrubbed on scroll, starts blank, single filled sequence then stroked sequence, non-looping) */}
      <div 
        ref={tickerRef} 
        className="relative w-full overflow-hidden whitespace-nowrap py-7 sm:py-9 md:py-12 flex items-center justify-start select-none pointer-events-none"
      >
        <motion.div 
          style={{ x }}
          className="flex whitespace-nowrap text-[12vw] font-['Space_Grotesk',sans-serif] font-medium tracking-tight leading-none will-change-transform"
        >
          {/* 1. Filled Sequence */}
          <span className="shrink-0 text-black/90">BUILT • SHIPPED • BROKEN • FIXED •&nbsp;</span>
          {/* 2. Stroked Sequence */}
          <span 
            className="shrink-0"
            style={{
              WebkitTextStroke: '3px #757575',
              WebkitTextFillColor: 'transparent',
              color: 'transparent',
              paintOrder: 'stroke fill'
            }}
          >
            BUILT • SHIPPED • BROKEN • FIXED
          </span>
        </motion.div>
      </div>

      {/* Projects Section */}
      <ProjectsSection onCaseStudyOpenChange={onCaseStudyOpenChange} />

      {/* Stack Section */}
      <StackSection />

      {/* Footer Section */}
      <FooterSection />

      {/* Toolbox Overlay Modal */}
      <ToolboxOverlay 
        isOpen={isToolboxOpen} 
        onClose={() => setIsToolboxOpen(false)} 
        triggerRect={triggerRect}
      />
    </section>
  );
}
