import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/contexts/sidebar-context";
import MainLayout from "@/components/layout/main-layout";
import AuthGuard from "@/components/AuthGuard";
import Dashboard from "@/pages/dashboard";
import DailyInput from "@/pages/daily-input";
import Goals from "@/pages/goals";
import Projections from "@/pages/projections";
import Planning from "@/pages/planning";
import Reports from "./pages/reports";
import CRM from "./pages/crm";
import Opportunities from "./pages/opportunities";
import Views from "./pages/views";
import Reminders from "./pages/reminders";
import FollowUp from "./pages/follow-up";
import FollowUpLayoutTabs from "./pages/follow-up-layout-tabs";
import FollowUpLayoutCollapsible from "./pages/follow-up-layout-collapsible";
import FollowUpLayoutColumns from "./pages/follow-up-layout-columns";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/daily-input" component={DailyInput} />
        <Route path="/goals" component={Goals} />
        <Route path="/projections" component={Projections} />
        <Route path="/planning" component={Planning} />
        <Route path="/reports" component={Reports} />
        <Route path="/crm" component={CRM} />
        <Route path="/opportunities" component={Opportunities} />
        <Route path="/follow-up" component={FollowUp} />
        <Route path="/follow-up/tabs" component={FollowUpLayoutTabs} />
        <Route path="/follow-up/collapsible" component={FollowUpLayoutCollapsible} />
        <Route path="/follow-up/columns" component={FollowUpLayoutColumns} />
        <Route path="/views" component={Views} />
        <Route path="/reminders" component={Reminders} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider>
          <Toaster />
          <AuthGuard>
            <Router />
          </AuthGuard>
        </SidebarProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;