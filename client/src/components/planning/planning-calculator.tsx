import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Target, Calculator, TrendingUp, Lightbulb, Save, Upload, Info, HelpCircle, Euro, Calendar, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const formSchema = z.object({
  obiettivo_guadagno: z.number().min(1, "Obiettivo deve essere maggiore di 0"),
  periodo: z.enum(["weekly", "monthly", "yearly"]),
  valore_medio_chiusura: z.number().min(1, "Valore medio deve essere maggiore di 0"),
  tipo_pagamento: z.enum(["unico", "mensile", "entrambi"]),
  percentuale_pagamento_unico: z.number().min(0).max(100).optional(),
  valore_medio_mensile: z.number().min(0).optional(),
  use_historical_rates: z.boolean(),
  // Custom rates (only used when use_historical_rates is false)
  tasso_risposta_chiamate: z.number().min(0).max(100).optional(),
  tasso_conversione_lead_appuntamento: z.number().min(0).max(100).optional(),
  tasso_presentazione_appuntamenti: z.number().min(0).max(100).optional(),
  tasso_conversione_appuntamento_demo: z.number().min(0).max(100).optional(),
  tasso_presentazione_demo: z.number().min(0).max(100).optional(),
  tasso_chiusura_demo: z.number().min(0).max(100).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface PlanningResults {
  periode: string;
  target_revenue: number;
  required_closures: number;
  required_demos: number;
  required_appointments: number;
  required_calls: number;
  daily: {
    closures: number;
    demos: number;
    appointments: number;
    calls: number;
  };
}

export default function PlanningCalculator() {
  const { toast } = useToast();
  const [results, setResults] = useState<PlanningResults | null>(null);
  const [savedConfigurations, setSavedConfigurations] = useState<Array<{name: string, config: any}>>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      obiettivo_guadagno: 25000,
      periodo: "monthly",
      valore_medio_chiusura: 4250,
      tipo_pagamento: "unico",
      percentuale_pagamento_unico: 70,
      valore_medio_mensile: 150,
      use_historical_rates: true,
      tasso_risposta_chiamate: 60,
      tasso_conversione_lead_appuntamento: 10,
      tasso_presentazione_appuntamenti: 50,
      tasso_conversione_appuntamento_demo: 90,
      tasso_presentazione_demo: 50,
      tasso_chiusura_demo: 10,
    },
  });

  // Carica configurazioni salvate dal localStorage
  useState(() => {
    const saved = localStorage.getItem('planning-configurations');
    if (saved) {
      try {
        setSavedConfigurations(JSON.parse(saved));
      } catch (error) {
        console.error('Errore nel caricare le configurazioni salvate:', error);
      }
    }
  }, []);

  const { data: conversionRates } = useQuery({
    queryKey: ["/api/conversion-rates"],
  });

  const useHistoricalRates = form.watch("use_historical_rates");
  const currentRevenue = form.watch("obiettivo_guadagno");
  const avgClosureValue = form.watch("valore_medio_chiusura");
  const tipoPagamento = form.watch("tipo_pagamento");
  const valoreMensile = form.watch("valore_medio_mensile");
  const percentualeUnico = form.watch("percentuale_pagamento_unico");
  const periodo = form.watch("periodo");

  // Calcola il valore medio effettivo basato sul tipo di pagamento
  const getValoreEffettivo = () => {
    if (tipoPagamento === "unico") {
      return avgClosureValue;
    } else if (tipoPagamento === "mensile") {
      // Per pagamenti mensili, calcola il valore annuale medio per cliente
      const periodiMoltiplicatore = periodo === "monthly" ? 1 : periodo === "yearly" ? 12 : 0.25; // 0.25 for weekly approximation
      return (valoreMensile || 0) * periodiMoltiplicatore;
    } else if (tipoPagamento === "entrambi") {
      const percUnico = (percentualeUnico || 0) / 100;
      const percMensile = 1 - percUnico;
      const periodiMoltiplicatore = periodo === "monthly" ? 1 : periodo === "yearly" ? 12 : 0.25; // 0.25 for weekly approximation
      return (avgClosureValue * percUnico) + ((valoreMensile || 0) * periodiMoltiplicatore * percMensile);
    }
    return avgClosureValue;
  };

  const valoreEffettivo = getValoreEffettivo();

  const saveConfiguration = () => {
    const configName = prompt("Inserisci un nome per questa configurazione:");
    if (!configName) return;

    const currentConfig = {
      obiettivo_guadagno: form.getValues("obiettivo_guadagno"),
      periodo: form.getValues("periodo"),
      valore_medio_chiusura: form.getValues("valore_medio_chiusura"),
      tipo_pagamento: form.getValues("tipo_pagamento"),
      percentuale_pagamento_unico: form.getValues("percentuale_pagamento_unico"),
      valore_medio_mensile: form.getValues("valore_medio_mensile"),
      use_historical_rates: form.getValues("use_historical_rates"),
      tasso_risposta_chiamate: form.getValues("tasso_risposta_chiamate"),
      tasso_conversione_lead_appuntamento: form.getValues("tasso_conversione_lead_appuntamento"),
      tasso_presentazione_appuntamenti: form.getValues("tasso_presentazione_appuntamenti"),
      tasso_conversione_appuntamento_demo: form.getValues("tasso_conversione_appuntamento_demo"),
      tasso_presentazione_demo: form.getValues("tasso_presentazione_demo"),
      tasso_chiusura_demo: form.getValues("tasso_chiusura_demo"),
    };

    const newConfig = { name: configName, config: currentConfig };
    const updatedConfigs = [...savedConfigurations, newConfig];
    setSavedConfigurations(updatedConfigs);
    localStorage.setItem('planning-configurations', JSON.stringify(updatedConfigs));

    toast({
      title: "Configurazione salvata",
      description: `La configurazione "${configName}" è stata salvata con successo.`
    });
  };

  const loadConfiguration = (config: any) => {
    form.setValue("use_historical_rates", config.use_historical_rates);
    Object.keys(config).forEach((key) => {
      if (config[key] !== undefined) {
        form.setValue(key as keyof FormData, config[key]);
      }
    });

    toast({
      title: "Configurazione caricata",
      description: "La configurazione è stata applicata al form."
    });
  };

  const deleteConfiguration = (index: number) => {
    const updatedConfigs = savedConfigurations.filter((_, i) => i !== index);
    setSavedConfigurations(updatedConfigs);
    localStorage.setItem('planning-configurations', JSON.stringify(updatedConfigs));

    toast({
      title: "Configurazione eliminata",
      description: "La configurazione è stata rimossa."
    });
  };

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      // Calcola il valore medio effettivo per la chiusura
      let avgClosureValueEffettivo = data.valore_medio_chiusura;

      if (data.tipo_pagamento === "mensile") {
        // Per pagamenti mensili, usa il valore mensile moltiplicato per il periodo
        const periodiMoltiplicatore = data.periodo === "monthly" ? 1 : data.periodo === "yearly" ? 12 : 0.25; // 0.25 for weekly approximation
        avgClosureValueEffettivo = (data.valore_medio_mensile || 0) * periodiMoltiplicatore;
      } else if (data.tipo_pagamento === "entrambi") {
        // Per mix, calcola la media ponderata
        const percUnico = (data.percentuale_pagamento_unico || 0) / 100;
        const percMensile = 1 - percUnico;
        const periodiMoltiplicatore = data.periodo === "monthly" ? 1 : data.periodo === "yearly" ? 12 : 0.25; // 0.25 for weekly approximation
        avgClosureValueEffettivo = (data.valore_medio_chiusura * percUnico) + 
                                  ((data.valore_medio_mensile || 0) * periodiMoltiplicatore * percMensile);
      }

      const payload = {
        targetRevenue: data.obiettivo_guadagno,
        period: data.periodo,
        avgClosureValue: avgClosureValueEffettivo,
        paymentType: data.tipo_pagamento,
        use_historical_rates: data.use_historical_rates,
        rates: data.use_historical_rates ? undefined : {
          tasso_risposta_chiamate_perc: data.tasso_risposta_chiamate?.toString() || "0",
          tasso_conversione_lead_appuntamento_perc: data.tasso_conversione_lead_appuntamento?.toString() || "0",
          tasso_presentazione_appuntamenti_perc: data.tasso_presentazione_appuntamenti?.toString() || "0",
          tasso_conversione_appuntamento_demo_perc: data.tasso_conversione_appuntamento_demo?.toString() || "0",
          tasso_presentazione_demo_perc: data.tasso_presentazione_demo?.toString() || "0",
          tasso_chiusura_demo_perc: data.tasso_chiusura_demo?.toString() || "0",
        }
      };

      const response = await apiRequest("POST", "/api/planning/calculate", payload);
      return response.json();
    },
    onSuccess: (data: PlanningResults) => {
      setResults(data);
      toast({
        title: "Calcolo completato!",
        description: "Il tuo piano di attività è stato calcolato con successo",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Errore nel calcolo",
        description: error.message || "Errore durante il calcolo delle attività necessarie",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  const getPeriodLabel = (period: string) => {
    const labels = {
      weekly: "Settimanale",
      monthly: "Mensile", 
      yearly: "Annuale"
    };
    return labels[period as keyof typeof labels] || period;
  };

  return (
    <div className="space-y-6">
      {/* Header con spiegazione */}
      <div className="text-center bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
        <Target className="mx-auto h-12 w-12 text-blue-600 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Pianificazione per Raggiungere i Tuoi Obiettivi
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Inserisci il tuo obiettivo di fatturato e scopri esattamente quante attività devi svolgere ogni giorno per raggiungerlo. 
          Il sistema calcolerà automaticamente chiamate, appuntamenti, demo e chiusure necessarie.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

        {/* Sezione Input */}
        <Card className="bg-white shadow-lg border border-gray-200">
          <CardHeader className="bg-gray-50 border-b">
            <CardTitle className="flex items-center text-lg">
              <Calculator className="text-blue-600 mr-2 h-5 w-5" />
              1. Imposta i Tuoi Obiettivi
            </CardTitle>
          </CardHeader>

          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                {/* Obiettivo Principale */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Euro className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Obiettivo di Fatturato</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name="obiettivo_guadagno"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          Quanto vuoi fatturare? 💰
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input 
                              type="number" 
                              className="pl-10 text-lg font-semibold" 
                              placeholder="25000"
                              {...field} 
                              onChange={e => field.onChange(parseFloat(e.target.value) || 0)} 
                              min="1" 
                            />
                          </div>
                        </FormControl>
                        <p className="text-sm text-gray-500">
                          Inserisci l'importo totale che desideri fatturare
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="periodo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          In che periodo? 📅
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="text-lg">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="weekly">
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4" />
                                <span>Settimanale (circa 5 giorni lavorativi)</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="monthly">
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4" />
                                <span>Mensile (22 giorni lavorativi)</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="yearly">
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4" />
                                <span>Annuale (220 giorni lavorativi)</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-sm text-gray-500">
                          Seleziona l'arco temporale per raggiungere l'obiettivo
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {currentRevenue > 0 && valoreEffettivo > 0 && (
                    <Alert className="bg-blue-50 border-blue-200">
                      <Info className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-800">
                        <strong>Stima rapida:</strong> {tipoPagamento === "unico" ? 
                          `Con un valore medio di €${avgClosureValue.toLocaleString()} per vendita unica` :
                          tipoPagamento === "mensile" ?
                          `Con €${valoreMensile}/mese per cliente (€${valoreEffettivo.toLocaleString()} di valore ${periodo === "yearly" ? "annuale" : periodo === "monthly" ? "mensile" : "settimanale"})` :
                          `Con il tuo mix di pagamenti (valore medio effettivo: €${valoreEffettivo.toLocaleString()})`
                        }, ti serviranno circa <strong>{Math.ceil(currentRevenue / valoreEffettivo)} nuovi clienti</strong> per raggiungere €{currentRevenue.toLocaleString()}.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                <Separator />

                {/* Valore Medio Chiusura */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Users className="h-5 w-5 text-purple-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Valore delle Vendite</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name="tipo_pagamento"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          Come vengono pagati i tuoi servizi? 💳
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="unico">💰 Solo Pagamento Unico</SelectItem>
                            <SelectItem value="mensile">🔄 Solo Abbonamento Mensile</SelectItem>
                            <SelectItem value="entrambi">🎯 Entrambi (mix di pagamenti)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {form.watch("tipo_pagamento") === "unico" && (
                    <FormField
                      control={form.control}
                      name="valore_medio_chiusura"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            Valore medio del pagamento unico 💰
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                              <Input 
                                type="number" 
                                className="pl-10 text-lg" 
                                placeholder="4250"
                                {...field} 
                                onChange={e => field.onChange(parseFloat(e.target.value) || 0)} 
                                min="1" 
                              />
                            </div>
                          </FormControl>
                          <p className="text-sm text-gray-500">
                            L'importo medio che incassi per ogni vendita one-shot
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {form.watch("tipo_pagamento") === "mensile" && (
                    <FormField
                      control={form.control}
                      name="valore_medio_mensile"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            Valore medio mensile per cliente 🔄
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                              <Input 
                                type="number" 
                                className="pl-10 text-lg" 
                                placeholder="150"
                                {...field} 
                                onChange={e => field.onChange(parseFloat(e.target.value) || 0)} 
                                min="1" 
                              />
                            </div>
                          </FormControl>
                          <p className="text-sm text-gray-500">
                            Quanto paga ogni cliente al mese per i tuoi servizi
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {form.watch("tipo_pagamento") === "entrambi" && (
                    <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-medium text-blue-900">Configura il Mix di Pagamenti</h4>

                      <FormField
                        control={form.control}
                        name="percentuale_pagamento_unico"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              Che % dei clienti paga in unico? 
                            </FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  placeholder="70"
                                  className="pr-8"
                                  {...field} 
                                  onChange={e => field.onChange(parseFloat(e.target.value) || 0)} 
                                  min="0" 
                                  max="100" 
                                />
                                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">%</span>
                              </div>
                            </FormControl>
                            <p className="text-xs text-blue-600">
                              I restanti {100 - (form.watch("percentuale_pagamento_unico") || 0)}% pagheranno mensilmente
                            </p>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="valore_medio_chiusura"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">
                                Valore Pagamento Unico
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
                                  <Input 
                                    type="number" 
                                    className="pl-8" 
                                    placeholder="4250"
                                    {...field} 
                                    onChange={e => field.onChange(parseFloat(e.target.value) || 0)} 
                                    min="1" 
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="valore_medio_mensile"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">
                                Valore Mensile per Cliente
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
                                  <Input 
                                    type="number" 
                                    className="pl-8" 
                                    placeholder="150"
                                    {...field} 
                                    onChange={e => field.onChange(parseFloat(e.target.value) || 0)} 
                                    min="1" 
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Tassi di Conversione */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-orange-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Come Lavori Normalmente?</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name="use_historical_rates"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <RadioGroup
                            onValueChange={(value) => field.onChange(value === "true")}
                            value={field.value ? "true" : "false"}
                            className="grid grid-cols-1 gap-4"
                          >
                            <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                              <RadioGroupItem value="true" id="historical" />
                              <div className="flex-1">
                                <Label htmlFor="historical" className="text-base font-medium cursor-pointer">
                                  📊 Usa i miei dati storici
                                </Label>
                                <p className="text-sm text-gray-500 mt-1">
                                  Il sistema userà le tue performance passate per calcolare i tassi di conversione
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                              <RadioGroupItem value="false" id="custom" />
                              <div className="flex-1">
                                <Label htmlFor="custom" className="text-base font-medium cursor-pointer">
                                  ✏️ Inserisco io i miei tassi
                                </Label>
                                <p className="text-sm text-gray-500 mt-1">
                                  Inserisci manualmente le tue percentuali di conversione
                                </p>
                              </div>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {!useHistoricalRates && (
                    <div className="space-y-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="text-center">
                        <HelpCircle className="mx-auto h-8 w-8 text-blue-600 mb-2" />
                        <h4 className="font-semibold text-gray-900 mb-2">Inserisci le Tue Percentuali</h4>
                        <p className="text-sm text-gray-600">
                          Stima realisticamente le tue performance medie. Se non sei sicuro, inizia con valori conservativi.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="tasso_risposta_chiamate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">
                                📞 Quante chiamate rispondono?
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="number" 
                                    step="1"
                                    placeholder="60"
                                    className="pr-8"
                                    {...field} 
                                    onChange={e => field.onChange(parseFloat(e.target.value) || undefined)} 
                                    min="0" 
                                    max="100" 
                                  />
                                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">%</span>
                                </div>
                              </FormControl>
                              <p className="text-xs text-gray-500">Su 100 chiamate, quante rispondono?</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="tasso_conversione_lead_appuntamento"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">
                                📅 Quanti fissano appuntamento?
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="number" 
                                    step="1"
                                    placeholder="10"
                                    className="pr-8"
                                    {...field} 
                                    onChange={e => field.onChange(parseFloat(e.target.value) || undefined)} 
                                    min="0" 
                                    max="100" 
                                  />
                                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">%</span>
                                </div>
                              </FormControl>
                              <p className="text-xs text-gray-500">Su 100 persone che rispondono, quante fissano?</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="tasso_presentazione_appuntamenti"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">
                                ✅ Quanti si presentano?
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="number" 
                                    step="1"
                                    placeholder="50"
                                    className="pr-8"
                                    {...field} 
                                    onChange={e => field.onChange(parseFloat(e.target.value) || undefined)} 
                                    min="0" 
                                    max="100" 
                                  />
                                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">%</span>
                                </div>
                              </FormControl>
                              <p className="text-xs text-gray-500">Su 100 appuntamenti fissati, quanti si presentano?</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="tasso_conversione_appuntamento_demo"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">
                                🎯 Quanti ne porti in demo?
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="number" 
                                    step="1"
                                    placeholder="90"
                                    className="pr-8"
                                    {...field} 
                                    onChange={e => field.onChange(parseFloat(e.target.value) || undefined)} 
                                    min="0" 
                                    max="100" 
                                  />
                                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">%</span>
                                </div>
                              </FormControl>
                              <p className="text-xs text-gray-500">Su 100 che si presentano, quanti fanno la demo?</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="tasso_presentazione_demo"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">
                                👥 Quanti completano la demo?
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="number" 
                                    step="1"
                                    placeholder="50"
                                    className="pr-8"
                                    {...field} 
                                    onChange={e => field.onChange(parseFloat(e.target.value) || undefined)} 
                                    min="0" 
                                    max="100" 
                                  />
                                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">%</span>
                                </div>
                              </FormControl>
                              <p className="text-xs text-gray-500">Su 100 demo iniziate, quante vengono completate?</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="tasso_chiusura_demo"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">
                                🤝 Quanti comprano?
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="number" 
                                    step="1"
                                    placeholder="10"
                                    className="pr-8"
                                    {...field} 
                                    onChange={e => field.onChange(parseFloat(e.target.value) || undefined)} 
                                    min="0" 
                                    max="100" 
                                  />
                                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">%</span>
                                </div>
                              </FormControl>
                              <p className="text-xs text-gray-500">Su 100 demo completate, quante si trasformano in vendita?</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4 pt-4">
                  <Button 
                    type="submit" 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold"
                    disabled={mutation.isPending}
                  >
                    <Calculator className="mr-2 h-5 w-5" />
                    {mutation.isPending ? "Calcolo in corso..." : "🚀 Calcola il Mio Piano d'Azione"}
                  </Button>

                  <div className="flex gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={saveConfiguration}
                      className="flex-1"
                    >
                      <Save className="mr-2 h-4 w-4" />
                      Salva Configurazione
                    </Button>
                  </div>

                  {savedConfigurations.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700">Configurazioni Salvate:</h4>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {savedConfigurations.map((saved, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                            <span className="truncate">{saved.name}</span>
                            <div className="flex gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => loadConfiguration(saved.config)}
                              >
                                <Upload className="h-3 w-3 mr-1" />
                                Carica
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteConfiguration(index)}
                                className="text-red-600 hover:text-red-700"
                              >
                                ✕
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Sezione Risultati */}
        <Card className="bg-white shadow-lg border border-gray-200">
          <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 border-b">
            <CardTitle className="flex items-center text-lg">
              <Target className="text-green-600 mr-2 h-5 w-5" />
              2. Il Tuo Piano d'Azione Quotidiano
            </CardTitle>
          </CardHeader>

          <CardContent className="p-6">
            {results ? (
              <div className="space-y-6">
                <div className="text-center p-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg text-white">
                  <h3 className="text-xl font-bold mb-2">🎯 OBIETTIVO</h3>
                  <div className="text-3xl font-bold">€{results.target_revenue.toLocaleString()}</div>
                  <div className="text-blue-100 mt-1">
                    in {getPeriodLabel(results.periode).toLowerCase()}
                  </div>
                </div>

                <div className="text-center mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">
                    📋 Ecco cosa devi fare ogni giorno:
                  </h4>
                  <p className="text-gray-600">
                    Segui queste attività quotidianamente per raggiungere il tuo obiettivo
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-lg border border-red-200">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">📞</span>
                        <span className="font-semibold text-red-800">Chiamate da Fare</span>
                      </div>
                      <Badge variant="destructive" className="text-lg px-3 py-1">
                        {results.daily.calls}/giorno
                      </Badge>
                    </div>
                    <div className="text-sm text-red-700">
                      <strong>Totale {results.periode}:</strong> {results.required_calls.toLocaleString()} chiamate
                    </div>
                    <div className="text-xs text-red-600 mt-1">
                      💡 Inizia la giornata con le chiamate per massimizzare le conversioni
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg border border-yellow-200">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">📅</span>
                        <span className="font-semibold text-yellow-800">Appuntamenti da Fissare</span>
                      </div>
                      <Badge className="bg-yellow-600 text-lg px-3 py-1">
                        {results.daily.appointments}/giorno
                      </Badge>
                    </div>
                    <div className="text-sm text-yellow-700">
                      <strong>Totale {results.periode}:</strong> {results.required_appointments} appuntamenti
                    </div>
                    <div className="text-xs text-yellow-600 mt-1">
                      💡 Cerca di distribuire gli appuntamenti in fasce orarie diverse
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">🎯</span>
                        <span className="font-semibold text-blue-800">Demo da Completare</span>
                      </div>
                      <Badge className="bg-blue-600 text-lg px-3 py-1">
                        {results.daily.demos}/giorno
                      </Badge>
                    </div>
                    <div className="text-sm text-blue-700">
                      <strong>Totale {results.periode}:</strong> {results.required_demos} demo
                    </div>
                    <div className="text-xs text-blue-600 mt-1">
                      💡 Prepara bene ogni demo per massimizzare le conversioni
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">🤝</span>
                        <span className="font-semibold text-green-800">Vendite da Chiudere</span>
                      </div>
                      <Badge className="bg-green-600 text-lg px-3 py-1">
                        {results.daily.closures}/giorno
                      </Badge>
                    </div>
                    <div className="text-sm text-green-700">
                      <strong>Totale {results.periode}:</strong> {results.required_closures} vendite
                    </div>
                    <div className="text-xs text-green-600 mt-1">
                      💡 Focus sulla qualità della presentazione per aumentare le chiusure
                    </div>
                  </div>
                </div>

                <Alert className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
                  <Lightbulb className="h-5 w-5 text-purple-600" />
                  <AlertDescription className="text-purple-800">
                    <div className="font-medium mb-2">💪 Consigli per il Successo:</div>
                    <ul className="text-sm space-y-1">
                      <li>• Inizia sempre con le chiamate al mattino quando hai più energia</li>
                      <li>• Traccia i tuoi progressi quotidianamente nel dashboard</li>
                      <li>• Se un giorno vai sotto target, recupera il giorno successivo</li>
                      <li>• Questi calcoli sono basati su {useHistoricalRates ? "dati storici" : "tassi personalizzati"}</li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                  <Target className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  Pronto per Iniziare?
                </h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  Compila il form a sinistra con i tuoi obiettivi e clicca su "Calcola il Mio Piano d'Azione" 
                  per scoprire esattamente cosa fare ogni giorno per raggiungere il successo.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}