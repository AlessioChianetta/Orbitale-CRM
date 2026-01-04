import { Percent } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ConversionRates() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["/api/metrics/summary"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchIntervalInBackground: true,
  });

  if (isLoading) {
    return (
      <Card className="bg-surface">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const rates = summary?.conversionRates;
  const todayMetrics = summary?.metrics;

  // Use today's metrics if available, otherwise fall back to historical rates
  const displayRates = todayMetrics || rates;

  const conversionItems = [
    {
      label: "Tasso Risposta Chiamate",
      value: displayRates?.tasso_risposta_chiamate_perc || "0.00",
      color: "text-primary"
    },
    {
      label: "Lead → Appuntamento",
      value: displayRates?.tasso_conversione_lead_appuntamento_perc || "0.00",
      color: "text-success"
    },
    {
      label: "Show Rate Appuntamenti",
      value: displayRates?.tasso_presentazione_appuntamenti_perc || "0.00",
      color: "text-warning"
    },
    {
      label: "Appuntamento → Demo",
      value: displayRates?.tasso_conversione_appuntamento_demo_perc || "0.00",
      color: "text-primary"
    },
    {
      label: "Close Rate Demo",
      value: displayRates?.tasso_chiusura_demo_perc || "0.00",
      color: "text-success"
    }
  ];

  return (
    <Card className="bg-surface shadow-sm border border-gray-100">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Percent className="text-primary mr-2 h-5 w-5" />
          Tassi di Conversione
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {conversionItems.map((item, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">{item.label}</span>
              <span className={`font-semibold ${item.color}`}>
                {parseFloat(item.value).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
