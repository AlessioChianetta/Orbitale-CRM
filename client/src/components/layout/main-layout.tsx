import { ReactNode } from "react";
import { useLocation } from "wouter";
import Sidebar from "./sidebar";
import { SidebarProvider, useSidebar } from "@/contexts/sidebar-context";

interface MainLayoutProps {
  children: ReactNode;
}

function LayoutContent({ children }: MainLayoutProps) {
  const [location] = useLocation();
  const { isCollapsed } = useSidebar();
  const isCRMPage = location === '/crm';

  // For CRM page, don't show the main sidebar as it has its own
  if (isCRMPage) {
    return (
      <div className="h-screen bg-background">
        {children}
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className={`flex-1 overflow-auto transition-all duration-300 ${
        isCollapsed ? 'ml-16' : 'ml-64'
      }`}>
        {children}
      </main>
    </div>
  );
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <SidebarProvider>
      <LayoutContent>{children}</LayoutContent>
    </SidebarProvider>
  );
}