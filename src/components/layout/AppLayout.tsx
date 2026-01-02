import { ReactNode } from 'react';
import { AppSidebar, MobileHeader } from './AppSidebar';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <MobileHeader />
      <AppSidebar />
      <main className="min-h-screen pt-14 lg:ml-64 lg:pt-0">
        <div className="p-4 md:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
