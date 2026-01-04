
import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  Target,
  Users,
  Mail,
  BarChart3,
  Settings,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Minimize2,
  Clock,
  Timer,
  TrendingUp,
  Activity,
  Bell
} from "lucide-react";
import { cn } from "@/lib/utils";


interface CRMSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  onViewSelect: (viewId: number | string | null) => void;
  currentViewId: number | string | null;
  onBackToMain: () => void;
  onEditView?: (viewId: number) => void;
  onCreateView?: () => void;
  isLoadingView?: boolean;
  loadingViewId?: number | string | null;
}

export default function CRMSidebar({
  isCollapsed,
  onToggle,
  onViewSelect,
  currentViewId,
  onBackToMain,
  onEditView,
  onCreateView,
  isLoadingView = false,
  loadingViewId = null,
}: CRMSidebarProps) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingView, setEditingView] = useState<any>(null);
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});
  const [activeLeadCounts, setActiveLeadCounts] = useState<Record<string, number>>({});
  

  // Fetch custom views con cache ottimizzata
  const { data: customViews = [], isLoading: viewsLoading, error: viewsError } = useQuery({
    queryKey: ["/api/custom-views"],
    queryFn: async () => {
      console.log("🔍 Fetching custom views...");
      const response = await fetch("/api/custom-views");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      console.log("📊 Custom views loaded:", data);
      return Array.isArray(data) ? data : [];
    },
    staleTime: 5 * 60 * 1000, // 5 minuti di cache
    cacheTime: 10 * 60 * 1000, // 10 minuti in cache
    retry: 3,
    retryDelay: 1000,
  });

  // Fetch conteggi lead per viste predefinite
  const { data: leadCounts = {} } = useQuery({
    queryKey: ["/api/leads/counts"],
    queryFn: async () => {
      const response = await fetch("/api/leads/counts");
      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minuti di cache
  });

  

  // Delete view mutation
  const deleteViewMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/custom-views/${id}`, {
        method: "DELETE"
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
      toast({
        title: "Vista eliminata",
        description: "La vista è stata eliminata con successo."
      });
    }
  });

  // Filter views based on search
  const filteredViews = Array.isArray(customViews) ? customViews.filter((view: any) =>
    view && view.name && view.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  // Default navigation items con conteggi dinamici
  const defaultViews = useMemo(() => [
    {
      id: null,
      name: "Tutti i Lead",
      icon: Users,
      count: leadCounts.total || 0,
      description: "Visualizza tutti i lead nel sistema",
      color: "text-slate-600 hover:text-blue-600"
    }
  ], [leadCounts]);

  return (
    <aside className={cn(
      "bg-white border-r border-slate-200 shadow-sm fixed h-screen transition-all duration-300 ease-out z-50",
      isCollapsed ? "w-0 -translate-x-full" : "w-80"
    )}>
      {/* Header */}
      <div className={cn(
        "flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50",
        isCollapsed && "px-3"
      )}>
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="h-8 w-8 p-0 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>

          {!isCollapsed && (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-800">
                  CRM Smart Views
                </h2>
                <p className="text-xs text-slate-500">
                  Gestione Lead e Filtri
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {!isCollapsed && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBackToMain}
              className="h-8 w-8 p-0 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
              title="Torna al Dashboard"
            >
              <Activity className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {!isCollapsed && (
        <>
          {/* Search */}
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Cerca viste..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-slate-50 border-slate-200 text-slate-700 placeholder:text-slate-400 focus:border-blue-300 focus:ring-blue-200 transition-all"
              />
            </div>
          </div>

          {/* Quick Stats */}
          {leadCounts.total > 0 && (
            <div className="p-4 border-b border-slate-100">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-3 border border-blue-100">
                  <div className="text-xs text-blue-600 flex items-center space-x-2 mb-1">
                    <Users className="w-3 h-3" />
                    <span className="font-medium">Totale Lead</span>
                  </div>
                  <div className="text-lg font-bold text-blue-700">
                    {leadCounts.total || 0}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-xl p-3 border border-emerald-100">
                  <div className="text-xs text-emerald-600 flex items-center space-x-2 mb-1">
                    <TrendingUp className="w-3 h-3" />
                    <span className="font-medium">Attivi</span>
                  </div>
                  <div className="text-lg font-bold text-emerald-700">
                    {leadCounts.opportunities || 0}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto">
        {!isCollapsed && (
          <>
            {/* Main Navigation Section */}
            <div className="p-4 space-y-3">
              {/* Tutti i Lead */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
                  Dashboard
                </h3>
                
                {/* Quick access to reminders */}
                <button
                  onClick={() => window.location.href = '/reminders'}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group hover:bg-amber-50 border border-transparent hover:border-amber-200 hover:shadow-sm"
                  title="Gestisci tutti i reminder"
                >
                  <div className="p-2 rounded-lg bg-amber-100 text-amber-600 group-hover:bg-amber-200">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-700 group-hover:text-amber-700">
                      Reminder Attivi
                    </div>
                    <div className="text-xs text-slate-500">Gestisci promemoria</div>
                  </div>
                  <div className="text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded-md">
                    Tutti
                  </div>
                </button>
                
                {/* Tutti i Lead */}
                {defaultViews.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentViewId === item.id;
                  const isLoading = isLoadingView && loadingViewId === item.id;

                  return (
                    <button
                      key={item.id || 'all'}
                      onClick={() => onViewSelect(item.id)}
                      disabled={isLoadingView}
                      className={cn(
                        "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group border hover:shadow-sm",
                        isActive
                          ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm"
                          : "text-slate-700 hover:bg-slate-50 border-transparent hover:border-slate-200",
                        isLoadingView && "opacity-60 cursor-not-allowed"
                      )}
                      title={item.description}
                    >
                      <div className={cn(
                        "p-2 rounded-lg transition-all duration-200",
                        isActive
                          ? "bg-blue-100 text-blue-600"
                          : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                      )}>
                        {isLoading ? (
                          <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Icon className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{item.name}</div>
                        <div className={cn(
                          "text-xs",
                          isActive ? "text-blue-600/70" : "text-slate-500"
                        )}>
                          {item.description}
                        </div>
                      </div>
                      {typeof item.count === 'number' && (
                        <div className={cn(
                          "text-xs font-medium px-2 py-1 rounded-md",
                          isActive
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        )}>
                          {item.count}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Smart Views Section */}
            <div className="p-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Viste Personalizzate
                  {viewsLoading && (
                    <div className="inline-block ml-2 w-3 h-3 border border-slate-400 border-t-slate-600 rounded-full animate-spin"></div>
                  )}
                </h3>
                <div className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onCreateView?.();
                    }}
                    className="text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 h-8 w-8 p-0 rounded-lg"
                    title="Crea nuova vista"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Custom Views List */}
              <div className="space-y-2">
                {filteredViews.map((view: any) => {
                  const isActive = currentViewId === view.id;
                  const isLoading = isLoadingView && loadingViewId === view.id;

                  return (
                    <div key={view.id} className={cn(
                      "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group border hover:shadow-sm",
                      isActive
                        ? "bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm"
                        : "text-slate-700 hover:bg-slate-50 border-transparent hover:border-slate-200",
                      isLoadingView && "opacity-60"
                    )}>
                      <button
                        onClick={() => {
                          if (!isActive && !isLoadingView) {
                            onViewSelect(view.id);
                          }
                        }}
                        disabled={isLoadingView}
                        className="flex items-center space-x-3 flex-1 text-left"
                      >
                        <div className={cn(
                          "p-2 rounded-lg transition-all duration-200",
                          isActive
                            ? "bg-indigo-100 text-indigo-600"
                            : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                        )}>
                          {isLoading ? (
                            <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Filter className="h-4 w-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{view.name}</div>
                          {view.description && (
                            <div className={cn(
                              "text-xs truncate",
                              isActive ? "text-indigo-600/70" : "text-slate-500"
                            )}>
                              {view.description}
                            </div>
                          )}
                        </div>
                      </button>

                      <div className={cn(
                        "flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity",
                        isLoadingView && "hidden"
                      )}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (onEditView && !isLoadingView) {
                              onEditView(view.id);
                            }
                          }}
                          disabled={isLoadingView}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                          title="Modifica vista"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isLoadingView && window.confirm(`Sei sicuro di voler eliminare la vista "${view.name}"?`)) {
                              deleteViewMutation.mutate(view.id);
                            }
                          }}
                          disabled={isLoadingView}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                          title="Elimina vista"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}

                {/* Empty state */}
                {filteredViews.length === 0 && !viewsLoading && (
                  <div className="text-center py-8 bg-slate-50/50 rounded-xl border border-slate-200/60">
                    <div className="p-3 bg-slate-100 rounded-full w-fit mx-auto mb-4">
                      <Filter className="w-6 h-6 text-slate-400" />
                    </div>
                    {viewsError ? (
                      <>
                        <p className="text-sm text-red-600 mb-2">Errore nel caricamento</p>
                        <p className="text-xs text-slate-500 mb-4">
                          {viewsError.message || "Errore di connessione"}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
                          }}
                          className="text-red-600 border-red-200 hover:bg-red-50"
                        >
                          Riprova
                        </Button>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-slate-600 mb-4">
                          {Array.isArray(customViews) && customViews.length > 0
                            ? "Nessuna vista trovata per la ricerca"
                            : "Nessuna vista personalizzata"}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onCreateView?.();
                          }}
                          className="text-blue-600 border-blue-200 hover:bg-blue-50"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Crea Prima Vista
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Collapsed state navigation */}
        {isCollapsed && (
          <div className="p-3 space-y-4">
            {/* Quick access to reminders - minimized */}
            <div className="relative group">
              <button
                onClick={() => window.location.href = '/reminders'}
                className="w-full flex items-center justify-center p-3 rounded-xl transition-all duration-200 bg-gradient-to-br from-amber-50 to-amber-100 hover:from-amber-100 hover:to-amber-200 border border-amber-200 shadow-sm hover:shadow-md"
                title="Reminder Attivi"
              >
                <Bell className="h-5 w-5 text-amber-600" />
              </button>
              
              {/* Tooltip */}
              <div className="absolute left-full ml-3 px-3 py-2 bg-slate-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none shadow-xl">
                <div className="font-medium">Reminder Attivi</div>
                <div className="text-xs text-slate-300 mt-1">Gestisci tutti i reminder</div>
                <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-slate-900 rotate-45"></div>
              </div>
            </div>

            {/* Default views - minimized */}
            {defaultViews.map((item) => {
              const Icon = item.icon;
              const isActive = currentViewId === item.id;
              const isLoading = isLoadingView && loadingViewId === item.id;

              return (
                <div key={item.id || 'all'} className="relative group">
                  <button
                    onClick={() => onViewSelect(item.id)}
                    disabled={isLoadingView}
                    className={cn(
                      "w-full flex items-center justify-center p-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md border",
                      isActive
                        ? "bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 border-blue-200"
                        : "bg-gradient-to-br from-slate-50 to-slate-100 text-slate-600 hover:from-slate-100 hover:to-slate-200 border-slate-200 hover:text-slate-700",
                      isLoadingView && "opacity-60 cursor-not-allowed"
                    )}
                  >
                    {isLoading ? (
                      <div className="h-5 w-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </button>

                  {/* Tooltip */}
                  <div className="absolute left-full ml-3 px-3 py-2 bg-slate-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none shadow-xl">
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-slate-300 mt-1">{item.description}</div>
                    {typeof item.count === 'number' && (
                      <div className="text-xs text-blue-300 mt-1">{item.count} lead</div>
                    )}
                    <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-slate-900 rotate-45"></div>
                  </div>
                </div>
              );
            })}

            {/* Smart Views section divider */}
            <div className="border-t border-slate-200 pt-4">
              <div className="relative group mb-3">
                <div className="w-full flex items-center justify-center p-2 rounded-lg bg-slate-100/50">
                  <Filter className="h-4 w-4 text-slate-500" />
                </div>
                
                <div className="absolute left-full ml-3 px-3 py-2 bg-slate-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none shadow-xl">
                  <div className="font-medium">Viste Personalizzate</div>
                  <div className="text-xs text-slate-300 mt-1">{filteredViews.length} viste disponibili</div>
                  <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-slate-900 rotate-45"></div>
                </div>
              </div>

              {/* First 3 custom views */}
              {filteredViews.slice(0, 3).map((view: any) => {
                const isActive = currentViewId === view.id;
                const isLoading = isLoadingView && loadingViewId === view.id;
                
                return (
                  <div key={view.id} className="relative group mb-2">
                    <button
                      onClick={() => onViewSelect(view.id)}
                      disabled={isLoadingView}
                      className={cn(
                        "w-full flex items-center justify-center p-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md border",
                        isActive
                          ? "bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-600 border-indigo-200"
                          : "bg-gradient-to-br from-slate-50 to-slate-100 text-slate-600 hover:from-slate-100 hover:to-slate-200 border-slate-200",
                        isLoadingView && "opacity-60 cursor-not-allowed"
                      )}
                    >
                      {isLoading ? (
                        <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Filter className="h-4 w-4" />
                      )}
                    </button>

                    <div className="absolute left-full ml-3 px-3 py-2 bg-slate-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none shadow-xl max-w-xs">
                      <div className="font-medium truncate">{view.name}</div>
                      {view.description && (
                        <div className="text-xs text-slate-300 mt-1 line-clamp-2">{view.description}</div>
                      )}
                      <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-slate-900 rotate-45"></div>
                    </div>
                  </div>
                );
              })}

              {/* Show more indicator */}
              {filteredViews.length > 3 && (
                <div className="relative group mb-2">
                  <button
                    onClick={() => window.location.href = '/views'}
                    className="w-full flex items-center justify-center p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-600 transition-all duration-200"
                  >
                    <div className="text-xs font-medium">+{filteredViews.length - 3}</div>
                  </button>
                  
                  <div className="absolute left-full ml-3 px-3 py-2 bg-slate-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none shadow-xl">
                    <div className="font-medium">Altre {filteredViews.length - 3} viste</div>
                    <div className="text-xs text-slate-300 mt-1">Clicca per vedere tutte</div>
                    <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-slate-900 rotate-45"></div>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="relative group">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      onCreateView?.();
                    }}
                    className="w-full flex items-center justify-center p-3 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 text-emerald-600 border border-emerald-200 shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  
                  <div className="absolute left-full ml-3 px-3 py-2 bg-slate-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none shadow-xl">
                    <div className="font-medium">Crea Vista</div>
                    <div className="text-xs text-slate-300 mt-1">Nuova vista personalizzata</div>
                    <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-slate-900 rotate-45"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="font-medium text-slate-600">Smart Views</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = '/views'}
              className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 h-8 w-8 p-0 rounded-lg"
              title="Gestisci viste"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}
