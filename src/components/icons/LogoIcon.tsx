import type { SVGProps } from 'react';

const LogoIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    fill="none"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {/* The 'stroke' attribute will be inherited from the 'color' CSS property if not set directly, 
        or defaults if 'color' is not set. Here we use 'currentColor' to explicitly use the CSS color.
        When used as <LogoIcon className="text-sidebar-primary" />, currentColor becomes var(--sidebar-primary).
    */}
    <circle cx="50" cy="50" r="40" stroke="currentColor" />
    <path d="M30 50 Q40 35, 50 50 T70 50" stroke="currentColor" strokeWidth="4" opacity="0.8" />
    <path d="M35 60 Q40 50, 50 60 T65 60" stroke="currentColor" strokeWidth="3" opacity="0.6" />
    {/* The text fill is set to use --sidebar-foreground for light text on the potentially dark sidebar background */}
    <text x="50" y="58" textAnchor="middle" fontSize="20" fill="hsl(var(--sidebar-foreground))" className="font-headline" fontWeight="bold">
      EG
    </text>
  </svg>
);

export default LogoIcon;
