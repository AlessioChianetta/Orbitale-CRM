import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Bell, 
  Plus, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Trash2, 
  Edit, 
  Timer,
  Phone,
  Calendar,
  Target,
  User,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Reminder {
  id: number;
  leadId: number;
  title: string;
  description?: string;
  reminderDate: string;
  reminderTime?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'active' | 'completed' | 'snoozed' | 'cancelled';
  reminderType: 'general' | 'call' | 'meeting' | 'follow_up' | 'demo' | 'closing';
  snoozeUntil?: string;
  leadName?: string;
  createdAt: string;
}

interface ReminderManagerProps {
  leadId?: number;
  leadName?: string;
  showAll?: boolean;
}

export default function ReminderManager({ leadId, leadName, showAll = false }: ReminderManagerProps) {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [showAllReminders, setShowAllReminders] = useState(false);
  
  // Feedback dialog state
  const [feedbackDialog, setFeedbackDialog] = useState<{
    isOpen: boolean;
    reminder: Reminder | null;
    feedback: string;
  }>({ isOpen: false, reminder: null, feedback: '' });

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    reminderDate: "",
    reminderTime: "09:00",
    priority: "medium" as const,
    reminderType: "general" as const
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!showCreateDialog && !editingReminder) {
      setFormData({
        title: "",
        description: "",
        reminderDate: "",
        reminderTime: "09:00",
        priority: "medium",
        reminderType: "general"
      });
    }
  }, [showCreateDialog, editingReminder]);

  // Fetch reminders
  const { data: rawReminders = [], isLoading, error } = useQuery({
    queryKey: showAll ? ["/api/reminders/active"] : ["/api/reminders", leadId],
    queryFn: async () => {
      const url = showAll 
        ? "/api/reminders/active"
        : `/api/reminders${leadId ? `?leadId=${leadId}` : ""}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log('Reminder data received:', data);
      // Ensure we always return an array
      if (Array.isArray(data)) {
        return data;
      } else if (data && typeof data === 'object' && data.error) {
        console.error('API Error:', data.error);
        return [];
      } else {
        console.warn('Unexpected data format:', data);
        return [];
      }
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    staleTime: 5000
  });

  // Ensure allReminders is always an array
  const allReminders = Array.isArray(rawReminders) ? rawReminders : [];

  // Filter reminders based on showAllReminders state
  const reminders = showAllReminders ? allReminders : allReminders.filter(reminder => {
    const today = new Date();
    const reminderDate = new Date(reminder.reminderDate);
    return reminderDate.toDateString() === today.toDateString();
  });

  // Create reminder mutation
  const createReminderMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          leadId: leadId
        })
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reminders/active"] });
      
      // Force refresh timeline for today's date
      const today = new Date().toISOString().split('T')[0];
      queryClient.invalidateQueries({ queryKey: [`/api/daily-activity-logs/${today}`] });
      
      // Also invalidate the working date if different from today
      if (formData.reminderDate && formData.reminderDate !== today) {
        queryClient.invalidateQueries({ queryKey: [`/api/daily-activity-logs/${formData.reminderDate}`] });
      }
      
      setShowCreateDialog(false);
      toast({
        title: "Reminder creato",
        description: "Il reminder è stato aggiunto con successo e apparirà nella timeline."
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante la creazione del reminder.",
        variant: "destructive"
      });
    }
  });

  // Update reminder mutation
  const updateReminderMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: any }) => {
      const response = await fetch(`/api/reminders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reminders/active"] });
      setEditingReminder(null);
      toast({
        title: "Reminder aggiornato",
        description: "Il reminder è stato modificato con successo."
      });
    }
  });

  // Delete reminder mutation
  const deleteReminderMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/reminders/${id}`, {
        method: "DELETE"
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reminders/active"] });
      toast({
        title: "Reminder eliminato",
        description: "Il reminder è stato eliminato con successo."
      });
    }
  });

  const handleCreateReminder = () => {
    if (!formData.title.trim() || !formData.reminderDate) {
      toast({
        title: "Errore",
        description: "Titolo e data sono obbligatori.",
        variant: "destructive"
      });
      return;
    }

    createReminderMutation.mutate(formData);
  };

  const handleUpdateReminder = (id: number, updates: Partial<Reminder>) => {
    updateReminderMutation.mutate({ id, data: updates });
  };

  const handleCompleteReminder = (reminder: Reminder) => {
    // Open feedback dialog instead of completing immediately
    setFeedbackDialog({
      isOpen: true,
      reminder: reminder,
      feedback: ''
    });
  };

  // Save feedback and complete reminder
  const handleCompleteFeedback = async () => {
    if (!feedbackDialog.reminder) return;
    
    try {
      // First complete the reminder
      await updateReminderMutation.mutateAsync({
        id: feedbackDialog.reminder.id,
        data: {
          status: "completed",
          completedAt: new Date().toISOString()
        }
      });
      
      // If there's feedback, save it to the lead's timeline
      if (feedbackDialog.feedback.trim() && feedbackDialog.reminder.leadId) {
        const response = await fetch(`/api/leads/${feedbackDialog.reminder.leadId}/notes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'note',
            content: `✅ Reminder completato: ${feedbackDialog.reminder.title}\n\n${feedbackDialog.feedback.trim()}`,
            priority: 'medium'
          }),
        });
        
        if (!response.ok) {
          throw new Error('Failed to save feedback');
        }
      }
      
      // Close dialog and show success message
      setFeedbackDialog({ isOpen: false, reminder: null, feedback: '' });
      toast({
        title: "Reminder completato",
        description: feedbackDialog.feedback.trim() 
          ? "Feedback salvato nella timeline del lead" 
          : "Reminder completato con successo",
      });
      
    } catch (error) {
      console.error('Error completing reminder:', error);
      toast({
        title: "Errore",
        description: "Non è stato possibile completare il reminder.",
        variant: "destructive",
      });
    }
  };

  // Close feedback dialog without completing
  const handleCloseFeedbackDialog = () => {
    setFeedbackDialog({ isOpen: false, reminder: null, feedback: '' });
  };

  const handleSnoozeReminder = (reminder: Reminder, hours: number) => {
    const snoozeUntil = new Date();
    snoozeUntil.setHours(snoozeUntil.getHours() + hours);

    handleUpdateReminder(reminder.id, {
      status: "snoozed",
      snoozeUntil: snoozeUntil.toISOString()
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'call': return Phone;
      case 'meeting': return Calendar;
      case 'demo': return Target;
      case 'follow_up': return Clock;
      case 'closing': return CheckCircle;
      default: return Bell;
    }
  };

  const isOverdue = (reminderDate: string, reminderTime?: string) => {
    const now = new Date();
    const reminderDateTime = new Date(`${reminderDate}T${reminderTime || '00:00'}`);
    return reminderDateTime < now;
  };

  const formatReminderDate = (date: string, time?: string) => {
    try {
      const reminderDate = new Date(date);
      if (isNaN(reminderDate.getTime())) {
        return "Data non valida";
      }

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const reminderDay = new Date(reminderDate.getFullYear(), reminderDate.getMonth(), reminderDate.getDate());

      const diffInDays = Math.floor((reminderDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (diffInDays < 0) {
        return "Scaduto";
      } else if (diffInDays === 0) {
        return `Oggi${time ? ` alle ${time}` : ""}`;
      } else if (diffInDays === 1) {
        return `Domani${time ? ` alle ${time}` : ""}`;
      } else {
        return reminderDate.toLocaleDateString('it-IT', {
          day: 'numeric',
          month: 'short'
        }) + (time ? ` alle ${time}` : "");
      }
    } catch (error) {
      return "Data non valida";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-4 text-red-600">
        <AlertCircle className="w-5 h-5 mr-2" />
        <span>Errore nel caricamento dei reminder</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Bell className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold">
            {showAll ? "Reminder Attivi" : `Reminder${leadName ? ` - ${leadName}` : ""}`}
          </h3>
          {reminders.length > 0 && (
            <Badge variant="secondary">{reminders.length}</Badge>
          )}
          {showAll && allReminders.length !== reminders.length && (
            <Badge variant="outline" className="text-xs">
              {showAllReminders ? `${allReminders.length} totali` : `${reminders.length} oggi`}
            </Badge>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAllReminders(!showAllReminders)}
            className="text-sm"
          >
            {showAllReminders ? "Solo oggi" : "Mostra tutti"}
          </Button>

          {!showAll && (
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Nuovo Reminder
                </Button>
              </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crea Nuovo Reminder</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Titolo *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="es. Chiamare per follow-up"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Descrizione</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Dettagli aggiuntivi..."
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Data *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.reminderDate}
                      onChange={(e) => setFormData({...formData, reminderDate: e.target.value})}
                    />
                  </div>

                  <div>
                    <Label htmlFor="time">Orario</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.reminderTime}
                      onChange={(e) => setFormData({...formData, reminderTime: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Priorità</Label>
                    <Select 
                      value={formData.priority} 
                      onValueChange={(value: any) => setFormData({...formData, priority: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Bassa</SelectItem>
                        <SelectItem value="medium">Media</SelectItem>
                        <SelectItem value="high">Alta</SelectItem>
                        <SelectItem value="urgent">Urgente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Tipo</Label>
                    <Select 
                      value={formData.reminderType} 
                      onValueChange={(value: any) => setFormData({...formData, reminderType: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">Generale</SelectItem>
                        <SelectItem value="call">Chiamata</SelectItem>
                        <SelectItem value="meeting">Appuntamento</SelectItem>
                        <SelectItem value="follow_up">Follow-up</SelectItem>
                        <SelectItem value="demo">Demo</SelectItem>
                        <SelectItem value="closing">Chiusura</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Annulla
                  </Button>
                  <Button 
                    onClick={handleCreateReminder}
                    disabled={createReminderMutation.isPending}
                  >
                    {createReminderMutation.isPending ? "Creazione..." : "Crea Reminder"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          )}
        </div>
      </div>

      {/* Reminders List */}
      {!reminders || !Array.isArray(reminders) || reminders.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>
            {showAllReminders 
              ? "Nessun reminder impostato" 
              : "Nessun reminder per oggi"
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reminders.map((reminder: Reminder) => {
            const TypeIcon = getTypeIcon(reminder.reminderType);
            const overdue = isOverdue(reminder.reminderDate, reminder.reminderTime);

            return (
              <Card key={reminder.id} className={cn(
                "border-l-4 transition-all duration-200",
                overdue ? "border-l-red-500 bg-red-50/50" : "border-l-blue-500"
              )}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <TypeIcon className="w-4 h-4 text-gray-600" />
                        <h4 className="font-medium text-gray-900 truncate">
                          {reminder.title}
                        </h4>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", getPriorityColor(reminder.priority))}
                        >
                          {reminder.priority === 'urgent' ? 'Urgente' :
                           reminder.priority === 'high' ? 'Alta' :
                           reminder.priority === 'medium' ? 'Media' : 'Bassa'}
                        </Badge>
                        {overdue && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Scaduto
                          </Badge>
                        )}
                      </div>

                      {showAll && reminder.leadName && (
                        <div className="flex items-center space-x-1 mb-2">
                          <User className="w-3 h-3 text-gray-500" />
                          <span className="text-sm text-gray-600">{reminder.leadName}</span>
                        </div>
                      )}

                      {reminder.description && (
                        <p className="text-sm text-gray-600 mb-2">{reminder.description}</p>
                      )}

                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{formatReminderDate(reminder.reminderDate, reminder.reminderTime)}</span>
                        </div>
                        <span className="capitalize">{reminder.reminderType.replace('_', ' ')}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCompleteReminder(reminder)}
                        className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                        title="Completa reminder"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>

                      <Select onValueChange={(value) => handleSnoozeReminder(reminder, parseInt(value))}>
                        <SelectTrigger className="h-8 w-8 p-0 border-0 bg-transparent text-gray-600 hover:text-gray-700 hover:bg-gray-50">
                          <Timer className="w-4 h-4" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Snooze 1h</SelectItem>
                          <SelectItem value="2">Snooze 2h</SelectItem>
                          <SelectItem value="4">Snooze 4h</SelectItem>
                          <SelectItem value="24">Snooze 1 giorno</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteReminderMutation.mutate(reminder.id)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Elimina reminder"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Feedback Dialog */}
      <Dialog open={feedbackDialog.isOpen} onOpenChange={handleCloseFeedbackDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Come è andata?</DialogTitle>
            <DialogDescription>
              Hai completato il reminder "{feedbackDialog.reminder?.title}". 
              Vuoi aggiungere qualche nota su come è andata?
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="feedback">Feedback (opzionale)</Label>
              <Textarea
                id="feedback"
                placeholder="Descrivi come è andato il reminder, risultati ottenuti, prossimi passi..."
                value={feedbackDialog.feedback}
                onChange={(e) => setFeedbackDialog(prev => ({...prev, feedback: e.target.value}))}
                className="min-h-[120px] resize-none"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseFeedbackDialog}>
              Annulla
            </Button>
            <Button onClick={handleCompleteFeedback}>
              {feedbackDialog.feedback.trim() ? 'Completa e Salva' : 'Completa'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}