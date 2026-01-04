import { Target, Edit } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function GoalsProgress() {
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
          <div className="space-y-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const today = summary?.today;
  const goals = summary?.goals;

  const progressItems = [
    {
      label: "Chiamate",
      current: today?.numero_chiamate_effettuate || 0,
      target: goals?.obiettivo_chiamate || 50,
      color: "bg-primary"
    },
    {
      label: "Appuntamenti",
      current: today?.appuntamenti_fissati_oggi || 0,
      target: goals?.obiettivo_appuntamenti || 10,
      color: "bg-success"
    },
    {
      label: "Demo",
      current: today?.demo_completate_oggi || 0,
      target: goals?.obiettivo_demo || 5,
      color: "bg-warning"
    },
    {
      label: "Chiusure",
      current: today?.chiusure_effettuate_oggi || 0,
      target: goals?.obiettivo_chiusure || 3,
      color: "bg-success"
    },
    {
      label: "Valore Chiusure",
      current: parseFloat(today?.valore_totale_chiusure_oggi || "0"),
      target: parseFloat(goals?.obiettivo_valore_chiusure || "10000"),
      color: "bg-success",
      isEuro: true
    }
  ];

  return (
    <Card className="bg-surface shadow-sm border border-gray-100">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center">
          <Target className="text-primary mr-2 h-5 w-5" />
          Obiettivi Giornalieri
        </CardTitle>
        <Link href="/goals">
          <Button variant="ghost" size="sm" className="text-primary hover:text-blue-700">
            <Edit className="mr-1 h-4 w-4" />
            Modifica Obiettivi
          </Button>
        </Link>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-6">
          {progressItems.map((item, index) => {
            const percentage = Math.min((item.current / item.target) * 100, 100);
            const displayCurrent = item.isEuro ? `€${item.current.toLocaleString()}` : item.current;
            const displayTarget = item.isEuro ? `€${item.target.toLocaleString()}` : item.target;
            
            return (
              <div key={index}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700">{item.label}</span>
                  <span className="text-sm text-gray-600">
                    {displayCurrent}/{displayTarget}
                  </span>
                </div>
                <Progress 
                  value={percentage} 
                  className="h-2"
                  style={{
                    '--progress-foreground': `hsl(var(--${item.color.replace('bg-', '')}))`
                  } as React.CSSProperties}
                />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
