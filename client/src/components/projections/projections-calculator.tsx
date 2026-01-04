import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, Calculator, Save, Upload } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  numero_chiamate_pianificate: z.coerce.number().min(1, "Deve essere almeno 1"),
  periodo_chiamate: z.enum(["weekly", "monthly", "yearly"]).default("weekly"),
  valore_medio_chiusura: z.coerce.number().min(0, "Deve essere positivo"),
  use_historical_rates: z.string().default("true"),
  tasso_risposta_chiamate: z.coerce.number().min(0).max(100).optional(),
  tasso_conversione_lead_appuntamento: z.coerce.number().min(0).max(100).optional(),
  tasso_presentazione_appuntamenti: z.coerce.number().min(0).max(100).optional(),
  tasso_conversione_appuntamento_demo: z.coerce.number().min(0).max(100).optional(),
  tasso_presentazione_demo: z.coerce.number().min(0).max(100).optional(),
  tasso_chiusura_demo: z.coerce.number().min(0).max(100).optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function ProjectionsCalculator() {
  const [projections, setProjections] = useState<any>(null);
  const [savedConfigurations, setSavedConfigurations] = useState<Array<{name: string, config: any}>>([]);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      numero_chiamate_pianificate: 100,
      periodo_chiamate: "weekly",
      valore_medio_chiusura: 1000,
      use_historical_rates: "true",
    },
  });

  const { data: conversionRates } = useQuery({
    queryKey: ["/api/metrics/historical"],
    enabled: form.watch("use_historical_rates") === "true",
  });

  const useHistoricalRates = form.watch("use_historical_rates") === "true";

  // Carica configurazioni salvate dal localStorage
  useState(() => {
    const saved = localStorage.getItem('projections-configurations');
    if (saved) {
      try {
        setSavedConfigurations(JSON.parse(saved));
      } catch (error) {
        console.error('Errore nel caricare le configurazioni salvate:', error);
      }
    }
  }, []);

  const saveConfiguration = () => {
    const currentValues = form.getValues();
    const configName = prompt('Inserisci un nome per questa configurazione:');

    if (!configName || !currentValues.use_historical_rates || currentValues.use_historical_rates === "true") {
      toast({
        title: "Errore",
        description: "Seleziona prima i tassi personalizzati e inserisci un nome valido.",
        variant: "destructive"
      });
      return;
    }

    const newConfig = {
      name: configName,
      config: {
        tasso_risposta_chiamate: currentValues.tasso_risposta_chiamate,
        tasso_conversione_lead_appuntamento: currentValues.tasso_conversione_lead_appuntamento,
        tasso_presentazione_appuntamenti: currentValues.tasso_presentazione_appuntamenti,
        tasso_conversione_appuntamento_demo: currentValues.tasso_conversione_appuntamento_demo,
        tasso_presentazione_demo: currentValues.tasso_presentazione_demo,
        tasso_chiusura_demo: currentValues.tasso_chiusura_demo,
      }
    };

    const updatedConfigs = [...savedConfigurations, newConfig];
    setSavedConfigurations(updatedConfigs);
    localStorage.setItem('projections-configurations', JSON.stringify(updatedConfigs));

    toast({
      title: "Configurazione salvata",
      description: `La configurazione "${configName}" è stata salvata con successo.`
    });
  };

  const loadConfiguration = (config: any) => {
    form.setValue("use_historical_rates", "false");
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
    localStorage.setItem('projections-configurations', JSON.stringify(updatedConfigs));

    toast({
      title: "Configurazione eliminata",
      description: "La configurazione è stata rimossa."
    });
  };

  const calculateProjections = (data: FormData) => {
    // Constants for time calculation
    const callTime = 1.3; // minutes
    const appointmentTime = 30; // minutes
    const demoTime = 90; // minutes

    // Convert calls to daily basis for calculations
    const dailyCalls = data.periodo_chiamate === "weekly" ? data.numero_chiamate_pianificate / 7 :
                      data.periodo_chiamate === "monthly" ? data.numero_chiamate_pianificate / 30 :
                      data.numero_chiamate_pianificate / 365;

    if (useHistoricalRates && conversionRates) {
      // Usa i tassi storici effettivi
      const responses = dailyCalls * (parseFloat(conversionRates.tasso_risposta_chiamate_perc) / 100);
      const appointments = dailyCalls * (parseFloat(conversionRates.tasso_conversione_chiamata_appuntamento_perc) / 100);
      const appointmentsCompleted = appointments * (parseFloat(conversionRates.tasso_presentazione_appuntamenti_perc) / 100);
      const demosScheduled = appointmentsCompleted * (parseFloat(conversionRates.tasso_conversione_appuntamento_demo_perc) / 100);
      const demosCompleted = demosScheduled * (parseFloat(conversionRates.tasso_presentazione_demo_perc) / 100);
      const closures = demosCompleted * (parseFloat(conversionRates.tasso_chiusura_demo_perc) / 100);
      const dailyRevenue = closures * data.valore_medio_chiusura;

      // Scale funnel back to the selected period
      const periodMultiplier = data.periodo_chiamate === "weekly" ? 7 :
                              data.periodo_chiamate === "monthly" ? 30 : 365;

      // Time investment calculations
      const dailyCallTime = dailyCalls * callTime;
      const dailyAppointmentTime = appointmentsCompleted * appointmentTime;
      const dailyDemoTime = demosCompleted * demoTime;
      const totalDailyTime = dailyCallTime + dailyAppointmentTime + dailyDemoTime;

      const weeklyTime = totalDailyTime * 7;
      const monthlyTime = totalDailyTime * 30;
      const yearlyTime = totalDailyTime * 365;

      return {
        funnel: {
          chiamate: data.numero_chiamate_pianificate,
          risposte: Math.round(responses * periodMultiplier),
          appuntamenti_fissati: Math.round(appointments * periodMultiplier),
          appuntamenti_completati: Math.round(appointmentsCompleted * periodMultiplier),
          appuntamenti_non_presentati: Math.round((appointments - appointmentsCompleted) * periodMultiplier),
          demo_fissate: Math.round(demosScheduled * periodMultiplier),
          demo_completate: Math.round(demosCompleted * periodMultiplier),
          demo_non_presentate: Math.round((demosScheduled - demosCompleted) * periodMultiplier),
          demo_non_chiuse: Math.round((demosCompleted - closures) * periodMultiplier),
          chiusure: Math.round(closures * periodMultiplier),
        },
        projections: {
          daily: dailyRevenue,
          weekly: dailyRevenue * 7,
          monthly: dailyRevenue * 30,
          yearly: dailyRevenue * 365,
        },
        period: data.periodo_chiamate,
        rates: {
          tasso_risposta_chiamate: parseFloat(conversionRates.tasso_risposta_chiamate_perc),
          tasso_conversione_chiamata_appuntamento: parseFloat(conversionRates.tasso_conversione_chiamata_appuntamento_perc),
          tasso_presentazione_appuntamenti: parseFloat(conversionRates.tasso_presentazione_appuntamenti_perc),
          tasso_conversione_appuntamento_demo: parseFloat(conversionRates.tasso_conversione_appuntamento_demo_perc),
          tasso_chiusura_demo: parseFloat(conversionRates.tasso_chiusura_demo_perc),
        },
        timeInvestment: {
          daily: {
            hours: Math.floor(totalDailyTime / 60),
            minutes: Math.round(totalDailyTime % 60),
            breakdown: {
              calls: Math.round(dailyCallTime),
              appointments: Math.round(dailyAppointmentTime),
              demos: Math.round(dailyDemoTime),
            },
          },
          weekly: {
            hours: Math.floor(weeklyTime / 60),
            minutes: Math.round(weeklyTime % 60),
          },
          monthly: {
            hours: Math.floor(monthlyTime / 60),
            minutes: Math.round(monthlyTime % 60),
          },
          yearly: {
            hours: Math.floor(yearlyTime / 60),
            minutes: Math.round(yearlyTime % 60),
          },
        },
      };
    } else {
      // Usa tassi personalizzati
      const rates = {
        tasso_risposta_chiamate: data.tasso_risposta_chiamate || 0,
        tasso_conversione_lead_appuntamento: data.tasso_conversione_lead_appuntamento || 0,
        tasso_conversione_chiamata_appuntamento: data.tasso_conversione_lead_appuntamento || 0,
        tasso_presentazione_appuntamenti: data.tasso_presentazione_appuntamenti || 0,
        tasso_conversione_appuntamento_demo: data.tasso_conversione_appuntamento_demo || 0,
        tasso_presentazione_demo: data.tasso_presentazione_demo || 85,
        tasso_chiusura_demo: data.tasso_chiusura_demo || 0,
      };

      const responses = dailyCalls * (rates.tasso_risposta_chiamate / 100);
      const appointments = responses * (rates.tasso_conversione_lead_appuntamento / 100);
      const appointmentsCompleted = appointments * (rates.tasso_presentazione_appuntamenti / 100);
      const demosScheduled = appointmentsCompleted * (rates.tasso_conversione_appuntamento_demo / 100);
      const demosCompleted = demosScheduled * (rates.tasso_presentazione_demo || 85) / 100;
      const closures = demosCompleted * (rates.tasso_chiusura_demo / 100);
      const dailyRevenue = closures * data.valore_medio_chiusura;

      // Scale funnel back to the selected period
      const periodMultiplier = data.periodo_chiamate === "weekly" ? 7 :
                              data.periodo_chiamate === "monthly" ? 30 : 365;
      
      // Time investment calculations
      const dailyCallTime = dailyCalls * callTime;
      const dailyAppointmentTime = appointmentsCompleted * appointmentTime;
      const dailyDemoTime = demosCompleted * demoTime;
      const totalDailyTime = dailyCallTime + dailyAppointmentTime + dailyDemoTime;

      const weeklyTime = totalDailyTime * 7;
      const monthlyTime = totalDailyTime * 30;
      const yearlyTime = totalDailyTime * 365;

      return {
        funnel: {
          chiamate: data.numero_chiamate_pianificate,
          risposte: Math.round(responses * periodMultiplier),
          appuntamenti_fissati: Math.round(appointments * periodMultiplier),
          appuntamenti_completati: Math.round(appointmentsCompleted * periodMultiplier),
          appuntamenti_non_presentati: Math.round((appointments - appointmentsCompleted) * periodMultiplier),
          demo_fissate: Math.round(demosScheduled * periodMultiplier),
          demo_completate: Math.round(demosCompleted * periodMultiplier),
          demo_non_presentate: Math.round((demosScheduled - demosCompleted) * periodMultiplier),
          demo_non_chiuse: Math.round((demosCompleted - closures) * periodMultiplier),
          chiusure: Math.round(closures * periodMultiplier),
        },
        projections: {
          daily: dailyRevenue,
          weekly: dailyRevenue * 7,
          monthly: dailyRevenue * 30,
          yearly: dailyRevenue * 365,
        },
        period: data.periodo_chiamate,
        rates,
        timeInvestment: {
          daily: {
            hours: Math.floor(totalDailyTime / 60),
            minutes: Math.round(totalDailyTime % 60),
            breakdown: {
              calls: Math.round(dailyCallTime),
              appointments: Math.round(dailyAppointmentTime),
              demos: Math.round(dailyDemoTime),
            },
          },
          weekly: {
            hours: Math.floor(weeklyTime / 60),
            minutes: Math.round(weeklyTime % 60),
          },
          monthly: {
            hours: Math.floor(monthlyTime / 60),
            minutes: Math.round(monthlyTime % 60),
          },
          yearly: {
            hours: Math.floor(yearlyTime / 60),
            minutes: Math.round(yearlyTime % 60),
          },
        },
      };
    }
  };

  const onSubmit = (data: FormData) => {
    const results = calculateProjections(data);
    setProjections(results);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Calcolo Proiezioni
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="numero_chiamate_pianificate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Numero Chiamate Pianificate</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="periodo_chiamate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Periodo di Riferimento</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleziona periodo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="weekly">📅 Settimanali</SelectItem>
                          <SelectItem value="monthly">📆 Mensili</SelectItem>
                          <SelectItem value="yearly">🗓️ Annuali</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="valore_medio_chiusura"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valore Medio Chiusura (€)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <FormLabel>Configurazione Tassi di Conversione</FormLabel>
                <FormField
                  control={form.control}
                  name="use_historical_rates"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="space-y-2"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="true" id="historical" />
                            <Label htmlFor="historical" className="flex items-center gap-2">
                              📊 Usa i miei dati storici aggregati (raccomandato)
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="false" id="custom" />
                            <Label htmlFor="custom" className="flex items-center gap-2">
                              ✏️ Inserisci tassi personalizzati
                            </Label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {!useHistoricalRates && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg">
                      <FormField
                        control={form.control}
                        name="tasso_risposta_chiamate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tasso Risposta Chiamate (%)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" placeholder="60" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="tasso_conversione_lead_appuntamento"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Conversione Lead → Appuntamento (%)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" placeholder="10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="tasso_presentazione_appuntamenti"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Show Rate Appuntamenti (%)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" placeholder="50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="tasso_conversione_appuntamento_demo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Conversione Appuntamento → Demo (%)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" placeholder="90" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="tasso_presentazione_demo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tasso Presentazione Demo (%)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" placeholder="50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="tasso_chiusura_demo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tasso Chiusura Demo (%)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" placeholder="10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Sezione gestione configurazioni */}
                    <div className="p-4 border rounded-lg bg-gray-50">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-medium text-gray-900">💾 Gestione Configurazioni</h4>
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={saveConfiguration}
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Salva
                        </Button>
                      </div>

                      {savedConfigurations.length > 0 && (
                        <div className="space-y-2">
                          <Label className="text-sm text-gray-700">Configurazioni salvate:</Label>
                          <div className="space-y-1">
                            {savedConfigurations.map((saved, index) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                                <span className="text-sm font-medium">{saved.name}</span>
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
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full">
                <TrendingUp className="mr-2 h-4 w-4" />
                Calcola Proiezioni
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {projections && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📊 Funnel di Vendita Stimato
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {projections.funnel.chiamate}
                  </div>
                  <div className="text-sm text-gray-600">Chiamate</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {projections.funnel.risposte}
                  </div>
                  <div className="text-sm text-gray-600">Risposte</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {projections.funnel.appuntamenti_fissati}
                  </div>
                  <div className="text-sm text-gray-600">Appuntamenti Fissati</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {projections.funnel.appuntamenti_completati}
                  </div>
                  <div className="text-sm text-gray-600">Appuntamenti Completati</div>
                </div>
                 <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">
                    {projections.funnel.appuntamenti_non_presentati}
                  </div>
                  <div className="text-sm text-gray-600">Appuntamenti Non Presentati</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-indigo-600">
                    {projections.funnel.demo_fissate}
                  </div>
                  <div className="text-sm text-gray-600">Demo Fissate</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-cyan-600">
                    {projections.funnel.demo_completate}
                  </div>
                  <div className="text-sm text-gray-600">Demo Completate</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-amber-600">
                    {projections.funnel.demo_non_presentate}
                  </div>
                  <div className="text-sm text-gray-600">Demo Non Presentate</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-pink-600">
                    {projections.funnel.demo_non_chiuse}
                  </div>
                  <div className="text-sm text-gray-600">Demo Non Chiuse</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {projections.funnel.chiusure}
                  </div>
                  <div className="text-sm text-gray-600">Chiusure</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                💰 Guadagni Potenziali
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">📅 Guadagno Settimanale</div>
                  <div className="text-2xl font-bold text-green-600">
                    €{Math.round(projections.projections.weekly).toLocaleString()}
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">📅 Guadagno Mensile</div>
                  <div className="text-2xl font-bold text-blue-600">
                    €{Math.round(projections.projections.monthly).toLocaleString()}
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">📊 Guadagno Annuale</div>
                  <div className="text-2xl font-bold text-purple-600">
                    €{Math.round(projections.projections.yearly).toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="mt-4 text-center text-sm text-gray-600">
                Basato su {projections.funnel.chiamate} chiamate {
                  projections.period === "weekly" ? "settimanali" :
                  projections.period === "monthly" ? "mensili" : "annuali"
                } pianificate
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                ⏰ Tempo di Lavoro Necessario
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg bg-blue-50 border-blue-200">
                  <div className="text-xs text-gray-500 mb-1">⏰ Tempo Giornaliero</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {projections.timeInvestment.daily.hours}h
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {projections.timeInvestment.daily.minutes} minuti
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg bg-green-50 border-green-200">
                  <div className="text-xs text-gray-500 mb-1">📅 Tempo Settimanale</div>
                  <div className="text-2xl font-bold text-green-600">
                    {projections.timeInvestment.weekly.hours}h
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {Math.round(projections.timeInvestment.weekly.hours / 7 * 10) / 10}h al giorno
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg bg-orange-50 border-orange-200">
                  <div className="text-xs text-gray-500 mb-1">📊 Tempo Mensile</div>
                  <div className="text-2xl font-bold text-orange-600">
                    {projections.timeInvestment.monthly.hours}h
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {Math.round(projections.timeInvestment.monthly.hours / 30 * 10) / 10}h al giorno
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg bg-purple-50 border-purple-200">
                  <div className="text-xs text-gray-500 mb-1">🗓️ Tempo Annuale</div>
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.round(projections.timeInvestment.yearly.hours)}h
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {Math.round(projections.timeInvestment.yearly.hours / 365 * 10) / 10}h al giorno
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-3">Breakdown Tempo Giornaliero:</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-semibold text-blue-600">{projections.timeInvestment.daily.breakdown.calls} min</div>
                    <div className="text-gray-600">Chiamate</div>
                    <div className="text-xs text-gray-500">({Math.round(projections.timeInvestment.daily.breakdown.calls / 60 * 10) / 10}h)</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-green-600">{projections.timeInvestment.daily.breakdown.appointments} min</div>
                    <div className="text-gray-600">Appuntamenti</div>
                    <div className="text-xs text-gray-500">({Math.round(projections.timeInvestment.daily.breakdown.appointments / 60 * 10) / 10}h)</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-orange-600">{projections.timeInvestment.daily.breakdown.demos} min</div>
                    <div className="text-gray-600">Demo</div>
                    <div className="text-xs text-gray-500">({Math.round(projections.timeInvestment.daily.breakdown.demos / 60 * 10) / 10}h)</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-center text-sm text-gray-600">
                📞 Chiamata: 1.3 min | 📅 Appuntamento: 30 min | 🎯 Demo: 90 min
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📊 Tassi di Conversione Utilizzati
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {projections.rates.tasso_risposta_chiamate.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600">Tasso Risposta</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {(projections.rates.tasso_conversione_chiamata_appuntamento || projections.rates.tasso_conversione_lead_appuntamento || 0).toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600">Chiamata → Appuntamento</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-orange-600">
                    {projections.rates.tasso_presentazione_appuntamenti.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600">Show Rate App.</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-purple-600">
                    {projections.rates.tasso_conversione_appuntamento_demo.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600">App. → Demo</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-indigo-600">
                    {(projections.rates.tasso_presentazione_demo || 85).toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600">Show Rate Demo</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-lg font-bold text-red-600">
                    {projections.rates.tasso_chiusura_demo.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-600">Chiusura Demo</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}