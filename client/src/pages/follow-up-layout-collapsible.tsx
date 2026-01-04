import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Bell, 
  Phone, 
  MessageSquare, 
  Clock, 
  AlertTriangle, 
  User, 
  Mail, 
  Globe,
  MapPin,
  Calendar,
  TrendingUp,
  PhoneCall,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Target,
  Zap
} from "lucide-react";

interface FollowUpLead {
  lead_id: number;
  opportunity_id: number;
  opportunity_created: string;
  opportunity_status: string;
  days_since_last_interaction: number;
  last_interaction_date: string;
  next_follow_up_due: boolean;
  priority: 'normal' | 'medium' | 'high';
  follow_up_type?: string;
  follow_up_reason?: string;
  lead: {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    business_name: string | null;
    category: string | null;
  };
}

interface FollowUpData {
  all: FollowUpLead[];
  grouped: {
    discovery_non_presentato: FollowUpLead[];
    demo_non_presentato: FollowUpLead[];
    demo_completata_non_chiusa: FollowUpLead[];
  };
  total: number;
  counts: {
    discovery_non_presentato: number;
    demo_non_presentato: number;
    demo_completata_non_chiusa: number;
  };
}

const priorityConfig = {
  normal: { label: 'Normale', color: 'bg-blue-100 text-blue-800', icon: Clock },
  medium: { label: 'Media', color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
  high: { label: 'Alta', color: 'bg-red-100 text-red-800', icon: TrendingUp }
};

export default function FollowUpLayoutCollapsible() {
  const { toast } = useToast();
  const [selectedLead, setSelectedLead] = useState<FollowUpLead | null>(null);
  const [newInteractionType, setNewInteractionType] = useState<'note' | 'call'>('note');
  const [newInteractionContent, setNewInteractionContent] = useState('');
  const [callAnswered, setCallAnswered] = useState<boolean | null>(null);
  
  // Section visibility state
  const [discoveryOpen, setDiscoveryOpen] = useState(true);
  const [demoNoShowOpen, setDemoNoShowOpen] = useState(true);
  const [demoCompletedOpen, setDemoCompletedOpen] = useState(true);

  // Fetch leads that need follow-up
  const { data: followUpData, isLoading } = useQuery<FollowUpData>({
    queryKey: ['/api/leads/follow-up'],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  const queryClient = useQueryClient();

  // Mutation to add follow-up interaction
  const addInteractionMutation = useMutation({
    mutationFn: async (data: { leadId: number; type: string; content: string; call_answered?: boolean }) => {
      const { apiRequest } = await import('@/lib/queryClient');
      return apiRequest(`/api/leads/${data.leadId}/notes`, {
        method: 'POST',
        body: {
          type: data.type,
          content: data.content,
          call_answered: data.call_answered
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leads/follow-up'] });
      toast({
        title: "✅ Follow-up registrato",
        description: "L'interazione è stata registrata con successo. Il lead è stato aggiornato.",
        duration: 3000,
      });
      setSelectedLead(null);
      setNewInteractionContent('');
      setCallAnswered(null);
    },
    onError: (error) => {
      toast({
        title: "❌ Errore",
        description: "Errore durante la registrazione del follow-up. Riprova.",
        variant: "destructive",
        duration: 5000,
      });
    }
  });

  const handleAddInteraction = () => {
    if (!selectedLead || !newInteractionContent.trim()) {
      toast({
        title: "⚠️ Attenzione",
        description: "Inserisci il contenuto dell'interazione.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    addInteractionMutation.mutate({
      leadId: selectedLead.lead_id,
      type: newInteractionType,
      content: newInteractionContent,
      call_answered: newInteractionType === 'call' ? callAnswered || undefined : undefined
    });
  };

  const getDaysLabel = (days: number): string => {
    if (days === 0) return 'Oggi';
    if (days === 1) return 'Ieri';
    return `${days} giorni fa`;
  };

  const renderFollowUpCard = (followUpLead: FollowUpLead) => {
    const PriorityIcon = priorityConfig[followUpLead.priority].icon;

    return (
      <Card key={`${followUpLead.lead_id}-${followUpLead.opportunity_id}`} className="mb-3 hover:shadow-md transition-all border-l-4 border-l-blue-400">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <User className="w-4 h-4 mr-2 text-blue-600" />
              <h4 className="font-semibold text-gray-800">{followUpLead.lead.name}</h4>
            </div>
            <Badge className={`text-xs ${priorityConfig[followUpLead.priority].color}`}>
              <PriorityIcon className="w-3 h-3 mr-1" />
              {priorityConfig[followUpLead.priority].label}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div className="flex items-center space-x-2 text-sm">
              <Clock className="w-3 h-3 text-gray-500" />
              <span>Ultimo contatto: <strong>{getDaysLabel(followUpLead.days_since_last_interaction)}</strong></span>
            </div>
            {followUpLead.lead.phone && (
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="w-3 h-3 text-green-600" />
                <span>{followUpLead.lead.phone}</span>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Dialog>
              <DialogTrigger asChild>
                <Button 
                  size="sm"
                  onClick={() => setSelectedLead(followUpLead)} 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <MessageSquare className="w-3 h-3 mr-1" />
                  Contatta
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center text-lg">
                    <PhoneCall className="w-5 h-5 mr-2 text-blue-600" />
                    Follow-up con {selectedLead?.lead.name}
                  </DialogTitle>
                  <DialogDescription className="text-gray-600">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                      <p className="text-sm text-blue-800">
                        <strong>Tipo:</strong> {selectedLead?.follow_up_type || 'Follow-up generico'}
                      </p>
                      <p className="text-xs text-blue-600 mt-1">
                        {selectedLead?.follow_up_reason || 'Mantieni il contatto con questo lead.'}
                      </p>
                    </div>
                    Registra la tua interazione di follow-up per mantenere traccia dei contatti.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="interaction-type" className="text-sm font-medium">Tipo di interazione</Label>
                    <Select value={newInteractionType} onValueChange={(value: 'note' | 'call') => setNewInteractionType(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="note">📝 Nota</SelectItem>
                        <SelectItem value="call">📞 Chiamata</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {newInteractionType === 'call' && (
                    <div>
                      <Label className="text-sm font-medium">La chiamata è andata a buon fine?</Label>
                      <Select value={callAnswered?.toString() || ''} onValueChange={(value) => setCallAnswered(value === 'true' ? true : value === 'false' ? false : null)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">✅ Sì, risposto</SelectItem>
                          <SelectItem value="false">❌ Non risposto</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="interaction-content" className="text-sm font-medium">Descrizione dell'interazione</Label>
                    <Textarea
                      id="interaction-content"
                      value={newInteractionContent}
                      onChange={(e) => setNewInteractionContent(e.target.value)}
                      placeholder="Scrivi qui cosa è stato discusso, accordi presi, prossimi passi..."
                      rows={4}
                      className="mt-1"
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <DialogTrigger asChild>
                      <Button variant="outline" onClick={() => setSelectedLead(null)}>Annulla</Button>
                    </DialogTrigger>
                    <Button 
                      onClick={handleAddInteraction}
                      disabled={addInteractionMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {addInteractionMutation.isPending ? 'Salvando...' : 'Salva Follow-up'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center">
          <Clock className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p>Caricamento follow-up...</p>
        </div>
      </div>
    );
  }

  const counts = followUpData?.counts || {};
  const grouped = followUpData?.grouped || {};
  const total = followUpData?.total || 0;

  return (
    <div className="container mx-auto py-8 px-4" data-testid="follow-up-page">
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <Bell className="w-8 h-8 text-blue-600 mr-3" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Centro Follow-up</h1>
            <p className="text-gray-600">Gestisci i tuoi follow-up organizzati per tipologia</p>
          </div>
        </div>

        {total > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 mb-6 border border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertCircle className="w-6 h-6 text-blue-600 mr-2" />
                <span className="font-semibold text-blue-900">
                  Hai {total} follow-up da completare
                </span>
              </div>
              <div className="text-sm text-blue-800">
                Espandi le sezioni per visualizzare i dettagli
              </div>
            </div>
          </div>
        )}
      </div>

      {total > 0 ? (
        <div className="space-y-6">
          {/* Discovery Non Presentate */}
          <Collapsible open={discoveryOpen} onOpenChange={setDiscoveryOpen}>
            <CollapsibleTrigger asChild>
              <Card className="cursor-pointer hover:shadow-lg transition-all border border-purple-200 bg-gradient-to-r from-purple-50 to-purple-100">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                        <Zap className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-purple-900">
                          🚨 Discovery Non Presentate
                        </CardTitle>
                        <p className="text-sm text-purple-700">
                          Lead che non si sono presentati alla chiamata di discovery
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className="bg-purple-200 text-purple-800 font-semibold px-3 py-1">
                        {counts.discovery_non_presentato} Lead
                      </Badge>
                      {discoveryOpen ? <ChevronDown className="w-5 h-5 text-purple-700" /> : <ChevronRight className="w-5 h-5 text-purple-700" />}
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 mt-2">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-purple-800">
                  <strong>Priorità MASSIMA:</strong> Questi lead hanno saltato il primo appuntamento. Ricontatta immediatamente per riprogrammare.
                </p>
              </div>
              {(grouped.discovery_non_presentato || []).map(renderFollowUpCard)}
              {!counts.discovery_non_presentato && (
                <div className="text-center py-6 bg-green-50 rounded-lg">
                  <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-green-800">Nessuna discovery persa! Ottimo lavoro!</p>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Demo Non Presentate */}
          <Collapsible open={demoNoShowOpen} onOpenChange={setDemoNoShowOpen}>
            <CollapsibleTrigger asChild>
              <Card className="cursor-pointer hover:shadow-lg transition-all border border-red-200 bg-gradient-to-r from-red-50 to-red-100">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-red-900">
                          ⚠️ Demo Non Presentate
                        </CardTitle>
                        <p className="text-sm text-red-700">
                          Lead che non si sono presentati alla demo programmata
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className="bg-red-200 text-red-800 font-semibold px-3 py-1">
                        {counts.demo_non_presentato} Lead
                      </Badge>
                      {demoNoShowOpen ? <ChevronDown className="w-5 h-5 text-red-700" /> : <ChevronRight className="w-5 h-5 text-red-700" />}
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 mt-2">
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-red-800">
                  <strong>Priorità ALTA:</strong> Questi lead erano interessati ma hanno saltato la demo. Ricontatta entro 24 ore per capire il motivo.
                </p>
              </div>
              {(grouped.demo_non_presentato || []).map(renderFollowUpCard)}
              {!counts.demo_non_presentato && (
                <div className="text-center py-6 bg-green-50 rounded-lg">
                  <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-green-800">Tutte le demo sono state presentate!</p>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Demo Completate Non Chiuse */}
          <Collapsible open={demoCompletedOpen} onOpenChange={setDemoCompletedOpen}>
            <CollapsibleTrigger asChild>
              <Card className="cursor-pointer hover:shadow-lg transition-all border border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                        <Target className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-blue-900">
                          🎯 Demo Completate - Da Chiudere
                        </CardTitle>
                        <p className="text-sm text-blue-700">
                          Lead che hanno visto la demo ma non hanno ancora acquistato
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className="bg-blue-200 text-blue-800 font-semibold px-3 py-1">
                        {counts.demo_completata_non_chiusa} Lead
                      </Badge>
                      {demoCompletedOpen ? <ChevronDown className="w-5 h-5 text-blue-700" /> : <ChevronRight className="w-5 h-5 text-blue-700" />}
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 mt-2">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-blue-800">
                  <strong>Opportunità di Vendita:</strong> Questi lead sono caldi! Hanno visto la demo, ora aiutali a prendere la decisione finale.
                </p>
              </div>
              {(grouped.demo_completata_non_chiusa || []).map(renderFollowUpCard)}
              {!counts.demo_completata_non_chiusa && (
                <div className="text-center py-6 bg-green-50 rounded-lg">
                  <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-green-800">Tutte le demo sono state chiuse!</p>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        </div>
      ) : (
        <Card className="border-dashed border-2 border-gray-300">
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              ✅ Ottimo lavoro! Nessun follow-up urgente
            </h3>
            <p className="text-gray-600 mb-4">
              Tutti i tuoi lead sono stati contattati di recente.
            </p>
            <div className="bg-green-50 rounded-lg p-4 text-sm text-green-800">
              <p className="font-semibold mb-2">🎆 Continua così:</p>
              <ul className="text-left space-y-1">
                <li>• Controlla di nuovo domani per nuovi follow-up</li>
                <li>• Concentrati su nuove demo e discovery</li>
                <li>• Mantieni alta la qualità del servizio</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Panel */}
      {total > 0 && (
        <div className="mt-8 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Come utilizzare questo layout
          </h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-700">
            <div className="bg-white rounded-lg p-3">
              <p className="font-semibold text-purple-900 mb-1">📱 Discovery</p>
              <p>Primi contatti mancati - massima priorità</p>
            </div>
            <div className="bg-white rounded-lg p-3">
              <p className="font-semibold text-red-900 mb-1">⚠️ Demo</p>
              <p>Demo saltate - alta priorità di recupero</p>
            </div>
            <div className="bg-white rounded-lg p-3">
              <p className="font-semibold text-blue-900 mb-1">🎯 Chiusura</p>
              <p>Lead caldi da convertire in vendita</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}