import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  Zap,
  Target,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp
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

export default function FollowUpLayoutColumns() {
  const { toast } = useToast();
  const [selectedLead, setSelectedLead] = useState<FollowUpLead | null>(null);
  const [newInteractionType, setNewInteractionType] = useState<'note' | 'call'>('note');
  const [newInteractionContent, setNewInteractionContent] = useState('');
  const [callAnswered, setCallAnswered] = useState<boolean | null>(null);
  const [visibleItems, setVisibleItems] = useState({
    discovery: 4,
    demo: 4,
    vendite: 4
  });

  // Fetch leads that need follow-up
  const { data: followUpData, isLoading } = useQuery<FollowUpData>({
    queryKey: ['/api/leads/follow-up'],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  const queryClient = useQueryClient();

  // Mutation to add follow-up interaction
  const addInteractionMutation = useMutation({
    mutationFn: async (data: { leadId: number; type: string; content: string; call_answered?: boolean }) => {
      const response = await fetch(`/api/leads/${data.leadId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: data.type,
          content: data.content,
          call_answered: data.call_answered
        })
      });
      if (!response.ok) throw new Error('Network error');
      return response.json();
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

  // Funzione per mostrare/nascondere più elementi
  const toggleShowMore = (type: 'discovery' | 'demo' | 'vendite') => {
    setVisibleItems(prev => ({
      ...prev,
      [type]: prev[type] === 4 ? 999 : 4
    }));
  };
  
  const renderCompactCard = (followUpLead: FollowUpLead) => {
    const PriorityIcon = priorityConfig[followUpLead.priority].icon;
    const priorityColor = followUpLead.priority === 'high' ? 'text-red-600 bg-red-50' : 
                         followUpLead.priority === 'medium' ? 'text-yellow-600 bg-yellow-50' : 'text-blue-600 bg-blue-50';

    return (
      <Card key={`${followUpLead.lead_id}-${followUpLead.opportunity_id}`} className="mb-4 hover:shadow-lg transition-all duration-200 border border-gray-200 hover:border-blue-300">
        <CardContent className="p-5">
          {/* Header con nome e priorità */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-base text-gray-900 mb-1">
                {followUpLead.lead.name}
              </h3>
              {followUpLead.lead.business_name && (
                <p className="text-sm text-gray-600">{followUpLead.lead.business_name}</p>
              )}
            </div>
            <div className={`flex items-center px-3 py-1 rounded-full ${priorityColor} border`}>
              <PriorityIcon className="w-4 h-4 mr-1" />
              <span className="text-xs font-medium">
                {followUpLead.priority === 'high' ? 'ALTA' : followUpLead.priority === 'medium' ? 'MEDIA' : 'NORMALE'}
              </span>
            </div>
          </div>

          {/* Info temporale */}
          <div className="mb-4">
            <div className="flex items-center text-sm text-gray-700 mb-2">
              <Clock className="w-4 h-4 mr-2 text-gray-500" />
              <span className="font-medium">{getDaysLabel(followUpLead.days_since_last_interaction)}</span>
            </div>
            {followUpLead.lead.phone && (
              <div className="flex items-center text-sm text-gray-600">
                <Phone className="w-4 h-4 mr-2 text-green-600" />
                <span>{followUpLead.lead.phone}</span>
              </div>
            )}
          </div>

          {/* Bottone di azione */}
          <Dialog>
            <DialogTrigger asChild>
              <Button 
                onClick={() => setSelectedLead(followUpLead)} 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Contatta ora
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
            <p className="text-gray-600">Gestione organizzata per tipologia di follow-up</p>
          </div>
        </div>

        {total > 0 && (
          <div className="bg-blue-50 rounded-lg p-6 mb-8 border border-blue-200">
            <div className="text-center">
              <AlertCircle className="w-10 h-10 text-blue-600 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-blue-900 mb-2">
                {total} Follow-up in Attesa
              </h2>
              <p className="text-blue-700">
                Organizzati per colonne per una gestione più efficiente
              </p>
            </div>
          </div>
        )}
      </div>

      {total > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonna 1: Discovery Non Presentate */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-purple-200 shadow-sm">
              <div className="bg-purple-50 px-6 py-4 border-b border-purple-200 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-purple-900 flex items-center">
                      <Zap className="w-5 h-5 mr-2" />
                      Discovery Non Presentate
                    </h2>
                    <p className="text-sm text-purple-700 mt-1">Priorità massima - Ricontatta subito</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {(grouped?.discovery_non_presentato || []).length > visibleItems.discovery && (
                      <div className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded">
                        Mostra {Math.min(visibleItems.discovery, (grouped?.discovery_non_presentato || []).length)} di {(grouped?.discovery_non_presentato || []).length}
                      </div>
                    )}
                    <div className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full font-semibold text-sm">
                      {counts?.discovery_non_presentato || 0}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <ScrollArea className="h-[650px] pr-2">
                {(grouped?.discovery_non_presentato || []).length > 0 ? (
                  <div className="space-y-3">
                    {(grouped?.discovery_non_presentato || []).slice(0, visibleItems.discovery).map(renderCompactCard)}
                    {(grouped?.discovery_non_presentato || []).length > visibleItems.discovery && (
                      <div className="text-center py-4">
                        <Button 
                          variant="outline" 
                          onClick={() => toggleShowMore('discovery')}
                          className="text-purple-700 border-purple-300 hover:bg-purple-50"
                        >
                          <ChevronDown className="w-4 h-4 mr-2" />
                          Mostra altri {(grouped?.discovery_non_presentato || []).length - visibleItems.discovery} lead
                        </Button>
                      </div>
                    )}
                    {visibleItems.discovery > 4 && (grouped?.discovery_non_presentato || []).length > 4 && (
                      <div className="text-center py-4">
                        <Button 
                          variant="outline" 
                          onClick={() => toggleShowMore('discovery')}
                          className="text-purple-700 border-purple-300 hover:bg-purple-50"
                        >
                          <ChevronUp className="w-4 h-4 mr-2" />
                          Mostra meno
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
                    <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-800 mb-2">
                      Perfetto!
                    </h3>
                    <p className="text-green-600">Nessuna discovery persa da recuperare.</p>
                  </div>
                )}
              </ScrollArea>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800 mb-2 flex items-center">
                <Bell className="w-4 h-4 mr-1" />
                Strategia Consigliata
              </h4>
              <p className="text-sm text-purple-700">
                Ricontatta immediatamente. Proponi nuovi orari e chiedi il canale preferito (WhatsApp/email).
              </p>
            </div>
          </div>

          {/* Colonna 2: Demo Non Presentate */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-red-200 shadow-sm">
              <div className="bg-red-50 px-6 py-4 border-b border-red-200 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-red-900 flex items-center">
                      <AlertTriangle className="w-5 h-5 mr-2" />
                      Demo Non Presentate
                    </h2>
                    <p className="text-sm text-red-700 mt-1">Priorità alta - Recupera l'interesse</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {(grouped?.demo_non_presentato || []).length > visibleItems.demo && (
                      <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                        Mostra {Math.min(visibleItems.demo, (grouped?.demo_non_presentato || []).length)} di {(grouped?.demo_non_presentato || []).length}
                      </div>
                    )}
                    <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full font-semibold text-sm">
                      {counts?.demo_non_presentato || 0}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <ScrollArea className="h-[650px] pr-2">
                {(grouped?.demo_non_presentato || []).length > 0 ? (
                  <div className="space-y-3">
                    {(grouped?.demo_non_presentato || []).slice(0, visibleItems.demo).map(renderCompactCard)}
                    {(grouped?.demo_non_presentato || []).length > visibleItems.demo && (
                      <div className="text-center py-4">
                        <Button 
                          variant="outline" 
                          onClick={() => toggleShowMore('demo')}
                          className="text-red-700 border-red-300 hover:bg-red-50"
                        >
                          <ChevronDown className="w-4 h-4 mr-2" />
                          Mostra altri {(grouped?.demo_non_presentato || []).length - visibleItems.demo} lead
                        </Button>
                      </div>
                    )}
                    {visibleItems.demo > 4 && (grouped?.demo_non_presentato || []).length > 4 && (
                      <div className="text-center py-4">
                        <Button 
                          variant="outline" 
                          onClick={() => toggleShowMore('demo')}
                          className="text-red-700 border-red-300 hover:bg-red-50"
                        >
                          <ChevronUp className="w-4 h-4 mr-2" />
                          Mostra meno
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
                    <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-800 mb-2">
                      Eccellente!
                    </h3>
                    <p className="text-green-600">Tutte le demo sono state presentate.</p>
                  </div>
                )}
              </ScrollArea>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-semibold text-red-800 mb-2 flex items-center">
                <Target className="w-4 h-4 mr-1" />
                Strategia Consigliata
              </h4>
              <p className="text-sm text-red-700">
                Chiedi il motivo dell'assenza. Proponi una demo breve (15min) per recuperare l'interesse.
              </p>
            </div>
          </div>

          {/* Colonna 3: Demo Completate Non Chiuse */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-blue-200 shadow-sm">
              <div className="bg-blue-50 px-6 py-4 border-b border-blue-200 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-blue-900 flex items-center">
                      <Target className="w-5 h-5 mr-2" />
                      Demo Completate
                    </h2>
                    <p className="text-sm text-blue-700 mt-1">Opportunità di vendita - Chiudi il contratto</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {(grouped?.demo_completata_non_chiusa || []).length > visibleItems.vendite && (
                      <div className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                        Mostra {Math.min(visibleItems.vendite, (grouped?.demo_completata_non_chiusa || []).length)} di {(grouped?.demo_completata_non_chiusa || []).length}
                      </div>
                    )}
                    <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold text-sm">
                      {counts?.demo_completata_non_chiusa || 0}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <ScrollArea className="h-[650px] pr-2">
                {(grouped?.demo_completata_non_chiusa || []).length > 0 ? (
                  <div className="space-y-3">
                    {(grouped?.demo_completata_non_chiusa || []).slice(0, visibleItems.vendite).map(renderCompactCard)}
                    {(grouped?.demo_completata_non_chiusa || []).length > visibleItems.vendite && (
                      <div className="text-center py-4">
                        <Button 
                          variant="outline" 
                          onClick={() => toggleShowMore('vendite')}
                          className="text-blue-700 border-blue-300 hover:bg-blue-50"
                        >
                          <ChevronDown className="w-4 h-4 mr-2" />
                          Mostra altri {(grouped?.demo_completata_non_chiusa || []).length - visibleItems.vendite} lead
                        </Button>
                      </div>
                    )}
                    {visibleItems.vendite > 4 && (grouped?.demo_completata_non_chiusa || []).length > 4 && (
                      <div className="text-center py-4">
                        <Button 
                          variant="outline" 
                          onClick={() => toggleShowMore('vendite')}
                          className="text-blue-700 border-blue-300 hover:bg-blue-50"
                        >
                          <ChevronUp className="w-4 h-4 mr-2" />
                          Mostra meno
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
                    <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-800 mb-2">
                      Fantastico!
                    </h3>
                    <p className="text-green-600">Tutte le vendite sono state chiuse con successo.</p>
                  </div>
                )}
              </ScrollArea>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                Strategia Consigliata
              </h4>
              <p className="text-sm text-blue-700">
                Lead caldi! Raccogli feedback sulla demo e gestisci le obiezioni per chiudere la vendita.
              </p>
            </div>
          </div>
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
              <ul className="text-left space-y-1 max-w-md mx-auto">
                <li>• Controlla di nuovo domani per nuovi follow-up</li>
                <li>• Concentrati su nuove demo e discovery</li>
                <li>• Mantieni alta la qualità del servizio</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Riepilogo compatto */}
      {total > 0 && (
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Riepilogo Follow-up</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Zap className="w-8 h-8 text-purple-600" />
              </div>
              <p className="text-2xl font-bold text-purple-800">{counts?.discovery_non_presentato || 0}</p>
              <p className="text-sm font-medium text-purple-700">Discovery Mancate</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <p className="text-2xl font-bold text-red-800">{counts?.demo_non_presentato || 0}</p>
              <p className="text-sm font-medium text-red-700">Demo Mancate</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Target className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-blue-800">{counts?.demo_completata_non_chiusa || 0}</p>
              <p className="text-sm font-medium text-blue-700">Vendite da Chiudere</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}