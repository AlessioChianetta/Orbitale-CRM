import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  Calendar as CalendarIcon,
  TrendingUp,
  TrendingDown,
  Target,
} from "lucide-react";

export default function Reports() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedWeek, setSelectedWeek] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedYearForYearly, setSelectedYearForYearly] = useState(new Date().getFullYear());

  // Query per report giornaliero
  const { data: dailyReport, isLoading: dailyLoading } = useQuery({
    queryKey: [`/api/reports/daily?date=${selectedDate}`, selectedDate],
    enabled: !!selectedDate,
  });

  // Query per report settimanale
  const { data: weeklyReport, isLoading: weeklyLoading } = useQuery({
    queryKey: [`/api/reports/weekly?startDate=${selectedWeek}`, selectedWeek],
    enabled: !!selectedWeek,
  });

  // Query per report mensile
  const { data: monthlyReport, isLoading: monthlyLoading } = useQuery({
    queryKey: [`/api/reports/monthly?month=${selectedMonth}&year=${selectedYear}`, selectedMonth, selectedYear],
    enabled: !!selectedMonth && !!selectedYear,
  });

  // Query per report annuale
  const { data: yearlyReport, isLoading: yearlyLoading } = useQuery({
    queryKey: [`/api/reports/yearly?year=${selectedYearForYearly}`, selectedYearForYearly],
    enabled: !!selectedYearForYearly,
  });

  const renderDailyReport = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Report Giornaliero</h3>
        <div className="flex items-center space-x-2">
          <Label htmlFor="daily-date">Data:</Label>
          <Input
            id="daily-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-40"
          />
        </div>
      </div>

      {dailyLoading ? (
        <div className="text-center py-8">
          <p className="text-gray-600">Caricamento report...</p>
        </div>
      ) : dailyReport?.activity ? (
        <div className="space-y-6">
          {/* Performance Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Panoramica Performance - {format(new Date(selectedDate), "EEEE, d MMMM yyyy", { locale: it })}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {dailyReport.performance && (
                  <>
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-600">Tasso Risposta</p>
                      <p className="text-2xl font-bold text-blue-800">{dailyReport.performance.response_rate}%</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-600">Show Rate App.</p>
                      <p className="text-2xl font-bold text-green-800">{dailyReport.performance.appointment_show_rate}%</p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="text-sm text-purple-600">Tasso Chiusura</p>
                      <p className="text-2xl font-bold text-purple-800">{dailyReport.performance.closure_rate}%</p>
                    </div>
                  </>
                )}
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-600">Fatturato</p>
                  <p className="text-2xl font-bold text-orange-800">€{parseFloat(dailyReport.activity.valore_totale_chiusure_oggi).toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dettagli Attività Completi */}
          <Card>
            <CardHeader>
              <CardTitle>Dettagli Attività Completi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Sezione Chiamate */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📞 Attività di Chiamata
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-blue-600 text-sm">Chiamate Effettuate</p>
                      <p className="text-2xl font-bold text-blue-800">{dailyReport.activity.numero_chiamate_effettuate}</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-green-600 text-sm">Risposte Ottenute</p>
                      <p className="text-2xl font-bold text-green-800">{dailyReport.activity.numero_risposte_ottenute}</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-purple-600 text-sm">Lead Contattati</p>
                      <p className="text-2xl font-bold text-purple-800">{dailyReport.activity.numero_lead_contattati}</p>
                    </div>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-orange-600 text-sm">Tempo Totale (min)</p>
                      <p className="text-2xl font-bold text-orange-800">{dailyReport.activity.minuti_totali_in_chiamata_oggi}</p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span>Tasso di Risposta:</span>
                      <span className="font-semibold">
                        {dailyReport.activity.numero_chiamate_effettuate > 0 
                          ? ((dailyReport.activity.numero_risposte_ottenute / dailyReport.activity.numero_chiamate_effettuate) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sezione Appuntamenti */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📅 Gestione Appuntamenti
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-indigo-50 p-3 rounded-lg">
                      <p className="text-indigo-600 text-sm">Appuntamenti Fissati</p>
                      <p className="text-2xl font-bold text-indigo-800">{dailyReport.activity.appuntamenti_fissati_oggi}</p>
                    </div>
                    <div className="bg-cyan-50 p-3 rounded-lg">
                      <p className="text-cyan-600 text-sm">Previsti per Oggi</p>
                      <p className="text-2xl font-bold text-cyan-800">{dailyReport.activity.appuntamenti_previsti_per_oggi}</p>
                    </div>
                    <div className="bg-emerald-50 p-3 rounded-lg">
                      <p className="text-emerald-600 text-sm">Completati</p>
                      <p className="text-2xl font-bold text-emerald-800">{dailyReport.activity.appuntamenti_completati_oggi}</p>
                    </div>
                    <div className="bg-red-50 p-3 rounded-lg">
                      <p className="text-red-600 text-sm">Non Presentati</p>
                      <p className="text-2xl font-bold text-red-800">
                        {dailyReport.activity.appuntamenti_previsti_per_oggi - dailyReport.activity.appuntamenti_completati_oggi}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span>Show Rate Appuntamenti:</span>
                      <span className="font-semibold">
                        {dailyReport.activity.appuntamenti_previsti_per_oggi > 0 
                          ? ((dailyReport.activity.appuntamenti_completati_oggi / dailyReport.activity.appuntamenti_previsti_per_oggi) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span>Riprogrammati:</span>
                      <span className="font-semibold">{dailyReport.activity.appuntamenti_riprogrammati_oggi}</span>
                    </div>
                  </div>
                </div>

                {/* Sezione Demo */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    🎯 Attività Demo
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-violet-50 p-3 rounded-lg">
                      <p className="text-violet-600 text-sm">Demo Fissate</p>
                      <p className="text-2xl font-bold text-violet-800">{dailyReport.activity.demo_fissate_oggi}</p>
                    </div>
                    <div className="bg-pink-50 p-3 rounded-lg">
                      <p className="text-pink-600 text-sm">Previste per Oggi</p>
                      <p className="text-2xl font-bold text-pink-800">{dailyReport.activity.demo_previste_per_oggi}</p>
                    </div>
                    <div className="bg-teal-50 p-3 rounded-lg">
                      <p className="text-teal-600 text-sm">Completate</p>
                      <p className="text-2xl font-bold text-teal-800">{dailyReport.activity.demo_completate_oggi}</p>
                    </div>
                    <div className="bg-red-50 p-3 rounded-lg">
                      <p className="text-red-600 text-sm">Non Presentate</p>
                      <p className="text-2xl font-bold text-red-800">
                        {dailyReport.activity.demo_previste_per_oggi - dailyReport.activity.demo_completate_oggi}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span>Show Rate Demo:</span>
                      <span className="font-semibold">
                        {dailyReport.activity.demo_previste_per_oggi > 0 
                          ? ((dailyReport.activity.demo_completate_oggi / dailyReport.activity.demo_previste_per_oggi) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span>Riprogrammate:</span>
                      <span className="font-semibold">{dailyReport.activity.demo_riprogrammate_oggi}</span>
                    </div>
                  </div>
                </div>

                {/* Sezione Vendite */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    💰 Risultati Vendite
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-green-600 text-sm">Chiusure Effettuate</p>
                      <p className="text-3xl font-bold text-green-800">{dailyReport.activity.chiusure_effettuate_oggi}</p>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <p className="text-yellow-600 text-sm">Fatturato Totale</p>
                      <p className="text-3xl font-bold text-yellow-800">
                        €{parseFloat(dailyReport.activity.valore_totale_chiusure_oggi).toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-blue-600 text-sm">Valore Medio</p>
                      <p className="text-3xl font-bold text-blue-800">
                        €{dailyReport.activity.chiusure_effettuate_oggi > 0 
                          ? (parseFloat(dailyReport.activity.valore_totale_chiusure_oggi) / dailyReport.activity.chiusure_effettuate_oggi).toLocaleString()
                          : 0}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span>Tasso di Chiusura (da Demo):</span>
                      <span className="font-semibold">
                        {dailyReport.activity.demo_completate_oggi > 0 
                          ? ((dailyReport.activity.chiusure_effettuate_oggi / dailyReport.activity.demo_completate_oggi) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600">Nessuna attività registrata per questa data</p>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderWeeklyReport = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Report Settimanale</h3>
        <div className="flex items-center space-x-2">
          <Label htmlFor="weekly-date">Inizio Settimana:</Label>
          <Input
            id="weekly-date"
            type="date"
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(e.target.value)}
            className="w-40"
          />
        </div>
      </div>

      {weeklyLoading ? (
        <div className="text-center py-8">
          <p className="text-gray-600">Caricamento report...</p>
        </div>
      ) : weeklyReport ? (
        <div className="space-y-6">
          {/* Overview Card */}
          <Card>
            <CardHeader>
              <CardTitle>Panoramica Settimanale ({weeklyReport.period?.start} - {weeklyReport.period?.end})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">Giorni Lavorativi</p>
                  <p className="text-2xl font-bold text-blue-800">{weeklyReport.working_days || 0}</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600">Fatturato Totale</p>
                  <p className="text-2xl font-bold text-green-800">€{weeklyReport.totals?.revenue?.toLocaleString() || 0}</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-600">Chiusure Totali</p>
                  <p className="text-2xl font-bold text-purple-800">{weeklyReport.totals?.closures || 0}</p>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-600">Tempo Chiamate</p>
                  <p className="text-2xl font-bold text-orange-800">{weeklyReport.totals?.call_time || 0}min</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Weekly Analytics */}
          <Card>
            <CardHeader>
              <CardTitle>Analisi Dettagliata Settimanale</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Chiamate */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📞 Attività di Chiamata
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-blue-600 text-sm">Chiamate Totali</p>
                      <p className="text-2xl font-bold text-blue-800">{weeklyReport.totals?.calls || 0}</p>
                      <p className="text-xs text-blue-600">
                        {weeklyReport.avg_per_day?.calls ? `Media: ${weeklyReport.avg_per_day.calls}/giorno` : ''}
                      </p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-green-600 text-sm">Risposte Totali</p>
                      <p className="text-2xl font-bold text-green-800">{weeklyReport.totals?.responses || 0}</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-purple-600 text-sm">Lead Contattati</p>
                      <p className="text-2xl font-bold text-purple-800">{weeklyReport.totals?.leads || 0}</p>
                    </div>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-orange-600 text-sm">Tasso Risposta</p>
                      <p className="text-2xl font-bold text-orange-800">
                        {(weeklyReport.totals?.calls || 0) > 0 
                          ? (((weeklyReport.totals?.responses || 0) / (weeklyReport.totals?.calls || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Appuntamenti */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📅 Gestione Appuntamenti
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-indigo-50 p-3 rounded-lg">
                      <p className="text-indigo-600 text-sm">App. Fissati</p>
                      <p className="text-2xl font-bold text-indigo-800">{weeklyReport.totals?.appointments_set || 0}</p>
                    </div>
                    <div className="bg-emerald-50 p-3 rounded-lg">
                      <p className="text-emerald-600 text-sm">App. Completati</p>
                      <p className="text-2xl font-bold text-emerald-800">{weeklyReport.totals?.appointments_completed || 0}</p>
                    </div>
                    <div className="bg-red-50 p-3 rounded-lg">
                      <p className="text-red-600 text-sm">Non Presentati</p>
                      <p className="text-2xl font-bold text-red-800">
                        {(weeklyReport.totals?.appointments_set || 0) - (weeklyReport.totals?.appointments_completed || 0)}
                      </p>
                    </div>
                    <div className="bg-amber-50 p-3 rounded-lg">
                      <p className="text-amber-600 text-sm">Riprogrammati</p>
                      <p className="text-2xl font-bold text-amber-800">{weeklyReport.totals?.appointments_rescheduled || 0}</p>
                    </div>
                    <div className="bg-cyan-50 p-3 rounded-lg">
                      <p className="text-cyan-600 text-sm">Show Rate App.</p>
                      <p className="text-2xl font-bold text-cyan-800">
                        {(weeklyReport.totals?.appointments_set || 0) > 0 
                          ? (((weeklyReport.totals?.appointments_completed || 0) / (weeklyReport.totals?.appointments_set || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Demo e Vendite */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    🎯 Demo e Risultati
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-teal-50 p-3 rounded-lg">
                      <p className="text-teal-600 text-sm">Demo Programmate</p>
                      <p className="text-2xl font-bold text-teal-800">{weeklyReport.totals?.demos_scheduled || 0}</p>
                    </div>
                    <div className="bg-violet-50 p-3 rounded-lg">
                      <p className="text-violet-600 text-sm">Demo Completate</p>
                      <p className="text-2xl font-bold text-violet-800">{weeklyReport.totals?.demos_completed || 0}</p>
                    </div>
                    <div className="bg-pink-50 p-3 rounded-lg">
                      <p className="text-pink-600 text-sm">Show Rate Demo</p>
                      <p className="text-2xl font-bold text-pink-800">
                        {(weeklyReport.totals?.demos_scheduled || 0) > 0 
                          ? (((weeklyReport.totals?.demos_completed || 0) / (weeklyReport.totals?.demos_scheduled || 1)) * 100).toFixed(1)
                          : "0.0"}%
                      </p>
                    </div>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-orange-600 text-sm">Demo Riprogrammate</p>
                      <p className="text-2xl font-bold text-orange-800">{weeklyReport.totals?.demos_rescheduled || 0}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-green-600 text-sm">Chiusure</p>
                      <p className="text-2xl font-bold text-green-800">{weeklyReport.totals?.closures || 0}</p>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <p className="text-yellow-600 text-sm">Tasso Chiusura</p>
                      <p className="text-2xl font-bold text-yellow-800">
                        {(weeklyReport.totals?.demos_completed || 0) > 0 
                          ? (((weeklyReport.totals?.closures || 0) / (weeklyReport.totals?.demos_completed || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-blue-600 text-sm">Valore Medio</p>
                      <p className="text-2xl font-bold text-blue-800">
                        €{(weeklyReport.totals?.closures || 0) > 0 
                          ? ((weeklyReport.totals?.revenue || 0) / (weeklyReport.totals?.closures || 1)).toLocaleString()
                          : 0}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Breakdown Settimanale Dettagliato */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📅 Breakdown Settimanale Dettagliato Completo
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-lg overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b-2 border-gray-400 bg-gray-100">
                          <th className="text-left p-3 font-bold min-w-[120px]">Giorno</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Chiamate</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Risposte</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Lead</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tempo (min)</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Fissati</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Compl.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Riprog.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Fiss.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Compl.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Riprog.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Chiusure</th>
                          <th className="text-center p-3 font-bold min-w-[100px]">Fatturato</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tasso Risp.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Show App.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Show Demo</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tasso Chius.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: 7 }, (_, i) => {
                          const currentDate = new Date(selectedWeek);
                          currentDate.setDate(currentDate.getDate() + i);
                          const dateStr = format(currentDate, "yyyy-MM-dd");

                          const dayActivity = weeklyReport.activities?.find((act: any) => 
                            act.data_attivita === dateStr
                          );

                          const isActiveDay = !!dayActivity;
                          const rowClass = isActiveDay ? 'hover:bg-blue-50' : 'text-gray-400 bg-gray-25';

                          return (
                            <tr key={i} className={`border-b border-gray-200 ${rowClass}`}>
                              <td className="p-3 font-semibold">
                                {format(currentDate, "EEEE, d MMM", { locale: it })}
                              </td>
                              <td className="text-center p-3">{dayActivity?.numero_chiamate_effettuate || 0}</td>
                              <td className="text-center p-3">{dayActivity?.numero_risposte_ottenute || 0}</td>
                              <td className="text-center p-3">{dayActivity?.numero_lead_contattati || 0}</td>
                              <td className="text-center p-3">{dayActivity?.minuti_totali_in_chiamata_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.appuntamenti_fissati_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.appuntamenti_completati_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.appuntamenti_riprogrammati_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.demo_fissate_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.demo_completate_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.demo_riprogrammate_oggi || 0}</td>
                              <td className="text-center p-3 font-semibold text-green-700">{dayActivity?.chiusure_effettuate_oggi || 0}</td>
                              <td className="text-center p-3 font-semibold text-green-800">
                                €{dayActivity ? parseFloat(dayActivity.valore_totale_chiusure_oggi).toLocaleString() : 0}
                              </td>
                              <td className="text-center p-3 text-blue-700">
                                {(dayActivity?.numero_chiamate_effettuate || 0) > 0 
                                  ? (((dayActivity?.numero_risposte_ottenute || 0) / (dayActivity?.numero_chiamate_effettuate || 1)) * 100).toFixed(1)
                                  : "0.0"}%
                              </td>
                              <td className="text-center p-3 text-indigo-700">
                                {(dayActivity?.appuntamenti_fissati_oggi || 0) > 0 
                                  ? (((dayActivity?.appuntamenti_completati_oggi || 0) / (dayActivity?.appuntamenti_fissati_oggi || 1)) * 100).toFixed(1)
                                  : "0.0"}%
                              </td>
                              <td className="text-center p-3 text-purple-700">
                                {(dayActivity?.demo_fissate_oggi || 0) > 0 
                                  ? (((dayActivity?.demo_completate_oggi || 0) / (dayActivity?.demo_fissate_oggi || 1)) * 100).toFixed(1)
                                  : "0.0"}%
                              </td>
                              <td className="text-center p-3 text-orange-700">
                                {(dayActivity?.demo_completate_oggi || 0) > 0 
                                  ? (((dayActivity?.chiusure_effettuate_oggi || 0) / (dayActivity?.demo_completate_oggi || 1)) * 100).toFixed(1)
                                  : "0.0"}%
                              </td>
                            </tr>
                          );
                        })}

                        {/* Riga Totale Settimanale */}
                        <tr className="border-t-2 border-gray-400 bg-gray-200 font-bold">
                          <td className="p-3 font-bold text-gray-800">TOTALE SETTIMANA</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.calls || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.responses || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.leads || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.call_time || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.appointments_set || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.appointments_completed || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.appointments_rescheduled || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.demos_scheduled || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.demos_completed || 0}</td>
                          <td className="text-center p-3 text-blue-800">{weeklyReport.totals?.demos_rescheduled || 0}</td>
                          <td className="text-center p-3 text-green-800">{weeklyReport.totals?.closures || 0}</td>
                          <td className="text-center p-3 text-green-900">€{weeklyReport.totals?.revenue?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-900">
                            {(weeklyReport.totals?.calls || 0) > 0 
                              ? (((weeklyReport.totals?.responses || 0) / (weeklyReport.totals?.calls || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                          <td className="text-center p-3 text-indigo-900">
                            {(weeklyReport.totals?.appointments_set || 0) > 0 
                              ? (((weeklyReport.totals?.appointments_completed || 0) / (weeklyReport.totals?.appointments_set || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                          <td className="text-center p-3 text-purple-900">
                            {(weeklyReport.totals?.demos_scheduled || 0) > 0 
                              ? (((weeklyReport.totals?.demos_completed || 0) / (weeklyReport.totals?.demos_scheduled || 1)) * 100).toFixed(1)
                              : "0.0"}%
                          </td>
                          <td className="text-center p-3 text-orange-900">
                            {(weeklyReport.totals?.demos_completed || 0) > 0 
                              ? (((weeklyReport.totals?.closures || 0) / (weeklyReport.totals?.demos_completed || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Legenda settimanale */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <h5 className="font-semibold text-blue-800 mb-2">📋 Legenda Tabella Settimanale</h5>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                      <div><span className="text-blue-700 font-semibold">Tasso Risp.:</span> Risposte/Chiamate</div>
                      <div><span className="text-indigo-700 font-semibold">Show App.:</span> App. Completati/Fissati</div>
                      <div><span className="text-purple-700 font-semibold">Show Demo:</span> Demo Completate/Fissate</div>
                      <div><span className="text-orange-700 font-semibold">Tasso Chius.:</span> Chiusure/Demo Completate</div>
                      <div><span className="text-gray-600 font-semibold">Grigi:</span> Giorni senza attività</div>
                      <div><span className="text-green-700 font-semibold">Verdi:</span> Metriche di risultato</div>
                      <div><span className="text-blue-700 font-semibold">Blu:</span> Metriche di attività</div>
                      <div><span className="text-gray-800 font-semibold">Media:</span> {weeklyReport.working_days} giorni attivi</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <CalendarRange className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600">Nessuna attività trovata per questa settimana</p>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderMonthlyReport = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Report Mensile</h3>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Label>Mese:</Label>
            <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {format(new Date(2023, i, 1), "MMMM", { locale: it })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2">
            <Label>Anno:</Label>
            <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 5 }, (_, i) => (
                  <SelectItem key={i} value={(new Date().getFullYear() - 2 + i).toString()}>
                    {new Date().getFullYear() - 2 + i}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {monthlyLoading ? (
        <div className="text-center py-8">
          <p className="text-gray-600">Caricamento report...</p>
        </div>
      ) : monthlyReport ? (
        <div className="space-y-6">
          {/* Overview Card */}
          <Card>
            <CardHeader>
              <CardTitle>
                Panoramica Mensile - {new Date(monthlyReport.period?.year || selectedYear, (monthlyReport.period?.month || selectedMonth) - 1).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">Giorni Lavorativi</p>
                  <p className="text-2xl font-bold text-blue-800">{monthlyReport.working_days || 0}</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600">Fatturato Totale</p>
                  <p className="text-2xl font-bold text-green-800">€{monthlyReport.totals?.revenue?.toLocaleString() || 0}</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-600">Media Giornaliera</p>
                  <p className="text-2xl font-bold text-purple-800">
                    €{monthlyReport.avg_per_day?.revenue?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-600">Tempo Totale</p>
                  <p className="text-2xl font-bold text-orange-800">{monthlyReport.totals?.call_time || 0}min</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Monthly Analytics */}
          <Card>
            <CardHeader>
              <CardTitle>Analisi Dettagliata Mensile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Chiamate */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📞 Performance Chiamate
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-blue-600 text-sm">Chiamate Totali</p>
                      <p className="text-3xl font-bold text-blue-800">{monthlyReport.totals?.calls || 0}</p>
                      <p className="text-sm text-blue-600 mt-1">
                        Media: {monthlyReport.avg_per_day?.calls || 0}/giorno
                      </p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-green-600 text-sm">Risposte Totali</p>
                      <p className="text-3xl font-bold text-green-800">{monthlyReport.totals?.responses || 0}</p>
                      <p className="text-sm text-green-600 mt-1">
                        Tasso: {(monthlyReport.totals?.calls || 0) > 0 
                          ? (((monthlyReport.totals?.responses || 0) / (monthlyReport.totals?.calls || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-purple-600 text-sm">Lead Contattati</p>
                      <p className="text-3xl font-bold text-purple-800">{monthlyReport.totals?.leads || 0}</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <p className="text-orange-600 text-sm">Tempo Medio/Giorno</p>
                      <p className="text-3xl font-bold text-orange-800">
                        {(monthlyReport.working_days || 0) > 0 
                          ? Math.round((monthlyReport.totals?.call_time || 0) / (monthlyReport.working_days || 1))
                          : 0}min
                      </p>
                    </div>
                  </div>
                </div>

                {/* Conversioni */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    🎯 Tassi di Conversione e Show Rate
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                    <div className="bg-indigo-50 p-4 rounded-lg">
                      <p className="text-indigo-600 text-sm">App. Fissati</p>
                      <p className="text-3xl font-bold text-indigo-800">{monthlyReport.totals?.appointments_set || 0}</p>
                      <p className="text-sm text-indigo-600 mt-1">
                        Da chiamate: {(monthlyReport.totals?.calls || 0) > 0 
                          ? (((monthlyReport.totals?.appointments_set || 0) / (monthlyReport.totals?.calls || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                    <div className="bg-emerald-50 p-4 rounded-lg">
                      <p className="text-emerald-600 text-sm">App. Completati</p>
                      <p className="text-3xl font-bold text-emerald-800">{monthlyReport.totals?.appointments_completed || 0}</p>
                      <p className="text-sm text-emerald-600 mt-1">
                        Show Rate App.: {(monthlyReport.totals?.appointments_set || 0) > 0 
                          ? (((monthlyReport.totals?.appointments_completed || 0) / (monthlyReport.totals?.appointments_set || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <p className="text-red-600 text-sm">App. Riprogrammati</p>
                      <p className="text-3xl font-bold text-red-800">{monthlyReport.totals?.appointments_rescheduled || 0}</p>
                    </div>
                    <div className="bg-cyan-50 p-4 rounded-lg">
                      <p className="text-cyan-600 text-sm">Demo Programmate</p>
                      <p className="text-3xl font-bold text-cyan-800">{monthlyReport.totals?.demos_scheduled || 0}</p>
                    </div>
                    <div className="bg-violet-50 p-4 rounded-lg">
                      <p className="text-violet-600 text-sm">Demo Completate</p>
                      <p className="text-3xl font-bold text-violet-800">{monthlyReport.totals?.demos_completed || 0}</p>
                      <p className="text-sm text-violet-600 mt-1">
                        Show Rate Demo: {(monthlyReport.totals?.demos_scheduled || 0) > 0 
                          ? (((monthlyReport.totals?.demos_completed || 0) / (monthlyReport.totals?.demos_scheduled || 1)) * 100).toFixed(1)
                          : "0.0"}%
                      </p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <p className="text-orange-600 text-sm">Demo Riprogrammate</p>
                      <p className="text-3xl font-bold text-orange-800">{monthlyReport.totals?.demos_rescheduled || 0}</p>
                    </div>
                    <div className="bg-teal-50 p-4 rounded-lg">
                      <p className="text-teal-600 text-sm">Chiusure</p>
                      <p className="text-3xl font-bold text-teal-800">{monthlyReport.totals?.closures || 0}</p>
                      <p className="text-sm text-teal-600 mt-1">
                        Da demo: {(monthlyReport.totals?.demos_completed || 0) > 0 
                          ? (((monthlyReport.totals?.closures || 0) / (monthlyReport.totals?.demos_completed || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Financial Performance */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    💰 Performance Finanziaria
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-green-600 text-sm">Fatturato Totale</p>
                      <p className="text-4xl font-bold text-green-800">€{monthlyReport.totals?.revenue?.toLocaleString() || 0}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-blue-600 text-sm">Valore Medio Chiusura</p>
                      <p className="text-4xl font-bold text-blue-800">
                        €{(monthlyReport.totals?.closures || 0) > 0 
                          ? ((monthlyReport.totals?.revenue || 0) / (monthlyReport.totals?.closures || 1)).toLocaleString()
                          : 0}
                      </p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-purple-600 text-sm">Media Chiusure/Giorno</p>
                      <p className="text-4xl font-bold text-purple-800">
                        {monthlyReport.avg_per_day?.closures?.toFixed(1) || 0}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Breakdown Mensile Dettagliato */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📅 Breakdown Mensile Dettagliato Completo
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-lg overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b-2 border-gray-400 bg-gray-100">
                          <th className="text-left p-3 font-bold min-w-[100px]">Giorno</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Chiamate</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Risposte</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Lead</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tempo (min)</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Fissati</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Compl.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Riprog.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Fiss.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Compl.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Riprog.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Chiusure</th>
                          <th className="text-center p-3 font-bold min-w-[100px]">Fatturato</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tasso Risp.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Show App.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Show Demo</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tasso Chius.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: new Date(selectedYear, selectedMonth, 0).getDate() }, (_, i) => {
                          const currentDate = new Date(selectedYear, selectedMonth - 1, i + 1);
                          const dateStr = format(currentDate, "yyyy-MM-dd");

                          const dayActivity = monthlyReport.activities?.find((act: any) => 
                            act.data_attivita === dateStr
                          );

                          const isActiveDay = !!dayActivity;
                          const rowClass = isActiveDay ? 'hover:bg-blue-50' : 'text-gray-400 bg-gray-25';

                          return (
                            <tr key={i} className={`border-b border-gray-200 ${rowClass}`}>
                              <td className="p-3 font-semibold">
                                {format(currentDate, "EEE d", { locale: it })}
                              </td>
                              <td className="text-center p-3">{dayActivity?.numero_chiamate_effettuate || 0}</td>
                              <td className="text-center p-3">{dayActivity?.numero_risposte_ottenute || 0}</td>
                              <td className="text-center p-3">{dayActivity?.numero_lead_contattati || 0}</td>
                              <td className="text-center p-3">{dayActivity?.minuti_totali_in_chiamata_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.appuntamenti_fissati_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.appuntamenti_completati_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.appuntamenti_riprogrammati_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.demo_fissate_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.demo_completate_oggi || 0}</td>
                              <td className="text-center p-3">{dayActivity?.demo_riprogrammate_oggi || 0}</td>
                              <td className="text-center p-3 font-semibold text-green-700">{dayActivity?.chiusure_effettuate_oggi || 0}</td>
                              <td className="text-center p-3 font-semibold text-green-800">
                                €{dayActivity ? parseFloat(dayActivity.valore_totale_chiusure_oggi).toLocaleString() : 0}
                              </td>
                              <td className="text-center p-3 text-blue-700">
                                {(dayActivity?.numero_chiamate_effettuate || 0) > 0 
                                  ? (((dayActivity?.numero_risposte_ottenute || 0) / (dayActivity?.numero_chiamate_effettuate || 1)) * 100).toFixed(1)
                                  : "0.0"}%
                              </td>
                              <td className="text-center p-3 text-indigo-700">
                                {(dayActivity?.appuntamenti_fissati_oggi || 0) > 0 
                                  ? (((dayActivity?.appuntamenti_completati_oggi || 0) / (dayActivity?.appuntamenti_fissati_oggi || 1)) * 100).toFixed(1)
                                  : "0.0"}%
                              </td>
                              <td className="text-center p-3 text-purple-700">
                                {(dayActivity?.demo_fissate_oggi || 0) > 0 
                                  ? (((dayActivity?.demo_completate_oggi || 0) / (dayActivity?.demo_fissate_oggi || 1)) * 100).toFixed(1)
                                  : "0.0"}%
                              </td>
                              <td className="text-center p-3 text-orange-700">
                                {(dayActivity?.demo_completate_oggi || 0) > 0 
                                  ? (((dayActivity?.chiusure_effettuate_oggi || 0) / (dayActivity?.demo_completate_oggi || 1)) * 100).toFixed(1)
                                  : "0.0"}%
                              </td>
                            </tr>
                          );
                        })}

                        {/* Riga Totale Mensile */}
                        <tr className="border-t-2 border-gray-400 bg-gray-200 font-bold">
                          <td className="p-3 font-bold text-gray-800">TOTALE MESE</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.calls || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.responses || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.leads || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.call_time || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.appointments_set || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.appointments_completed || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.appointments_rescheduled || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.demos_scheduled || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.demos_completed || 0}</td>
                          <td className="text-center p-3 text-blue-800">{monthlyReport.totals?.demos_rescheduled || 0}</td>
                          <td className="text-center p-3 text-green-800">{monthlyReport.totals?.closures || 0}</td>
                          <td className="text-center p-3 text-green-900">€{monthlyReport.totals?.revenue?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-900">
                            {(monthlyReport.totals?.calls || 0) > 0 
                              ? (((monthlyReport.totals?.responses || 0) / (monthlyReport.totals?.calls || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                          <td className="text-center p-3 text-indigo-900">
                            {(monthlyReport.totals?.appointments_set || 0) > 0 
                              ? (((monthlyReport.totals?.appointments_completed || 0) / (monthlyReport.totals?.appointments_set || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                          <td className="text-center p-3 text-purple-900">
                            {(monthlyReport.totals?.demos_scheduled || 0) > 0 
                              ? (((monthlyReport.totals?.demos_completed || 0) / (monthlyReport.totals?.demos_scheduled || 1)) * 100).toFixed(1)
                              : "0.0"}%
                          </td>
                          <td className="text-center p-3 text-orange-900">
                            {(monthlyReport.totals?.demos_completed || 0) > 0 
                              ? (((monthlyReport.totals?.closures || 0) / (monthlyReport.totals?.demos_completed || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Legenda mensile */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <h5 className="font-semibold text-blue-800 mb-2">📋 Legenda Tabella Mensile</h5>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                      <div><span className="text-blue-700 font-semibold">Tasso Risp.:</span> Risposte/Chiamate</div>
                      <div><span className="text-indigo-700 font-semibold">Show App.:</span> App. Completati/Fissati</div>
                      <div><span className="text-purple-700 font-semibold">Show Demo:</span> Demo Completate/Fissate</div>
                      <div><span className="text-orange-700 font-semibold">Tasso Chius.:</span> Chiusure/Demo Completate</div>
                      <div><span className="text-gray-600 font-semibold">Grigi:</span> Giorni senza attività</div>
                      <div><span className="text-green-700 font-semibold">Verdi:</span> Metriche di risultato</div>
                      <div><span className="text-blue-700 font-semibold">Blu:</span> Metriche di attività</div>
                      <div><span className="text-gray-800 font-semibold">Giorni attivi:</span> {monthlyReport.working_days}/{new Date(selectedYear, selectedMonth, 0).getDate()}</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <CalendarDays className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600">Nessuna attività trovata per questo mese</p>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderYearlyReport = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Report Annuale</h3>
        <div className="flex items-center space-x-2">
          <Label>Anno:</Label>
          <Select value={selectedYearForYearly.toString()} onValueChange={(value) => setSelectedYearForYearly(parseInt(value))}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 5 }, (_, i) => (
                <SelectItem key={i} value={(new Date().getFullYear() - 2 + i).toString()}>
                  {new Date().getFullYear() - 2 + i}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {yearlyLoading ? (
        <div className="text-center py-8">
          <p className="text-gray-600">Caricamento report...</p>
        </div>
      ) : yearlyReport ? (
        <div className="space-y-6">
          {/* Overview Card */}
          <Card>
            <CardHeader>
              <CardTitle>Panoramica Annuale {yearlyReport.year || selectedYearForYearly}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">Giorni Lavorativi</p>
                  <p className="text-3xl font-bold text-blue-800">{yearlyReport.working_days || 0}</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600">Fatturato Annuale</p>
                  <p className="text-3xl font-bold text-green-800">€{yearlyReport.totals?.revenue?.toLocaleString() || 0}</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-600">Media Mensile</p>
                  <p className="text-3xl font-bold text-purple-800">
                    €{yearlyReport.avg_per_month?.revenue?.toLocaleString() || 0}
                  </p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-600">Tempo Totale</p>
                  <p className="text-3xl font-bold text-orange-800">{Math.round((yearlyReport.totals?.call_time || 0) / 60)}h</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Annual Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Annuale Completa</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Annual Performance */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📊 Volumi Annuali
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="bg-blue-50 p-6 rounded-lg text-center">
                      <p className="text-blue-600 text-sm mb-2">Chiamate Totali</p>
                      <p className="text-4xl font-bold text-blue-800">{yearlyReport.totals?.calls?.toLocaleString() || 0}</p>
                      <p className="text-sm text-blue-600 mt-2">
                        Media: {yearlyReport.avg_per_month?.calls || 0}/mese
                      </p>
                    </div>
                    <div className="bg-green-50 p-6 rounded-lg text-center">
                      <p className="text-green-600 text-sm mb-2">Risposte Totali</p>
                      <p className="text-4xl font-bold text-green-800">{yearlyReport.totals?.responses?.toLocaleString() || 0}</p>
                      <p className="text-sm text-green-600 mt-2">
                        Tasso: {(yearlyReport.totals?.calls || 0) > 0 
                          ? (((yearlyReport.totals?.responses || 0) / (yearlyReport.totals?.calls || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                    <div className="bg-purple-50 p-6 rounded-lg text-center">
                      <p className="text-purple-600 text-sm mb-2">Appuntamenti</p>
                      <p className="text-4xl font-bold text-purple-800">{yearlyReport.totals?.appointments_set?.toLocaleString() || 0}</p>
                      <p className="text-sm text-purple-600 mt-2">
                        Show Rate App.: {(yearlyReport.totals?.appointments_set || 0) > 0 
                          ? (((yearlyReport.totals?.appointments_completed || 0) / (yearlyReport.totals?.appointments_set || 1)) * 100).toFixed(1)
                          : 0}%
                      </p>
                    </div>
                    <div className="bg-orange-50 p-6 rounded-lg text-center">
                      <p className="text-orange-600 text-sm mb-2">Demo e Chiusure</p>
                      <p className="text-4xl font-bold text-orange-800">{yearlyReport.totals?.demos_completed || 0}</p>
                      <p className="text-sm text-orange-600 mt-2">
                        Show Rate Demo: {(yearlyReport.totals?.demos_scheduled || 0) > 0 
                          ? (((yearlyReport.totals?.demos_completed || 0) / (yearlyReport.totals?.demos_scheduled || 1)) * 100).toFixed(1)
                          : "0.0"}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Monthly Breakdown */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📅 Breakdown Mensile Dettagliato Completo
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-lg overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b-2 border-gray-400 bg-gray-100">
                          <th className="text-left p-3 font-bold min-w-[100px]">Mese</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Giorni Lav.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Chiamate</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Risposte</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Lead</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tempo (min)</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Fissati</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Compl.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">App. Riprog.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Fiss.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Compl.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Demo Riprog.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Chiusure</th>
                          <th className="text-center p-3 font-bold min-w-[100px]">Fatturato</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tasso Risp.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Show App.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Show Demo</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Tasso Chius.</th>
                          <th className="text-center p-3 font-bold min-w-[80px]">Val. Medio</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: 12 }, (_, i) => {
                          const monthActivities = yearlyReport.activities?.filter((act: any) => 
                            new Date(act.data_attivita).getMonth() === i
                          ) || [];

                          const monthTotals = monthActivities.reduce((acc: any, act: any) => ({
                            calls: acc.calls + act.numero_chiamate_effettuate,
                            responses: acc.responses + act.numero_risposte_ottenute,
                            leads: acc.leads + act.numero_lead_contattati,
                            callTime: acc.callTime + act.minuti_totali_in_chiamata_oggi,
                            appointmentsSet: acc.appointmentsSet + act.appuntamenti_fissati_oggi,
                            appointmentsCompleted: acc.appointmentsCompleted + act.appuntamenti_completati_oggi,
                            appointmentsRescheduled: acc.appointmentsRescheduled + act.appuntamenti_riprogrammati_oggi,
                            demosSet: acc.demosSet + act.demo_fissate_oggi,
                            demosCompleted: acc.demosCompleted + act.demo_completate_oggi,
                            demosRescheduled: acc.demosRescheduled + act.demo_riprogrammate_oggi,
                            closures: acc.closures + act.chiusure_effettuate_oggi,
                            revenue: acc.revenue + parseFloat(act.valore_totale_chiusure_oggi)
                          }), { 
                            calls: 0, responses: 0, leads: 0, callTime: 0,
                            appointmentsSet: 0, appointmentsCompleted: 0, appointmentsRescheduled: 0,
                            demosSet: 0, demosCompleted: 0, demosRescheduled: 0,
                            closures: 0, revenue: 0 
                          });

                          // Calcolo delle percentuali
                          const responseRate = monthTotals.calls > 0 ? ((monthTotals.responses / monthTotals.calls) * 100).toFixed(1) : "0.0";
                          const appointmentShowRate = monthTotals.appointmentsSet > 0 ? ((monthTotals.appointmentsCompleted / monthTotals.appointmentsSet) * 100).toFixed(1) : "0.0";
                          const demoShowRate = monthTotals.demosSet > 0 ? ((monthTotals.demosCompleted / monthTotals.demosSet) * 100).toFixed(1) : "0.0";
                          const closureRate = monthTotals.demosCompleted > 0 ? ((monthTotals.closures / monthTotals.demosCompleted) * 100).toFixed(1) : "0.0";
                          const avgValue = monthTotals.closures > 0 ? (monthTotals.revenue / monthTotals.closures).toFixed(0) : "0";

                          const isActiveMonth = monthActivities.length > 0;
                          const rowClass = isActiveMonth ? 'hover:bg-blue-50' : 'text-gray-400 bg-gray-25';

                          return (
                            <tr key={i} className={`border-b border-gray-200 ${rowClass}`}>
                              <td className="p-3 font-semibold">
                                {new Date(2023, i, 1).toLocaleDateString('it-IT', { month: 'long' })}
                              </td>
                              <td className="text-center p-3 font-medium">{monthActivities.length}</td>
                              <td className="text-center p-3">{monthTotals.calls}</td>
                              <td className="text-center p-3">{monthTotals.responses}</td>
                              <td className="text-center p-3">{monthTotals.leads}</td>
                              <td className="text-center p-3">{monthTotals.callTime}</td>
                              <td className="text-center p-3">{monthTotals.appointmentsSet}</td>
                              <td className="text-center p-3">{monthTotals.appointmentsCompleted}</td>
                              <td className="text-center p-3">{monthTotals.appointmentsRescheduled}</td>
                              <td className="text-center p-3">{monthTotals.demosSet}</td>
                              <td className="text-center p-3">{monthTotals.demosCompleted}</td>
                              <td className="text-center p-3">{monthTotals.demosRescheduled}</td>
                              <td className="text-center p-3 font-semibold text-green-700">{monthTotals.closures}</td>
                              <td className="text-center p-3 font-semibold text-green-800">€{monthTotals.revenue.toLocaleString()}</td>
                              <td className="text-center p-3 text-blue-700">{responseRate}%</td>
                              <td className="text-center p-3 text-indigo-700">{appointmentShowRate}%</td>
                              <td className="text-center p-3 text-purple-700">{demoShowRate}%</td>
                              <td className="text-center p-3 text-orange-700">{closureRate}%</td>
                              <td className="text-center p-3 text-teal-700">€{avgValue}</td>
                            </tr>
                          );
                        })}

                        {/* Riga Totale */}
                        <tr className="border-t-2 border-gray-400 bg-gray-200 font-bold">
                          <td className="p-3 font-bold text-gray-800">TOTALE ANNO</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.working_days || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.calls?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.responses?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.leads?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.call_time || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.appointments_set?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.appointments_completed?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.appointments_rescheduled?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.demos_scheduled?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.demos_completed?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-800">{yearlyReport.totals?.demos_rescheduled?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-green-800">{yearlyReport.totals?.closures?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-green-900">€{yearlyReport.totals?.revenue?.toLocaleString() || 0}</td>
                          <td className="text-center p-3 text-blue-900">
                            {(yearlyReport.totals?.calls || 0) > 0 
                              ? (((yearlyReport.totals?.responses || 0) / (yearlyReport.totals?.calls || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                          <td className="text-center p-3 text-indigo-900">
                            {(yearlyReport.totals?.appointments_set || 0) > 0 
                              ? (((yearlyReport.totals?.appointments_completed || 0) / (yearlyReport.totals?.appointments_set || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                          <td className="text-center p-3 text-purple-900">
                            {(yearlyReport.totals?.demos_scheduled || 0) > 0 
                              ? (((yearlyReport.totals?.demos_completed || 0) / (yearlyReport.totals?.demos_scheduled || 1)) * 100).toFixed(1)
                              : "0.0"}%
                          </td>
                          <td className="text-center p-3 text-orange-900">
                            {(yearlyReport.totals?.demos_completed || 0) > 0 
                              ? (((yearlyReport.totals?.closures || 0) / (yearlyReport.totals?.demos_completed || 1)) * 100).toFixed(1)
                              : 0}%
                          </td>
                          <td className="text-center p-3 text-teal-900">
                            €{(yearlyReport.totals?.closures || 0) > 0 
                              ? Math.round((yearlyReport.totals?.revenue || 0) / (yearlyReport.totals?.closures || 1)).toLocaleString()
                              : 0}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Legenda colori e note */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <h5 className="font-semibold text-blue-800 mb-2">📋 Legenda Tabella</h5>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                      <div><span className="text-blue-700 font-semibold">Tasso Risp.:</span> Risposte/Chiamate</div>
                      <div><span className="text-indigo-700 font-semibold">Show App.:</span> App. Completati/Fissati</div>
                      <div><span className="text-purple-700 font-semibold">Show Demo:</span> Demo Completate/Fissate</div>
                      <div><span className="text-orange-700 font-semibold">Tasso Chius.:</span> Chiusure/Demo Completate</div>
                      <div><span className="text-teal-700 font-semibold">Val. Medio:</span> Fatturato/Chiusure</div>
                      <div><span className="text-gray-600 font-semibold">Giorni Lav.:</span> Giorni con attività</div>
                      <div><span className="text-green-700 font-semibold">Verdi:</span> Metriche di risultato</div>
                      <div><span className="text-blue-700 font-semibold">Blu:</span> Metriche di attività</div>
                    </div>
                  </div>
                </div>

                {/* Quarterly Analysis */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    📈 Analisi Trimestrale e Trend
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }, (_, quarter) => {
                      const quarterMonths = [quarter * 3, quarter * 3 + 1, quarter * 3 + 2];
                      const quarterActivities = yearlyReport.activities?.filter((act: any) => 
                        quarterMonths.includes(new Date(act.data_attivita).getMonth())
                      ) || [];
                      const quarterTotals = quarterActivities.reduce((acc: any, act: any) => ({
                        calls: acc.calls + act.numero_chiamate_effettuate,
                        revenue: acc.revenue + parseFloat(act.valore_totale_chiusure_oggi),
                        closures: acc.closures + act.chiusure_effettuate_oggi
                      }), { calls: 0, revenue: 0, closures: 0 });

                      return (
                        <div key={quarter} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                          <h5 className="font-semibold text-blue-800 mb-2">Q{quarter + 1} {yearlyReport.year}</h5>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-blue-600">Chiamate:</span>
                              <span className="font-semibold">{quarterTotals.calls.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-600">Chiusure:</span>
                              <span className="font-semibold">{quarterTotals.closures}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-blue-600">Fatturato:</span>
                              <span className="font-semibold">€{quarterTotals.revenue.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-xs pt-2 border-t border-blue-200">
                              <span className="text-blue-500">Giorni lavorativi:</span>
                              <span className="font-medium">{quarterActivities.length}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ROI and Productivity Analysis */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    💡 Analisi ROI e Produttività
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div className="bg-green-50 p-6 rounded-lg text-center border border-green-200">
                      <p className="text-green-600 text-sm mb-2">ROI per Ora di Lavoro</p>
                      <p className="text-3xl font-bold text-green-800">
                        €{(yearlyReport.totals?.call_time || 0) > 0 
                          ? Math.round((yearlyReport.totals?.revenue || 0) / ((yearlyReport.totals?.call_time || 1) / 60))
                          : 0}
                      </p>
                      <p className="text-xs text-green-600 mt-1">per ora di chiamata</p>
                    </div>
                    <div className="bg-blue-50 p-6 rounded-lg text-center border border-blue-200">
                      <p className="text-blue-600 text-sm mb-2">Costo per Acquisizione</p>
                      <p className="text-3xl font-bold text-blue-800">
                        €{(yearlyReport.totals?.calls || 0) > 0 
                          ? Math.round((yearlyReport.totals?.revenue || 0) / (yearlyReport.totals?.calls || 1))
                          : 0}
                      </p>
                      <p className="text-xs text-blue-600 mt-1">revenue per chiamata</p>
                    </div>
                    <div className="bg-purple-50 p-6 rounded-lg text-center border border-purple-200">
                      <p className="text-purple-600 text-sm mb-2">Efficienza Conversione</p>
                      <p className="text-3xl font-bold text-purple-800">
                        {(yearlyReport.totals?.calls || 0) > 0 
                          ? (((yearlyReport.totals?.closures || 0) / (yearlyReport.totals?.calls || 1)) * 100).toFixed(2)
                          : "0.00"}%
                      </p>
                      <p className="text-xs text-purple-600 mt-1">chiamate → chiusure</p>
                    </div>
                    <div className="bg-orange-50 p-6 rounded-lg text-center border border-orange-200">
                      <p className="text-orange-600 text-sm mb-2">Tempo Medio per Chiusura</p>
                      <p className="text-3xl font-bold text-orange-800">
                        {(yearlyReport.totals?.closures || 0) > 0 
                          ? Math.round((yearlyReport.totals?.call_time || 0) / (yearlyReport.totals?.closures || 1))
                          : 0}min
                      </p>
                      <p className="text-xs text-orange-600 mt-1">tempo chiamata per chiusura</p>
                    </div>
                    <div className="bg-teal-50 p-6 rounded-lg text-center border border-teal-200">
                      <p className="text-teal-600 text-sm mb-2">Produttività Giornaliera</p>
                      <p className="text-3xl font-bold text-teal-800">
                        {(yearlyReport.working_days || 0) > 0 
                          ? Math.round((yearlyReport.totals?.revenue || 0) / (yearlyReport.working_days || 1))
                          : 0}
                      </p>
                      <p className="text-xs text-teal-600 mt-1">€ media per giorno lavorativo</p>
                    </div>
                    <div className="bg-indigo-50 p-6 rounded-lg text-center border border-indigo-200">
                      <p className="text-indigo-600 text-sm mb-2">Tasso di Attività</p>
                      <p className="text-3xl font-bold text-indigo-800">
                        {Math.round((yearlyReport.working_days || 0) / 365 * 100)}%
                      </p>
                      <p className="text-xs text-indigo-600 mt-1">giorni attivi / anno</p>
                    </div>
                  </div>
                </div>

                {/* Performance Insights */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    🎯 Insights e Performance
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200">
                      <h5 className="font-semibold text-green-800 mb-3">🏆 Best Performing Metrics</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-green-600">Miglior tasso di risposta:</span>
                          <span className="font-semibold">{(yearlyReport.totals?.calls || 0) > 0 
                            ? (((yearlyReport.totals?.responses || 0) / (yearlyReport.totals?.calls || 1)) * 100).toFixed(1)
                            : 0}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-green-600">Show rate appuntamenti:</span>
                          <span className="font-semibold">{(yearlyReport.totals?.appointments_set || 0) > 0 
                            ? (((yearlyReport.totals?.appointments_completed || 0) / (yearlyReport.totals?.appointments_set || 1)) * 100).toFixed(1)
                            : 0}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-green-600">Tasso chiusura demo:</span>
                          <span className="font-semibold">{(yearlyReport.totals?.demos_completed || 0) > 0 
                            ? (((yearlyReport.totals?.closures || 0) / (yearlyReport.totals?.demos_completed || 1)) * 100).toFixed(1)
                            : 0}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-lg border border-blue-200">
                      <h5 className="font-semibold text-blue-800 mb-3">📊 Consistency Metrics</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-blue-600">Giorni di attività:</span>
                          <span className="font-semibold">{yearlyReport.working_days || 0} giorni</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-600">Consistenza settimanale:</span>
                          <span className="font-semibold">{Math.round((yearlyReport.working_days || 0) / 52)} giorni/settimana</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-600">Ore totali di lavoro:</span>
                          <span className="font-semibold">{Math.round((yearlyReport.totals?.call_time || 0) / 60)}h</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Growth Projections */}
                <div>
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    🚀 Proiezioni di Crescita per l'Anno Successivo
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-lg border border-purple-200 text-center">
                      <p className="text-purple-600 text-sm mb-2">Scenario Conservativo (+10%)</p>
                      <p className="text-3xl font-bold text-purple-800">
                        €{Math.round((yearlyReport.totals?.revenue || 0) * 1.1).toLocaleString()}
                      </p>
                      <p className="text-xs text-purple-600 mt-1">crescita moderata</p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200 text-center">
                      <p className="text-blue-600 text-sm mb-2">Scenario Realistico (+25%)</p>
                      <p className="text-3xl font-bold text-blue-800">
                        €{Math.round((yearlyReport.totals?.revenue || 0) * 1.25).toLocaleString()}
                      </p>
                      <p className="text-xs text-blue-600 mt-1">crescita solida</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200 text-center">
                      <p className="text-green-600 text-sm mb-2">Scenario Ottimistico (+50%)</p>
                      <p className="text-3xl font-bold text-green-800">
                        €{Math.round((yearlyReport.totals?.revenue || 0) * 1.5).toLocaleString()}
                      </p>
                      <p className="text-xs text-green-600 mt-1">crescita aggressiva</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600">Nessuna attività trovata per questo anno</p>
          </CardContent>
        </Card>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50 rounded-2xl border border-cyan-200/30 shadow-lg">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/5 to-indigo-600/5"></div>
        <div className="relative px-8 py-8">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                Report Vendite
              </h1>
              <div className="flex items-center mt-2 space-x-2">
                <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
                <p className="text-gray-700 font-medium">
                  Analisi dettagliate delle performance commerciali con insights avanzati
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-cyan-200/50">
              <svg className="w-4 h-4 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-cyan-800 font-medium">Analytics Completi</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-blue-200/50">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              <span className="text-blue-800 font-medium">Trend Analysis</span>
            </div>
          </div>
        </div>
      </header>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="daily" className="flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            Giornaliero
          </TabsTrigger>
          <TabsTrigger value="weekly" className="flex items-center">
            <CalendarRange className="w-4 h-4 mr-2" />
            Settimanale
          </TabsTrigger>
          <TabsTrigger value="monthly" className="flex items-center">
            <CalendarDays className="w-4 h-4 mr-2" />
            Mensile
          </TabsTrigger>
          <TabsTrigger value="yearly" className="flex items-center">
            <CalendarIcon className="w-4 h-4 mr-2" />
            Annuale
          </TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="mt-6">
          {renderDailyReport()}
        </TabsContent>

        <TabsContent value="weekly" className="mt-6">
          {renderWeeklyReport()}
        </TabsContent>

        <TabsContent value="monthly" className="mt-6">
          {renderMonthlyReport()}
        </TabsContent>

        <TabsContent value="yearly" className="mt-6">
          {renderYearlyReport()}
        </TabsContent>
      </Tabs>
    </div>
  );
}