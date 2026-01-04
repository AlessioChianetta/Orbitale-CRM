import { format } from "date-fns";
import { it } from "date-fns/locale";
import { Plus, User, TrendingUp, Crosshair, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import MetricsCards from "@/components/dashboard/metrics-cards";
import GoalsProgress from "@/components/dashboard/goals-progress";
import ConversionRates from "@/components/dashboard/conversion-rates";
import FinancialProjections from "@/components/dashboard/financial-projections";

export default function Dashboard() {
  const currentDate = format(new Date(), "EEEE, d MMMM yyyy", { locale: it });

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 rounded-2xl border border-slate-200/30 shadow-lg">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-600/5 to-indigo-600/5"></div>
        <div className="relative px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-700 to-blue-600 flex items-center justify-center shadow-lg">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                  Dashboard Vendite
                </h1>
                <div className="flex items-center mt-2 space-x-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <p className="text-gray-700 font-medium capitalize">{currentDate}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/daily-input">
                <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg">
                  <Plus className="mr-2 h-4 w-4" />
                  Nuova Attività
                </Button>
              </Link>
              <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-lg px-3 py-2 border border-slate-200/50">
                <User className="h-5 w-5 text-slate-600" />
                <span className="text-slate-700 font-medium">Marco Rossi</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Metrics Cards */}
      <MetricsCards />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Daily Goals */}
        <div className="lg:col-span-2">
          <GoalsProgress />
        </div>

        {/* Quick Actions */}
        <div className="bg-surface p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <span className="text-warning mr-2">⚡</span>
            Azioni Rapide
          </h2>
          
          <div className="space-y-4">
            <Link href="/daily-input">
              <Button className="w-full bg-primary hover:bg-blue-700" size="lg">
                <Plus className="mr-2 h-4 w-4" />
                Inserisci Attività
              </Button>
            </Link>
            
            <Link href="/projections">
              <Button className="w-full bg-success hover:bg-green-700" size="lg">
                <TrendingUp className="mr-2 h-4 w-4" />
                Vedi Proiezioni
              </Button>
            </Link>
            
            <Link href="/planning">
              <Button className="w-full bg-warning hover:bg-orange-600" size="lg">
                <Crosshair className="mr-2 h-4 w-4" />
                Pianifica Obiettivi
              </Button>
            </Link>
            
            <Link href="/reports">
              <Button variant="outline" className="w-full" size="lg">
                <FileDown className="mr-2 h-4 w-4" />
                Esporta Dati
              </Button>
            </Link>
          </div>
          
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-primary mb-2">💡 Suggerimento</h3>
            <p className="text-sm text-blue-700">
              Inserisci le tue attività giornaliere per ottenere metriche accurate e proiezioni precise!
            </p>
          </div>
        </div>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ConversionRates />
        <FinancialProjections />
      </div>
    </div>
  );
}
