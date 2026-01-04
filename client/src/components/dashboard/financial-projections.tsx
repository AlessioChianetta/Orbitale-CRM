import { Euro, Info } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function FinancialProjections() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["/api/metrics/summary"],
  });

  if (isLoading) {
    return (
      <Card className="bg-surface">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const projections = summary?.projections;

  const projectionItems = [
    {
      label: "Guadagno Settimanale",
      value: projections?.weekly || "0.00",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      textColor: "text-green-700",
      valueColor: "text-success"
    },
    {
      label: "Guadagno Mensile",
      value: projections?.monthly || "0.00",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      textColor: "text-blue-700",
      valueColor: "text-primary"
    },
    {
      label: "Guadagno Annuale",
      value: projections?.yearly || "0.00",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      textColor: "text-orange-700",
      valueColor: "text-warning"
    }
  ];

  return (
    <Card className="bg-surface shadow-sm border border-gray-100">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Euro className="text-success mr-2 h-5 w-5" />
          Proiezioni Finanziarie
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {projectionItems.map((item, index) => (
            <div key={index} className={`p-4 ${item.bgColor} rounded-lg border ${item.borderColor}`}>
              <div className="flex justify-between items-center">
                <span className={`${item.textColor} font-medium`}>{item.label}</span>
                <span className={`text-xl font-bold ${item.valueColor}`}>
                  €{parseFloat(item.value).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600 flex items-center">
            <Info className="mr-1 h-4 w-4" />
            Basato sui dati storici e tassi di conversione
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
