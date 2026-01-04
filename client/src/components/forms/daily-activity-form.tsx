import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { format } from "date-fns";
import { Calendar, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertDailyActivitySchema } from "@shared/schema";

const formSchema = insertDailyActivitySchema.extend({
  data_attivita: z.string().min(1, "Data richiesta"),
  nome_commerciale: z.string().min(1, "Nome commerciale richiesto"),
  valore_totale_chiusure_oggi: z.string().min(0, "Valore deve essere positivo")
});

type FormData = z.infer<typeof formSchema>;

export default function DailyActivityForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showMetrics, setShowMetrics] = useState(false);
  const [hasLoadedData, setHasLoadedData] = useState(false);
  const today = format(new Date(), "yyyy-MM-dd");

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      data_attivita: today,
      nome_commerciale: "Marco Rossi",
      numero_chiamate_effettuate: 0,
      numero_risposte_ottenute: 0,
      numero_lead_contattati: 0,
      appuntamenti_fissati_oggi: 0,
      appuntamenti_previsti_per_oggi: 0,
      appuntamenti_completati_oggi: 0,
      appuntamenti_riprogrammati_oggi: 0,
      demo_fissate_oggi: 0,
      demo_previste_per_oggi: 0,
      demo_completate_oggi: 0,
      demo_riprogrammate_oggi: 0,
      chiusure_effettuate_oggi: 0,
      valore_totale_chiusure_oggi: "0",
      minuti_totali_in_chiamata_oggi: 0,
      userId: 1
    },
  });

  // Watch the selected date from the form
  const selectedDate = form.watch("data_attivita");

  // Load existing data for the selected date
  const { data: existingActivity } = useQuery({
    queryKey: [`/api/activities/${selectedDate}`],
    enabled: !!selectedDate,
  });

  // Update form when existing data loads or date changes
  useEffect(() => {
    if (existingActivity && typeof existingActivity === 'object') {
      const activity = existingActivity as any;
      form.reset({
        ...activity,
        valore_totale_chiusure_oggi: activity.valore_totale_chiusure_oggi?.toString() || "0"
      });
    } else if (selectedDate && selectedDate !== today) {
      // Reset to default values if no data exists for the selected date
      form.reset({
        data_attivita: selectedDate,
        nome_commerciale: "Marco Rossi",
        numero_chiamate_effettuate: 0,
        numero_risposte_ottenute: 0,
        numero_lead_contattati: 0,
        appuntamenti_fissati_oggi: 0,
        appuntamenti_previsti_per_oggi: 0,
        appuntamenti_completati_oggi: 0,
        appuntamenti_riprogrammati_oggi: 0,
        demo_fissate_oggi: 0,
        demo_previste_per_oggi: 0,
        demo_completate_oggi: 0,
        demo_riprogrammate_oggi: 0,
        chiusure_effettuate_oggi: 0,
        valore_totale_chiusure_oggi: "0",
        minuti_totali_in_chiamata_oggi: 0,
        userId: 1
      });
    }
  }, [existingActivity, selectedDate, form, today]);

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest("POST", "/api/activities", {
        ...data,
        valore_totale_chiusure_oggi: data.valore_totale_chiusure_oggi.toString()
      });
    },
    onSuccess: () => {
      toast({
        title: "Successo!",
        description: "Attività salvata con successo",
      });
      setShowMetrics(true);
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/metrics/summary"] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Errore",
        description: error.message || "Errore durante il salvataggio",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    // Validation
    const errors: string[] = [];
    
    if (data.numero_risposte_ottenute > data.numero_chiamate_effettuate) {
      errors.push("Le risposte non possono essere superiori alle chiamate effettuate");
    }
    
    if (data.appuntamenti_completati_oggi > data.appuntamenti_previsti_per_oggi) {
      errors.push("Gli appuntamenti completati non possono essere superiori a quelli previsti");
    }
    
    if (data.demo_completate_oggi > data.demo_previste_per_oggi) {
      errors.push("Le demo completate non possono essere superiori a quelle previste");
    }

    if (errors.length > 0) {
      toast({
        variant: "destructive",
        title: "Errori di validazione",
        description: errors.join(". "),
      });
      return;
    }

    mutation.mutate(data);
  };

  // Calculate metrics in real-time
  const watchedValues = form.watch();
  const metrics = calculateMetrics(watchedValues);

  return (
    <div className="space-y-8">
      <Card className="bg-surface shadow-sm border border-gray-100">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="text-primary mr-2 h-5 w-5" />
            Inserimento Attività Giornaliere
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Basic Info */}
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Informazioni Generali</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="data_attivita"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Attività</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="nome_commerciale"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome Commerciale</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Marco Rossi" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Calls Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="numero_chiamate_effettuate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chiamate Effettuate</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="numero_risposte_ottenute"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Risposte Ottenute</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="numero_lead_contattati"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lead Contattati</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Appointments Section */}
                <FormField
                  control={form.control}
                  name="appuntamenti_fissati_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Appuntamenti Fissati Oggi</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="appuntamenti_previsti_per_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Appuntamenti Previsti Oggi</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="appuntamenti_completati_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Appuntamenti Completati</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="appuntamenti_riprogrammati_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Appuntamenti Riprogrammati</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Demos Section */}
                <FormField
                  control={form.control}
                  name="demo_fissate_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demo Fissate Oggi</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="demo_previste_per_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demo Previste Oggi</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="demo_completate_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demo Completate</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="demo_riprogrammate_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demo Riprogrammate</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Closures Section */}
                <FormField
                  control={form.control}
                  name="chiusure_effettuate_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chiusure Effettuate</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="valore_totale_chiusure_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valore Totale Chiusure (€)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} min="0" step="0.01" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="minuti_totali_in_chiamata_oggi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Minuti in Chiamata</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 0)} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-6 border-t border-gray-200">
                <Button 
                  type="submit" 
                  className="bg-primary hover:bg-blue-700 px-8"
                  disabled={mutation.isPending}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {mutation.isPending ? "Salvataggio..." : "Salva Attività"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Real-time Metrics */}
      {(showMetrics || Object.values(watchedValues).some(v => v > 0)) && (
        <Card className="bg-surface shadow-sm border border-gray-100">
          <CardHeader>
            <CardTitle>Metriche Calcolate Automaticamente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(metrics).map(([key, value]) => (
                <div key={key} className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">{getMetricLabel(key)}</div>
                  <div className="text-lg font-semibold text-primary">{value}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function calculateMetrics(data: any) {
  return {
    tasso_risposta_chiamate: data.numero_chiamate_effettuate > 0 ? 
      ((data.numero_risposte_ottenute / data.numero_chiamate_effettuate) * 100).toFixed(1) : "0.0",
    tasso_conversione_lead_appuntamento: data.numero_lead_contattati > 0 ? 
      ((data.appuntamenti_fissati_oggi / data.numero_lead_contattati) * 100).toFixed(1) : "0.0",
    tasso_presentazione_appuntamenti: data.appuntamenti_previsti_per_oggi > 0 ? 
      ((data.appuntamenti_completati_oggi / data.appuntamenti_previsti_per_oggi) * 100).toFixed(1) : "0.0",
    tasso_presentazione_demo: data.demo_previste_per_oggi > 0 ? 
      ((data.demo_completate_oggi / data.demo_previste_per_oggi) * 100).toFixed(1) : "0.0",
    tasso_conversione_chiamata_appuntamento: data.numero_chiamate_effettuate > 0 ? 
      ((data.appuntamenti_fissati_oggi / data.numero_chiamate_effettuate) * 100).toFixed(1) : "0.0",
    tasso_conversione_appuntamento_demo: data.appuntamenti_completati_oggi > 0 ? 
      ((data.demo_fissate_oggi / data.appuntamenti_completati_oggi) * 100).toFixed(1) : "0.0",
    tasso_chiusura_demo: data.demo_completate_oggi > 0 ? 
      ((data.chiusure_effettuate_oggi / data.demo_completate_oggi) * 100).toFixed(1) : "0.0",
    tasso_riprogrammazione_appuntamenti: data.appuntamenti_previsti_per_oggi > 0 ? 
      ((data.appuntamenti_riprogrammati_oggi / data.appuntamenti_previsti_per_oggi) * 100).toFixed(1) : "0.0",
    tasso_riprogrammazione_demo: data.demo_previste_per_oggi > 0 ? 
      ((data.demo_riprogrammate_oggi / data.demo_previste_per_oggi) * 100).toFixed(1) : "0.0"
  };
}

function getMetricLabel(key: string): string {
  const labels: Record<string, string> = {
    tasso_risposta_chiamate: "Tasso Risposta Chiamate",
    tasso_conversione_lead_appuntamento: "Lead → Appuntamento",
    tasso_presentazione_appuntamenti: "Show Rate Appuntamenti",
    tasso_presentazione_demo: "Show Rate Demo",
    tasso_conversione_chiamata_appuntamento: "Chiamate → Appuntamenti",
    tasso_conversione_appuntamento_demo: "Appuntamenti → Demo",
    tasso_chiusura_demo: "Close Rate Demo",
    tasso_riprogrammazione_appuntamenti: "% Riprogrammazione Appuntamenti",
    tasso_riprogrammazione_demo: "% Riprogrammazione Demo"
  };
  return labels[key] || key;
}
