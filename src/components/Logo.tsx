import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  theme?: 'dark' | 'light';
}

export default function Logo({ size = 'md', showSubtitle = true, theme = 'light' }: LogoProps) {
  const dimensions = {
    sm: { icon: 'h-8 w-8', text: 'text-lg', sub: 'text-[9px]', gap: 'gap-1.5' },
    md: { icon: 'h-12 w-12', text: 'text-xl', sub: 'text-[11px]', gap: 'gap-2' },
    lg: { icon: 'h-20 w-20', text: 'text-2xl', sub: 'text-xs', gap: 'gap-3' },
    xl: { icon: 'h-32 w-32', text: 'text-3xl', sub: 'text-sm', gap: 'gap-4' },
  };

  const curr = dimensions[size];

  return (
    <div className={`flex flex-col items-center justify-center text-center ${curr.gap} select-none`}>
      {/* High-Fidelity Custom SVG Logo based on the project report screenshot */}
      <svg
        className={`${curr.icon} filter drop-shadow-sm`}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Circle (Blue Network) */}
        <circle cx="100" cy="90" r="60" stroke="#0052CC" strokeWidth="3" strokeDasharray="3 3" />
        <circle cx="100" cy="90" r="54" stroke="#0052CC" strokeWidth="4" />

        {/* Network Nodes (Dots representing Connected Life / Tech) */}
        <circle cx="140" cy="50" r="6" fill="#00A86B" />
        <line x1="140" y1="50" x2="115" y2="38" stroke="#00A86B" strokeWidth="2" />
        
        <circle cx="115" cy="38" r="5" fill="#00A86B" />
        <line x1="115" y1="38" x2="85" y2="38" stroke="#00A86B" strokeWidth="1.5" />
        
        <circle cx="150" cy="80" r="5" fill="#00A86B" />
        <line x1="140" y1="50" x2="150" y2="80" stroke="#00A86B" strokeWidth="1.5" />
        
        <circle cx="152" cy="110" r="4" fill="#00A86B" />
        <line x1="150" y1="80" x2="152" y2="110" stroke="#00A86B" strokeWidth="1.5" />

        {/* Medical Cross (Plus sign) */}
        {/* Left Side (Blue) */}
        <path
          d="M75 90 H88 V70 H100 V110 H88 V90 Z"
          fill="#0052CC"
        />
        {/* Right Side (Green) */}
        <path
          d="M100 70 H112 V90 H125 V110 H112 V90 Z"
          fill="#00A86B"
          transform="rotate(180 100 90)"
        />

        {/* Dynamic Heartbeat Pulse Line cutting across */}
        <path
          d="M65 90 H82 L86 75 L91 105 L95 85 L99 95 L103 90 H135"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hand Holding underneath (Blue curved glove) */}
        <path
          d="M50 140 C50 140 70 170 100 170 C130 170 150 140 150 140 C150 140 140 155 100 155 C60 155 50 140 50 140 Z"
          fill="#0B2545"
        />
        <path
          d="M40 135 C55 155 80 165 100 165 C120 165 145 155 160 135 C145 150 125 158 100 158 C75 158 55 150 40 135 Z"
          fill="#0052CC"
        />
      </svg>

      {/* Brand Typography */}
      <div className="flex flex-col items-center">
        <h1 className={`font-sans font-bold tracking-wider leading-none ${curr.text} ${theme === 'dark' ? 'text-white' : 'text-[#0B2545]'}`}>
          <span className="text-[#0052CC]">MediNova</span>{' '}
          <span className="text-[#00A86B]">Nexus</span>
        </h1>
        <div className={`font-semibold tracking-[0.25em] ${curr.sub} mt-0.5 ${theme === 'dark' ? 'text-blue-200' : 'text-slate-500'}`}>
          PVT. LTD.
        </div>
        {showSubtitle && (
          <div className="flex items-center gap-1.5 mt-1 text-[10px] sm:text-xs font-medium text-[#00A86B] tracking-wide">
            <span className="h-[1px] w-4 bg-slate-300"></span>
            <span>Smart Care, Connected Life</span>
            <span className="h-[1px] w-4 bg-slate-300"></span>
          </div>
        )}
      </div>
    </div>
  );
}
