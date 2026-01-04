import { Phone, Calendar, Monitor, Handshake } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function MetricsCards() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["/api/metrics/summary"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchIntervalInBackground: true,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const today = summary?.today;
  const metrics = [
    {
      title: "Chiamate Oggi",
      value: today?.numero_chiamate_effettuate || 0,
      icon: Phone,
      bgColor: "bg-blue-100",
      iconColor: "text-primary",
      change: "+12%",
      changeColor: "text-success"
    },
    {
      title: "Appuntamenti Fissati",
      value: today?.appuntamenti_fissati_oggi || 0,
      icon: Calendar,
      bgColor: "bg-green-100",
      iconColor: "text-success",
      change: "+25%",
      changeColor: "text-success"
    },
    {
      title: "Demo Completate",
      value: today?.demo_completate_oggi || 0,
      icon: Monitor,
      bgColor: "bg-orange-100",
      iconColor: "text-warning",
      change: "-8%",
      changeColor: "text-error"
    },
    {
      title: "Chiusure Oggi",
      value: today?.chiusure_effettuate_oggi || 0,
      icon: Handshake,
      bgColor: "bg-green-100",
      iconColor: "text-success",
      change: "+50%",
      changeColor: "text-success"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <Card key={index} className="bg-surface shadow-sm border border-gray-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">{metric.title}</p>
                <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
              </div>
              <div className={`${metric.bgColor} p-3 rounded-lg`}>
                <metric.icon className={`${metric.iconColor} h-6 w-6`} />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm">
                <span className={metric.changeColor}>{metric.change}</span>
                <span className="text-gray-600 ml-1">rispetto a ieri</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
