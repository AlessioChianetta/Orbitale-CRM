import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Phone, MessageSquare, TrendingUp, Clock, User, Search, Users } from "lucide-react";

interface DailyActivityLogProps {
  workingDate: string;
}

interface ActivityLog {
  id: number;
  userId: number;
  leadId: number;
  workingDate: string;
  leadName: string;
  actionType: string;
  actionDescription: string;
  previousStatus: string | null;
  newStatus: string | null;
  createdAt: string;
}

interface Lead {
  id: number;
  name: string;
  phone: string | null;
}

export default function DailyActivityLog({ workingDate }: DailyActivityLogProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState<Lead[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const itemsPerPage = 10;

  // Fetch activity logs
  const { data: activityLogs = [], isLoading, error, refetch } = useQuery<ActivityLog[]>({
    queryKey: [`/api/daily-activity-logs/${workingDate}`],
    queryFn: async () => {
      const response = await fetch(`/api/daily-activity-logs/${workingDate}`);
      if (!response.ok) {
        throw new Error('Failed to fetch activities');
      }
      const data = await response.json();
      console.log('Daily activity logs loaded:', data);
      // Force refresh the cache if we have new activities
      return Array.isArray(data) ? data : [];
    },
    enabled: !!workingDate,
    refetchInterval: 10000, // Refresh every 10 seconds for better real-time updates
    staleTime: 5000, // Consider data stale after 5 seconds
  });

  // Fetch lead suggestions as user types
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchTerm.length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      try {
        const response = await fetch(`/api/leads?search=${encodeURIComponent(searchTerm)}`);
        if (response.ok) {
          const leads = await response.json();
          setSuggestions(leads.slice(0, 3)); // Limit to 3 suggestions
          setShowSuggestions(true);
          setSelectedSuggestionIndex(-1);
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 200);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  // Handle keyboard navigation in suggestions
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedSuggestionIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedSuggestionIndex >= 0) {
          selectSuggestion(suggestions[selectedSuggestionIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
        break;
    }
  };

  const selectSuggestion = (lead: Lead) => {
    setSearchTerm(lead.name);
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
    inputRef.current?.blur();
  };

  // Filter logs based on search term
  const filteredLogs = activityLogs.filter(log => 
    searchTerm === "" || log.leadName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLogs = filteredLogs.slice(startIndex, endIndex);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm]);

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'call_answered':
      case 'call_no_answer':
      case 'call_answered_appointment':
        return <Phone className="w-4 h-4" />;
      case 'note_added':
        return <MessageSquare className="w-4 h-4" />;
      case 'opportunity_created':
      case 'opportunity_updated':
        return <TrendingUp className="w-4 h-4" />;
      case 'reminder_created': // Added case for reminder_created
        return <Clock className="w-4 h-4" />; // Using Clock icon for reminders
      case 'disco_demo_added':
        return <Users className="w-4 h-4" />; // Using Users icon for disco demo
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const getActionColor = (actionType: string) => {
    switch (actionType) {
      case 'call_answered':
      case 'call_answered_appointment':
        return 'bg-green-100 text-green-800';
      case 'call_no_answer':
        return 'bg-red-100 text-red-800';
      case 'note_added':
        return 'bg-blue-100 text-blue-800';
      case 'opportunity_created':
        return 'bg-purple-100 text-purple-800';
      case 'opportunity_updated':
        return 'bg-orange-100 text-orange-800';
      case 'reminder_created':
        return 'bg-yellow-100 text-yellow-800';
      case 'disco_demo_added':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full mx-auto mb-2"></div>
        <p className="text-gray-500">Caricamento attività...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-500">
        <p>Errore nel caricamento delle attività: {error instanceof Error ? error.message : 'Unknown error'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Input with Autocomplete */}
      <div className="relative">
        <div className="flex items-center space-x-2">
          <Label className="text-sm font-medium text-gray-700">Filtra per lead:</Label>
          <div className="relative flex-1 max-w-md">
            <Input
              ref={inputRef}
              type="text"
              placeholder="Inizia a digitare il nome del lead..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              className="pr-8"
            />
            <Search className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div 
                ref={suggestionsRef}
                className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-50 mt-1"
              >
                {suggestions.map((lead, index) => (
                  <div
                    key={lead.id}
                    className={`px-3 py-2 cursor-pointer hover:bg-gray-50 ${
                      index === selectedSuggestionIndex ? 'bg-blue-50 border-l-2 border-blue-500' : ''
                    }`}
                    onClick={() => selectSuggestion(lead)}
                  >
                    <div className="font-medium text-sm">{lead.name}</div>
                    {lead.phone && (
                      <div className="text-xs text-gray-500">{lead.phone}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          {searchTerm && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchTerm("");
                setShowSuggestions(false);
              }}
              className="text-xs"
            >
              Cancella
            </Button>
          )}
        </div>
      </div>

      {/* Activity List */}
      <div className="space-y-3">
        {currentLogs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>{searchTerm ? 'Nessuna attività trovata per questo lead' : 'Nessuna attività registrata per questo giorno'}</p>
          </div>
        ) : (
          currentLogs.map((log) => (
            <Card key={log.id} className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getActionColor(log.actionType)}`}>
                      {getActionIcon(log.actionType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-gray-900 truncate">{log.leadName}</h4>
                        <Badge variant="outline" className="text-xs">
                          {log.actionType.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700 mb-1">{log.actionDescription}</p>
                      {log.previousStatus && log.newStatus && (
                        <p className="text-xs text-gray-500">
                          Stato: {log.previousStatus} → {log.newStatus}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 ml-2">
                    {new Date(log.createdAt).toLocaleTimeString('it-IT', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-4">
          <div className="text-sm text-gray-500">
            Pagina {currentPage + 1} di {totalPages} 
            ({filteredLogs.length} attività{searchTerm && ' filtrate'})
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
              disabled={currentPage === 0}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Prec
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
              disabled={currentPage === totalPages - 1}
            >
              Succ
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}