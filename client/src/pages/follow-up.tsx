import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
  LayoutGrid,
  List,
  Columns3,
  Eye,
  Sparkles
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

export default function FollowUp() {
  const { toast } = useToast();
  const [selectedLead, setSelectedLead] = useState<FollowUpLead | null>(null);
  const [newInteractionType, setNewInteractionType] = useState<'note' | 'call'>('note');
  const [newInteractionContent, setNewInteractionContent] = useState('');
  const [callAnswered, setCallAnswered] = useState<boolean | null>(null);

  // Fetch leads that need follow-up
  const { data: followUpData, isLoading } = useQuery<FollowUpData>({
    queryKey: ['/api/leads/follow-up'],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
  
  const followUpLeads = followUpData?.all || [];
  const total = followUpData?.total || 0;

  // Add new interaction mutation
  const addInteractionMutation = useMutation({
    mutationFn: async (data: {
      lead_id: number;
      type: 'note' | 'call';
      content: string;
      call_answered?: boolean;
    }) => {
      return apiRequest('POST', `/api/leads/${data.lead_id}/notes`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leads/follow-up'] });
      setSelectedLead(null);
      setNewInteractionContent('');
      setCallAnswered(null);
      toast({
        title: "Interazione registrata",
        description: "L'interazione di follow-up è stata registrata con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante la registrazione dell'interazione.",
        variant: "destructive",
      });
    }
  });

  const handleAddInteraction = () => {
    if (!selectedLead || !newInteractionContent.trim()) {
      toast({
        title: "Errore",
        description: "Seleziona un lead e inserisci il contenuto dell'interazione.",
        variant: "destructive",
      });
      return;
    }

    const interactionData = {
      lead_id: selectedLead.lead_id,
      type: newInteractionType,
      content: newInteractionContent.trim(),
      ...(newInteractionType === 'call' && callAnswered !== null && { call_answered: callAnswered })
    };

    addInteractionMutation.mutate(interactionData);
  };

  const getDaysLabel = (days: number) => {
    if (days === 1) return "1 giorno fa";
    if (days < 7) return `${days} giorni fa`;
    if (days < 14) return `${Math.floor(days / 7)} settimana fa`;
    return `${Math.floor(days / 7)} settimane fa`;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-500">Caricamento lead per follow-up...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center mb-4">
          <Bell className="mr-3 h-8 w-8 text-orange-500" />
          Centro Follow-up
        </h1>
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">🎯 Perché è importante il follow-up?</h2>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="bg-white rounded-lg p-4 border border-blue-100">
              <h3 className="font-semibold text-blue-800 mb-2">📞 Demo Completate Non Chiuse</h3>
              <p className="text-gray-600">Opportunità calde che hanno visto la demo ma non hanno ancora firmato. Massimizza la conversione con follow-up tempestivi.</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-blue-100">
              <h3 className="font-semibold text-red-800 mb-2">❌ Demo Non Presentate</h3>
              <p className="text-gray-600">Lead che non si sono presentati alla demo. Ricontatta subito per riprogrammare e non perdere l'opportunità.</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-blue-100">
              <h3 className="font-semibold text-purple-800 mb-2">🔍 Discovery Non Presentate</h3>
              <p className="text-gray-600">Primo contatto mancato. È fondamentale ricontattare rapidamente per mantenere l'interesse.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Layout Selector */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 border border-purple-200">
          <div className="flex items-center mb-4">
            <Sparkles className="w-6 h-6 text-purple-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">🎨 Scegli il Layout Preferito</h2>
          </div>
          <p className="text-gray-700 mb-6">
            Abbiamo creato 3 layout diversi per organizzare i tuoi follow-up. Prova quello che preferisci:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/follow-up/tabs" className="block">
              <Card className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-blue-300 group">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-200">
                    <LayoutGrid className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">🗂️ Layout Schede</h3>
                  <p className="text-sm text-gray-600">
                    Organizzazione per schede separate. Focus su una categoria alla volta.
                  </p>
                  <Button className="mt-3 w-full bg-blue-600 hover:bg-blue-700">
                    <Eye className="w-4 h-4 mr-2" />
                    Prova questo Layout
                  </Button>
                </CardContent>
              </Card>
            </Link>

            <Link href="/follow-up/collapsible" className="block">
              <Card className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-green-300 group">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-green-200">
                    <List className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">📋 Layout Sezioni</h3>
                  <p className="text-sm text-gray-600">
                    Sezioni apribili/chiudibili. Controllo completo su cosa visualizzare.
                  </p>
                  <Button className="mt-3 w-full bg-green-600 hover:bg-green-700">
                    <Eye className="w-4 h-4 mr-2" />
                    Prova questo Layout
                  </Button>
                </CardContent>
              </Card>
            </Link>

            <Link href="/follow-up/columns" className="block">
              <Card className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-orange-300 group">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-orange-200">
                    <Columns3 className="w-6 h-6 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">📊 Layout Colonne</h3>
                  <p className="text-sm text-gray-600">
                    Tre colonne affiancate. Vista completa e gestione rapida.
                  </p>
                  <Button className="mt-3 w-full bg-orange-600 hover:bg-orange-700">
                    <Eye className="w-4 h-4 mr-2" />
                    Prova questo Layout
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </div>

      {total > 0 ? (
        <div className="grid gap-4">
          {followUpLeads.map((followUpLead: FollowUpLead) => {
            const priorityInfo = priorityConfig[followUpLead.priority];
            const PriorityIcon = priorityInfo.icon;

            return (
              <Card key={followUpLead.lead_id} className={`border-l-4 ${
                followUpLead.priority === 'high' ? 'border-l-red-500 bg-red-50' :
                followUpLead.priority === 'medium' ? 'border-l-yellow-500 bg-yellow-50' :
                'border-l-blue-500 bg-blue-50'
              } hover:shadow-lg transition-all duration-200`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div>
                        <CardTitle className="text-lg">
                          {followUpLead.lead.name}
                          {followUpLead.lead.business_name && (
                            <span className="text-sm text-gray-500 font-normal ml-2">
                              ({followUpLead.lead.business_name})
                            </span>
                          )}
                        </CardTitle>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                          {followUpLead.lead.phone && (
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 mr-1" />
                              {followUpLead.lead.phone}
                            </div>
                          )}
                          {followUpLead.lead.email && (
                            <div className="flex items-center">
                              <Mail className="w-4 h-4 mr-1" />
                              {followUpLead.lead.email}
                            </div>
                          )}
                          {followUpLead.lead.category && (
                            <Badge variant="secondary">
                              {followUpLead.lead.category}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={priorityInfo.color}>
                        <PriorityIcon className="w-3 h-3 mr-1" />
                        Priorità {priorityInfo.label}
                      </Badge>
                    </div>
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

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        onClick={() => setSelectedLead(followUpLead)}
                        className="w-full"
                        data-testid={`button-follow-up-${followUpLead.lead_id}`}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Registra Follow-up
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle>Registra Follow-up per {selectedLead?.lead.name}</DialogTitle>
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
                          <Label htmlFor="interaction-type">Tipo di interazione</Label>
                          <Select
                            value={newInteractionType}
                            onValueChange={(value: 'note' | 'call') => setNewInteractionType(value)}
                          >
                            <SelectTrigger data-testid="select-interaction-type">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="note" data-testid="option-note">
                                <div className="flex items-center">
                                  <MessageSquare className="w-4 h-4 mr-2" />
                                  Messaggio/Email
                                </div>
                              </SelectItem>
                              <SelectItem value="call" data-testid="option-call">
                                <div className="flex items-center">
                                  <PhoneCall className="w-4 h-4 mr-2" />
                                  Chiamata
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {newInteractionType === 'call' && (
                          <div>
                            <Label>Chiamata risposta?</Label>
                            <Select
                              value={callAnswered === null ? "" : callAnswered.toString()}
                              onValueChange={(value) => setCallAnswered(value === "true")}
                            >
                              <SelectTrigger data-testid="select-call-answered">
                                <SelectValue placeholder="Seleziona..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="true" data-testid="option-answered-yes">Sì, risposta</SelectItem>
                                <SelectItem value="false" data-testid="option-answered-no">No, non risposta</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        <div>
                          <Label htmlFor="interaction-content">
                            {newInteractionType === 'call' ? 'Note della chiamata' : 'Contenuto messaggio'}
                          </Label>
                          <Textarea
                            id="interaction-content"
                            data-testid="textarea-interaction-content"
                            placeholder={
                              newInteractionType === 'call' 
                                ? "Descrivi cosa è stato discusso nella chiamata..."
                                : "Descrivi il messaggio inviato al lead..."
                            }
                            value={newInteractionContent}
                            onChange={(e) => setNewInteractionContent(e.target.value)}
                            rows={4}
                          />
                        </div>

                        <Button 
                          onClick={handleAddInteraction}
                          disabled={addInteractionMutation.isPending || !newInteractionContent.trim()}
                          className="w-full"
                          data-testid="button-save-interaction"
                        >
                          {addInteractionMutation.isPending ? (
                            "Registrazione..."
                          ) : (
                            <>
                              {newInteractionType === 'call' ? (
                                <PhoneCall className="w-4 h-4 mr-2" />
                              ) : (
                                <MessageSquare className="w-4 h-4 mr-2" />
                              )}
                              Registra {newInteractionType === 'call' ? 'Chiamata' : 'Messaggio'}
                            </>
                          )}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            );
          })}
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

      {followUpLeads && followUpLeads.length > 0 && (
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Come funziona il sistema
            </h3>
            <ul className="text-sm text-blue-800 space-y-2">
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span>Il sistema monitora automaticamente tutti i tuoi lead</span>
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span>Calcola i giorni dall'ultimo contatto e assegna priorità</span>
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span>Dopo ogni interazione, il timer si resetta automaticamente</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-6 border border-amber-200">
            <h3 className="font-semibold text-amber-900 mb-3 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Tempistiche di follow-up
            </h3>
            <ul className="text-sm text-amber-800 space-y-2">
              <li className="flex items-start">
                <span className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span><strong>Discovery mancate:</strong> follow-up immediato</span>
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-red-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span><strong>Demo mancate:</strong> ricontatta entro 1 giorno</span>
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span><strong>Demo completate:</strong> follow-up ogni 5 giorni</span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}