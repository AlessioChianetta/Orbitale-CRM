
import { useQuery } from "@tanstack/react-query";

interface LeadReminderCount {
  leadId: number;
  activeCount: number;
  overdueCount: number;
}

export function useLeadReminders(leadIds: number[]) {
  return useQuery({
    queryKey: ["/api/reminders/leads/counts", leadIds],
    queryFn: async (): Promise<LeadReminderCount[]> => {
      if (leadIds.length === 0) return [];
      
      const response = await fetch('/api/reminders/leads/counts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadIds })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch reminder counts');
      }
      
      return response.json();
    },
    enabled: leadIds.length > 0,
    staleTime: 30000, // 30 seconds
  });
}
