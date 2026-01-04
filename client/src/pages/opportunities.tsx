import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Target, 
  Calendar, 
  Phone, 
  Mail, 
  Globe, 
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  PlayCircle,
  PauseCircle,
  TrendingUp,
  Eye,
  Edit,
  Save,
  User
} from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Opportunity status configurations
const opportunityStatuses = [
  { value: 'discovery_programmata', label: 'Discovery programmata', color: 'bg-blue-100 text-blue-800', icon: Calendar },
  { value: 'discovery_completata', label: 'Discovery completata', color: 'bg-teal-100 text-teal-800', icon: CheckCircle },
  { value: 'discovery_rischedulata', label: 'Discovery rischedulata', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  { value: 'discovery_non_presentato', label: 'Discovery non presentato', color: 'bg-red-100 text-red-800', icon: XCircle },
  { value: 'demo_programmata', label: 'Demo programmata', color: 'bg-purple-100 text-purple-800', icon: PlayCircle },
  { value: 'demo_completata_non_chiusa', label: 'Demo completata non chiusa', color: 'bg-orange-100 text-orange-800', icon: AlertCircle },
  { value: 'demo_non_presentato', label: 'Demo non presentato', color: 'bg-red-100 text-red-800', icon: XCircle },
  { value: 'demo_rischedulata', label: 'Demo rischedulata', color: 'bg-yellow-100 text-yellow-800', icon: PauseCircle },
  { value: 'chiusura', label: 'Chiusura', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  { value: 'demo_follow_up', label: 'Demo follow-up', color: 'bg-indigo-100 text-indigo-800', icon: TrendingUp },
];

interface OpportunityWithLead {
  id: number;
  lead_id: number;
  type: string;
  content: string;
  opportunity_status: string | null;
  scheduled_date: string | null;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  lead: {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    website: string | null;
    address: string | null;
  };
}

export default function Opportunities() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"today" | "week" | "all">("today");
  const [editingOpportunity, setEditingOpportunity] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState<string>("");
  const [editPriority, setEditPriority] = useState<string>("");

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: opportunities, isLoading } = useQuery<OpportunityWithLead[]>({
    queryKey: ['/api/opportunities'],
  });

  const updateOpportunityMutation = useMutation({
    mutationFn: async ({ id, status, priority }: { id: number; status: string; priority: string }) => {
      const response = await fetch(`/api/opportunities/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          opportunity_status: status,
          priority: priority
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to update opportunity');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/opportunities'] });
      // Invalidate daily activity logs and metrics for today
      const today = new Date().toISOString().split('T')[0];
      queryClient.invalidateQueries({ queryKey: [`/api/daily-activity-logs/${today}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/daily-metrics/${today}`] });
      setEditingOpportunity(null);
      toast({
        title: "Opportunità aggiornata",
        description: "Le modifiche sono state salvate con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile aggiornare l'opportunità.",
        variant: "destructive",
      });
    },
  });

  const filteredOpportunities = opportunities?.filter(opp => {
    const matchesStatus = statusFilter === "all" || opp.opportunity_status === statusFilter;
    const matchesPriority = priorityFilter === "all" || opp.priority === priorityFilter;
    const matchesSearch = searchTerm === "" || 
      opp.lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opp.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesPriority && matchesSearch;
  }) || [];

  // Group opportunities by date
  const groupedOpportunities = filteredOpportunities.reduce((acc, opp) => {
    let dateKey = 'No date';
    if (opp.scheduled_date) {
      const date = new Date(opp.scheduled_date);
      dateKey = date.toLocaleDateString('it-IT', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } else {
      const date = new Date(opp.created_at);
      dateKey = `Creata il ${date.toLocaleDateString('it-IT')}`;
    }
    
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(opp);
    return acc;
  }, {} as Record<string, OpportunityWithLead[]>);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleEdit = (opportunity: OpportunityWithLead) => {
    setEditingOpportunity(opportunity.id);
    setEditStatus(opportunity.opportunity_status || '');
    setEditPriority(opportunity.priority);
  };

  const handleSave = () => {
    if (editingOpportunity && editStatus && editPriority) {
      updateOpportunityMutation.mutate({
        id: editingOpportunity,
        status: editStatus,
        priority: editPriority as 'low' | 'medium' | 'high'
      });
    }
  };

  const handleCancel = () => {
    setEditingOpportunity(null);
    setEditStatus("");
    setEditPriority("");
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <header className="relative overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-red-50 rounded-2xl border border-pink-200/30 shadow-lg">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-600/5 to-red-600/5"></div>
        <div className="relative px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg">
                <Target className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-900 via-rose-900 to-red-900 bg-clip-text text-transparent">
                  Gestione Opportunità
                </h1>
                <div className="flex items-center mt-2 space-x-2">
                  <div className="w-2 h-2 rounded-full bg-pink-500"></div>
                  <p className="text-gray-700 font-medium">
                    Monitora e gestisci tutte le opportunità di vendita organizzate per giorno
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-pink-200/50">
                  <svg className="w-4 h-4 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span className="text-pink-800 font-medium">Pipeline View</span>
                </div>
                <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-rose-200/50">
                  <svg className="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-rose-800 font-medium">Time Tracking</span>
                </div>
              </div>
              <Badge variant="outline" className="text-sm bg-white/80 backdrop-blur-sm border-pink-200">
                {filteredOpportunities.length} opportunità
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Filters */}
      <Card className="border-slate-200">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Cerca</label>
              <Input
                placeholder="Nome lead o contenuto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Stato</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tutti gli stati</SelectItem>
                  {opportunityStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Priorità</label>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tutte le priorità</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="medium">Media</SelectItem>
                  <SelectItem value="low">Bassa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setPriorityFilter("all");
                }}
                className="w-full"
              >
                Reset Filtri
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Opportunities by Day - Table View */}
      {filteredOpportunities.length === 0 ? (
        <Card className="border-slate-200">
          <CardContent className="p-12 text-center">
            <Target className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              {opportunities?.length === 0 ? "Nessuna opportunità trovata" : "Nessun risultato"}
            </h3>
            <p className="text-gray-500">
              {opportunities?.length === 0 
                ? "Inizia creando opportunità dalla pagina CRM Leads"
                : "Modifica i filtri per visualizzare più risultati"
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedOpportunities)
            .sort(([a], [b]) => {
              // Sort by date - today first, then future dates, then past dates
              if (a.includes('Creata il') && !b.includes('Creata il')) return 1;
              if (!a.includes('Creata il') && b.includes('Creata il')) return -1;
              return a.localeCompare(b);
            })
            .map(([dateKey, dayOpportunities]) => (
            <Card key={dateKey} className="border-slate-200">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                <CardTitle className="flex items-center space-x-2 text-slate-800">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <span>{dateKey}</span>
                  <Badge variant="secondary" className="ml-auto">
                    {dayOpportunities.length} opportunità
                  </Badge>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-[250px]">Lead</TableHead>
                      <TableHead>Stato</TableHead>
                      <TableHead>Priorità</TableHead>
                      <TableHead className="w-[300px]">Descrizione</TableHead>
                      <TableHead>Orario</TableHead>
                      <TableHead className="w-[120px]">Azioni</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dayOpportunities.map((opportunity) => {
                      const statusConfig = opportunityStatuses.find(s => s.value === opportunity.opportunity_status);
                      const StatusIcon = statusConfig?.icon || Target;
                      const isEditing = editingOpportunity === opportunity.id;
                      
                      return (
                        <TableRow key={opportunity.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium text-gray-900">{opportunity.lead.name}</div>
                              <div className="text-xs text-gray-500 space-y-1">
                                {opportunity.lead.phone && (
                                  <div className="flex items-center">
                                    <Phone className="w-3 h-3 mr-1" />
                                    {opportunity.lead.phone}
                                  </div>
                                )}
                                {opportunity.lead.email && (
                                  <div className="flex items-center">
                                    <Mail className="w-3 h-3 mr-1" />
                                    {opportunity.lead.email}
                                  </div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            {isEditing ? (
                              <Select value={editStatus} onValueChange={setEditStatus}>
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {opportunityStatuses.map((status) => (
                                    <SelectItem key={status.value} value={status.value}>
                                      <div className="flex items-center space-x-2">
                                        <status.icon className="w-4 h-4" />
                                        <span>{status.label}</span>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <Badge className={statusConfig?.color || 'bg-gray-100 text-gray-800'}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {statusConfig?.label || 'Stato sconosciuto'}
                              </Badge>
                            )}
                          </TableCell>
                          
                          <TableCell>
                            {isEditing ? (
                              <Select value={editPriority} onValueChange={setEditPriority}>
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="low">
                                    <div className="flex items-center space-x-2">
                                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                      <span>Bassa</span>
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="medium">
                                    <div className="flex items-center space-x-2">
                                      <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                      <span>Media</span>
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="high">
                                    <div className="flex items-center space-x-2">
                                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                      <span>Alta</span>
                                    </div>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <Badge variant="outline" className={getPriorityColor(opportunity.priority)}>
                                <div className={`w-2 h-2 rounded-full mr-1 ${
                                  opportunity.priority === 'high' ? 'bg-red-500' :
                                  opportunity.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                                }`}></div>
                                {opportunity.priority === 'high' ? 'Alta' : 
                                 opportunity.priority === 'medium' ? 'Media' : 'Bassa'}
                              </Badge>
                            )}
                          </TableCell>
                          
                          <TableCell>
                            <div className="text-sm text-gray-700 line-clamp-2">
                              {opportunity.content}
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="text-xs text-gray-600">
                              {opportunity.scheduled_date ? (
                                new Date(opportunity.scheduled_date).toLocaleTimeString('it-IT', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })
                              ) : (
                                <span className="text-gray-400">Non programmato</span>
                              )}
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {isEditing ? (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={handleSave}
                                    disabled={updateOpportunityMutation.isPending}
                                    className="h-8 w-8 p-0"
                                  >
                                    <Save className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleCancel}
                                    className="h-8 w-8 p-0"
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEdit(opportunity)}
                                    className="h-8 w-8 p-0"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      window.location.href = `/crm`;
                                      localStorage.setItem('selectedLeadId', opportunity.lead_id.toString());
                                    }}
                                    className="h-8 w-8 p-0"
                                  >
                                    <User className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}