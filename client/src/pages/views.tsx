import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import SmartViewEditor from "@/components/SmartViewEditor";
import { 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  Filter,
  Users,
  Phone,
  Calendar,
  Target,
  AlertCircle,
  CheckCircle,
  ArrowLeft
} from "lucide-react";

interface CustomView {
  id: number;
  name: string;
  description: string;
  filters: any;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Lead {
  id: number;
  name: string;
  phone: string;
  email: string;
  website: string;
  address: string;
}

export default function ViewsPage() {
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedView, setSelectedView] = useState<CustomView | null>(null);
  const [viewLeads, setViewLeads] = useState<Lead[]>([]);
  const [isViewingLeads, setIsViewingLeads] = useState(false);
  const [editMode, setEditMode] = useState<'list' | 'create' | 'edit'>('list');
  const [editingViewId, setEditingViewId] = useState<number | undefined>();

  // Check URL parameters for edit mode
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const editParam = urlParams.get('edit');
    if (editParam) {
      const viewId = parseInt(editParam);
      setEditingViewId(viewId);
      setEditMode('edit');
    }
  }, []);

  // Form state for creating/editing views
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    filters: {
      opportunityStatus: "",
      recentCalls: "",
      neverContacted: false,
      hasNotes: undefined as boolean | undefined
    }
  });

  // Fetch custom views
  const { data: views = [], isLoading } = useQuery({
    queryKey: ["/api/custom-views"],
    queryFn: async () => {
      const response = await fetch("/api/custom-views");
      return response.json();
    }
  });

  // Create view mutation
  const createViewMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/custom-views", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
      setIsCreateDialogOpen(false);
      resetForm();
      toast({
        title: "Vista creata",
        description: "La vista personalizzata è stata creata con successo."
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante la creazione della vista.",
        variant: "destructive"
      });
    }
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
        description: "La vista personalizzata è stata eliminata."
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante l'eliminazione della vista.",
        variant: "destructive"
      });
    }
  });

  // View leads mutation
  const viewLeadsMutation = useMutation({
    mutationFn: async (viewId: number) => {
      const response = await fetch(`/api/custom-views/${viewId}/leads`);
      return response.json();
    },
    onSuccess: (data: Lead[], viewId: number) => {
      const view = (views as CustomView[]).find((v: CustomView) => v.id === viewId);
      setSelectedView(view || null);
      setViewLeads(data);
      setIsViewingLeads(true);
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante il caricamento dei lead.",
        variant: "destructive"
      });
    }
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      filters: {
        opportunityStatus: "",
        recentCalls: "",
        neverContacted: false,
        hasNotes: undefined
      }
    });
  };

  const handleCreateView = () => {
    if (!formData.name.trim()) {
      toast({
        title: "Errore",
        description: "Il nome della vista è obbligatorio.",
        variant: "destructive"
      });
      return;
    }

    // Clean up filters - remove empty values
    const cleanFilters = Object.fromEntries(
      Object.entries(formData.filters).filter(([_, value]) => 
        value !== "" && value !== undefined && value !== false
      )
    );

    createViewMutation.mutate({
      name: formData.name,
      description: formData.description,
      filters: cleanFilters
    });
  };

  const getFilterDescription = (filters: any) => {
    const descriptions = [];
    
    if (filters.opportunityStatus) {
      descriptions.push(`Stato: ${filters.opportunityStatus}`);
    }
    if (filters.recentCalls) {
      descriptions.push(`Chiamate recenti (${filters.recentCalls} giorni)`);
    }
    if (filters.neverContacted) {
      descriptions.push("Mai contattati");
    }
    if (filters.hasNotes) {
      descriptions.push("Con note");
    }
    if (filters.callStatus) {
      descriptions.push(`Chiamate: ${filters.callStatus}`);
    }
    if (filters.appointmentStatus) {
      descriptions.push(`Appuntamenti: ${filters.appointmentStatus}`);
    }
    if (filters.marketing) {
      descriptions.push(`Marketing: ${filters.marketing}`);
    }
    
    return descriptions.length > 0 ? descriptions.join(", ") : "Nessun filtro";
  };

  const handleBackToList = () => {
    setEditMode('list');
    setEditingViewId(undefined);
    // Clear URL parameters
    window.history.pushState({}, '', window.location.pathname);
  };

  const handleCreateNew = () => {
    setEditMode('create');
    setEditingViewId(undefined);
  };

  const handleEditView = (viewId: number) => {
    setEditingViewId(viewId);
    setEditMode('edit');
    // Update URL
    window.history.pushState({}, '', `${window.location.pathname}?edit=${viewId}`);
  };

  const handleSaveComplete = () => {
    handleBackToList();
  };

  // Render Smart View Editor
  if (editMode === 'create' || editMode === 'edit') {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            onClick={handleBackToList}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Torna alle Viste</span>
          </Button>
        </div>
        
        <SmartViewEditor
          viewId={editingViewId}
          onSave={handleSaveComplete}
          onCancel={handleBackToList}
        />
      </div>
    );
  }

  if (isViewingLeads && selectedView) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Vista: {selectedView.name}</h1>
            <p className="text-gray-600">{selectedView.description}</p>
            <p className="text-sm text-gray-500 mt-1">{getFilterDescription(selectedView.filters)}</p>
          </div>
          <Button 
            onClick={() => setIsViewingLeads(false)}
            variant="outline"
          >
            Torna alle Viste
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Lead ({viewLeads.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {viewLeads && viewLeads.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Nessun lead trovato per questa vista</p>
              </div>
            ) : (
              <div className="space-y-3">
                {viewLeads && viewLeads.map((lead) => (
                  <div key={lead.id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{lead.name}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                          {lead.phone && (
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 mr-1" />
                              {lead.phone}
                            </div>
                          )}
                          {lead.email && (
                            <div>{lead.email}</div>
                          )}
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Visualizza
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Viste Personalizzate</h1>
          <p className="text-gray-600">Crea e gestisci viste personalizzate per filtrare i lead</p>
        </div>
        
        <Button 
          onClick={handleCreateNew}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuova Vista
        </Button>
          
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Caricamento viste...</p>
        </div>
      ) : views.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Filter className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nessuna vista personalizzata</h3>
            <p className="text-gray-600 mb-4">Crea la tua prima vista per filtrare i lead in base ai tuoi criteri</p>
            <Button onClick={handleCreateNew}>
              <Plus className="w-4 h-4 mr-2" />
              Crea Prima Vista
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(views as CustomView[]).map((view: CustomView) => (
            <Card key={view.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{view.name}</CardTitle>
                  {view.isDefault && (
                    <Badge variant="secondary">Predefinita</Badge>
                  )}
                </div>
                {view.description && (
                  <p className="text-sm text-gray-600">{view.description}</p>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Filtri:</p>
                    <p className="text-sm text-gray-600">{getFilterDescription(view.filters)}</p>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button 
                      size="sm" 
                      onClick={() => viewLeadsMutation.mutate(view.id)}
                      disabled={viewLeadsMutation.isPending}
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Visualizza
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleEditView(view.id)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        if (window.confirm(`Sei sicuro di voler eliminare la vista "${view.name}"?`)) {
                          deleteViewMutation.mutate(view.id);
                        }
                      }}
                      disabled={deleteViewMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}