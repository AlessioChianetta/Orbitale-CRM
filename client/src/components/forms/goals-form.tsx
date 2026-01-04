import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Target, Save, Calendar, CalendarDays, CalendarRange } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertDailyGoalsSchema } from "@shared/schema";

const formSchema = insertDailyGoalsSchema.extend({
  obiettivo_valore_chiusure: z.string().min(0, "Valore deve essere positivo"),
  obiettivo_valore_chiusure_mensile: z.string().optional(),
  obiettivo_valore_chiusure_annuale: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function GoalsForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Load existing goals
  const { data: existingGoals } = useQuery({
    queryKey: ["/api/goals"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: 1,
      obiettivo_chiamate: 50,
      obiettivo_appuntamenti: 10,
      obiettivo_demo: 5,
      obiettivo_chiusure: 3,
      obiettivo_valore_chiusure: "10000",
      obiettivo_chiamate_mensile: 1100,
      obiettivo_appuntamenti_mensile: 220,
      obiettivo_demo_mensile: 110,
      obiettivo_chiusure_mensile: 66,
      obiettivo_valore_chiusure_mensile: "220000",
      obiettivo_chiamate_annuale: 13000,
      obiettivo_appuntamenti_annuale: 2600,
      obiettivo_demo_annuale: 1300,
      obiettivo_chiusure_annuale: 780,
      obiettivo_valore_chiusure_annuale: "2600000"
    },
  });

  // Update form when existing data loads
  useEffect(() => {
    if (existingGoals && typeof existingGoals === 'object') {
      const goals = existingGoals as any;
      form.reset({
        userId: goals.userId || 1,
        obiettivo_chiamate: goals.obiettivo_chiamate || 50,
        obiettivo_appuntamenti: goals.obiettivo_appuntamenti || 10,
        obiettivo_demo: goals.obiettivo_demo || 5,
        obiettivo_chiusure: goals.obiettivo_chiusure || 3,
        obiettivo_valore_chiusure: goals.obiettivo_valore_chiusure?.toString() || "10000",
        obiettivo_chiamate_mensile: goals.obiettivo_chiamate_mensile || 1100,
        obiettivo_appuntamenti_mensile: goals.obiettivo_appuntamenti_mensile || 220,
        obiettivo_demo_mensile: goals.obiettivo_demo_mensile || 110,
        obiettivo_chiusure_mensile: goals.obiettivo_chiusure_mensile || 66,
        obiettivo_valore_chiusure_mensile: goals.obiettivo_valore_chiusure_mensile?.toString() || "220000",
        obiettivo_chiamate_annuale: goals.obiettivo_chiamate_annuale || 13000,
        obiettivo_appuntamenti_annuale: goals.obiettivo_appuntamenti_annuale || 2600,
        obiettivo_demo_annuale: goals.obiettivo_demo_annuale || 1300,
        obiettivo_chiusure_annuale: goals.obiettivo_chiusure_annuale || 780,
        obiettivo_valore_chiusure_annuale: goals.obiettivo_valore_chiusure_annuale?.toString() || "2600000"
      });
    }
  }, [existingGoals, form]);

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest("POST", "/api/goals", {
        ...data,
        obiettivo_valore_chiusure: data.obiettivo_valore_chiusure.toString(),
        obiettivo_valore_chiusure_mensile: data.obiettivo_valore_chiusure_mensile?.toString(),
        obiettivo_valore_chiusure_annuale: data.obiettivo_valore_chiusure_annuale?.toString()
      });
    },
    onSuccess: () => {
      toast({
        title: "Successo!",
        description: "Obiettivi aggiornati con successo",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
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
    mutation.mutate(data);
  };

  return (
    <Card className="bg-surface shadow-sm border border-gray-100">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Target className="text-primary mr-2 h-5 w-5" />
          Imposta Obiettivi di Vendita
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Obiettivi Giornalieri */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Calendar className="h-5 w-5 text-primary mr-2" />
                Obiettivi Giornalieri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="obiettivo_chiamate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chiamate</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_appuntamenti"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Appuntamenti</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_demo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demo</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_chiusure"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chiusure</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_valore_chiusure"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valore Chiusure (€)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          min="0" 
                          step="0.01"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Obiettivi Mensili */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CalendarDays className="h-5 w-5 text-success mr-2" />
                Obiettivi Mensili
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="obiettivo_chiamate_mensile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chiamate</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_appuntamenti_mensile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Appuntamenti</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_demo_mensile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demo</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_chiusure_mensile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chiusure</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_valore_chiusure_mensile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valore Chiusure (€)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          min="0" 
                          step="0.01"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Obiettivi Annuali */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CalendarRange className="h-5 w-5 text-warning mr-2" />
                Obiettivi Annuali
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="obiettivo_chiamate_annuale"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chiamate</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_appuntamenti_annuale"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Appuntamenti</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_demo_annuale"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demo</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_chiusure_annuale"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chiusure</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          min="0" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="obiettivo_valore_chiusure_annuale"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valore Chiusure (€)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          min="0" 
                          step="0.01"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-blue-700"
              disabled={mutation.isPending}
            >
              <Save className="mr-2 h-4 w-4" />
              {mutation.isPending ? "Salvando..." : "Salva Obiettivi"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}