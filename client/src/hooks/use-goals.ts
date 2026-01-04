import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { DailyGoals, InsertDailyGoals } from "@shared/schema";

/**
 * Hook for fetching daily goals
 */
export function useGoals() {
  return useQuery({
    queryKey: ["/api/goals"],
  });
}

/**
 * Hook for creating or updating daily goals
 */
export function useCreateOrUpdateGoals() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InsertDailyGoals & { obiettivo_valore_chiusure: string }) => {
      const payload = {
        ...data,
        obiettivo_valore_chiusure: parseFloat(data.obiettivo_valore_chiusure)
      };
      return apiRequest("POST", "/api/goals", payload);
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
}

/**
 * Hook for calculating goal progress based on current activity
 */
export function useGoalProgress(activityData?: any) {
  const { data: goals } = useGoals();

  if (!goals || !activityData) {
    return null;
  }

  const calculateProgress = (current: number, target: number) => {
    if (target === 0) return 0;
    return Math.min((current / target) * 100, 100);
  };

  const progress = {
    chiamate: {
      current: activityData.numero_chiamate_effettuate || 0,
      target: goals.obiettivo_chiamate || 0,
      percentage: calculateProgress(
        activityData.numero_chiamate_effettuate || 0,
        goals.obiettivo_chiamate || 0
      )
    },
    appuntamenti: {
      current: activityData.appuntamenti_fissati_oggi || 0,
      target: goals.obiettivo_appuntamenti || 0,
      percentage: calculateProgress(
        activityData.appuntamenti_fissati_oggi || 0,
        goals.obiettivo_appuntamenti || 0
      )
    },
    demo: {
      current: activityData.demo_completate_oggi || 0,
      target: goals.obiettivo_demo || 0,
      percentage: calculateProgress(
        activityData.demo_completate_oggi || 0,
        goals.obiettivo_demo || 0
      )
    },
    chiusure: {
      current: activityData.chiusure_effettuate_oggi || 0,
      target: goals.obiettivo_chiusure || 0,
      percentage: calculateProgress(
        activityData.chiusure_effettuate_oggi || 0,
        goals.obiettivo_chiusure || 0
      )
    },
    valore_chiusure: {
      current: parseFloat(activityData.valore_totale_chiusure_oggi || "0"),
      target: parseFloat(goals.obiettivo_valore_chiusure || "0"),
      percentage: calculateProgress(
        parseFloat(activityData.valore_totale_chiusure_oggi || "0"),
        parseFloat(goals.obiettivo_valore_chiusure || "0")
      )
    }
  };

  const overallProgress = {
    completed: Object.values(progress).filter(p => p.percentage >= 100).length,
    total: Object.keys(progress).length,
    averagePercentage: Object.values(progress).reduce((sum, p) => sum + p.percentage, 0) / Object.keys(progress).length
  };

  return {
    progress,
    overall: overallProgress,
    isOnTrack: overallProgress.averagePercentage >= 80,
    suggestions: generateSuggestions(progress)
  };
}

/**
 * Generate suggestions based on goal progress
 */
function generateSuggestions(progress: any): string[] {
  const suggestions: string[] = [];

  if (progress.chiamate.percentage < 50) {
    suggestions.push("Aumenta il numero di chiamate per raggiungere l'obiettivo giornaliero");
  }

  if (progress.appuntamenti.percentage < 70 && progress.chiamate.percentage > 80) {
    suggestions.push("Le chiamate vanno bene, concentrati sulla qualità per convertire più appuntamenti");
  }

  if (progress.demo.percentage < 60 && progress.appuntamenti.percentage > 80) {
    suggestions.push("Buoni appuntamenti fissati, lavora sulla conversione in demo");
  }

  if (progress.chiusure.percentage < 50 && progress.demo.percentage > 70) {
    suggestions.push("Ottime demo completate, migliora la tecnica di chiusura");
  }

  if (progress.valore_chiusure.percentage < progress.chiusure.percentage) {
    suggestions.push("Punta a chiusure di valore più alto per ottimizzare il fatturato");
  }

  if (suggestions.length === 0) {
    if (progress.chiamate.percentage >= 100) {
      suggestions.push("Ottimo lavoro! Hai raggiunto tutti i tuoi obiettivi per oggi");
    } else {
      suggestions.push("Continua così, sei sulla buona strada per raggiungere tutti gli obiettivi");
    }
  }

  return suggestions;
}

/**
 * Hook for goal history and trends
 */
export function useGoalHistory() {
  const { toast } = useToast();

  return useQuery({
    queryKey: ["/api/goals/history"],
    queryFn: async () => {
      // This would fetch goal history from the backend
      // For now, return empty array since we don't have this endpoint
      return [];
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Errore",
        description: "Errore nel caricamento della cronologia obiettivi",
      });
    },
  });
}

/**
 * Hook for goal templates and presets
 */
export function useGoalTemplates() {
  const defaultTemplates = [
    {
      name: "Principiante",
      description: "Obiettivi per chi inizia nell'attività di vendita",
      goals: {
        obiettivo_chiamate: 30,
        obiettivo_appuntamenti: 5,
        obiettivo_demo: 2,
        obiettivo_chiusure: 1,
        obiettivo_valore_chiusure: "2000"
      }
    },
    {
      name: "Intermedio",
      description: "Obiettivi per venditori con esperienza",
      goals: {
        obiettivo_chiamate: 50,
        obiettivo_appuntamenti: 10,
        obiettivo_demo: 5,
        obiettivo_chiusure: 3,
        obiettivo_valore_chiusure: "10000"
      }
    },
    {
      name: "Esperto",
      description: "Obiettivi per venditori senior ad alte performance",
      goals: {
        obiettivo_chiamate: 80,
        obiettivo_appuntamenti: 15,
        obiettivo_demo: 8,
        obiettivo_chiusure: 5,
        obiettivo_valore_chiusure: "20000"
      }
    },
    {
      name: "Intensivo",
      description: "Obiettivi ambiziosi per periodi di alta attività",
      goals: {
        obiettivo_chiamate: 100,
        obiettivo_appuntamenti: 20,
        obiettivo_demo: 12,
        obiettivo_chiusure: 8,
        obiettivo_valore_chiusure: "35000"
      }
    }
  ];

  return {
    templates: defaultTemplates,
    applyTemplate: (template: typeof defaultTemplates[0]) => template.goals
  };
}

/**
 * Hook for goal validation and recommendations
 */
export function useGoalValidation() {
  const validateGoals = (goals: InsertDailyGoals) => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic validation
    if (goals.obiettivo_chiamate < 1) {
      errors.push("L'obiettivo chiamate deve essere almeno 1");
    }

    if (goals.obiettivo_appuntamenti > goals.obiettivo_chiamate) {
      warnings.push("L'obiettivo appuntamenti sembra alto rispetto alle chiamate");
    }

    if (goals.obiettivo_demo > goals.obiettivo_appuntamenti) {
      warnings.push("L'obiettivo demo non può essere superiore agli appuntamenti");
    }

    if (goals.obiettivo_chiusure > goals.obiettivo_demo) {
      warnings.push("L'obiettivo chiusure non può essere superiore alle demo");
    }

    // Advanced validation based on typical conversion rates
    const callToAppointmentRate = (goals.obiettivo_appuntamenti / goals.obiettivo_chiamate) * 100;
    if (callToAppointmentRate > 30) {
      warnings.push("Il tasso di conversione chiamate-appuntamenti sembra ottimistico (>30%)");
    }

    const appointmentToClosureRate = (goals.obiettivo_chiusure / goals.obiettivo_appuntamenti) * 100;
    if (appointmentToClosureRate > 50) {
      warnings.push("Il tasso di conversione appuntamenti-chiusure sembra ottimistico (>50%)");
    }

    return { errors, warnings };
  };

  const recommendGoals = (historicalData?: any) => {
    // If we have historical data, base recommendations on performance
    if (historicalData) {
      // This would calculate recommended goals based on historical performance
      // For now, return default recommendations
    }

    return {
      obiettivo_chiamate: 50,
      obiettivo_appuntamenti: 10,
      obiettivo_demo: 5,
      obiettivo_chiusure: 3,
      obiettivo_valore_chiusure: "10000"
    };
  };

  return {
    validateGoals,
    recommendGoals
  };
}
