import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { DailyActivity, InsertDailyActivity } from "@shared/schema";

/**
 * Hook for fetching daily activities with optional date range filtering
 */
export function useActivities(startDate?: string, endDate?: string) {
  const queryKey = startDate && endDate 
    ? [`/api/activities?startDate=${startDate}&endDate=${endDate}`]
    : ["/api/activities"];

  return useQuery({
    queryKey,
    enabled: true,
  });
}

/**
 * Hook for fetching a specific activity by date
 */
export function useActivityByDate(date: string) {
  return useQuery({
    queryKey: [`/api/activities/${date}`],
    enabled: !!date,
  });
}

/**
 * Hook for creating or updating daily activities
 */
export function useCreateActivity() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InsertDailyActivity & { valore_totale_chiusure_oggi: string }) => {
      const payload = {
        ...data,
        valore_totale_chiusure_oggi: parseFloat(data.valore_totale_chiusure_oggi)
      };
      return apiRequest("POST", "/api/activities", payload);
    },
    onSuccess: () => {
      toast({
        title: "Successo!",
        description: "Attività salvata con successo",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/metrics/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversion-rates"] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Errore",
        description: error.message || "Errore durante il salvataggio",
      });
    },
  });
}

/**
 * Hook for updating an existing activity
 */
export function useUpdateActivity() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertDailyActivity> }) => {
      return apiRequest("PUT", `/api/activities/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Successo!",
        description: "Attività aggiornata con successo",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/metrics/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversion-rates"] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Errore",
        description: error.message || "Errore durante l'aggiornamento",
      });
    },
  });
}

/**
 * Hook for deleting an activity
 */
export function useDeleteActivity() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/activities/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Successo!",
        description: "Attività eliminata con successo",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/metrics/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversion-rates"] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Errore",
        description: error.message || "Errore durante l'eliminazione",
      });
    },
  });
}

/**
 * Hook for fetching activities statistics and aggregated data
 */
export function useActivitiesStats(startDate?: string, endDate?: string) {
  const { data: activities, isLoading } = useActivities(startDate, endDate);

  const stats = activities ? {
    totalDays: activities.length,
    totalCalls: activities.reduce((sum: number, a: any) => sum + a.numero_chiamate_effettuate, 0),
    totalResponses: activities.reduce((sum: number, a: any) => sum + a.numero_risposte_ottenute, 0),
    totalLeads: activities.reduce((sum: number, a: any) => sum + a.numero_lead_contattati, 0),
    totalAppointments: activities.reduce((sum: number, a: any) => sum + a.appuntamenti_fissati_oggi, 0),
    totalCompletedAppointments: activities.reduce((sum: number, a: any) => sum + a.appuntamenti_completati_oggi, 0),
    totalDemos: activities.reduce((sum: number, a: any) => sum + a.demo_completate_oggi, 0),
    totalClosures: activities.reduce((sum: number, a: any) => sum + a.chiusure_effettuate_oggi, 0),
    totalRevenue: activities.reduce((sum: number, a: any) => sum + parseFloat(a.valore_totale_chiusure_oggi), 0),
    totalCallMinutes: activities.reduce((sum: number, a: any) => sum + a.minuti_totali_in_chiamata_oggi, 0),
    averages: {
      callsPerDay: activities.length > 0 ? activities.reduce((sum: number, a: any) => sum + a.numero_chiamate_effettuate, 0) / activities.length : 0,
      revenuePerDay: activities.length > 0 ? activities.reduce((sum: number, a: any) => sum + parseFloat(a.valore_totale_chiusure_oggi), 0) / activities.length : 0,
      closuresPerDay: activities.length > 0 ? activities.reduce((sum: number, a: any) => sum + a.chiusure_effettuate_oggi, 0) / activities.length : 0,
    }
  } : null;

  return {
    data: stats,
    isLoading,
    activities
  };
}

/**
 * Hook for bulk operations on activities
 */
export function useBulkActivitiesOperations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const bulkDelete = useMutation({
    mutationFn: async (ids: number[]) => {
      return apiRequest("POST", "/api/activities/bulk-delete", { ids });
    },
    onSuccess: () => {
      toast({
        title: "Successo!",
        description: "Attività eliminate con successo",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Errore",
        description: error.message || "Errore durante l'eliminazione",
      });
    },
  });

  const bulkUpdate = useMutation({
    mutationFn: async (updates: { id: number; data: Partial<InsertDailyActivity> }[]) => {
      return apiRequest("POST", "/api/activities/bulk-update", { updates });
    },
    onSuccess: () => {
      toast({
        title: "Successo!",
        description: "Attività aggiornate con successo",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Errore",
        description: error.message || "Errore durante l'aggiornamento",
      });
    },
  });

  return {
    bulkDelete,
    bulkUpdate
  };
}
