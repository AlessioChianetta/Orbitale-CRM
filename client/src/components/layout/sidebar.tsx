import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  Edit, 
  Target, 
  TrendingUp, 
  Crosshair, 
  FileDown,
  Gauge,
  Users,
  Filter,
  ChevronLeft,
  ChevronRight,
  Bell,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/contexts/sidebar-context";
import { useAuth } from "@/hooks/useAuth";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Gauge },
  { name: "CRM Leads", href: "/crm", icon: Users },
  { name: "Opportunità", href: "/opportunities", icon: Target },
  { name: "Follow-up", href: "/follow-up", icon: Bell },
  { name: "Inserimento Giornaliero", href: "/daily-input", icon: Edit },
  { name: "Obiettivi Giornalieri", href: "/goals", icon: Target },
  { name: "Proiezioni Finanziarie", href: "/projections", icon: TrendingUp },
  { name: "Pianificazione Obiettivi", href: "/planning", icon: Crosshair },
  { name: "Report", href: "/reports", icon: FileDown },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { isCollapsed, toggleSidebar } = useSidebar();
  const { logout, user } = useAuth();

  return (
    <aside className={cn(
      "bg-surface shadow-lg border-r border-border fixed h-full transition-all duration-300 ease-in-out",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <div className={cn(
        "border-b border-border flex items-center justify-between",
        isCollapsed ? "p-3" : "p-6"
      )}>
        {!isCollapsed && (
          <h1 className="text-xl font-semibold text-primary flex items-center">
            <BarChart3 className="mr-2 h-6 w-6" />
            SalesTracker Pro
          </h1>
        )}
        {isCollapsed && (
          <div className="flex items-center justify-center w-full">
            <BarChart3 className="h-6 w-6 text-primary" />
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className="ml-auto text-gray-500 hover:text-gray-700 p-1 h-8 w-8"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      <nav className="mt-6">
        <ul className={cn("space-y-2", isCollapsed ? "px-2" : "px-4")}>
          {navigation.map((item) => {
            const isActive = location === item.href || (location === "/" && item.href === "/dashboard");
            return (
              <li key={item.name}>
                <Link 
                  href={item.href} 
                  className={cn(
                    "flex items-center rounded-lg transition-colors font-medium group relative",
                    isCollapsed ? "justify-center p-3" : "px-4 py-3",
                    isActive
                      ? "text-primary bg-blue-50 border border-blue-200"
                      : "text-gray-700 hover:text-primary hover:bg-gray-50"
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <item.icon className={cn(
                    "h-5 w-5",
                    isCollapsed ? "" : "mr-3"
                  )} />
                  {!isCollapsed && item.name}

                  {/* Tooltip for collapsed state */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                      {item.name}
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
          {/* Reminder Link */}
          <li>
            <Link 
              href="/reminders" 
              className={cn(
                "flex items-center rounded-lg transition-colors font-medium group relative",
                isCollapsed ? "justify-center p-3" : "px-4 py-3",
                location === "/reminders"
                  ? "text-primary bg-blue-50 border border-blue-200"
                  : "text-gray-700 hover:text-primary hover:bg-gray-50"
              )}
              title={isCollapsed ? "Reminder" : undefined}
            >
              <Bell className={cn(
                "h-5 w-5",
                isCollapsed ? "" : "mr-3"
              )} />
              {!isCollapsed && "Reminder"}

              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                  Reminder
                </div>
              )}
            </Link>
          </li>
        </ul>
      </nav>

      {/* Logout section at bottom */}
      <div className={cn(
        "absolute bottom-0 left-0 right-0 border-t border-border bg-surface",
        isCollapsed ? "p-2" : "p-4"
      )}>
        {!isCollapsed && user && (
          <div className="mb-3 text-sm text-gray-600">
            Benvenuto, <span className="font-medium">{user.nome_commerciale}</span>
          </div>
        )}
        <Button
          variant="ghost"
          onClick={logout}
          className={cn(
            "w-full flex items-center text-gray-700 hover:text-red-600 hover:bg-red-50",
            isCollapsed ? "justify-center p-2" : "justify-start px-4 py-2"
          )}
          title={isCollapsed ? "Logout" : undefined}
        >
          <LogOut className={cn(
            "h-5 w-5",
            isCollapsed ? "" : "mr-3"
          )} />
          {!isCollapsed && "Logout"}
          
          {/* Tooltip for collapsed state */}
          {isCollapsed && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Logout
            </div>
          )}
        </Button>
      </div>
    </aside>
  );
}