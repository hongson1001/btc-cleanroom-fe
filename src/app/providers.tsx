'use client';
import { ThemeProvider } from 'next-themes';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { I18nProvider } from '@/i18n/I18nProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      {/* MẶC ĐỊNH TÔNG SÁNG; toggle sang Tối, lưu localStorage (key 'sc_theme').
          attribute="class" → next-themes gắn .dark lên <html> khớp darkMode:'class'. */}
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        storageKey="sc_theme"
        disableTransitionOnChange
      >
        <I18nProvider>
          <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
          <Toaster richColors position="top-right" />
        </I18nProvider>
      </ThemeProvider>
    </Provider>
  );
}
