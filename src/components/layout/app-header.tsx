'use client';

import Link from 'next/link';
// import { CurrencyCompanionLogo } from '@/components/icons/logo'; // Corrected logo name if used here
import { Button } from '@/components/ui/button';
import { PanelLeftOpen, Mic } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import { VoiceAssistantTool } from '@/components/ai/voice-assistant-tool';

export function AppHeader() {
  const { toggleSidebar, isMobile } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 shadow-sm">
      {isMobile && (
        <Button variant="outline" size="icon" onClick={toggleSidebar} className="shrink-0">
          <PanelLeftOpen className="h-5 w-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      )}
      {!isMobile && (
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold md:text-base" prefetch={false}>
           {/* Placeholder for logo or app name if sidebar is collapsed and no logo in header */}
        </Link>
      )}
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <div className="ml-auto flex-1 sm:flex-initial">
          {/* Future search bar or other header elements can go here */}
        </div>
         <VoiceAssistantTool />
      </div>
    </header>
  );
}
