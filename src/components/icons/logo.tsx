import type { SVGProps } from 'react';

export function CurrencyCompanionLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 250 50" // Increased viewBox width for longer text
      width="160" // Increased width for better rendering of longer text
      height="30"
      aria-label="Currency Companion Logo"
      {...props}
    >
      <rect width="250" height="50" fill="transparent" />
      <text
        x="10"
        y="35"
        fontFamily="var(--font-geist-sans, Arial, sans-serif)"
        fontSize="28" // Slightly reduced font size to fit
        fontWeight="bold"
        fill="hsl(var(--accent))"
      >
        Currency Companion
      </text>
    </svg>
  );
}
