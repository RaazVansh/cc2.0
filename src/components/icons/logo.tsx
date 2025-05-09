import type { SVGProps } from 'react';

export function CurrencyCompanionLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 290 50" // Adjusted viewBox width for "Currency Companion CC"
      width="180" // Adjusted width for "Currency Companion CC"
      height="30"
      aria-label="Currency Companion CC Logo" // Updated aria-label
      {...props}
    >
      <rect width="290" height="50" fill="transparent" /> {/* Adjusted rect width */}
      <text
        x="10"
        y="35"
        fontFamily="var(--font-geist-sans, Arial, sans-serif)"
        fontSize="28" 
        fontWeight="bold"
        fill="hsl(var(--accent))"
      >
        Currency Companion CC
      </text>
    </svg>
  );
}
