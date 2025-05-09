import type { LucideIcon } from 'lucide-react';
import { Home, Star, Zap, MapPin, Calculator, Wallet, Settings, BarChart3 } from 'lucide-react';

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  label?: string;
  disabled?: boolean;
  external?: boolean;
};

export const siteConfig = {
  name: "SwiftConvert",
  description: "Modern currency conversion and financial tools.",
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
  ] satisfies NavItem[],
};
