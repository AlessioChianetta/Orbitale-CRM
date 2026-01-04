
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Clock, Calendar, Target, AlertTriangle, CheckCircle, ChevronLeft, Eye } from "lucide-react";
import ReminderManager from "@/components/ReminderManager";

export default function Reminders() {
  const [activeTab, setActiveTab] = useState("all");

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 rounded-2xl border border-yellow-200/30 shadow-lg">
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-600/5 to-orange-600/5"></div>
        <div className="relative px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => window.location.href = '/crm'}
                className="flex items-center flex-shrink-0 bg-white/80 backdrop-blur-sm border-yellow-200/80 hover:bg-yellow-50/80 transition-all duration-200 rounded-lg shadow-sm"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Torna al CRM
              </Button>
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg">
                  <Bell className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-900 via-amber-900 to-orange-900 bg-clip-text text-transparent">
                    Gestione Reminder
                  </h1>
                  <div className="flex items-center mt-2 space-x-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                    <p className="text-gray-700 font-medium">
                      Organizza e gestisci tutti i tuoi reminder in un unico posto
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-yellow-200/50">
                <Clock className="w-4 h-4 text-yellow-600" />
                <span className="text-yellow-800 font-medium">Smart Alerts</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-amber-200/50">
                <Calendar className="w-4 h-4 text-amber-600" />
                <span className="text-amber-800 font-medium">Pianificazione</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Statistiche rapide */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-600 flex items-center space-x-2">
              <Bell className="w-4 h-4" />
              <span>Totale Attivi</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">12</div>
            <p className="text-xs text-gray-500">reminder attivi</p>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Scaduti</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">3</div>
            <p className="text-xs text-gray-500">da gestire</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-600 flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>Oggi</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-700">5</div>
            <p className="text-xs text-gray-500">in programma</p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600 flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>Completati</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">28</div>
            <p className="text-xs text-gray-500">questo mese</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs per diverse viste */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all" className="flex items-center space-x-2">
            <Bell className="w-4 h-4" />
            <span>Tutti i Reminder</span>
          </TabsTrigger>
          <TabsTrigger value="overdue" className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Scaduti</span>
            <Badge variant="destructive" className="ml-1">3</Badge>
          </TabsTrigger>
          <TabsTrigger value="today" className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>Oggi</span>
            <Badge variant="secondary" className="ml-1">5</Badge>
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="flex items-center space-x-2">
            <Target className="w-4 h-4" />
            <span>Prossimi</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="w-5 h-5" />
                <span>Tutti i Reminder Attivi</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ReminderManager showAll={true} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overdue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                <span>Reminder Scaduti</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Nessun reminder scaduto</p>
                <p className="text-sm">Ottimo lavoro nel gestire i tuoi reminder!</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="today" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-blue-600">
                <Calendar className="w-5 h-5" />
                <span>Reminder di Oggi</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Nessun reminder per oggi</p>
                <p className="text-sm">Goditi la giornata libera!</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-green-600">
                <Target className="w-5 h-5" />
                <span>Prossimi Reminder</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Nessun reminder programmato</p>
                <p className="text-sm">Programma nuovi reminder per restare organizzato</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
