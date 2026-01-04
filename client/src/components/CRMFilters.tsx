import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Filter, 
  X, 
  Save, 
  Plus, 
  Trash2, 
  ChevronRight,
  Phone,
  Calendar,
  Target,
  Clock,
  Activity,
  Tag,
  CalendarDays,
  StickyNote,
  PlayCircle
} from "lucide-react";

interface CustomView {
  id: number;
  name: string;
  description?: string;
  filters: any;
  isDefault: boolean;
}

interface CRMFiltersProps {
  onFiltersChange: (filters: any) => void;
  onViewChange: (viewId: number | null) => void;
  currentViewId: number | null;
}

export default function CRMFilters({ onFiltersChange, onViewChange, currentViewId }: CRMFiltersProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [viewName, setViewName] = useState("");
  const [viewDescription, setViewDescription] = useState("");
  
  // Filter state
  const [filters, setFilters] = useState({
    opportunityStatus: "all",
    callStatus: "all",
    appointmentStatus: "all",
    demoStatus: "all",
    activityStatus: "all",
    inactiveDays: "30",
    category: "all",
    dateFilter: "all",
    hasNotes: undefined as boolean | undefined,
    marketing: "",
    createdToday: false,
  });

  // Fetch custom views
  const { data: customViews = [] } = useQuery({
    queryKey: ["/api/custom-views"],
    queryFn: async () => {
      const response = await fetch("/api/custom-views");
      return response.json();
    }
  });

  // Get all unique categories from user's leads (USER SPECIFIC)
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/leads/categories"],
    queryFn: async () => {
      const response = await fetch("/api/leads/categories");
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      return response.json();
    }
  });

  // Create custom view mutation
  const createViewMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string; filters: any }) => {
      const response = await apiRequest('POST', '/api/custom-views', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
      setShowCreateDialog(false);
      setViewName("");
      setViewDescription("");
      toast({
        title: "Vista creata",
        description: "La nuova vista è stata salvata con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile creare la vista.",
        variant: "destructive",
      });
    },
  });

  // Delete view mutation
  const deleteViewMutation = useMutation({
    mutationFn: async (viewId: number) => {
      const response = await apiRequest('DELETE', `/api/custom-views/${viewId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
      if (currentViewId === deleteViewMutation.variables) {
        onViewChange(null);
      }
      toast({
        title: "Vista eliminata",
        description: "La vista è stata eliminata con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile eliminare la vista.",
        variant: "destructive",
      });
    },
  });

  // Apply filters
  const applyFilters = () => {
    const activeFilters = Object.entries(filters).reduce((acc, [key, value]) => {
      if (value !== "all" && value !== undefined && value !== "") {
        acc[key] = value;
      }
      return acc;
    }, {} as any);
    
    onFiltersChange(activeFilters);
    setIsOpen(false);
  };

  // Reset filters
  const resetFilters = () => {
    const defaultFilters = {
      opportunityStatus: "all",
      callStatus: "all",
      appointmentStatus: "all",
      demoStatus: "all",
      activityStatus: "all",
      inactiveDays: "30",
      category: "all",
      dateFilter: "all",
      hasNotes: undefined,
      marketing: "",
      createdToday: false,
    };
    setFilters(defaultFilters);
    onFiltersChange({});
    onViewChange(null);
  };

  // Load view filters
  const loadView = (view: CustomView) => {
    setFilters({
      opportunityStatus: view.filters.opportunityStatus || "all",
      callStatus: view.filters.callStatus || "all",
      appointmentStatus: view.filters.appointmentStatus || "all",
      demoStatus: view.filters.demoStatus || "all",
      activityStatus: view.filters.activityStatus || "all",
      inactiveDays: view.filters.inactiveDays || "30",
      category: view.filters.category || "all",
      dateFilter: view.filters.dateFilter || "all",
      hasNotes: view.filters.hasNotes,
      marketing: view.filters.marketing || "",
      createdToday: view.filters.createdToday || false,
    });
    onViewChange(view.id);
    onFiltersChange(view.filters);
    setIsOpen(false);
  };

  // Save current filters as view
  const saveAsView = () => {
    const activeFilters = Object.entries(filters).reduce((acc, [key, value]) => {
      if (value !== "all" && value !== undefined && value !== "") {
        acc[key] = value;
      }
      return acc;
    }, {} as any);

    createViewMutation.mutate({
      name: viewName,
      description: viewDescription,
      filters: activeFilters
    });
  };

  // Get active filter count
  const getActiveFilterCount = () => {
    return Object.entries(filters).filter(([key, value]) => 
      value !== "all" && value !== undefined && value !== ""
    ).length;
  };

  // Get filter summary
  const getFilterSummary = () => {
    const summaryParts = [];
    
    if (filters.opportunityStatus !== "all") {
      summaryParts.push(`Opp: ${filters.opportunityStatus}`);
    }
    if (filters.callStatus !== "all") {
      summaryParts.push(`Chiamate: ${filters.callStatus}`);
    }
    if (filters.appointmentStatus !== "all") {
      summaryParts.push(`App: ${filters.appointmentStatus}`);
    }
    if (filters.category !== "all") {
      summaryParts.push(`Cat: ${filters.category}`);
    }
    
    return summaryParts.join(", ");
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            Filtri
            {getActiveFilterCount() > 0 && (
              <Badge variant="secondary" className="ml-1">
                {getActiveFilterCount()}
              </Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="w-[400px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filtri e Viste</SheetTitle>
            <SheetDescription>
              Filtra i lead secondo i tuoi criteri o carica una vista salvata
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            {/* Saved Views */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Viste salvate</h3>
              <div className="space-y-2">
                {customViews.map((view: CustomView) => (
                  <div
                    key={view.id}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:bg-gray-50 ${
                      currentViewId === view.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <div 
                      className="flex-1"
                      onClick={() => loadView(view)}
                    >
                      <p className="font-medium">{view.name}</p>
                      {view.description && (
                        <p className="text-sm text-gray-500">{view.description}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteViewMutation.mutate(view.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-gray-400" />
                    </Button>
                  </div>
                ))}
                
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowCreateDialog(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Crea nuova vista
                </Button>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-sm font-semibold mb-3">Filtri personalizzati</h3>
              
              {/* Opportunity Status */}
              <div className="space-y-4">
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4" />
                    Stato opportunità
                  </Label>
                  <Select value={filters.opportunityStatus} onValueChange={(value) => setFilters({...filters, opportunityStatus: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutti</SelectItem>
                      <SelectItem value="discovery_programmata">Discovery programmata</SelectItem>
                      <SelectItem value="discovery_completata">Discovery completata</SelectItem>
                      <SelectItem value="demo_programmata">Demo programmata</SelectItem>
                      <SelectItem value="demo_completata_non_chiusa">Demo completata non chiusa</SelectItem>
                      <SelectItem value="chiusura">Chiusura</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Call Status */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <Phone className="w-4 h-4" />
                    Stato chiamate
                  </Label>
                  <Select value={filters.callStatus} onValueChange={(value) => setFilters({...filters, callStatus: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutti</SelectItem>
                      <SelectItem value="never_called">Mai chiamati</SelectItem>
                      <SelectItem value="called">Chiamati</SelectItem>
                      <SelectItem value="answered">Risposto</SelectItem>
                      <SelectItem value="not_answered">Non risposto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Appointment Status */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4" />
                    Stato appuntamenti
                  </Label>
                  <Select value={filters.appointmentStatus} onValueChange={(value) => setFilters({...filters, appointmentStatus: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutti</SelectItem>
                      <SelectItem value="has_appointment">Con appuntamento</SelectItem>
                      <SelectItem value="no_appointment">Senza appuntamento</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Demo Status */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <PlayCircle className="w-4 h-4" />
                    Stato demo
                  </Label>
                  <Select value={filters.demoStatus} onValueChange={(value) => setFilters({...filters, demoStatus: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutti</SelectItem>
                      <SelectItem value="has_demo">Con demo</SelectItem>
                      <SelectItem value="no_demo">Senza demo</SelectItem>
                      <SelectItem value="demo_scheduled">Demo programmata</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Activity Status */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4" />
                    Stato attività
                  </Label>
                  <Select value={filters.activityStatus} onValueChange={(value) => setFilters({...filters, activityStatus: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutti</SelectItem>
                      <SelectItem value="active">Attivo</SelectItem>
                      <SelectItem value="inactive">Inattivo</SelectItem>
                    </SelectContent>
                  </Select>
                  {filters.activityStatus === "inactive" && (
                    <Input
                      type="number"
                      placeholder="Giorni di inattività"
                      value={filters.inactiveDays}
                      onChange={(e) => setFilters({...filters, inactiveDays: e.target.value})}
                      className="mt-2"
                    />
                  )}
                </div>

                {/* Category */}
                {categories.length > 0 && (
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Tag className="w-4 h-4" />
                      Categoria
                    </Label>
                    <Select value={filters.category} onValueChange={(value) => setFilters({...filters, category: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tutte</SelectItem>
                        {(categories as string[]).map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Date Filter */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <CalendarDays className="w-4 h-4" />
                    Data creazione
                  </Label>
                  <Select value={filters.dateFilter} onValueChange={(value) => setFilters({...filters, dateFilter: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutte le date</SelectItem>
                      <SelectItem value="today">Oggi</SelectItem>
                      <SelectItem value="yesterday">Ieri</SelectItem>
                      <SelectItem value="this_week">Questa settimana</SelectItem>
                      <SelectItem value="last_week">Settimana scorsa</SelectItem>
                      <SelectItem value="this_month">Questo mese</SelectItem>
                      <SelectItem value="last_month">Mese scorso</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Has Notes */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <StickyNote className="w-4 h-4" />
                    Note
                  </Label>
                  <Select 
                    value={filters.hasNotes === true ? "yes" : filters.hasNotes === false ? "no" : "all"} 
                    onValueChange={(value) => setFilters({...filters, hasNotes: value === "yes" ? true : value === "no" ? false : undefined})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutti</SelectItem>
                      <SelectItem value="yes">Con note</SelectItem>
                      <SelectItem value="no">Senza note</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Marketing Type */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4" />
                    Tipo Marketing
                  </Label>
                  <Input
                    type="text"
                    placeholder="es. Facebook, Google, LinkedIn..."
                    value={filters.marketing}
                    onChange={(e) => setFilters({...filters, marketing: e.target.value})}
                    className="w-full"
                  />
                </div>

                {/* Created Today */}
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <CalendarDays className="w-4 h-4" />
                    Creati oggi
                  </Label>
                  <Select 
                    value={filters.createdToday ? "yes" : "no"} 
                    onValueChange={(value) => setFilters({...filters, createdToday: value === "yes"})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no">Tutti</SelectItem>
                      <SelectItem value="yes">Solo oggi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={resetFilters}
                className="flex-1"
              >
                Reset
              </Button>
              <Button 
                onClick={applyFilters}
                className="flex-1"
              >
                Applica filtri
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Active Filters Display */}
      {getActiveFilterCount() > 0 && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span>Filtri attivi:</span>
          <span className="font-medium">{getFilterSummary()}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="h-6 px-2"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Create View Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Salva vista personalizzata</DialogTitle>
            <DialogDescription>
              Salva i filtri correnti come una vista riutilizzabile
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="view-name">Nome vista *</Label>
              <Input
                id="view-name"
                value={viewName}
                onChange={(e) => setViewName(e.target.value)}
                placeholder="es. Lead da richiamare"
              />
            </div>
            <div>
              <Label htmlFor="view-description">Descrizione</Label>
              <Input
                id="view-description"
                value={viewDescription}
                onChange={(e) => setViewDescription(e.target.value)}
                placeholder="Descrizione opzionale della vista"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Annulla
            </Button>
            <Button 
              onClick={saveAsView}
              disabled={!viewName.trim() || createViewMutation.isPending}
            >
              <Save className="w-4 h-4 mr-2" />
              Salva vista
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}