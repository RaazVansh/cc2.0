import type { SVGProps } from 'react';

export function CurrencyCompanionLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 50 50" // Square viewBox for "CC"
      width="30"        // Default display width, can be overridden
      height="30"       // Default display height, can be overridden
      aria-label="Currency Companion CC Logo"
      {...props} // className will be passed here for text color
    >
      <text
        x="50%"
        y="50%"
        fontFamily="var(--font-geist-sans, Arial, sans-serif)"
        fontSize="28" // Relative to viewBox units, making "CC" prominent
        fontWeight="bold"
        fill="currentColor" // Use currentColor to inherit from parent CSS
        textAnchor="middle"
        dominantBaseline="middle" // Helps with vertical centering
      >
        CC
      </text>
    </svg>
  );
}
