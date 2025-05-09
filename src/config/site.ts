import type { LucideIcon } from 'lucide-react';
import { Home, Star, Zap, MapPin, Calculator, Wallet, BellRing } from 'lucide-react'; // Added BellRing

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  label?: string;
  disabled?: boolean;
  external?: boolean;
};

export const siteConfig = {
  name: "Currency Companion CC",
  description: "Your Smart Assistant for Real-Time Currency Conversion & Insights",
  mainNav: [
    {
      title: "Convert",
      href: "/",
      icon: Home,
    },
    {
      title: "Favorites",
      href: "/favorites",
      icon: Star,
    },
    {
      title: "Rate Prediction",
      href: "/rate-prediction",
      icon: Zap, // Representing AI prediction
    },
    {
      title: "Geo Suggestions",
      href: "/geo-suggestions",
      icon: MapPin,
    },
    {
      title: "Calculator",
      href: "/calculator",
      icon: Calculator,
    },
    {
        title: "Personal Finance",
        href: "/personal-finance",
        icon: Wallet,
    },
    {
      title: "Rate Alerts", // New Nav Item
      href: "/rate-alerts",
      icon: BellRing,
    },
  ] satisfies NavItem[],
};
