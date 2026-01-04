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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Users,
  AlertCircle,
  CheckCircle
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

export default function FollowUpLayoutTabs() {
  const { toast } = useToast();
  const [selectedLead, setSelectedLead] = useState<FollowUpLead | null>(null);
  const [newInteractionType, setNewInteractionType] = useState<'note' | 'call'>('note');
  const [newInteractionContent, setNewInteractionContent] = useState('');
  const [callAnswered, setCallAnswered] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState("urgent");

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
      <Card key={`${followUpLead.lead_id}-${followUpLead.opportunity_id}`} className="mb-4 hover:shadow-md transition-shadow border-l-4 border-l-orange-400">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-800 flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-600" />
              {followUpLead.lead.name}
            </CardTitle>
            <Badge className={`text-xs ${priorityConfig[followUpLead.priority].color}`}>
              <PriorityIcon className="w-3 h-3 mr-1" />
              {priorityConfig[followUpLead.priority].label}
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {/* Tipo di follow-up e motivo */}
          <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-gray-800">
                {followUpLead.follow_up_type || 'Follow-up necessario'}
              </h3>
              <Badge className={`text-xs ${
                followUpLead.opportunity_status === 'demo_non_presentato' ? 'bg-red-100 text-red-800' :
                followUpLead.opportunity_status === 'discovery_non_presentato' ? 'bg-purple-100 text-purple-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {followUpLead.opportunity_status?.replace(/_/g, ' ').toUpperCase()}
              </Badge>
            </div>
            <p className="text-sm text-gray-600">
              {followUpLead.follow_up_reason || 'Contatta questo lead per mantenere la relazione attiva.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <Clock className={`w-4 h-4 ${
                followUpLead.priority === 'high' ? 'text-red-500' :
                followUpLead.priority === 'medium' ? 'text-yellow-500' : 'text-blue-500'
              }`} />
              <span className="text-sm">
                Ultimo contatto: <span className="font-semibold">{getDaysLabel(followUpLead.days_since_last_interaction)}</span>
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                Opportunità creata: {new Date(followUpLead.opportunity_created).toLocaleDateString('it-IT')}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className={`w-4 h-4 ${
                followUpLead.priority === 'high' ? 'text-red-500' :
                followUpLead.priority === 'medium' ? 'text-yellow-500' : 'text-blue-500'
              }`} />
              <span className={`text-sm font-medium ${
                followUpLead.priority === 'high' ? 'text-red-600' :
                followUpLead.priority === 'medium' ? 'text-yellow-600' : 'text-blue-600'
              }`}>
                {followUpLead.priority === 'high' ? '🔴 URGENTE' :
                 followUpLead.priority === 'medium' ? '🟡 IMPORTANTE' : '🔵 NORMALE'}
              </span>
            </div>
          </div>

          {/* Contact details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {followUpLead.lead.phone && (
              <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                <Phone className="w-4 h-4 text-green-600" />
                <span className="text-sm">{followUpLead.lead.phone}</span>
              </div>
            )}
            {followUpLead.lead.email && (
              <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                <Mail className="w-4 h-4 text-blue-600" />
                <span className="text-sm">{followUpLead.lead.email}</span>
              </div>
            )}
          </div>

          {followUpLead.lead.category && (
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-1">Categoria business:</p>
              <p className="text-sm">{followUpLead.lead.category}</p>
            </div>
          )}

          {/* Action button */}
          <div className="flex justify-center pt-3 border-t border-gray-100">
            <Dialog>
              <DialogTrigger asChild>
                <Button 
                  onClick={() => setSelectedLead(followUpLead)} 
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Registra Follow-up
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

  // Combina discovery e demo non presentate per il tab "urgente"
  const urgentFollowUps = [...(grouped.discovery_non_presentato || []), ...(grouped.demo_non_presentato || [])];

  return (
    <div className="container mx-auto py-8 px-4" data-testid="follow-up-page">
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <Bell className="w-8 h-8 text-blue-600 mr-3" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Centro Follow-up</h1>
            <p className="text-gray-600">Gestisci i tuoi follow-up organizzati per priorità</p>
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
              <div className="flex space-x-4 text-sm">
                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full">
                  🚨 {counts.discovery_non_presentato + counts.demo_non_presentato} urgenti
                </span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  📅 {counts.demo_completata_non_chiusa} da seguire
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {total > 0 ? (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger 
              value="urgent" 
              className="flex items-center space-x-2"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Urgenti ({counts.discovery_non_presentato + counts.demo_non_presentato})</span>
            </TabsTrigger>
            <TabsTrigger 
              value="demo_completed" 
              className="flex items-center space-x-2"
            >
              <Clock className="w-4 h-4" />
              <span>Demo da Seguire ({counts.demo_completata_non_chiusa})</span>
            </TabsTrigger>
            <TabsTrigger 
              value="all" 
              className="flex items-center space-x-2"
            >
              <Users className="w-4 h-4" />
              <span>Tutti ({total})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="urgent" className="space-y-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-red-900 mb-2 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Follow-up Urgenti - Azione Immediata Richiesta
              </h3>
              <p className="text-sm text-red-800">
                Questi lead richiedono attenzione immediata: non si sono presentati agli appuntamenti programmati.
              </p>
            </div>
            
            <div className="grid gap-4 lg:grid-cols-2">
              {urgentFollowUps.map(renderFollowUpCard)}
            </div>
            
            {urgentFollowUps.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  ✅ Nessun follow-up urgente!
                </h3>
                <p className="text-gray-500">Ottimo lavoro! Non ci sono appuntamenti persi da recuperare.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="demo_completed" className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Demo Completate - Follow-up per Chiusura
              </h3>
              <p className="text-sm text-blue-800">
                Questi lead hanno completato la demo ma non hanno ancora finalizzato l'acquisto.
              </p>
            </div>
            
            <div className="grid gap-4 lg:grid-cols-2">
              {(grouped.demo_completata_non_chiusa || []).map(renderFollowUpCard)}
            </div>
            
            {!counts.demo_completata_non_chiusa && (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  ✅ Tutte le demo sono state seguite!
                </h3>
                <p className="text-gray-500">Non ci sono demo completate che necessitano follow-up.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-6">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Tutti i Follow-up
              </h3>
              <p className="text-sm text-gray-800">
                Vista completa di tutti i follow-up necessari, ordinati per priorità.
              </p>
            </div>
            
            <div className="grid gap-4 lg:grid-cols-2">
              {(followUpData?.all || []).map(renderFollowUpCard)}
            </div>
          </TabsContent>
        </Tabs>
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
    </div>
  );
}