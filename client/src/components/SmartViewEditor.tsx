
import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { 
  Save, 
  X, 
  Filter,
  Users,
  Phone,
  Calendar,
  Target,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  Building,
  Eye,
  Zap
} from "lucide-react";

interface SmartViewEditorProps {
  viewId?: number;
  editingView?: any; // View data passed directly from sidebar
  mode?: 'create' | 'edit';
  onSave?: () => void;
  onCancel?: () => void;
}

export default function SmartViewEditor({ viewId, editingView, mode = 'create', onSave, onCancel }: SmartViewEditorProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  // Form state with all advanced filters
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    prioritySystemEnabled: false,
    filters: {
      // Call Activity Filters (basati su leadNotes e dailyActivityLogs)
      callStatus: "", // "answered", "not_answered", "never_called"
      lastCallDays: "", // giorni dall'ultima chiamata
      callCountOperator: "", // "greater_than", "less_than", "equal_to"
      callCount: "", // numero chiamate
      
      // Opportunity Filters (basati su leadNotes.opportunity_status)
      opportunityStatus: "", // discovery_scheduled, demo_scheduled, closed, etc.
      priority: "", // high, medium, low (da leadNotes.priority)
      hasAppointment: undefined as boolean | undefined,
      
      // Contact Information Filters (campi reali da leads)
      hasPhone: undefined as boolean | undefined,
      hasEmail: undefined as boolean | undefined,
      hasWebsite: undefined as boolean | undefined,
      hasInstagram: undefined as boolean | undefined,
      hasFacebook: undefined as boolean | undefined,
      
      // Marketing & Category Filters (campi reali da leads)
      marketing: "", // Facebook, Google, etc. (campo marketing)
      category: "", // campo category esistente
      
      // Facebook Questionnaire Filters (campi reali)
      tipoLocale: "", // campo tipo_locale
      ruolo: "", // campo ruolo
      cosaMigliorare: "", // campo cosa_migliorare
      
      // Date Filters (basati su created_at)
      createdToday: false,
      createdYesterday: false,
      createdThisWeek: false,
      createdThisMonth: false,
      
      // Advanced Date Filters
      dateFilter: "", // "specific", "before", "after", "between"
      dateValue: "", // data specifica
      dateValueEnd: "", // data fine per "between"
      
      // Review Filters (campo review esistente)
      hasReviews: undefined as boolean | undefined,
      reviewCount: "", // numero recensioni
      reviewOperator: "", // greater_than, less_than, equal_to
      
      // Additional Opportunity Filters
      hasOpportunity: undefined as boolean | undefined,
      hasPriority: undefined as boolean | undefined,
      
      // Advanced Opportunity Status Filters (dropdown style)
      opportunityFilter: "",
      opportunityNegate: false, // Inverti la ricerca (cerca chi NON ha lo stato selezionato)
      
      // Legacy individual filters (kept for backward compatibility)
      hasDiscoveryScheduled: undefined as boolean | undefined,
      hasDiscoveryCompleted: undefined as boolean | undefined,
      hasDemoCompleted: undefined as boolean | undefined,
      isClosed: undefined as boolean | undefined,
      isNoShow: undefined as boolean | undefined
    }
  });

  // Fetch existing view if editing
  const { data: existingView } = useQuery({
    queryKey: [`/api/custom-views/${viewId}`],
    queryFn: async () => {
      console.log('Fetching view data for ID:', viewId);
      const response = await fetch(`/api/custom-views/${viewId}`);
      const data = await response.json();
      console.log('Fetched view data:', data);
      return data;
    },
    enabled: !!viewId
  });

  // Load existing view data - handle both API data and direct data
  useEffect(() => {
    const viewData = existingView || editingView;
    
    if (viewData && mode === 'edit') {
      console.log('Loading view data from:', existingView ? 'API' : 'direct sidebar', viewData);
      console.log('Applying filters:', viewData.filters);
      
      setFormData({
        name: viewData.name || "",
        description: viewData.description || "",
        prioritySystemEnabled: viewData.prioritySystemEnabled || false,
        filters: {
          // Reset filters to defaults first
          callStatus: "",
          lastCallDays: "",
          callCountOperator: "",
          callCount: "",
          opportunityStatus: "",
          priority: "",
          hasAppointment: undefined,
          hasPhone: undefined,
          hasEmail: undefined,
          hasWebsite: undefined,
          hasInstagram: undefined,
          hasFacebook: undefined,
          marketing: "",
          category: "",
          tipoLocale: "",
          ruolo: "",
          cosaMigliorare: "",
          createdToday: false,
          createdYesterday: false,
          createdThisWeek: false,
          createdThisMonth: false,
          dateFilter: "",
          dateValue: "",
          dateValueEnd: "",
          hasReviews: undefined,
          reviewCount: "",
          reviewOperator: "",
          // Then apply existing filters
          ...viewData.filters
        }
      });
    }
  }, [existingView, editingView, mode]);

  // Real-time preview of leads based on current filters
  const { data: previewLeads = [], isLoading: isLoadingPreview } = useQuery({
    queryKey: ['/api/leads/preview', formData.filters],
    queryFn: async () => {
      const response = await fetch('/api/leads/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filters: formData.filters })
      });
      return response.json();
    },
    enabled: Object.values(formData.filters).some(value => 
      value !== "" && value !== false && value !== undefined
    )
  });

  // Save/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = viewId ? `/api/custom-views/${viewId}` : "/api/custom-views";
      const method = viewId ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) throw new Error("Failed to save view");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
      toast({
        title: viewId ? "Vista aggiornata" : "Vista creata",
        description: "La vista personalizzata è stata salvata con successo."
      });
      onSave?.();
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante il salvataggio della vista.",
        variant: "destructive"
      });
    }
  });

  const handleSave = () => {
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

    saveMutation.mutate({
      name: formData.name,
      description: formData.description,
      filters: cleanFilters,
      prioritySystemEnabled: formData.prioritySystemEnabled
    });
  };

  const getActiveFiltersCount = () => {
    const activeFilters = Object.entries(formData.filters).filter(([key, value]) => {
      // Skip null/undefined values
      if (value === null || value === undefined) return false;
      
      // Include true booleans
      if (value === true) return true;
      
      // Include non-empty strings
      if (typeof value === 'string' && value.trim() !== '') return true;
      
      // Include non-zero numbers
      if (typeof value === 'number' && value !== 0) return true;
      
      return false;
    });
    
    console.log('Active filters count debug:', {
      allFilters: formData.filters,
      activeFilters: activeFilters,
      count: activeFilters.length
    });
    
    return activeFilters.length;
  };

  const getFilterLabel = (key: string) => {
    const labels: Record<string, string> = {
      callStatus: 'Stato chiamate',
      lastCallDays: 'Giorni ultima chiamata',
      callCount: 'Numero chiamate',
      callCountOperator: 'Operatore chiamate',
      opportunityStatus: 'Stato opportunità',
      priority: 'Priorità',
      hasAppointment: 'Ha appuntamento',
      hasPhone: 'Ha telefono',
      hasEmail: 'Ha email',
      hasWebsite: 'Ha sito web',
      hasInstagram: 'Ha Instagram',
      hasFacebook: 'Ha Facebook',
      hasReviews: 'Ha recensioni',
      reviewCount: 'Numero recensioni',
      reviewOperator: 'Operatore recensioni',
      hasOpportunity: 'Ha opportunità',
      hasPriority: 'Ha priorità',
      opportunityFilter: 'Filtro opportunità avanzato',
      opportunityNegate: 'Inverti ricerca opportunità',
      hasDiscoveryScheduled: 'Discovery programmata',
      hasDiscoveryCompleted: 'Discovery completata',
      hasDemoCompleted: 'Demo completata',
      isClosed: 'Chiuso',
      isNoShow: 'No-Show',
      marketing: 'Fonte marketing',
      category: 'Categoria',
      tipoLocale: 'Tipo locale',
      ruolo: 'Ruolo',
      cosaMigliorare: 'Cosa migliorare',
      createdToday: 'Creati oggi',
      createdYesterday: 'Creati ieri',
      createdThisWeek: 'Questa settimana',
      createdThisMonth: 'Questo mese',
      dateFilter: 'Filtro data',
      dateValue: 'Data',
      dateValueEnd: 'Data fine'
    };
    return labels[key] || key;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600">
            Configura filtri avanzati per segmentare i tuoi lead
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            {getActiveFiltersCount()} filtri attivi
          </Badge>
          <Button variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            Annulla
          </Button>
          <Button 
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? "Salvataggio..." : "Salva Vista"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="w-5 h-5" />
              <span>Informazioni Base</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Nome Vista</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="es. Lead Facebook mai chiamati"
              />
            </div>
            
            <div>
              <Label htmlFor="description">Descrizione</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Descrizione della vista..."
                rows={3}
              />
            </div>
            
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-amber-100 rounded-full">
                  <Zap className="w-4 h-4 text-amber-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="prioritySystem" className="text-sm font-medium text-amber-900">
                        Sistema di Priorità Chiamate
                      </Label>
                      <p className="text-xs text-amber-700 mt-1">
                        Ordina automaticamente i lead per priorità di chiamata (discovery call)
                      </p>
                    </div>
                    <Switch
                      id="prioritySystem"
                      checked={formData.prioritySystemEnabled}
                      onCheckedChange={(checked) => 
                        setFormData({...formData, prioritySystemEnabled: checked})
                      }
                    />
                  </div>
                  {formData.prioritySystemEnabled && (
                    <div className="mt-3 p-3 bg-amber-100/50 rounded-md">
                      <div className="text-xs text-amber-800">
                        <div className="font-medium mb-1">Criteri di priorità:</div>
                        <ul className="space-y-1 text-amber-700">
                          <li>• Lead con chiamate risposta ma senza appuntamenti</li>
                          <li>• Timing ottimale per follow-up (2-7 giorni)</li>
                          <li>• Completezza informazioni di contatto</li>
                          <li>• Lead senza opportunità attive (pronti per discovery)</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call Activity Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Phone className="w-5 h-5" />
              <span>Attività Chiamate</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Stato Chiamate</Label>
              <Select 
                value={formData.filters.callStatus} 
                onValueChange={(value) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, callStatus: value}
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tutti" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="never_called">Mai chiamati</SelectItem>
                  <SelectItem value="answered">Ha risposto</SelectItem>
                  <SelectItem value="not_answered">Non ha risposto</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Giorni dall'ultima chiamata</Label>
              <Input
                type="number"
                value={formData.filters.lastCallDays}
                onChange={(e) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, lastCallDays: e.target.value}
                })}
                placeholder="es. 7 (chiamati oltre 7 giorni fa)"
                min="0"
              />
            </div>

            <div>
              <Label>Numero totale chiamate</Label>
              <div className="flex space-x-2">
                <Select 
                  value={formData.filters.callCountOperator} 
                  onValueChange={(value) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, callCountOperator: value}
                  })}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="=" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="greater_than">Più di</SelectItem>
                    <SelectItem value="less_than">Meno di</SelectItem>
                    <SelectItem value="equal_to">Uguale a</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  value={formData.filters.callCount}
                  onChange={(e) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, callCount: e.target.value}
                  })}
                  placeholder="numero"
                  min="0"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contact Information & Opportunities Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Informazioni Contatto</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="has-phone"
                  checked={formData.filters.hasPhone || false}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, hasPhone: checked as boolean}
                  })}
                />
                <Label htmlFor="has-phone" className="text-sm">Ha telefono</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="has-email"
                  checked={formData.filters.hasEmail || false}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, hasEmail: checked as boolean}
                  })}
                />
                <Label htmlFor="has-email" className="text-sm">Ha email</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="has-website"
                  checked={formData.filters.hasWebsite || false}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, hasWebsite: checked as boolean}
                  })}
                />
                <Label htmlFor="has-website" className="text-sm">Ha sito web</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="has-instagram"
                  checked={formData.filters.hasInstagram || false}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, hasInstagram: checked as boolean}
                  })}
                />
                <Label htmlFor="has-instagram" className="text-sm">Ha Instagram</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="has-facebook"
                  checked={formData.filters.hasFacebook || false}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, hasFacebook: checked as boolean}
                  })}
                />
                <Label htmlFor="has-facebook" className="text-sm">Ha Facebook</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="has-reviews"
                  checked={formData.filters.hasReviews || false}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, hasReviews: checked as boolean}
                  })}
                />
                <Label htmlFor="has-reviews" className="text-sm">Ha recensioni</Label>
              </div>
            </div>

            <div>
              <Label>Numero recensioni</Label>
              <div className="flex space-x-2">
                <Select 
                  value={formData.filters.reviewOperator} 
                  onValueChange={(value) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, reviewOperator: value}
                  })}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="=" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="greater_than">Più di</SelectItem>
                    <SelectItem value="less_than">Meno di</SelectItem>
                    <SelectItem value="equal_to">Uguale a</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  value={formData.filters.reviewCount}
                  onChange={(e) => setFormData({
                    ...formData, 
                    filters: {...formData.filters, reviewCount: e.target.value}
                  })}
                  placeholder="numero"
                  min="0"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Opportunities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Opportunità</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Stato Opportunità</Label>
              <Select 
                value={formData.filters.opportunityStatus} 
                onValueChange={(value) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, opportunityStatus: value}
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tutti" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="discovery_programmata">Discovery programmata</SelectItem>
                  <SelectItem value="discovery_completata">Discovery completata</SelectItem>
                  <SelectItem value="discovery_non_presentato">Discovery no-show</SelectItem>
                  <SelectItem value="demo_completata_non_chiusa">Demo completata</SelectItem>
                  <SelectItem value="demo_non_presentato">Demo no-show</SelectItem>
                  <SelectItem value="chiusura">Chiuso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Priorità</Label>
              <Select 
                value={formData.filters.priority} 
                onValueChange={(value) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, priority: value}
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tutte" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="medium">Media</SelectItem>
                  <SelectItem value="low">Bassa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              <Label className="text-sm font-medium">
                Filtro Avanzato: HA/NON HA
                {formData.filters.opportunityStatus && (
                  <span className="text-xs text-gray-500 block">
                    per "{formData.filters.opportunityStatus === 'discovery_programmata' ? 'Discovery programmata' :
                      formData.filters.opportunityStatus === 'discovery_completata' ? 'Discovery completata' :
                      formData.filters.opportunityStatus === 'discovery_non_presentato' ? 'Discovery no-show' :
                      formData.filters.opportunityStatus === 'demo_completata_non_chiusa' ? 'Demo completata' :
                      formData.filters.opportunityStatus === 'demo_non_presentato' ? 'Demo no-show' :
                      formData.filters.opportunityStatus === 'chiusura' ? 'Chiuso' : 'stato selezionato'}"
                  </span>
                )}
              </Label>
              
              <Select 
                value={formData.filters.opportunityNegate ? "non_ha" : "ha"}
                onValueChange={(value) => {
                  setFormData({
                    ...formData, 
                    filters: {
                      ...formData.filters,
                      opportunityNegate: value === "non_ha"
                    }
                  });
                }}
                disabled={!formData.filters.opportunityStatus}
              >
                <SelectTrigger>
                  <SelectValue placeholder={formData.filters.opportunityStatus ? "Seleziona Ha/Non ha" : "Prima seleziona uno stato sopra"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ha">HA questo stato</SelectItem>
                  <SelectItem value="non_ha">NON HA questo stato</SelectItem>
                </SelectContent>
              </Select>



              <Separator className="my-4" />

              <Label className="text-sm font-medium">Filtri Presenza/Assenza</Label>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="has-appointment"
                    checked={formData.filters.hasAppointment === true}
                    onCheckedChange={(checked) => setFormData({
                      ...formData, 
                      filters: {...formData.filters, hasAppointment: checked ? true : undefined}
                    })}
                  />
                  <Label htmlFor="has-appointment" className="text-sm">Ha appuntamenti</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="no-appointment"
                    checked={formData.filters.hasAppointment === false}
                    onCheckedChange={(checked) => setFormData({
                      ...formData, 
                      filters: {...formData.filters, hasAppointment: checked ? false : undefined}
                    })}
                  />
                  <Label htmlFor="no-appointment" className="text-sm">Non ha appuntamenti</Label>
                </div>



                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="has-priority"
                    checked={formData.filters.hasPriority === true}
                    onCheckedChange={(checked) => setFormData({
                      ...formData, 
                      filters: {...formData.filters, hasPriority: checked ? true : undefined}
                    })}
                  />
                  <Label htmlFor="has-priority" className="text-sm">Ha priorità</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="no-priority"
                    checked={formData.filters.hasPriority === false}
                    onCheckedChange={(checked) => setFormData({
                      ...formData, 
                      filters: {...formData.filters, hasPriority: checked ? false : undefined}
                    })}
                  />
                  <Label htmlFor="no-priority" className="text-sm">Non ha priorità</Label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Marketing & Category Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Marketing e Categoria</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Fonte Marketing</Label>
              <Select 
                value={formData.filters.marketing} 
                onValueChange={(value) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, marketing: value}
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tutte le fonti" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Facebook">Facebook</SelectItem>
                  <SelectItem value="Google">Google</SelectItem>
                  <SelectItem value="Instagram">Instagram</SelectItem>
                  <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                  <SelectItem value="Referral">Passaparola</SelectItem>
                  <SelectItem value="Website">Sito web</SelectItem>
                  <SelectItem value="Cold">Cold outreach</SelectItem>
                  <SelectItem value="Event">Eventi</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Categoria Business</Label>
              <Input
                value={formData.filters.category}
                onChange={(e) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, category: e.target.value}
                })}
                placeholder="es. Ristorante, Pizzeria, Bar..."
              />
            </div>

            <div>
              <Label>Tipo Locale (da questionario)</Label>
              <Input
                value={formData.filters.tipoLocale}
                onChange={(e) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, tipoLocale: e.target.value}
                })}
                placeholder="es. ristorante_o_pizzeria_con_servizio_al_tavolo"
              />
            </div>

            <div>
              <Label>Ruolo (da questionario)</Label>
              <Input
                value={formData.filters.ruolo}
                onChange={(e) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, ruolo: e.target.value}
                })}
                placeholder="es. titolare, socio, manager..."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Filtri Data</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="created-today"
                  checked={formData.filters.createdToday}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {
                      ...formData.filters, 
                      createdToday: checked as boolean,
                      // Clear other simple date filters when one is selected
                      createdYesterday: checked ? false : formData.filters.createdYesterday,
                      createdThisWeek: checked ? false : formData.filters.createdThisWeek,
                      createdThisMonth: checked ? false : formData.filters.createdThisMonth,
                      // Clear advanced date filters
                      dateFilter: checked ? "" : formData.filters.dateFilter,
                      dateValue: checked ? "" : formData.filters.dateValue,
                      dateValueEnd: checked ? "" : formData.filters.dateValueEnd
                    }
                  })}
                />
                <Label htmlFor="created-today" className="text-sm">Creati oggi</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="created-yesterday"
                  checked={formData.filters.createdYesterday}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {
                      ...formData.filters, 
                      createdYesterday: checked as boolean,
                      // Clear other simple date filters when one is selected
                      createdToday: checked ? false : formData.filters.createdToday,
                      createdThisWeek: checked ? false : formData.filters.createdThisWeek,
                      createdThisMonth: checked ? false : formData.filters.createdThisMonth,
                      // Clear advanced date filters
                      dateFilter: checked ? "" : formData.filters.dateFilter,
                      dateValue: checked ? "" : formData.filters.dateValue,
                      dateValueEnd: checked ? "" : formData.filters.dateValueEnd
                    }
                  })}
                />
                <Label htmlFor="created-yesterday" className="text-sm">Creati ieri</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="created-this-week"
                  checked={formData.filters.createdThisWeek}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {
                      ...formData.filters, 
                      createdThisWeek: checked as boolean,
                      // Clear other simple date filters when one is selected
                      createdToday: checked ? false : formData.filters.createdToday,
                      createdYesterday: checked ? false : formData.filters.createdYesterday,
                      createdThisMonth: checked ? false : formData.filters.createdThisMonth,
                      // Clear advanced date filters
                      dateFilter: checked ? "" : formData.filters.dateFilter,
                      dateValue: checked ? "" : formData.filters.dateValue,
                      dateValueEnd: checked ? "" : formData.filters.dateValueEnd
                    }
                  })}
                />
                <Label htmlFor="created-this-week" className="text-sm">Questa settimana</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="created-this-month"
                  checked={formData.filters.createdThisMonth}
                  onCheckedChange={(checked) => setFormData({
                    ...formData, 
                    filters: {
                      ...formData.filters, 
                      createdThisMonth: checked as boolean,
                      // Clear other simple date filters when one is selected
                      createdToday: checked ? false : formData.filters.createdToday,
                      createdYesterday: checked ? false : formData.filters.createdYesterday,
                      createdThisWeek: checked ? false : formData.filters.createdThisWeek,
                      // Clear advanced date filters
                      dateFilter: checked ? "" : formData.filters.dateFilter,
                      dateValue: checked ? "" : formData.filters.dateValue,
                      dateValueEnd: checked ? "" : formData.filters.dateValueEnd
                    }
                  })}
                />
                <Label htmlFor="created-this-month" className="text-sm">Questo mese</Label>
              </div>
            </div>

            <Separator className="my-4" />
            
            <div>
              <Label>Filtri Date Avanzati</Label>
              <div className="space-y-3 mt-2">
                <Select 
                  value={formData.filters.dateFilter} 
                  onValueChange={(value) => setFormData({
                    ...formData, 
                    filters: {
                      ...formData.filters, 
                      dateFilter: value,
                      // Clear simple date filters when advanced date filter is selected
                      createdToday: false,
                      createdYesterday: false,
                      createdThisWeek: false,
                      createdThisMonth: false
                    }
                  })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleziona tipo filtro data" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="specific">Data specifica</SelectItem>
                    <SelectItem value="before">Prima di una data</SelectItem>
                    <SelectItem value="after">Dopo una data</SelectItem>
                    <SelectItem value="between">Tra due date</SelectItem>
                    <SelectItem value="month">Mese specifico</SelectItem>
                  </SelectContent>
                </Select>

                {formData.filters.dateFilter && formData.filters.dateFilter !== 'month' && (
                  <div className="space-y-2">
                    <Input
                      type="date"
                      value={formData.filters.dateValue}
                      onChange={(e) => setFormData({
                        ...formData, 
                        filters: {...formData.filters, dateValue: e.target.value}
                      })}
                      placeholder="Seleziona data"
                    />
                    
                    {formData.filters.dateFilter === 'between' && (
                      <Input
                        type="date"
                        value={formData.filters.dateValueEnd}
                        onChange={(e) => setFormData({
                          ...formData, 
                          filters: {...formData.filters, dateValueEnd: e.target.value}
                        })}
                        placeholder="Data fine"
                      />
                    )}
                  </div>
                )}

                {formData.filters.dateFilter === 'month' && (
                  <div className="space-y-2">
                    <Input
                      type="month"
                      value={formData.filters.dateValue}
                      onChange={(e) => setFormData({
                        ...formData, 
                        filters: {...formData.filters, dateValue: e.target.value}
                      })}
                      placeholder="Seleziona mese"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Reset Filters Section */}
            <div className="border-t pt-4">
              <Label className="text-sm font-medium">Gestione Filtri</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      filters: {
                        callStatus: "",
                        lastCallDays: "",
                        callCountOperator: "",
                        callCount: "",
                        opportunityStatus: "",
                        opportunityNegate: false,
                        priority: "",
                        hasAppointment: undefined,
                        hasPhone: undefined,
                        hasEmail: undefined,
                        hasWebsite: undefined,
                        hasInstagram: undefined,
                        hasFacebook: undefined,
                        marketing: "",
                        category: "",
                        tipoLocale: "",
                        ruolo: "",
                        cosaMigliorare: "",
                        createdToday: false,
                        createdYesterday: false,
                        createdThisWeek: false,
                        createdThisMonth: false,
                        dateFilter: "",
                        dateValue: "",
                        dateValueEnd: "",
                        hasReviews: undefined,
                        reviewCount: "",
                        reviewOperator: "",
                        hasOpportunity: undefined,
                        hasPriority: undefined,
                        opportunityFilter: "",
                        hasDiscoveryScheduled: undefined,
                        hasDiscoveryCompleted: undefined,
                        hasDemoCompleted: undefined,
                        isClosed: undefined,
                        isNoShow: undefined
                      }
                    });
                  }}
                  className="text-xs"
                >
                  <X className="w-3 h-3 mr-1" />
                  Azzera tutti i filtri
                </Button>
                
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      filters: {
                        ...formData.filters,
                        dateFilter: "",
                        dateValue: "",
                        dateValueEnd: "",
                        createdToday: false,
                        createdYesterday: false,
                        createdThisWeek: false,
                        createdThisMonth: false
                      }
                    });
                  }}
                  className="text-xs"
                >
                  <Calendar className="w-3 h-3 mr-1" />
                  Azzera filtri data
                </Button>
              </div>
            </div>

            <div>
              <Label>Cosa vuole migliorare (da questionario)</Label>
              <Input
                value={formData.filters.cosaMigliorare}
                onChange={(e) => setFormData({
                  ...formData, 
                  filters: {...formData.filters, cosaMigliorare: e.target.value}
                })}
                placeholder="es. aumentare_coperti_e_fatturato"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Preview */}
      {getActiveFiltersCount() > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Eye className="w-5 h-5" />
                <span>Anteprima in Tempo Reale</span>
              </div>
              <Badge variant="outline">
                {isLoadingPreview ? "Caricamento..." : `${previewLeads.length} lead trovati`}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Active Filters Summary */}
            <div className="mb-4">
              <Label className="text-sm text-muted-foreground">Filtri attivi:</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {Object.entries(formData.filters).map(([key, value]) => {
                  if (value !== "" && value !== undefined && value !== false && value !== null) {
                    return (
                      <Badge key={key} variant="secondary" className="text-xs flex items-center gap-1">
                        <span>{getFilterLabel(key)}: {typeof value === 'boolean' ? 'Sì' : value}</span>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            // Create a function to clear individual filters
                            const clearFilter = (filterKey: string) => {
                              const newFilters = { ...formData.filters };
                              
                              if (typeof newFilters[filterKey as keyof typeof newFilters] === 'boolean') {
                                (newFilters as any)[filterKey] = false;
                              } else {
                                (newFilters as any)[filterKey] = "";
                              }
                              
                              // Special handling for undefined boolean fields
                              if (['hasAppointment', 'hasPhone', 'hasEmail', 'hasWebsite', 'hasInstagram', 'hasFacebook', 'hasReviews', 'hasOpportunity', 'hasPriority', 'hasDiscoveryScheduled', 'hasDiscoveryCompleted', 'hasDemoCompleted', 'isClosed', 'isNoShow'].includes(filterKey)) {
                                (newFilters as any)[filterKey] = undefined;
                              }
                              
                              setFormData({
                                ...formData,
                                filters: newFilters
                              });
                            };
                            
                            clearFilter(key);
                          }}
                          className="ml-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    );
                  }
                  return null;
                })}
              </div>
            </div>

            {/* Lead Preview List */}
            {isLoadingPreview ? (
              <div className="text-center py-4 text-muted-foreground">
                Caricamento anteprima...
              </div>
            ) : previewLeads.length > 0 ? (
              <div className="space-y-2">
                <ScrollArea className="h-64">
                  {previewLeads.slice(0, 20).map((lead: any) => (
                    <div key={lead.id} className="flex items-center justify-between p-3 border rounded-lg mb-2">
                      <div>
                        <div className="font-medium">{lead.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {lead.email && <span>{lead.email}</span>}
                          {lead.phone && <span> • {lead.phone}</span>}
                          {lead.category && <span> • {lead.category}</span>}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {lead.created_at && new Date(lead.created_at).toLocaleDateString('it-IT')}
                      </div>
                    </div>
                  ))}
                </ScrollArea>
                {previewLeads.length > 20 && (
                  <div className="text-center text-sm text-muted-foreground">
                    ... e altri {previewLeads.length - 20} lead
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                Nessun lead corrisponde ai filtri selezionati
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
