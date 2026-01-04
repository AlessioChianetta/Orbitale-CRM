import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import DailyActivityLog from "@/components/DailyActivityLog";
import CRMFilters from "@/components/CRMFilters";
import ImportCSVDialog from "@/components/ImportCSVDialog";
import SmartViewEditor from "@/components/SmartViewEditor";
import CRMSidebar from "@/components/layout/crm-sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Upload, 
  ChevronLeft, 
  ChevronRight, 
  Phone, 
  Mail, 
  Globe, 
  MapPin,
  Instagram,
  Facebook,
  Star,
  MessageSquare,
  PhoneCall,
  Check,
  X,
  Calendar,
  Clock,
  Target,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Plus,
  Edit,
  Save,
  PlayCircle,
  PauseCircle,
  PhoneOff,
  FileText,
  User,
  Users,
  Filter,
  MoreHorizontal,
  Search,
  Trash2,
  Bold,
  Italic,
  Underline,
  List,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ChevronDown,
  ChevronUp,
  Expand,
  Minimize,
  RefreshCw,
  Bell,
  Timer,
  Eye,
  Zap
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import ReminderManager from "@/components/ReminderManager";

// Opportunity status configurations
const opportunityStatuses = [
  { value: 'discovery_programmata', label: 'Discovery programmata', color: 'bg-blue-100 text-blue-800', icon: Calendar },
  { value: 'discovery_completata', label: 'Discovery completata', color: 'bg-teal-100 text-teal-800', icon: CheckCircle },
  { value: 'discovery_rischedulata', label: 'Discovery rischedulata', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  { value: 'discovery_non_presentato', label: 'Discovery non presentato', color: 'bg-red-100 text-red-800', icon: XCircle },
  { value: 'demo_programmata', label: 'Demo programmata', color: 'bg-purple-100 text-purple-800', icon: PlayCircle },
  { value: 'demo_completata_non_chiusa', label: 'Demo completata non chiusa', color: 'bg-orange-100 text-orange-800', icon: AlertCircle },
  { value: 'demo_non_presentato', label: 'Demo non presentato', color: 'bg-red-100 text-red-800', icon: XCircle },
  { value: 'demo_rischedulata', label: 'Demo rischedulata', color: 'bg-yellow-100 text-yellow-800', icon: PauseCircle },
  { value: 'chiusura', label: 'Chiusura', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  { value: 'demo_follow_up', label: 'Demo follow-up', color: 'bg-indigo-100 text-indigo-800', icon: TrendingUp },
];

interface Lead {
  id: number;
  name: string;
  business_name: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  instagram: string | null;
  facebook: string | null;
  category: string | null;
  review: string | null;
  created_at: string;
  notes?: LeadNote[];
}

interface LeadNote {
  id: number;
  lead_id: number;
  type: 'note' | 'call' | 'opportunity' | 'disco_demo' | 'reminder';
  content: string;
  call_answered: boolean | null;
  appointment_booked: boolean | null;
  opportunity_status: string | null;
  scheduled_date: string | null;
  completed_date: string | null;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  updated_at: string;
  disco_demo_data?: DiscoDemoData; // Aggiunto per i dati di Discovery & Demo
  reminder_type?: string;
  reminder_time?: string;
  reminder_id?: number;
}

// Interfaccia per i dati di Discovery & Demo
interface DiscoDemoData {
  painPoints: string;
  problems: string;
  desires: string;
  objectives: string;
  blockers: string;
  whyNotStay: string;
  urgency: number;
  whatTried: string;
  callMotivation: string;
  investment: string;
  timeSpent: string;
  timeline: string;
  directTimeline: string;
}


export default function CRM() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentLeadIndex, setCurrentLeadIndex] = useState(0);
  const [newNote, setNewNote] = useState("");
  const [newCall, setNewCall] = useState("");

  // CRM Sidebar state
  const [crmSidebarCollapsed, setCrmSidebarCollapsed] = useState(false);
  const [showCrmSidebar, setShowCrmSidebar] = useState(true);
  const [callAnswered, setCallAnswered] = useState<boolean | null>(null);
  const [appointmentBooked, setAppointmentBooked] = useState(false);

  // Report visibility state
  const [showDailyReport, setShowDailyReport] = useState(false);
  const [reportExpanded, setReportExpanded] = useState(false);

  // Opportunity management state
  const [opportunityContent, setOpportunityContent] = useState("");
  const [opportunityStatus, setOpportunityStatus] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // Working day selector and opportunity management
  const [workingDate, setWorkingDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingOpportunityId, setEditingOpportunityId] = useState<number | null>(null);
  const [editOpportunityStatus, setEditOpportunityStatus] = useState("");
  const [editOpportunityPriority, setEditOpportunityPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // Lead list view state
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [leadsPerPage] = useState(20);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

  // Lead reminders state
  const [showLeadReminders, setShowLeadReminders] = useState<number | null>(null);

  // Disco & Demo form state
  const [discoDemoForm, setDiscoDemoForm] = useState<DiscoDemoData>({
    painPoints: '',
    problems: '',
    desires: '',
    objectives: '',
    blockers: '',
    whyNotStay: '',
    urgency: 5,
    whatTried: '',
    callMotivation: '',
    investment: '',
    timeSpent: '',
    timeline: '',
    directTimeline: ''
  });
  const [showDiscoDemoForm, setShowDiscoDemoForm] = useState(false);

  // Fetch daily activity logs for the selected working date
  const { data: dailyActivityLogs, isLoading: logsLoading, refetch: refetchLogs } = useQuery<any[]>({
    queryKey: [`/api/daily-activity-logs/${workingDate}`],
    queryFn: () => fetch(`/api/daily-activity-logs/${workingDate}`).then(res => res.json()),
    enabled: !!workingDate,
    refetchInterval: 10000, // Refresh every 10 seconds
    staleTime: 5000,
  });

  // Fetch daily metrics calculated from activity logs
  const { data: dailyMetrics, isLoading: metricsLoading } = useQuery<any>({
    queryKey: [`/api/daily-metrics/${workingDate}`],
    queryFn: () => fetch(`/api/daily-metrics/${workingDate}`).then(res => res.json()),
    enabled: !!workingDate,
  });

  // Effect to refetch logs when working date changes
  useEffect(() => {
    if (workingDate) {
      refetchLogs();
    }
  }, [workingDate, refetchLogs]);

  // Update opportunity mutation
  const updateOpportunityMutation = useMutation({
    mutationFn: async ({ id, status, priority }: { id: number; status: string; priority: string }) => {
      const response = await fetch(`/api/opportunities/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          opportunity_status: status,
          priority: priority,
          working_date: workingDate
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to update opportunity');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/leads/${selectedLeadId}/notes`] });
      queryClient.invalidateQueries({ queryKey: ['/api/opportunities'] });
      queryClient.invalidateQueries({ queryKey: [`/api/daily-activity-logs/${workingDate}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/daily-metrics/${workingDate}`] });
      setEditingOpportunityId(null);
      toast({
        title: "Opportunità aggiornata",
        description: "Le modifiche sono state salvate con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile aggiornare l'opportunità.",
        variant: "destructive",
      });
    },
  });

  // Update note/call mutation
  const updateNoteMutation = useMutation({
    mutationFn: async ({ id, content, callAnswered }: { id: number; content: string; callAnswered?: boolean }) => {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          content,
          call_answered: callAnswered
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to update note');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lead-details', selectedLeadId] });
      setEditingNoteId(null);
      setEditingCallId(null);
      toast({
        title: "Nota aggiornata",
        description: "Le modifiche sono state salvate con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile aggiornare la nota.",
        variant: "destructive",
      });
    },
  });

  // Delete note/call mutation
  const deleteNoteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete note');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lead-details', selectedLeadId] });
      toast({
        title: "Nota eliminata",
        description: "La nota è stata eliminata con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile eliminare la nota.",
        variant: "destructive",
      });
    },
  });

  // Search state
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Lead[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<Lead[]>([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);

  // Inline note creation state
  const [showInlineNoteForm, setShowInlineNoteForm] = useState(false);
  const [inlineNoteContent, setInlineNoteContent] = useState("");

  // Inline call creation state
  const [showInlineCallForm, setShowInlineCallForm] = useState(false);
  const [inlineCallContent, setInlineCallContent] = useState("");
  const [inlineCallAnswered, setInlineCallAnswered] = useState<boolean | null>(null);
  const [inlineAppointmentBooked, setInlineAppointmentBooked] = useState(false);

  // Note and call editing state
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editingNoteContent, setEditingNoteContent] = useState("");
  const [editingCallId, setEditingCallId] = useState<number | null>(null);
  const [editingCallContent, setEditingCallContent] = useState("");
  const [editingCallAnswered, setEditingCallAnswered] = useState<boolean | null>(null);

  // Rich text editor state
  const [showRichEditor, setShowRichEditor] = useState(false);
  const [editorContent, setEditorContent] = useState("");
  const [currentEditType, setCurrentEditType] = useState<'note' | 'call' | null>(null);

  // Rich text formatting state
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [currentBackgroundColor, setCurrentBackgroundColor] = useState('transparent');
  const [currentFontSize, setCurrentFontSize] = useState('14');
  const [isStrikethrough, setIsStrikethrough] = useState(false);

  // Rich text editor reference for global formatting functions
  const editorRef = useRef<HTMLDivElement>(null);

  // Expanded note/call state
  const [expandedNotes, setExpandedNotes] = useState<Set<number>>(new Set());

  // Create lead state
  const [showCreateLeadDialog, setShowCreateLeadDialog] = useState(false);
  const [newLead, setNewLead] = useState({
    name: "",
    business_name: "",
    phone: "",
    email: "",
    website: "",
    address: "",
    instagram: "",
    facebook: "",
    category: "",
    review: "",
    marketing: "",
    tipo_locale: "",
    ruolo: "",
    cosa_migliorare: ""
  });

  // Auto-resize text areas
  const noteTextareaRef = useRef<HTMLTextAreaElement>(null);
  const callTextareaRef = useRef<HTMLTextAreaElement>(null);
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Create lead mutation
  const createLeadMutation = useMutation({
    mutationFn: async (leadData: any) => {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(leadData),
      });
      if (!response.ok) throw new Error('Failed to create lead');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
      queryClient.invalidateQueries({ queryKey: ['/api/leads/categories'] });

      // Aggiorna tutte le viste personalizzate
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });

      setShowCreateLeadDialog(false);
      setNewLead({
        name: "",
        business_name: "",
        phone: "",
        email: "",
        website: "",
        address: "",
        instagram: "",
        facebook: "",
        category: "",
        review: "",
        marketing: "",
        tipo_locale: "",
        ruolo: "",
        cosa_migliorare: ""
      });

      toast({
        title: "Lead creato",
        description: "Il nuovo lead è stato aggiunto con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile creare il lead.",
        variant: "destructive",
      });
    },
  });

  // Handle create lead
  const handleCreateLead = () => {
    if (!newLead.name.trim()) {
      toast({
        title: "Errore",
        description: "Il nome del lead è obbligatorio.",
        variant: "destructive"
      });
      return;
    }

    createLeadMutation.mutate({
      name: newLead.name.trim(),
      business_name: newLead.business_name.trim() || null,
      phone: newLead.phone.trim() || null,
      email: newLead.email.trim() || null,
      website: newLead.website.trim() || null,
      address: newLead.address.trim() || null,
      instagram: newLead.instagram.trim() || null,
      facebook: newLead.facebook.trim() || null,
      category: newLead.category.trim() || null,
      review: newLead.review.trim() || null,
      marketing: newLead.marketing.trim() || null,
      tipo_locale: newLead.tipo_locale.trim() || null,
      ruolo: newLead.ruolo.trim() || null,
      cosa_migliorare: newLead.cosa_migliorare.trim() || null
    });
  };

  // Custom views state
  const [selectedView, setSelectedView] = useState<number | string | null>(null); // Allow string for 'all' view
  const [viewLeads, setViewLeads] = useState<Lead[]>([]);
  const [showCreateViewDialog, setShowCreateViewDialog] = useState(false);
  const [showEditViewDialog, setShowEditViewDialog] = useState(false);
  const [editingView, setEditingView] = useState<any>(null);
  const [isPriorityViewActive, setIsPriorityViewActive] = useState(false); // Track if current view has priority system enabled

  // Loading states
  const [isLoadingView, setIsLoadingView] = useState(false);
  const [loadingViewId, setLoadingViewId] = useState<number | string | null>(null);

  // Filter state
  const [appliedFilters, setAppliedFilters] = useState<any>({});

  // Import dialog state
  const [showImportDialog, setShowImportDialog] = useState(false);

  // Marketing campaigns dialog state
  const [showMarketingCampaignsDialog, setShowMarketingCampaignsDialog] = useState(false);

  // Smart view editor state
  const [showViewEditor, setShowViewEditor] = useState(false);
  const [editingViewId, setEditingViewId] = useState<number | null>(null);

  // Integrated view management state
  const [showIntegratedViewEditor, setShowIntegratedViewEditor] = useState(false);
  const [integratedViewMode, setIntegratedViewMode] = useState<'create' | 'edit'>('create');
  const [integratedEditingView, setIntegratedEditingView] = useState<any>(null);

  // Create view form state
  const [newViewForm, setNewViewForm] = useState({
    name: "",
    description: "",
    filters: {
      opportunityStatus: "",
      recentCalls: "",
      neverContacted: false,
      hasNotes: undefined as boolean | undefined,
      callStatus: "", // "answered", "not_answered", "never_called"
      lastCallDays: "", // number of days since last call
      callsInPeriod: "", // minimum number of calls in period
      periodDays: "", // period for calls count (7, 30, 90 days)
      hasAppointments: undefined as boolean | undefined,
      appointmentStatus: "", // "scheduled", "completed", "missed"
      marketing: "", // tipo di marketing/fonte lead
      createdToday: false, // lead creati oggi
      // Advanced date filters
      dateFilter: "", // "today", "yesterday", "this_week", "last_week", "this_month", "last_month", "custom"
      dateField: "", // "created_at", "last_call", "last_contact", "last_update"
      dateOperator: "", // "equals", "greater_than", "less_than", "between"
      dateValue: "", // specific date
      dateValueEnd: "", // end date for "between"
      callCountOperator: "", // "equals", "greater_than", "less_than"
      callCountValue: "" // number for comparison
    }
  });
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Fetch custom views
  const { data: customViews = [] } = useQuery({
    queryKey: ["/api/custom-views"],
    queryFn: async () => {
      const response = await fetch("/api/custom-views");
      return response.json();
    }
  });

  // Default leads (all leads when no search is active)
  const { data: allLeads, isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ['/api/leads'],
    queryFn: async () => {
      const response = await fetch('/api/leads');
      if (!response.ok) throw new Error('Failed to fetch leads');
      return response.json();
    },
  });

  // Function to fetch leads for a custom view
  const fetchViewLeads = async (viewId: number | string) => {
    // Set loading state
    setIsLoadingView(true);
    setLoadingViewId(viewId);

    try {
      let endpoint = '';
      let priorityEnabled = false;

      if (typeof viewId === 'string' && viewId === 'all') {
        endpoint = '/api/leads'; // Fetch all leads if 'all' is selected
      } else {
        // First, check if this view has priority system enabled
        const viewResponse = await fetch(`/api/custom-views/${viewId}`);
        if (viewResponse.ok) {
          const viewData = await viewResponse.json();
          priorityEnabled = viewData.prioritySystemEnabled || false;

          // Choose endpoint based on priority system
          endpoint = priorityEnabled 
            ? `/api/custom-views/${viewId}/prioritized-leads`
            : `/api/custom-views/${viewId}/leads`;

          console.log(`🎯 Priority system for view ${viewId}:`, priorityEnabled);
        } else {
          // Fallback to regular endpoint if view data fetch fails
          endpoint = `/api/custom-views/${viewId}/leads`;
        }
      }

      console.log(`🔍 Fetching leads for view: ${viewId} using endpoint: ${endpoint}`);

      // Start the fetch request
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error('Failed to fetch view leads');
      const leads = await response.json();
      console.log(`📊 Received ${leads.length} leads for view ${viewId}${priorityEnabled ? ' (prioritized)' : ''}`);

      setViewLeads(leads);
      setSelectedView(viewId); // Set selectedView to the ID or 'all'
      setIsPriorityViewActive(priorityEnabled); // Track priority system status
      setCurrentPage(1); // Reset to first page
      setViewMode('list'); // Ensure we stay on list view
    } catch (error) {
      console.error('Error fetching view leads:', error);
      toast({
        title: "Errore",
        description: "Impossibile caricare i lead della vista",
        variant: "destructive",
      });
    } finally {
      // Clear loading state
      setIsLoadingView(false);
      setLoadingViewId(null);
    }
  };

  // Handle filter changes
  const handleFiltersChange = async (filters: any) => {
    setAppliedFilters(filters);
    if (Object.keys(filters).length === 0 && selectedView === null) { // Check if filters are empty AND no view is selected
      // Reset to all leads if no custom view is selected and filters are cleared
      setViewLeads([]);
      setSelectedView(null);
    } else {
      // Apply filters
      try {
        const response = await fetch('/api/leads/filtered', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filters })
        });
        if (!response.ok) throw new Error('Failed to apply filters');
        const filteredLeads = await response.json();
        setViewLeads(filteredLeads);
        setCurrentPage(1);
      } catch (error) {
        toast({
          title: "Errore",
          description: "Impossibile applicare i filtri",
          variant: "destructive",
        });
      }
    }
  };

  // Handle view change
  const handleViewChange = (viewId: number | string | null) => {
    // Don't reload if clicking on the same view
    if (viewId === selectedView) return;

    if (viewId !== null && viewId !== undefined) { // Explicitly check for null or undefined
      fetchViewLeads(viewId);
    } else {
      setSelectedView(null);
      setViewLeads([]);
      setIsPriorityViewActive(false); // Reset priority status when clearing view
      setAppliedFilters({}); // Clear applied filters when clearing view
      setCurrentPage(1);
      setIsLoadingView(false);
      setLoadingViewId(null);
    }
  };

  // Clear current view
  const clearView = () => {
    setSelectedView(null);
    setViewLeads([]);
    setAppliedFilters({});
    setCurrentPage(1);
  };

  // Always call hooks in the same order - move all hook calls to the top
  // Update lead mutation - moved before conditional returns
  const updateLeadMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<Lead> }) => {
      const response = await apiRequest('PATCH', `/api/leads/${data.id}`, data.updates);
      return response.json();
    },
    onSuccess: () => {
      setEditingLead(null);
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
      queryClient.invalidateQueries({ queryKey: ['/api/leads/categories'] });
      queryClient.invalidateQueries({ queryKey: ['lead-details', selectedLeadId] });
      toast({
        title: "Lead aggiornato",
        description: "Le modifiche sono state salvate con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile aggiornare il lead.",
        variant: "destructive",
      });
    },
  });

  const deleteLeadMutation = useMutation({
    mutationFn: async (leadId: number) => {
      const response = await apiRequest('DELETE', `/api/leads/${leadId}`);
      return response.json();
    },
    onSuccess: () => {
      setShowDeleteConfirm(null);
      if (selectedLeadId === showDeleteConfirm) {
        setViewMode('list');
        setSelectedLeadId(null);
      }
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
      queryClient.invalidateQueries({ queryKey: ['/api/leads/categories'] });
      toast({
        title: "Lead eliminato",
        description: "Il lead è stato eliminato con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Non è stato possibile eliminare il lead.",
        variant: "destructive",
      });
    },
  });

  // Determine which leads to show based on current state
  const leads = showSearchResults ? (searchResults || []) : 
                selectedView !== null && selectedView !== 'all' ? (viewLeads || []) : // Show viewLeads if a custom view is selected
                selectedView === 'all' ? (allLeads || []) : // Show allLeads if 'all' is selected
                (allLeads || []); // Default to allLeads if no view or search is active

  // Search function
  const performSearch = async () => {
    if (!searchTerm.trim()) {
      setShowSearchResults(false);
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const params = new URLSearchParams();
      params.append('search', searchTerm.trim());
      console.log('Performing search with term:', searchTerm.trim());

      const response = await fetch(`/api/leads?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const results = await response.json();
      console.log('Search API response:', results);

      // Assicuriamoci che results sia sempre un array
      const searchResultsArray = Array.isArray(results) ? results : [];
      console.log('Setting search results:', searchResultsArray);

      setSearchResults(searchResultsArray);
      setShowSearchResults(true);
      setSelectedView(null); // Clear selected view when performing a new search
      setViewLeads([]);

      // Se siamo nella vista dettaglio di un lead, torna alla lista
      if (viewMode === 'detail') {
        setViewMode('list');
        setSelectedLeadId(null);
      }

      // Se nessun risultato, mostra messaggio
      if (searchResultsArray.length === 0) {
        toast({
          title: "Nessun risultato",
          description: `Nessun lead trovato per "${searchTerm.trim()}"`,
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      setShowSearchResults(false);
      setSearchResults([]);
      toast({
        title: "Errore ricerca",
        description: "Impossibile eseguire la ricerca. Riprova.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Clear search and views
  const clearSearch = () => {
    setSearchTerm("");
    setSearchResults([]);
    setShowSearchResults(false);
    // If we were viewing a custom list, we should probably go back to that view, otherwise clear everything
    if (selectedView === null) { 
      setSelectedView(null);
      setViewLeads([]);
    }
  };

  // Create view mutation
  const createViewMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/custom-views", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
      setShowCreateViewDialog(false);
      resetViewForm();
      toast({
        title: "Vista creata",
        description: "La vista personalizzata è stata creata con successo."
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante la creazione della vista.",
        variant: "destructive"
      });
    }
  });

  // Update view mutation
  const updateViewMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: any }) => {
      const response = await fetch(`/api/custom-views/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
      setShowEditViewDialog(false);
      setEditingView(null);
      resetViewForm();
      toast({
        title: "Vista aggiornata",
        description: "La vista personalizzata è stata modificata con successo."
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante l'aggiornamento della vista.",
        variant: "destructive",
      });
    },
  });

  // Delete view mutation
  const deleteViewMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/custom-views/${id}`, {
        method: "DELETE"
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
      if (selectedView === deleteViewMutation.variables) {
        clearView();
      }
      toast({
        title: "Vista eliminata",
        description: "La vista personalizzata è stata eliminata con successo."
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Errore durante l'eliminazione della vista.",
        variant: "destructive",
      });
    },
  });

  // Reset view form
  const resetViewForm = () => {
    setNewViewForm({
      name: "",
      description: "",
      filters: {
        opportunityStatus: "",
        recentCalls: "",
        neverContacted: false,
        hasNotes: undefined,
        callStatus: "",
        lastCallDays: "",
        callsInPeriod: "",
        periodDays: "",
        hasAppointments: undefined,
        appointmentStatus: "",
        marketing: "",
        createdToday: false,
        dateFilter: "",
        dateField: "",
        dateOperator: "",
        dateValue: "",
        dateValueEnd: "",
        callCountOperator: "",
        callCountValue: ""
      }
    });
  };

  // Handle create view
  const handleCreateView = () => {
    if (!newViewForm.name.trim()) {
      toast({
        title: "Errore",
        description: "Il nome della vista è obbligatorio.",
        variant: "destructive"
      });
      return;
    }

    // Clean up filters - remove empty values and "all" selections
    const cleanFilters = Object.fromEntries(
      Object.entries(newViewForm.filters).filter(([_, value]) => 
        value !== "" && value !== undefined && value !== false && value !== "all"
      )
    );

    createViewMutation.mutate({
      name: newViewForm.name,
      description: newViewForm.description,
      filters: cleanFilters
    });
  };

  // Handle edit view
  const handleEditView = (view: any) => {
    setEditingView(view);
    setNewViewForm({
      name: view.name,
      description: view.description || "",
      filters: {
        opportunityStatus: view.filters.opportunityStatus || "",
        recentCalls: view.filters.recentCalls || "",
        neverContacted: view.filters.neverContacted || false,
        hasNotes: view.filters.hasNotes,
        callStatus: view.filters.callStatus || "",
        lastCallDays: view.filters.lastCallDays || "",
        callsInPeriod: view.filters.callsInPeriod || "",
        periodDays: view.filters.periodDays || "",
        hasAppointments: view.filters.hasAppointments,
        appointmentStatus: view.filters.appointmentStatus || "",
        marketing: view.filters.marketing || "",
        createdToday: view.filters.createdToday || false,
        dateFilter: view.filters.dateFilter || "",
        dateField: view.filters.dateField || "",
        dateOperator: view.filters.dateOperator || "",
        dateValue: view.filters.dateValue || "",
        dateValueEnd: view.filters.dateValueEnd || "",
        callCountOperator: view.filters.callCountOperator || "",
        callCountValue: view.filters.callCountValue || ""
      }
    });
    setShowEditViewDialog(true);
  };

  // Handle update view
  const handleUpdateView = () => {
    if (!newViewForm.name.trim()) {
      toast({
        title: "Errore",
        description: "Il nome della vista è obbligatorio.",
        variant: "destructive",
      });
      return;
    }

    // Clean up filters - remove empty values and "all" selections
    const cleanFilters = Object.fromEntries(
      Object.entries(newViewForm.filters).filter(([_, value]) => 
        value !== "" && value !== undefined && value !== false && value !== "all"
      )
    );

    updateViewMutation.mutate({
      id: editingView.id,
      data: {
        name: newViewForm.name,
        description: newViewForm.description,
        filters: cleanFilters
      }
    });
  };

  // Handle delete view
  const handleDeleteView = (viewId: number) => {
    if (window.confirm("Sei sicuro di voler eliminare questa vista? L'azione non può essere annullata.")) {
      deleteViewMutation.mutate(viewId);
    }
  };

  // Handle edit view in integrated editor
  const handleEditViewIntegrated = (viewId: number) => {
    console.log('SIDEBAR Edit view clicked for ID:', viewId);
    const view = customViews.find((v: any) => v.id === viewId);
    if (view) {
      console.log('Found view for sidebar edit:', view);
      setIntegratedViewMode('edit');
      setIntegratedEditingView(view);
      setShowIntegratedViewEditor(true);
      console.log('Opened integrated editor from sidebar');
    }
  };

  // Handle create new view in integrated editor
  const handleCreateNewViewIntegrated = () => {
    console.log('Opening editor for new view');
    setEditingViewId(null);
    setShowViewEditor(true);
  };

  // Handle close view editor
  const handleCloseViewEditor = () => {
    console.log('Closing view editor');
    setShowViewEditor(false);
    setEditingViewId(null);
  };

  // Fetch suggestions as user types
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchTerm.length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
        return;
      }

      try {
        const params = new URLSearchParams();
        params.append('search', searchTerm.trim());
        const response = await fetch(`/api/leads?${params.toString()}`);
        if (response.ok) {
          const leads = await response.json();
          console.log(`Email search suggestions for "${searchTerm}":`, leads.length, 'results');
          setSuggestions(leads.slice(0, 3)); // Max 3 suggestions
          // Only show suggestions if there are results and search term is still valid
          if (leads.length > 0 && searchTerm.length >= 2) {
            setShowSuggestions(true);
          }
          setSelectedSuggestionIndex(-1);
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 200);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  // Handle keyboard navigation in suggestions
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) {
      if (e.key === 'Enter') {
        performSearch();
      }
      return;
    }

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
        } else {
          performSearch();
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
        break;
    }
  };

  const selectSuggestion = (lead: Lead) => {
    // Clear search state
    setSearchTerm("");
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
    setShowSearchResults(false);
    setSearchResults([]);
    searchInputRef.current?.blur();

    // Navigate directly to the lead profile
    handleLeadSelect(lead.id);
  };

  // Handle inline note creation
  const handleInlineNoteClick = () => {
    setShowInlineCallForm(false); // Close call form if open
    setShowInlineNoteForm(true);
    setInlineNoteContent("");
  };

  const handleInlineNoteSave = async () => {
    if (!inlineNoteContent.trim() || !selectedLeadId) return;

    try {
      const response = await fetch(`/api/leads/${selectedLeadId}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'note',
          content: inlineNoteContent.trim(),
          priority: 'medium'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create note');
      }

      // Force refresh the timeline
      await queryClient.invalidateQueries({ queryKey: ['lead-details', selectedLeadId] });
      await queryClient.refetchQueries({ queryKey: ['lead-details', selectedLeadId] });

      setShowInlineNoteForm(false);
      setInlineNoteContent("");

      toast({
        title: "Nota salvata",
        description: "La nota è stata aggiunta con successo.",
      });
    } catch (error) {
      console.error('Error saving inline note:', error);
      toast({
        title: "Errore",
        description: "Non è stato possibile salvare la nota.",
        variant: "destructive",
      });
    }
  };

  const handleInlineNoteCancel = () => {
    setShowInlineNoteForm(false);
    setInlineNoteContent("");
  };

  // Handle inline call creation
  const handleInlineCallClick = () => {
    setShowInlineNoteForm(false); // Close note form if open
    setShowInlineCallForm(true);
    setInlineCallContent("");
    setInlineCallAnswered(null);
    setInlineAppointmentBooked(false);
  };

  const handleInlineCallSave = async () => {
    if (!inlineCallContent.trim() || !selectedLeadId || inlineCallAnswered === null) return;

    try {
      const response = await fetch(`/api/leads/${selectedLeadId}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'call',
          content: inlineCallContent.trim(),
          call_answered: inlineCallAnswered,
          appointment_booked: null, // Removed - appointments handled through opportunities only
          priority: 'medium'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create call');
      }

      // Force refresh the timeline
      await queryClient.invalidateQueries({ queryKey: ['lead-details', selectedLeadId] });
      await queryClient.refetchQueries({ queryKey: ['lead-details', selectedLeadId] });

      setShowInlineCallForm(false);
      setInlineCallContent("");
      setInlineCallAnswered(null);
      setInlineAppointmentBooked(false);

      toast({
        title: "Chiamata registrata",
        description: "La chiamata è stata aggiunta con successo.",
      });
    } catch (error) {
      console.error('Error saving inline call:', error);
      toast({
        title: "Errore",
        description: "Non è stato possibile registrare la chiamata.",
        variant: "destructive",
      });
    }
  };

  const handleInlineCallCancel = () => {
    setShowInlineCallForm(false);
    setInlineCallContent("");
    setInlineCallAnswered(null);
    setInlineAppointmentBooked(false);
  };

  // Handle disco demo creation
  const handleDiscoDemoClick = () => {
    setShowInlineNoteForm(false);
    setShowInlineCallForm(false);
    setShowDiscoDemoForm(true);
    setDiscoDemoForm({
      painPoints: '',
      problems: '',
      desires: '',
      objectives: '',
      blockers: '',
      whyNotStay: '',
      urgency: 5,
      whatTried: '',
      callMotivation: '',
      investment: '',
      timeSpent: '',
      timeline: '',
      directTimeline: ''
    });
  };

  const handleDiscoDemoSave = async () => {
    if (!selectedLeadId) return;

    // Check if at least one of the main fields is filled
    const mainFields = [discoDemoForm.painPoints, discoDemoForm.problems, discoDemoForm.desires, discoDemoForm.objectives];
    if (!mainFields.some(field => field.trim())) {
      toast({
        title: "Errore",
        description: "Compila almeno uno dei campi principali (Pain Points, Problemi, Desideri, Obiettivi).",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/leads/${selectedLeadId}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'disco_demo',
          content: `Discovery & Demo - ${new Date().toLocaleDateString('it-IT')}`,
          disco_demo_data: discoDemoForm,
          priority: 'high'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create disco demo');
      }

      // Force refresh the timeline
      await queryClient.invalidateQueries({ queryKey: ['lead-details', selectedLeadId] });
      await queryClient.refetchQueries({ queryKey: ['lead-details', selectedLeadId] });

      setShowDiscoDemoForm(false);
      setDiscoDemoForm({
        painPoints: '',
        problems: '',
        desires: '',
        objectives: '',
        blockers: '',
        whyNotStay: '',
        urgency: 5,
        whatTried: '',
        callMotivation: '',
        investment: '',
        timeSpent: '',
        timeline: '',
        directTimeline: ''
      });

      toast({
        title: "Discovery & Demo salvata",
        description: "La discovery e demo è stata aggiunta con successo.",
      });
    } catch (error) {
      console.error('Error saving disco demo:', error);
      toast({
        title: "Errore",
        description: "Non è stato possibile salvare la discovery & demo.",
        variant: "destructive",
      });
    }
  };

  const handleDiscoDemoCancel = () => {
    setShowDiscoDemoForm(false);
    setDiscoDemoForm({
      painPoints: '',
      problems: '',
      desires: '',
      objectives: '',
      blockers: '',
      whyNotStay: '',
      urgency: 5,
      whatTried: '',
      callMotivation: '',
      investment: '',
      timeSpent: '',
      timeline: '',
      directTimeline: ''
    });
  };

  const performSearchWithTerm = async (term: string) => {
    if (!term.trim()) {
      setShowSearchResults(false);
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const params = new URLSearchParams();
      params.append('search', term.trim());
      const response = await fetch(`/api/leads?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to search leads');
      const results = await response.json();
      setSearchResults(results);
      setShowSearchResults(true);
    } catch (error) {
      toast({
        title: "Errore ricerca",
        description: "Impossibile eseguire la ricerca",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Rich Text Editor Component
  const RichTextEditor = ({ 
    content, 
    onChange, 
    placeholder, 
    className = "",
    autoFocus = false 
  }: {
    content: string;
    onChange: (content: string) => void;
    placeholder?: string;
    className?: string;
    autoFocus?: boolean;
  }) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const isInitializedRef = useRef(false);
    const lastContentRef = useRef('');
    const cursorPositionRef = useRef<{node: Node | null, offset: number} | null>(null);

    // Salva la posizione del cursore
    const saveCursorPosition = () => {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && editorRef.current) {
        const range = selection.getRangeAt(0);
        if (editorRef.current.contains(range.startContainer)) {
          cursorPositionRef.current = {
            node: range.startContainer,
            offset: range.startOffset
          };
        }
      }
    };

    // Ripristina la posizione del cursore
    const restoreCursorPosition = () => {
      if (cursorPositionRef.current && editorRef.current) {
        const selection = window.getSelection();
        if (selection) {
          try {
            const range = document.createRange();
            const { node, offset } = cursorPositionRef.current;

            // Verifica che il nodo esista ancora nel DOM
            if (node && editorRef.current.contains(node)) {
              const maxOffset = node.nodeType === Node.TEXT_NODE 
                ? (node.textContent?.length || 0)
                : (node.childNodes?.length || 0);

              const safeOffset = Math.min(offset, maxOffset);
              range.setStart(node, safeOffset);
              range.setEnd(node, safeOffset);

              selection.removeAllRanges();
              selection.addRange(range);
            } else {
              // Se il nodo non esiste più, posiziona il cursore alla fine
              range.selectNodeContents(editorRef.current);
              range.collapse(false);
              selection.removeAllRanges();
              selection.addRange(range);
            }
          } catch (e) {
            // In caso di errore, posiziona il cursore alla fine
            const range = document.createRange();
            range.selectNodeContents(editorRef.current);
            range.collapse(false);
            selection.removeAllRanges();
            selection.addRange(range);
          }
        }
      }
    };

    // Inizializza il contenuto solo una volta
    useEffect(() => {
      if (editorRef.current && !isInitializedRef.current) {
        const htmlContent = convertTextToHtml(content);
        editorRef.current.innerHTML = htmlContent;
        lastContentRef.current = content;
        isInitializedRef.current = true;
      }
    }, []);

    // Non aggiornare automaticamente il contenuto dall'esterno per evitare conflitti
    // Il contenuto viene gestito internamente dall'editor

    useEffect(() => {
      if (autoFocus && editorRef.current && isInitializedRef.current) {
        editorRef.current.focus();
        // Posiziona il cursore alla fine
        const range = document.createRange();
        const selection = window.getSelection();
        if (editorRef.current.childNodes.length > 0) {
          range.selectNodeContents(editorRef.current);
          range.collapse(false);
          selection?.removeAllRanges();
          selection?.addRange(range);
        }
      }
    }, [autoFocus]);

    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
      const target = e.target as HTMLDivElement;

      // Salva la posizione del cursore prima di processare
      saveCursorPosition();

      const htmlContent = target.innerHTML;
      const textContent = convertHtmlToText(htmlContent);

      // Aggiorna solo se il contenuto è veramente cambiato
      if (textContent !== lastContentRef.current) {
        lastContentRef.current = textContent;
        onChange(textContent);
      }

      // Aggiorna lo stato di formattazione dopo un breve delay
      setTimeout(() => {
        updateFormattingState();
        // Non ripristinare il cursore qui perché l'input è già avvenuto
      }, 10);
    };
    const handleKeyDown = (e: React.KeyboardEvent) => {

      // FIX: Intercetta Invio per inserire <br> invece di <div>
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault(); // Impedisce l'azione predefinita (creare <div> o <p>)
        document.execCommand('insertHTML', false, '<br>'); // Inserisce un tag <br>
        // L'evento 'onInput' dovrebbe scattare automaticamente dopo execCommand
      }

      // Handle keyboard shortcuts
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'b':
            e.preventDefault();
            saveCursorPosition();
            applyRichTextFormatting('bold');
            setTimeout(restoreCursorPosition, 10);
            break;
          case 'i':
            e.preventDefault();
            saveCursorPosition();
            applyRichTextFormatting('italic');
            setTimeout(restoreCursorPosition, 10);
            break;
          case 'u':
            e.preventDefault();
            saveCursorPosition();
            applyRichTextFormatting('underline');
            setTimeout(restoreCursorPosition, 10);
            break;
        }
      }
    };
    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      saveCursorPosition();
      const text = e.clipboardData.getData('text/plain');
      document.execCommand('insertText', false, text);
      setTimeout(() => {
        const target = e.target as HTMLDivElement;
        const textContent = convertHtmlToText(target.innerHTML);
        if (textContent !== lastContentRef.current) {
          lastContentRef.current = textContent;
          onChange(textContent);
        }
      }, 10);
    };

    return (
      <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
        {/* Rich Text Toolbar */}
        <div className="bg-gray-50 border-b border-gray-200 p-2 flex items-center space-x-1 flex-wrap gap-1">
          {/* Formatting Buttons */}
          <div className="flex items-center space-x-1 mr-2">
            <Button
              type="button"
              variant={isBold ? "default" : "outline"}
              size="sm"
              onClick={() => applyRichTextFormatting('bold')}
              className="h-8 w-8 p-0"
              title="Grassetto (Ctrl+B)"
            >
              <Bold className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant={isItalic ? "default" : "outline"}
              size="sm"
              onClick={() => applyRichTextFormatting('italic')}
              className="h-8 w-8 p-0"
              title="Corsivo (Ctrl+I)"
            >
              <Italic className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant={isUnderline ? "default" : "outline"}
              size="sm"
              onClick={() => applyRichTextFormatting('underline')}
              className="h-8 w-8 p-0"
              title="Sottolineato (Ctrl+U)"
            >
              <Underline className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant={isStrikethrough ? "default" : "outline"}
              size="sm"
              onClick={() => applyRichTextFormatting('strikeThrough')}
              className="h-8 w-8 p-0"
              title="Barrato"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-1"></div>

          {/* Font Size */}
          <div className="flex items-center space-x-1">
            <Select value={currentFontSize} onValueChange={applyFontSize}>
              <SelectTrigger className="w-16 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10px</SelectItem>
                <SelectItem value="12">12px</SelectItem>
                <SelectItem value="14">14px</SelectItem>
                <SelectItem value="16">16px</SelectItem>
                <SelectItem value="18">18px</SelectItem>
                <SelectItem value="24">24px</SelectItem>
                <SelectItem value="32">32px</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-1"></div>

          {/* Text Color */}
          <div className="flex items-center space-x-1">
            <div className="relative">
              <input
                type="color"
                value={currentColor}
                onChange={(e) => applyColor(e.target.value)}
                className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
                title="Colore testo"
              />
              <div className="absolute -bottom-1 left-0 right-0 h-1 rounded-b" style={{ backgroundColor: currentColor }}></div>
            </div>

            {/* Background Color */}
            <div className="relative">
              <input
                type="color"
                value={currentBackgroundColor === 'transparent' ? '#ffff00' : currentBackgroundColor}
                onChange={(e) => applyColor(e.target.value, true)}
                className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
                title="Colore sfondo"
              />
              <div className="absolute -top-1 left-0 right-0 h-1 rounded-t" style={{ backgroundColor: currentBackgroundColor === 'transparent' ? '#ffff00' : currentBackgroundColor }}></div>
            </div>

            {/* Highlight/Evidenziatore */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyColor('#ffff00', true)}
              className="h-8 px-2 bg-yellow-300 hover:bg-yellow-400"
              title="Evidenziatore giallo"
            >
              🖍️
            </Button>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-1"></div>

          {/* Alignment */}
          <div className="flex items-center space-x-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyRichTextFormatting('justifyLeft')}
              className="h-8 w-8 p-0"
              title="Allinea a sinistra"
            >
              <AlignLeft className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyRichTextFormatting('justifyCenter')}
              className="h-8 w-8 p-0"
              title="Allinea al centro"
            >
              <AlignCenter className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyRichTextFormatting('justifyRight')}
              className="h-8 w-8 p-0"
              title="Allinea a destra"
            >
              <AlignRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-1"></div>

          {/* Lists */}
          <div className="flex items-center space-x-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => insertList(false)}
              className="h-8 w-8 p-0"
              title="Elenco puntato"
            >
              <List className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => insertList(true)}
              className="h-8 w-8 p-0"
              title="Elenco numerato"
            >
              <span className="text-xs font-bold">1.</span>
            </Button>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-1"></div>

          {/* Quick Colors */}
          <div className="flex items-center space-x-1">
            {['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#000000'].map((color) => (
              <button
                key={color}
                type="button"
                className="w-6 h-6 rounded border border-gray-400 cursor-pointer hover:scale-110 transition-transform"
                style={{ backgroundColor: color }}
                onClick={() => applyColor(color)}
                title={`Applica colore ${color}`}
              />
            ))}
          </div>

          <div className="w-px h-6 bg-gray-300 mx-1"></div>

          {/* Clear Formatting */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyRichTextFormatting('removeFormat')}
            className="h-8 px-2 text-xs"
            title="Rimuovi formattazione"
          >
            Clear
          </Button>
        </div>

        {/* Rich Text Content Area */}
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onMouseUp={updateFormattingState}
          onKeyUp={updateFormattingState}
          className={cn(
            "min-h-[120px] overflow-y-auto p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50",
            className
          )}
          style={{ 
            lineHeight: '1.5',
            wordWrap: 'break-word',
            overflowWrap: 'anywhere'
          }}
          data-placeholder={placeholder}
          suppressContentEditableWarning={true}
        />

        {/* Character Count */}
        <div className="bg-gray-50 border-t border-gray-200 px-3 py-1 text-xs text-gray-500 text-right">
          {editorRef.current?.textContent?.length || 0} caratteri
        </div>
      </div>
    );
  };

  // Auto-resize textarea function
  const autoResizeTextarea = (textarea: HTMLTextAreaElement) => {
    // Salva la posizione del cursore e lo scroll corrente
    const selectionStart = textarea.selectionStart;
    const selectionEnd = textarea.selectionEnd;
    const currentScrollTop = textarea.scrollTop;

    // Controlla se l'utente ha ridimensionato manualmente la textarea
    const currentHeight = parseInt(textarea.style.height) || textarea.offsetHeight;
    const hasManualResize = textarea.dataset.manualResize === 'true';

    if (!hasManualResize) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      const minHeight = 80; // Minimum height in pixels
      const maxHeight = 800; // Reduced max height to encourage manual resizing when needed
      const newHeight = Math.max(minHeight, Math.min(scrollHeight, maxHeight));
      textarea.style.height = newHeight + 'px';

      // Se raggiungiamo l'altezza massima, abilita lo scroll
      if (scrollHeight > maxHeight) {
        textarea.style.overflowY = 'auto';
      } else {
        textarea.style.overflowY = 'hidden';
      }
    }

    // Ripristina la posizione del cursore
    textarea.setSelectionRange(selectionStart, selectionEnd);

    // Gestione intelligente dello scroll solo quando necessario
    if (textarea.scrollHeight > textarea.clientHeight) {
      // Calcola la posizione del cursore nel testo
      const textBeforeCursor = textarea.value.substring(0, selectionStart);
      const lines = textBeforeCursor.split('\n');
      const currentLine = lines.length;
      const lineHeight = 20; // Altezza approssimativa di una riga
      const cursorPosition = currentLine * lineHeight;

      const visibleTop = textarea.scrollTop;
      const visibleBottom = textarea.scrollTop + textarea.clientHeight;

      // Solo se il cursore non è visibile, aggiusta lo scroll
      if (cursorPosition < visibleTop) {
        // Cursore sopra l'area visibile - scrolla verso l'alto
        textarea.scrollTop = Math.max(0, cursorPosition - lineHeight * 2);
      } else if (cursorPosition > visibleBottom - lineHeight * 3) {
        // Cursore vicino al fondo dell'area visibile - scrolla verso il basso
        textarea.scrollTop = cursorPosition - textarea.clientHeight + lineHeight * 4;
      }
      // Altrimenti mantieni lo scroll corrente
    }
  };

  // Rich text editor functions
  const applyRichTextFormatting = (command: string, value?: string) => {
    document.execCommand(command, false, value || '');
    updateFormattingState();

    // Trigger content update if we're in an editor
    if (editorRef.current) {
      const textContent = convertHtmlToText(editorRef.current.innerHTML);
      if (currentEditType === 'note') {
        if (editingNoteId) {
          setEditingNoteContent(textContent);
        } else {
          setInlineNoteContent(textContent);
        }
      } else if (currentEditType === 'call') {
        if (editingCallId) {
          setEditingCallContent(textContent);
        } else {
          setInlineCallContent(textContent);
        }
      }
    }
  };

  const updateFormattingState = () => {
    setIsBold(document.queryCommandState('bold'));
    setIsItalic(document.queryCommandState('italic'));
    setIsUnderline(document.queryCommandState('underline'));
    setIsStrikethrough(document.queryCommandState('strikeThrough'));
  };

  const handleEditorInput = (event: any) => {
    const content = event.target.innerHTML;
    setEditorContent(content);

    // Update the appropriate content state based on current context
    if (currentEditType === 'note') {
      if (editingNoteId) {
        setEditingNoteContent(content);
      } else {
        setInlineNoteContent(content);
      }
    } else if (currentEditType === 'call') {
      if (editingCallId) {
        setEditingCallContent(content);
      } else {
        setInlineCallContent(content);
      }
    }

    updateFormattingState();
  };

  const convertHtmlToText = (html: string): string => {
    // Create a temporary div to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Convert HTML formatting to markdown-like syntax for storage
    let text = tempDiv.innerHTML;

    // Convert HTML tags to markdown
    text = text.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
    text = text.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');
    text = text.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
    text = text.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');
    text = text.replace(/<u[^>]*>(.*?)<\/u>/gi, '__$1__');
    text = text.replace(/<s[^>]*>(.*?)<\/s>/gi, '~~$1~~');
    text = text.replace(/<strike[^>]*>(.*?)<\/strike>/gi, '~~$1~~');
    text = text.replace(/<del[^>]*>(.*?)<\/del>/gi, '~~$1~~');

    // Handle colored text
    text = text.replace(/<span[^>]*style="[^"]*color:\s*([^;"]+)[^"]*"[^>]*>(.*?)<\/span>/gi, '[color:$1]$2[/color]');

    // Handle background colors
    text = text.replace(/<span[^>]*style="[^"]*background-color:\s*([^;"]+)[^"]*"[^>]*>(.*?)<\/span>/gi, '[bg:$1]$2[/bg]');

    // Handle font sizes
    text = text.replace(/<span[^>]*style="[^"]*font-size:\s*([^;"]+)[^"]*"[^>]*>(.*?)<\/span>/gi, '[size:$1]$2[/size]');

    // --- INIZIO BLOCCO CORRETTO ---
    // Converti tutti i tag di interruzione di riga (<br>, </div>, </p>) in un singolo \n
    // e rimuovi i loro tag di apertura.
    text = text.replace(/<br\s*\/?>/gi, '\n');
    text = text.replace(/<div[^>]*>/gi, '');  // Rimuovi tag div di apertura
    text = text.replace(/<\/div>/gi, '\n');   // Sostituisci tag div di chiusura con \n
    text = text.replace(/<p[^>]*>/gi, '');     // Rimuovi tag p di apertura
    text = text.replace(/<\/p>/gi, '\n');    // Sostituisci tag p di chiusura con \n

    // Clean up: sostituisci qualsiasi sequenza di 2 o più \n (con eventuali spazi bianchi in mezzo)
    // con un singolo \n, quindi esegui il trim.
    text = text.replace(/(\n[\s\r]*){2,}/g, '\n').trim();
    // --- FINE BLOCCO CORRETTO ---

    return text;
  };

  const convertTextToHtml = (text: string): string => {
    if (!text) return '';

    let html = text;

    // Convert markdown-like syntax to HTML
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/__(.*?)__/g, '<u>$1</u>');
    html = html.replace(/~~(.*?)~~/g, '<s>$1</s>');

    // Handle custom color syntax
    html = html.replace(/\[color:(.*?)\](.*?)\[\/color\]/g, '<span style="color: $1">$2</span>');
    html = html.replace(/\[bg:(.*?)\](.*?)\[\/bg\]/g, '<span style="background-color: $1">$2</span>');
    html = html.replace(/\[size:(.*?)\](.*?)\[\/size\]/g, '<span style="font-size: $1">$2</span>');

    // Convert line breaks
    html = html.replace(/\n/g, '<br>');

    return html;
  };

  const insertList = (ordered: boolean = false) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const listElement = document.createElement(ordered ? 'ol' : 'ul');
    const listItem = document.createElement('li');

    if (selection.toString()) {
      listItem.textContent = selection.toString();
      range.deleteContents();
    } else {
      listItem.textContent = 'Nuovo elemento';
    }

    listElement.appendChild(listItem);
    range.insertNode(listElement);

    // Position cursor at end of list item
    const newRange = document.createRange();
    newRange.setStartAfter(listItem);
    newRange.collapse(true);
    selection.removeAllRanges();
    selection.addRange(newRange);
  };

  const applyColor = (color: string, isBackground: boolean = false) => {
    if (isBackground) {
      applyRichTextFormatting('backColor', color);
      setCurrentBackgroundColor(color);
    } else {
      applyRichTextFormatting('foreColor', color);
      setCurrentColor(color);
    }
  };

  const applyFontSize = (size: string) => {
    // Convert size to HTML font size (1-7)
    const sizeMap: { [key: string]: string } = {
      '10': '1',
      '12': '2', 
      '14': '3',
      '16': '4',
      '18': '5',
      '24': '6',
      '32': '7'
    };

    applyRichTextFormatting('fontSize', sizeMap[size] || '3');
    setCurrentFontSize(size);
  };

  // Toggle note expansion
  const toggleNoteExpansion = (noteId: number) => {
    const newExpanded = new Set(expandedNotes);
    if (newExpanded.has(noteId)) {
      newExpanded.delete(noteId);
    } else {
      newExpanded.add(noteId);
    }
    setExpandedNotes(newExpanded);
  };

  // Handle note editing
  const handleEditNote = (note: LeadNote) => {
    setEditingNoteId(note.id);
    setEditingNoteContent(note.content);
    setCurrentEditType('note');
    setEditorContent(note.content);
  };

  // Handle call editing
  const handleEditCall = (note: LeadNote) => {
    setEditingCallId(note.id);
    setEditingCallContent(note.content);
    setEditingCallAnswered(note.call_answered);
    setCurrentEditType('call');
    setEditorContent(note.content);
  };

  // Auto-resize textarea when entering edit mode
  useEffect(() => {
    if ((editingNoteId || editingCallId) && editTextareaRef.current) {
      // Wait for the content to be set, then resize
      setTimeout(() => {
        if (editTextareaRef.current) {
          autoResizeTextarea(editTextareaRef.current);
        }
      }, 50);
    }
  }, [editingNoteId, editingCallId, editingNoteContent, editingCallContent]);

  // Save edited note
  const handleSaveEditedNote = () => {
    if (editingNoteId && editingNoteContent.trim()) {
      updateNoteMutation.mutate({
        id: editingNoteId,
        content: editingNoteContent.trim()
      });
    }
  };

  // Save edited call
  const handleSaveEditedCall = () => {
    if (editingCallId && editingCallContent.trim() && editingCallAnswered !== null) {
      updateNoteMutation.mutate({
        id: editingCallId,
        content: editingCallContent.trim(),
        callAnswered: editingCallAnswered
      });
    }
  };

  // Delete note/call
  const handleDeleteNote = (noteId: number) => {
    if (window.confirm("Sei sicuro di voler eliminare questa nota/chiamata? L'azione non può essere annullata.")) {
      deleteNoteMutation.mutate(noteId);
    }
  };

  // Pagination calculations
  const startIndex = (currentPage - 1) * leadsPerPage;
  const endIndex = startIndex + leadsPerPage;
  const paginatedLeads = leads?.slice(startIndex, endIndex) || [];
  const totalPages = Math.ceil((leads?.length || 0) / leadsPerPage);

  // Fetch selected lead with notes only when in detail view
  const { data: leadWithNotes, isLoading: leadLoading } = useQuery<Lead>({
    queryKey: ['lead-details', selectedLeadId],
    queryFn: async () => {
      if (!selectedLeadId) throw new Error('No lead ID');
      const response = await fetch(`/api/leads/${selectedLeadId}`);
      if (!response.ok) throw new Error('Failed to fetch lead');
      return response.json();
    },
    enabled: !!selectedLeadId && viewMode === 'detail',
    staleTime: 30000,
  });

  // Query for lead-specific reminders
  const { data: leadReminders = [] } = useQuery<any[]>({
    queryKey: ['lead-reminders', selectedLeadId],
    queryFn: async () => {
      if (!selectedLeadId) return [];
      const response = await fetch(`/api/reminders?leadId=${selectedLeadId}`);
      if (!response.ok) throw new Error('Failed to fetch lead reminders');
      return response.json();
    },
    enabled: !!selectedLeadId && viewMode === 'detail',
    staleTime: 30000,
  });

  // Get selected lead for detail view
  const selectedLead = leadWithNotes || selectedLeadId ? leads?.find(lead => lead.id === selectedLeadId) : null;

  // Handle lead selection
  const handleLeadSelect = (leadId: number) => {
    setSelectedLeadId(leadId);
    setViewMode('detail');

    // Update currentLeadIndex based on the selected lead
    const currentLeads = showSearchResults ? searchResults : 
                        selectedView !== null && selectedView !== 'all' ? viewLeads :
                        selectedView === 'all' ? allLeads :
                        allLeads || [];
    const newIndex = currentLeads.findIndex(lead => lead.id === leadId);
    if (newIndex !== -1) {
      setCurrentLeadIndex(newIndex);
    }
  };

  // Handle back to list
  const handleBackToList = () => {
    setViewMode('list');
    setSelectedLeadId(null);
    setEditingLead(null);
  };

  // Handle lead edit
  const handleEditLead = (lead: Lead) => {
    setEditingLead({ ...lead });
  };

  // Handle save lead changes
  const handleSaveLead = () => {
    if (!editingLead) return;

    // Ensure all fields are properly included in the update
    const updates = {
      name: editingLead.name?.trim() || '',
      phone: editingLead.phone?.trim() || null,
      email: editingLead.email?.trim() || null,
      website: editingLead.website?.trim() || null,
      address: editingLead.address?.trim() || null,
      instagram: editingLead.instagram?.trim() || null,
      facebook: editingLead.facebook?.trim() || null,
      category: editingLead.category?.trim() || null,
      review: editingLead.review?.trim() || null,
      marketing: (editingLead as any).marketing?.trim() || null,

      // Save questionnaire data as JSON object
      questionnaire_data: (editingLead as any).questionnaire_data || null,
    };

    console.log('Saving lead with updates:', updates);

    updateLeadMutation.mutate({
      id: editingLead.id,
      updates
    });
  };

  // Handle delete lead
  const handleDeleteLead = (leadId: number) => {
    deleteLeadMutation.mutate(leadId);
  };

  // Import CSV mutation
  const importMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('csvFile', file);
      const response = await fetch('/api/leads/import', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Import failed');
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Import completato",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
    },
    onError: (error) => {
      toast({
        title: "Errore import",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Add note/call/opportunity mutation
  const addActivityMutation = useMutation({
    mutationFn: async (data: { 
      type: 'note' | 'call' | 'opportunity'; 
      content: string; 
      call_answered?: boolean; 
      appointment_booked?: boolean;
      opportunity_status?: string;
      scheduled_date?: string;
      priority?: string;
    }) => {
      if (!selectedLeadId) throw new Error('No lead selected');
      const response = await apiRequest('POST', `/api/leads/${selectedLeadId}/notes`, {
        ...data,
        working_date: workingDate
      });
      return response.json();
    },
    onSuccess: () => {
      setNewNote("");
      setNewCall("");
      setCallAnswered(null);
      setAppointmentBooked(false);
      setOpportunityContent("");
      setOpportunityStatus("");
      setScheduledDate("");
      setScheduledTime("");
      setPriority('medium');
      queryClient.invalidateQueries({ queryKey: ['lead-details', selectedLeadId] });
      queryClient.invalidateQueries({ queryKey: [`/api/daily-activity-logs/${workingDate}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/daily-metrics/${workingDate}`] });
      toast({
        title: "Successo",
        description: "Attività aggiunta correttamente",
      });
    },
    onError: (error) => {
      toast({
        title: "Errore",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importMutation.mutate(file);
    }
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    addActivityMutation.mutate({
      type: 'note',
      content: newNote,
    });
  };

  const handleAddCall = () => {
    if (!newCall.trim() || callAnswered === null) return;
    addActivityMutation.mutate({
      type: 'call',
      content: newCall,
      call_answered: callAnswered,
      appointment_booked: callAnswered ? appointmentBooked : false,
    });
  };

  const handleAddOpportunity = () => {
    if (!opportunityContent.trim() || !opportunityStatus) return;

    let scheduled_date_combined: string | undefined = undefined;
    if (scheduledDate && scheduledTime) {
      scheduled_date_combined = `${scheduledDate}T${scheduledTime}:00`;
    } else if (scheduledDate) {
      scheduled_date_combined = `${scheduledDate}T09:00:00`;
    }

    addActivityMutation.mutate({
      type: 'opportunity',
      content: opportunityContent,
      opportunity_status: opportunityStatus,
      scheduled_date: scheduled_date_combined,
      priority: priority,
    });
  };



  const nextLead = () => {
    const currentLeads = showSearchResults ? searchResults : 
                        selectedView !== null && selectedView !== 'all' ? viewLeads :
                        selectedView === 'all' ? allLeads :
                        allLeads || [];

    if (currentLeads && currentLeadIndex < currentLeads.length - 1) {
      const newIndex = currentLeadIndex + 1;
      setCurrentLeadIndex(newIndex);
      setSelectedLeadId(currentLeads[newIndex].id);
    }
  };

  const prevLead = () => {
    const currentLeads = showSearchResults ? searchResults : 
                        selectedView !== null && selectedView !== 'all' ? viewLeads :
                        selectedView === 'all' ? allLeads :
                        allLeads || [];

    if (currentLeadIndex > 0) {
      const newIndex = currentLeadIndex - 1;
      setCurrentLeadIndex(newIndex);
      setSelectedLeadId(currentLeads[newIndex].id);
    }
  };

  if (leadsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Caricamento lead...</div>
      </div>
    );
  }

  // Remove the empty state CSV import screen - always show the real CRM interface

  // Show loading state only when switching leads
  if (leadLoading && !leadWithNotes && !selectedLead) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Caricamento lead...</div>
      </div>
    );
  }

  // Render lead list view
  if (viewMode === 'list') {
    return (
      <>
        <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
          {/* CRM Sidebar */}
          <CRMSidebar
            isCollapsed={crmSidebarCollapsed}
            onToggle={() => setCrmSidebarCollapsed(!crmSidebarCollapsed)}
            onViewSelect={handleViewChange}
            currentViewId={selectedView}
            onBackToMain={() => {
              // Handle back to main navigation
              window.location.href = '/dashboard';
            }}
            onEditView={handleEditViewIntegrated}
            onCreateView={handleCreateNewViewIntegrated}
            isLoadingView={isLoadingView}
            loadingViewId={loadingViewId}
          />

        {/* Main Content */}
        <div className={cn(
          "flex-1 flex flex-col transition-all duration-300",
          crmSidebarCollapsed ? "ml-0" : "ml-80"
        )}>
          {/* Header with search and filters */}
          <div className="bg-white/90 backdrop-blur-sm border-b border-gray-200/50 p-6 flex-shrink-0 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="space-y-1">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                  Gestione Lead CRM
                </h1>
                {selectedView && selectedView !== 'all' && ( // Only show custom view name if it's not 'all'
                  <p className="text-sm text-gray-600 mt-1">
                    Vista attiva: <span className="font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                      {customViews.find((v: any) => v.id === selectedView)?.name || 'Vista personalizzata'}
                    </span>
                    {isPriorityViewActive && (
                      <span className="ml-2 inline-flex items-center px-2 py-1 text-xs font-medium text-amber-800 bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-200 rounded-full">
                        <Zap className="w-3 h-3 mr-1" />
                        Priorità Attiva
                      </span>
                    )}
                  </p>
                )}
              </div>
              <div className="flex items-center space-x-3">
                <Button 
                  onClick={async () => {
                    try {
                      // Trigger manual import first
                      await apiRequest('POST', '/api/import/manual');

                      // Then invalidate cache to refresh UI
                      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
                      queryClient.invalidateQueries({ queryKey: ['/api/custom-views'] });
                      if (selectedView && selectedView !== 'all') {
                        queryClient.invalidateQueries({ queryKey: [`/api/custom-views/${selectedView}/leads`] });
                      }

                      toast({
                        title: "Aggiornamento completato",
                        description: "Controllati nuovi lead e aggiornata lista",
                      });
                    } catch (error) {
                      toast({
                        title: "Errore aggiornamento",
                        description: "Errore durante il controllo nuovi lead",
                        variant: "destructive",
                      });
                    }
                  }}
                  variant="ghost"
                  size="sm"
                  className="text-slate-500 hover:text-slate-700 hover:bg-slate-100/80 rounded-lg transition-all duration-200 backdrop-blur-sm px-3 shadow-sm"
                  title="Aggiorna lead e controlla nuovi arrivi"
                >
                  <RefreshCw className="w-4 h-4 animate-pulse" />
                </Button>

                <Button 
                  onClick={() => {
                    setIntegratedViewMode('create');
                    setIntegratedEditingView(null);
                    setShowIntegratedViewEditor(true);
                  }}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-lg border-0"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Crea Vista
                </Button>

                {selectedView && selectedView !== 'all' && ( // Only show edit if a custom view is selected
                  <Button 
                    onClick={() => {
                      console.log('INTEGRATED Edit button clicked, selectedView:', selectedView);
                      const view = customViews.find((v: any) => v.id === selectedView);
                      console.log('Found view:', view);
                      if (view) {
                        console.log('Opening integrated editor from sidebar');
                        setIntegratedViewMode('edit');
                        setIntegratedEditingView(view);
                        setShowIntegratedViewEditor(true);
                        console.log('State set for integrated editor');
                      }
                    }}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-lg border-0"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Modifica Vista
                  </Button>
                )}

                <Button 
                  onClick={() => setShowCreateLeadDialog(true)}
                  className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-lg border-0"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nuovo Lead
                </Button>

                <Button 
                  onClick={() => setShowImportDialog(true)}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-lg border-0"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Importa CSV
                </Button>

                <Button 
                  onClick={() => setShowMarketingCampaignsDialog(true)}
                  className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 rounded-lg border-0"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Campagne Marketing
                </Button>
              </div>
            </div>

            {/* Search bar */}
            <div className="relative px-6 pb-4">
              <Search className="absolute left-9 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                ref={searchInputRef}
                type="text"
                placeholder="Cerca lead per nome, telefono, email, categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                onFocus={() => {
                  if (suggestions.length > 0 && searchTerm.length >= 2) {
                    setShowSuggestions(true);
                  }
                }}
                onBlur={() => {
                  setTimeout(() => {
                    setShowSuggestions(false);
                    setSelectedSuggestionIndex(-1);
                  }, 200);
                }}
                className="pl-16 pr-32 py-3 w-full max-w-lg text-sm bg-white/80 backdrop-blur-sm border-slate-200/80 shadow-lg rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all duration-200"
              />

              {/* Pulsante ricerca */}
              <Button
                onClick={performSearch}
                disabled={isSearching}
                size="sm"
                className="absolute right-20 top-1/2 transform -translate-y-1/2 h-8 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg rounded-lg border-0 transition-all duration-200"
              >
                {isSearching ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Cerca"
                )}
              </Button>

              {/* Clear search button */}
              {(searchTerm || showSearchResults) && (
                <Button
                  onClick={clearSearch}
                  variant="ghost"
                  size="sm"
                  className="absolute right-8 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 text-slate-400 hover:text-slate-600 hover:bg-slate-100/80 rounded-lg transition-all duration-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}

              {/* Dropdown suggerimenti migliorato */}
              {showSuggestions && suggestions.length > 0 && searchTerm.length >= 2 && (
                <div className="absolute top-full left-6 right-6 bg-white border border-gray-200 rounded-lg shadow-xl z-50 mt-2 max-h-80 overflow-y-auto max-w-md">
                  <div className="p-2 border-b border-gray-100 bg-gray-50">
                    <span className="text-xs font-medium text-gray-600">
                      {suggestions.length} risultati trovati
                    </span>
                  </div>
                  {suggestions.map((lead, index) => (
                    <div
                      key={lead.id}
                      className={`p-3 cursor-pointer hover:bg-blue-50 transition-colors ${
                        index === selectedSuggestionIndex ? 'bg-blue-50 border-l-3 border-blue-500' : ''
                      } ${index < suggestions.length - 1 ? 'border-b border-gray-100' : ''}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectSuggestion(lead);
                      }}
                      onMouseEnter={() => setSelectedSuggestionIndex(index)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate text-sm">
                            {lead.name}
                          </div>
                          <div className="text-xs text-gray-500 space-y-1 mt-1">
                            {lead.phone && (
                              <div className="flex items-center space-x-1">
                                <Phone className="w-3 h-3" />
                                <span>{lead.phone}</span>
                              </div>
                            )}
                            {lead.email && (
                              <div className="flex items-center space-x-1">
                                <Mail className="w-3 h-3" />
                                <span className="truncate">{lead.email}</span>
                              </div>
                            )}
                            {lead.category && (
                              <div className="flex items-center space-x-1">
                                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                                <span className="truncate">{lead.category}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-3 flex-shrink-0">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-blue-600"
                          >
                            <ChevronRight className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Footer suggerimenti */}
                  <div className="p-2 bg-gray-50 border-t border-gray-100 text-center">
                    <span className="text-xs text-gray-500">
                      Premi Invio per vedere tutti i risultati
                    </span>
                  </div>
                </div>
              )}
            </div>
        </div>

          {/* Excel-style table layout */}
          <div className="flex-1 px-6 pb-6 overflow-auto">
            {leadsLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-lg">Caricamento lead...</div>
              </div>
            ) : paginatedLeads.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nessun lead trovato</h3>
                <p className="text-gray-500 mb-6">
                  {selectedView || Object.keys(appliedFilters).length > 0
                    ? "Nessun lead corrisponde ai filtri applicati. Prova a modificare i criteri di ricerca."
                    : showSearchResults 
                      ? "Nessun lead trovato con questi termini di ricerca."
                      : "Inizia creando un nuovo lead o importando un file CSV."}
                </p>
                <div className="flex items-center justify-center space-x-4">
                  <Button 
                    onClick={() => setShowCreateLeadDialog(true)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Crea Primo Lead
                  </Button>
                  {(selectedView || Object.keys(appliedFilters).length > 0) && (
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        clearView();
                        setShowSearchResults(false);
                        setSearchTerm("");
                      }}
                    >
                      Rimuovi filtri
                    </Button>
                  )}
                </div>
              </div>
            ) : (
            <>
              {/* Top Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mb-6 p-4 bg-white/70 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm">
                  <div className="text-sm text-slate-600 font-medium">
                    Mostrando <span className="text-blue-600 font-semibold">{startIndex + 1}-{Math.min(endIndex, leads?.length || 0)}</span> di <span className="text-blue-600 font-semibold">{leads?.length || 0}</span> lead
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="h-8 px-3 bg-white/80 hover:bg-white border-slate-300/60 hover:border-blue-400 transition-all duration-200"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-slate-600">Pagina</span>
                      <span className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-3 py-1 rounded-lg text-sm font-medium shadow-sm">
                        {currentPage}
                      </span>
                      <span className="text-sm text-slate-600">di {totalPages}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="h-8 px-3 bg-white/80 hover:bg-white border-slate-300/60 hover:border-blue-400 transition-all duration-200"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Enhanced Lead Cards */}
              <div className="space-y-3">
                {paginatedLeads.map((lead, index) => (
                  <div 
                    key={lead.id} 
                    className="group bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 hover:border-blue-300/60 hover:bg-white hover:-translate-y-0.5"
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        {/* Lead Info */}
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          {/* Enhanced Avatar */}
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-lg flex-shrink-0 group-hover:scale-110 transition-transform duration-300 border-2 border-white/20">
                            {lead.name.charAt(0).toUpperCase()}
                          </div>

                          {/* Enhanced Name and Business */}
                          <div className="flex-1 min-w-0">
                            <button
                              onClick={() => handleLeadSelect(lead.id)}
                              className="font-semibold text-slate-800 hover:text-blue-700 hover:underline transition-colors text-base truncate block w-full text-left group-hover:text-blue-600"
                              title={lead.name}
                            >
                              {lead.name}
                            </button>
                            {lead.business_name && (
                              <p className="text-sm text-slate-600 truncate mt-1 group-hover:text-slate-700" title={lead.business_name}>
                                🏢 {lead.business_name}
                              </p>
                            )}
                          </div>

                          {/* Enhanced Priority Score Badge - only show if priority system is active */}
                          {customViews.find((v: any) => v.id === selectedView)?.prioritySystemEnabled && (lead as any).priorityScore !== undefined && (
                            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-sm px-3 py-1 h-6 flex-shrink-0 font-bold shadow-lg animate-pulse">
                              🎯 {(lead as any).priorityScore}p
                            </Badge>
                          )}

                          {/* Enhanced Marketing Badge */}
                          {(lead as any).marketing && (
                            <Badge variant="outline" className="bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 border-purple-200/60 text-sm px-3 py-1 h-6 flex-shrink-0 font-medium hover:bg-purple-100 transition-colors duration-200">
                              📱 {(lead as any).marketing}
                            </Badge>
                          )}
                        </div>

                        {/* Enhanced Contact Info */}
                        <div className="flex items-center space-x-5 flex-shrink-0 ml-4">
                          {/* Enhanced Phone */}
                          {lead.phone ? (
                            <a 
                              href={`tel:${lead.phone}`}
                              className="flex items-center space-x-2 text-green-600 hover:text-green-700 text-sm font-medium bg-green-50/50 hover:bg-green-100/80 px-2 py-1 rounded-lg transition-all duration-200 hover:scale-105"
                              title={lead.phone}
                            >
                              <Phone className="w-4 h-4" />
                              <span className="max-w-28 truncate">{lead.phone}</span>
                            </a>
                          ) : (
                            <div className="flex items-center space-x-2 text-slate-400 text-sm px-2 py-1">
                              <Phone className="w-4 h-4" />
                              <span>N/A</span>
                            </div>
                          )}

                          {/* Enhanced Email */}
                          {lead.email ? (
                            <a 
                              href={`mailto:${lead.email}`}
                              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm font-medium bg-blue-50/50 hover:bg-blue-100/80 px-2 py-1 rounded-lg transition-all duration-200 hover:scale-105"
                              title={lead.email}
                            >
                              <Mail className="w-4 h-4" />
                              <span className="max-w-36 truncate">{lead.email}</span>
                            </a>
                          ) : (
                            <div className="flex items-center space-x-2 text-slate-400 text-sm px-2 py-1">
                              <Mail className="w-4 h-4" />
                              <span>N/A</span>
                            </div>
                          )}

                          {/* Enhanced Category */}
                          <div className="flex items-center space-x-2 text-sm text-slate-600 max-w-28 bg-slate-50/50 px-2 py-1 rounded-lg">
                            <Target className="w-4 h-4 flex-shrink-0 text-slate-500" />
                            <span className="truncate font-medium">
                              {lead.category ? lead.category.split(';')[0] : 'N/A'}
                            </span>
                          </div>

                          {/* Enhanced Social Icons */}
                          <div className="flex items-center space-x-2">
                            {lead.instagram ? (
                              <a 
                                href={lead.instagram.startsWith('http') ? lead.instagram : `https://instagram.com/${lead.instagram}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white hover:scale-110 transition-all duration-200 shadow-lg hover:shadow-pink-500/25"
                                title="Instagram"
                              >
                                <Instagram className="w-4 h-4" />
                              </a>
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center opacity-30">
                                <Instagram className="w-4 h-4 text-slate-400" />
                              </div>
                            )}

                            {lead.facebook ? (
                              <a 
                                href={lead.facebook.startsWith('http') ? lead.facebook : `https://facebook.com/${lead.facebook}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white hover:scale-110 transition-all duration-200 shadow-lg hover:shadow-blue-500/25"
                                title="Facebook"
                              >
                                <Facebook className="w-4 h-4" />
                              </a>
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center opacity-30">
                                <Facebook className="w-4 h-4 text-slate-400" />
                              </div>
                            )}
                          </div>

                          {/* Enhanced Actions */}
                          <div className="flex items-center space-x-2">
                            <Button
                              onClick={() => handleLeadSelect(lead.id)}
                              size="sm"
                              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white h-8 px-4 text-sm font-medium shadow-lg hover:shadow-blue-500/25 transition-all duration-200 hover:scale-105"
                            >
                              Gestisci
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditLead(lead)}
                              className="h-8 w-8 p-0 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 transition-all duration-200 hover:scale-105"
                              title="Modifica"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowDeleteConfirm(lead.id)}
                              className="h-8 w-8 p-0 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-all duration-200 hover:scale-105"
                              title="Elimina"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Enhanced Additional info row - only if there's a note or website */}
                      {(lead.review || lead.website) && (
                        <div className="mt-3 pt-3 border-t border-slate-100/80 flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-4">
                            {lead.website && (
                              <a 
                                href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center space-x-2 text-indigo-600 hover:text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100/80 px-2 py-1 rounded-lg transition-all duration-200 hover:scale-105"
                                title={lead.website}
                              >
                                <Globe className="w-4 h-4" />
                                <span className="max-w-36 truncate font-medium">{lead.website.replace(/^https?:\/\//, '')}</span>
                              </a>
                            )}
                            {lead.review && (
                              <div className="flex items-center space-x-2 text-amber-600 bg-amber-50/50 px-2 py-1 rounded-lg" title={lead.review}>
                                <FileText className="w-4 h-4" />
                                <span className="max-w-52 truncate font-medium">{lead.review}</span>
                              </div>
                            )}
                          </div>

                          <div className="text-slate-500 text-sm font-medium bg-slate-50/50 px-2 py-1 rounded-lg">
                            Lead #{lead.id} • {new Date(lead.created_at).toLocaleDateString('it-IT', {
                              day: 'numeric',
                              month: 'short'
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 p-4 bg-white/70 backdrop-blur-sm border border-slate-200/60 rounded-xl shadow-sm">
                  <div className="text-sm text-slate-600 font-medium">
                    Mostrando <span className="text-blue-600 font-semibold">{startIndex + 1}-{Math.min(endIndex, leads?.length || 0)}</span> di <span className="text-blue-600 font-semibold">{leads?.length || 0}</span> lead
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="h-8 px-3 bg-white/80 hover:bg-white border-slate-300/60 hover:border-blue-400 transition-all duration-200"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-slate-600">Pagina</span>
                      <span className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-3 py-1 rounded-lg text-sm font-medium shadow-sm">
                        {currentPage}
                      </span>
                      <span className="text-sm text-slate-600">di {totalPages}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="h-8 px-3 bg-white/80 hover:bg-white border-slate-300/60 hover:border-blue-400 transition-all duration-200"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
          </div>
        </div>

        {/* Edit Lead Dialog */}
        {editingLead && (
          <Dialog open={!!editingLead} onOpenChange={() => setEditingLead(null)}>
            <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>Modifica Lead</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4 overflow-y-auto flex-1">
                <div>
                  <Label htmlFor="edit-name">Nome Persona *</Label>
                  <Input
                    id="edit-name"
                    value={editingLead.name}
                    onChange={(e) => setEditingLead({...editingLead, name: e.target.value})}
                    placeholder="Nome della persona"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-business-name">Nome Azienda/Locale</Label>
                  <Input
                    id="edit-business-name"
                    value={editingLead.business_name || ''}
                    onChange={(e) => setEditingLead({...editingLead, business_name: e.target.value})}
                    placeholder="Nome del business/locale"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-phone">Telefono</Label>
                  <Input
                    id="edit-phone"
                    value={editingLead.phone || ''}
                    onChange={(e) => setEditingLead({...editingLead, phone: e.target.value})}
                    placeholder="Numero di telefono"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editingLead.email || ''}
                    onChange={(e) => setEditingLead({...editingLead, email: e.target.value})}
                    placeholder="Indirizzo email"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-website">Sito Web</Label>
                  <Input
                    id="edit-website"
                    value={editingLead.website || ''}
                    onChange={(e) => setEditingLead({...editingLead, website: e.target.value})}
                    placeholder="URL del sito web"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="edit-address">Indirizzo</Label>
                  <Input
                    id="edit-address"
                    value={editingLead.address || ''}
                    onChange={(e) => setEditingLead({...editingLead, address: e.target.value})}
                    placeholder="Indirizzo completo"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-category">Categoria</Label>
                  <Input
                    id="edit-category"
                    value={editingLead.category || ''}
                    onChange={(e) => setEditingLead({...editingLead, category: e.target.value})}
                    placeholder="Categoria di business"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-instagram">Instagram</Label>
                  <Input
                    id="edit-instagram"
                    value={editingLead.instagram || ''}
                    onChange={(e) => setEditingLead({...editingLead, instagram: e.target.value})}
                    placeholder="Profilo Instagram"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-marketing">Marketing</Label>
                  <Input
                    id="edit-marketing"
                    value={(editingLead as any).marketing || ''}
                    onChange={(e) => setEditingLead({...editingLead, marketing: e.target.value} as any)}
                    placeholder="Tipo marketing (Facebook, Google, ecc.)"
                  />
                </div>
                <div className="col-span-2">
                  <Label className="text-base font-medium text-gray-700 mb-3 block">Risposte Questionario Facebook</Label>
                </div>

                {/* Dynamic questionnaire fields from JSON */}
                {(() => {
                  const questionnaireData = (editingLead as any).questionnaire_data || {};
                  const hasData = Object.keys(questionnaireData).length > 0;

                  if (!hasData) {
                    return (
                      <div className="col-span-2 text-sm text-gray-500 italic">
                        Nessun dato questionario disponibile per questo lead
                      </div>
                    );
                  }

                  return Object.entries(questionnaireData)
                    .filter(([key]) => !['facebookId', 'googleSheetTimestamp'].includes(key))
                    .map(([key, value]) => {
                      const label = key.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());

                      return (
                        <div key={key} className="col-span-1">
                          <Label htmlFor={`edit-${key}`}>{label}</Label>
                          <Input
                            id={`edit-${key}`}
                            value={String(value)}
                            onChange={(e) => {
                              const updatedData = { ...questionnaireData, [key]: e.target.value };
                              setEditingLead({
                                ...editingLead, 
                                questionnaire_data: updatedData
                              } as any);
                            }}
                            placeholder={`es. ${key.replace(/_/g, ' ')}`}
                          />
                        </div>
                      );
                    });
                })()}
                <div className="col-span-2">
                  <Label htmlFor="edit-review">Note</Label>
                  <Textarea
                    id="edit-review"
                    value={editingLead.review || ''}
                    onChange={(e) => setEditingLead({...editingLead, review: e.target.value})}
                    placeholder="Note aggiuntive sul lead"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200 flex-shrink-0 bg-white">
                <Button variant="outline" onClick={() => setEditingLead(null)}>
                  Annulla
                </Button>
                <Button 
                  onClick={handleSaveLead}
                  disabled={updateLeadMutation.isPending || !editingLead.name.trim()}
                >
                  {updateLeadMutation.isPending ? "Salvataggio..." : "Salva Modifiche"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
          <Dialog open={!!showDeleteConfirm} onOpenChange={() => setShowDeleteConfirm(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Conferma Eliminazione</DialogTitle>
                <DialogDescription>
                  Sei sicuro di voler eliminare questo lead? Questa azione non può essere annullata e eliminerà anche tutte le attività associate.
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowDeleteConfirm(null)}>
                  Annulla
                </Button>
                <Button 
                  variant="destructive"
                  onClick={() => handleDeleteLead(showDeleteConfirm)}
                  disabled={deleteLeadMutation.isPending}
                >
                  {deleteLeadMutation.isPending ? "Eliminazione..." : "Elimina"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Create New Lead Dialog */}
        {showCreateLeadDialog && (
          <Dialog open={showCreateLeadDialog} onOpenChange={setShowCreateLeadDialog}>
            <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>Crea Nuovo Lead</DialogTitle>
                <DialogDescription>
                  Inserisci le informazioni del nuovo lead.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4 overflow-y-auto flex-1">

                {/* Informazioni Base */}
                <div className="col-span-2">
                  <Label className="text-base font-medium text-gray-700 mb-3 block">Informazioni Base</Label>
                </div>

                <div>
                  <Label htmlFor="new-name">Nome Persona *</Label>
                  <Input
                    id="new-name"
                    value={newLead.name}
                    onChange={(e) => setNewLead({...newLead, name: e.target.value})}
                    placeholder="Nome della persona"
                    autoFocus
                  />
                </div>
                <div>
                  <Label htmlFor="new-business-name">Nome Azienda/Locale</Label>
                  <Input
                    id="new-business-name"
                    value={newLead.business_name || ''}
                    onChange={(e) => setNewLead({...newLead, business_name: e.target.value})}
                    placeholder="Nome del business/locale"
                  />
                </div>

                {/* Contatti */}
                <div className="col-span-2 mt-4">
                  <Label className="text-base font-medium text-gray-700 mb-3 block">Contatti</Label>
                </div>

                <div>
                  <Label htmlFor="new-phone">Telefono</Label>
                  <Input
                    id="new-phone"
                    value={newLead.phone || ''}
                    onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                    placeholder="Numero di telefono"
                  />
                </div>
                <div>
                  <Label htmlFor="new-email">Email</Label>
                  <Input
                    id="new-email"
                    type="email"
                    value={newLead.email || ''}
                    onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                    placeholder="Indirizzo email"
                  />
                </div>
                <div>
                  <Label htmlFor="new-website">Sito Web</Label>
                  <Input
                    id="new-website"
                    value={newLead.website || ''}
                    onChange={(e) => setNewLead({...newLead, website: e.target.value})}
                    placeholder="URL del sito web"
                  />
                </div>
                <div>
                  <Label htmlFor="new-address">Indirizzo</Label>
                  <Input
                    id="new-address"
                    value={newLead.address || ''}
                    onChange={(e) => setNewLead({...newLead, address: e.target.value})}
                    placeholder="Indirizzo completo"
                  />
                </div>

                {/* Social Media */}
                <div className="col-span-2 mt-4">
                  <Label className="text-base font-medium text-gray-700 mb-3 block">Social Media</Label>
                </div>

                <div>
                  <Label htmlFor="new-instagram">Instagram</Label>
                  <Input
                    id="new-instagram"
                    value={newLead.instagram || ''}
                    onChange={(e) => setNewLead({...newLead, instagram: e.target.value})}
                    placeholder="Profilo Instagram"
                  />
                </div>
                <div>
                  <Label htmlFor="new-facebook">Facebook</Label>
                  <Input
                    id="new-facebook"
                    value={newLead.facebook || ''}
                    onChange={(e) => setNewLead({...newLead, facebook: e.target.value})}
                    placeholder="Profilo Facebook"
                  />
                </div>

                {/* Business Info */}
                <div className="col-span-2 mt-4">
                  <Label className="text-base font-medium text-gray-700 mb-3 block">Informazioni Business</Label>
                </div>

                <div>
                  <Label htmlFor="new-category">Categoria</Label>
                  <Input
                    id="new-category"
                    value={newLead.category || ''}
                    onChange={(e) => setNewLead({...newLead, category: e.target.value})}
                    placeholder="Categoria di business"
                  />
                </div>
                <div>
                  <Label htmlFor="new-marketing">Marketing</Label>
                  <Input
                    id="new-marketing"
                    value={newLead.marketing || ''}
                    onChange={(e) => setNewLead({...newLead, marketing: e.target.value})}
                    placeholder="Tipo marketing (Facebook, Google, ecc.)"
                  />
                </div>

                {/* Questionario Info */}
                <div className="col-span-2 mt-4">
                  <Label className="text-base font-medium text-gray-700 mb-3 block">Informazioni Questionario</Label>
                </div>

                <div>
                  <Label htmlFor="new-tipo-locale">Tipo Locale</Label>
                  <Input
                    id="new-tipo-locale"
                    value={newLead.tipo_locale || ''}
                    onChange={(e) => setNewLead({...newLead, tipo_locale: e.target.value})}
                    placeholder="es. Ristorante, Pizzeria, Bar..."
                  />
                </div>
                <div>
                  <Label htmlFor="new-ruolo">Ruolo</Label>
                  <Input
                    id="new-ruolo"
                    value={newLead.ruolo || ''}
                    onChange={(e) => setNewLead({...newLead, ruolo: e.target.value})}
                    placeholder="es. Proprietario, Manager, Chef..."
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="new-cosa-migliorare">Cosa Migliorare</Label>
                  <Textarea
                    id="new-cosa-migliorare"
                    value={newLead.cosa_migliorare || ''}
                    onChange={(e) => setNewLead({...newLead, cosa_migliorare: e.target.value})}
                    placeholder="Cosa vorrebbero migliorare nel loro business..."
                    rows={2}
                  />
                </div>

                {/* Notes */}
                <div className="col-span-2 mt-4">
                  <Label htmlFor="new-review">Note</Label>
                  <Textarea
                    id="new-review"
                    value={newLead.review || ''}
                    onChange={(e) => setNewLead({...newLead, review: e.target.value})}
                    placeholder="Note aggiuntive sul lead..."
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200 flex-shrink-0 bg-white">
                <Button variant="outline" onClick={() => setShowCreateLeadDialog(false)}>
                  Annulla
                </Button>
                <Button 
                  onClick={handleCreateLead}
                  disabled={createLeadMutation.isPending || !newLead.name}
                >
                  {createLeadMutation.isPending ? "Creazione..." : "Crea Lead"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
        </div>

        {/* Global Dialogs - Always Available */}
        {/* Import CSV Dialog */}
        <ImportCSVDialog
          open={showImportDialog}
          onOpenChange={setShowImportDialog}
        />

        {/* View Editor Dialog */}
        <Dialog open={showViewEditor} onOpenChange={(open) => {
          setShowViewEditor(open);
          if (!open) {
            handleCloseViewEditor();
          }
        }}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingViewId ? "Modifica Vista Personalizzata" : "Crea Nuova Vista Personalizzata"}
              </DialogTitle>
            </DialogHeader>
            {showViewEditor && (
              <SmartViewEditor
                viewId={editingViewId || undefined}
                onSave={() => {
                  handleCloseViewEditor();
                  // Refresh the custom views
                  queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
                  toast({
                    title: "Vista salvata",
                    description: "La vista personalizzata è stata salvata con successo."
                  });
                }}
                onCancel={handleCloseViewEditor}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Marketing Campaigns Dialog */}
        <Dialog open={showMarketingCampaignsDialog} onOpenChange={setShowMarketingCampaignsDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent flex items-center">
                <TrendingUp className="w-6 h-6 mr-3 text-pink-600" />
                Gestione Campagne Marketing - Come Funziona
              </DialogTitle>
              <DialogDescription className="text-base text-gray-600 mt-3">
                Scopri come il sistema di import automatico delle campagne marketing integrerà i tuoi lead dal marketing digitale
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-8 py-6">
              {/* Introduzione */}
              <div className="bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-pink-800 mb-4 flex items-center">
                  🎯 Panoramica Generale
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  Il sistema di <strong>Campagne Marketing</strong> ti permette di importare automaticamente i lead 
                  dalle tue campagne Facebook, Google Ads, e altri canali digitali direttamente nel CRM. 
                  Tutti i questionari compilati dai potenziali clienti vengono sincronizzati in tempo reale 
                  per una gestione centralizzata e efficiente.
                </p>
              </div>

              {/* Come Funziona Attualmente */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
                  ⚙️ Funzionamento Attuale (Automatico)
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-sm mt-1">
                      ✓
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">Import Automatico Attivo</h4>
                      <p className="text-gray-600 text-sm">
                        Il sistema controlla ogni 5 minuti nuovi lead dalle campagne marketing e li importa automaticamente nel CRM
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-sm mt-1">
                      ✓
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">Questionari Integrati</h4>
                      <p className="text-gray-600 text-sm">
                        Tutte le risposte ai questionari Facebook/Google vengono salvate e visualizzate nella sezione "Questionario FB" di ogni lead
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-sm mt-1">
                      ✓
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">Multi-Utente</h4>
                      <p className="text-gray-600 text-sm">
                        Attualmente i lead vengono assegnati all'utente admin (ID: 1), ma il sistema supporta già l'assegnazione per utente specifico
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Funzionalità Future */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-purple-800 mb-4 flex items-center">
                  🚀 Funzionalità in Sviluppo
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center text-white text-xs font-bold mt-1">
                        1
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">Dashboard Campagne</h4>
                        <p className="text-gray-600 text-sm">Interface dedicata per monitorare le performance di ogni campagna marketing</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center text-white text-xs font-bold mt-1">
                        2
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">Assegnazione Utenti</h4>
                        <p className="text-gray-600 text-sm">Possibilità di assegnare automaticamente i lead a specific sales rep in base alla campagna</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center text-white text-xs font-bold mt-1">
                        3
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">ROI Tracking</h4>
                        <p className="text-gray-600 text-sm">Calcolo automatico del ROI per ogni campagna basato sui lead convertiti</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center text-white text-xs font-bold mt-1">
                        4
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">Filtri Avanzati</h4>
                        <p className="text-gray-600 text-sm">Creazione di viste personalizzate basate su source della campagna</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center text-white text-xs font-bold mt-1">
                        5
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">Automazioni</h4>
                        <p className="text-gray-600 text-sm">Trigger automatici per azioni basate sul tipo di campagna (es. invio email, assegnazione priorità)</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center text-white text-xs font-bold mt-1">
                        6
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">Report Avanzati</h4>
                        <p className="text-gray-600 text-sm">Analytics dettagliati con grafici di conversione per campagna</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Esempio Pratico */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                  💡 Esempio Pratico
                </h3>
                <div className="bg-white border border-green-200 rounded p-4">
                  <h4 className="font-medium text-gray-800 mb-3">Scenario: Campagna Facebook "Ristoranti Estate 2024"</h4>
                  <div className="space-y-2 text-sm text-gray-700">
                    <p><strong>1.</strong> Un potenziale cliente compila il questionario Facebook della tua campagna</p>
                    <p><strong>2.</strong> Il sistema importa automaticamente il lead nel CRM con tag "Facebook" nella sezione Marketing</p>
                    <p><strong>3.</strong> Tutte le risposte del questionario vengono salvate nella sezione "Questionario FB"</p>
                    <p><strong>4.</strong> Il lead viene assegnato automaticamente al sales rep configurato per quella campagna</p>
                    <p><strong>5.</strong> Si possono creare viste personalizzate per filtrare solo i lead di quella campagna</p>
                    <p><strong>6.</strong> Dashboard dedicata mostra performance, tassi di conversione e ROI della campagna</p>
                  </div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg p-6 text-center">
                <h3 className="text-lg font-semibold text-indigo-800 mb-3">🎉 Pronto per il Lancio</h3>
                <p className="text-gray-700 mb-4">
                  Il sistema di import automatico è già attivo e funzionante. Le funzionalità avanzate di gestione campagne 
                  saranno disponibili nel prossimo aggiornamento per rendere ancora più potente la tua gestione del marketing digitale.
                </p>
                <div className="bg-white border border-indigo-200 rounded p-3 text-sm text-left">
                  <strong className="text-indigo-800">Pro Tip:</strong> Utilizza già ora il campo "Marketing" nei filtri per 
                  creare viste personalizzate basate sul tipo di campagna dei tuoi lead!
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-200">
              <Button 
                onClick={() => setShowMarketingCampaignsDialog(false)}
                className="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white"
              >
                Perfetto, ho capito!
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Integrated View Editor Dialog */}
        <Dialog open={showIntegratedViewEditor} onOpenChange={setShowIntegratedViewEditor}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {integratedViewMode === 'edit' ? "Modifica Vista" : "Crea Nuova Vista"}
              </DialogTitle>
              <DialogDescription>
                {integratedViewMode === 'edit' 
                  ? "Modifica i filtri e le impostazioni della vista esistente" 
                  : "Crea una nuova vista personalizzata con filtri avanzati e anteprima in tempo reale"
                }
              </DialogDescription>
            </DialogHeader>

            {showIntegratedViewEditor && (
              <SmartViewEditor
                viewId={integratedEditingView?.id || undefined}
                editingView={integratedEditingView}
                mode={integratedViewMode}
                onSave={() => {
                  setShowIntegratedViewEditor(false);
                  // Refresh the custom views
                  queryClient.invalidateQueries({ queryKey: ["/api/custom-views"] });
                  toast({
                    title: integratedViewMode === 'edit' ? "Vista aggiornata" : "Vista creata",
                    description: integratedViewMode === 'edit' 
                      ? "La vista è stata aggiornata con successo."
                      : "La nuova vista è stata creata e applicata ai lead."
                  });
                }}
                onCancel={() => setShowIntegratedViewEditor(false)}
              />
            )}
          </DialogContent>
        </Dialog>
      </>
    );
  }

  // Always show the lead even if notes are loading in detail view
  if (!selectedLead) return null;

  // Use the selected lead data
  const lead = leadWithNotes || selectedLead;
  const baseNotes = lead?.notes || [];

  // Transform active reminders to look like timeline items
  const reminderItems = leadReminders
    .filter(reminder => reminder.status === 'active')
    .map(reminder => ({
      id: `reminder-${reminder.id}`,
      type: 'reminder',
      content: `🔔 ${reminder.title || 'Reminder'}${reminder.description ? '\n' + reminder.description : ''}`,
      created_at: reminder.reminder_date, // Use reminder date for timeline ordering
      priority: reminder.priority,
      reminder_type: reminder.reminder_type,
      reminder_time: reminder.reminder_time,
      reminder_id: reminder.id,
      // Mark as special to distinguish from regular notes
      isReminder: true
    }));

  // Combine notes with active reminders
  const notes = [...baseNotes, ...reminderItems];

  // Dummy leadCounts for the widget - replace with actual data fetching if needed
  const leadCounts = { total: leads?.length || 0, opportunities: notes.filter(note => note.type === 'opportunity').length };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      {/* CRM Sidebar */}
      <CRMSidebar
        isCollapsed={crmSidebarCollapsed}
        onToggle={() => setCrmSidebarCollapsed(!crmSidebarCollapsed)}
        onViewSelect={handleViewChange}
        currentViewId={selectedView}
        onBackToMain={() => {
          // Handle back to main navigation
          window.location.href = '/dashboard';
        }}
        onEditView={handleEditViewIntegrated}
        onCreateView={handleCreateNewViewIntegrated}
        isLoadingView={isLoadingView}
        loadingViewId={loadingViewId}
      />

      {/* Main Content */}
      <div className={cn(
        "flex-1 flex flex-col transition-all duration-300 overflow-y-auto",
        crmSidebarCollapsed ? "ml-0" : "ml-80"
      )}>
        <div className="space-y-6 px-6 pb-24">

      {/* Unified Lead Header */}
      <div className="relative bg-gradient-to-r from-blue-50/90 via-indigo-50/90 to-purple-50/90 border-b border-gradient-to-r from-blue-200/40 via-indigo-200/40 to-purple-200/40 p-4 shadow-2xl backdrop-blur-xl overflow-hidden">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-20" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23312e81' fill-opacity='0.03'%3E%3Cpolygon points='20,0 40,20 20,40 0,20'/%3E%3C/g%3E%3C/svg%3E")`, animation: 'pulse 4s infinite'}}></div>
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400/10 to-purple-500/10 rounded-full blur-xl animate-bounce" style={{animationDuration: '3s'}}></div>

        {/* Top Row - Lead Info and Back Button */}
        <div className="relative z-10 flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={handleBackToList}
              className="group flex items-center flex-shrink-0 bg-white/80 backdrop-blur-sm border-slate-300/60 hover:bg-white/90 hover:border-blue-400/60 transition-all duration-300 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 hover:scale-105"
            >
              <ChevronLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
              <span className="font-medium">Torna alla Lista</span>
            </Button>
            <div className="w-px h-6 bg-gradient-to-b from-transparent via-slate-400/50 to-transparent"></div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700 flex items-center justify-center shadow-lg transform hover:rotate-3 transition-all duration-300">
                <span className="text-white font-bold text-base">{lead.name.charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                  {lead.name}
                </h1>
                <p className="text-xs text-slate-600/80 font-medium">Lead Management</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row - Controls */}
        <div className="flex items-center justify-between gap-4">
          {/* Left - CRM Title and Navigation */}
          <div className="flex items-center space-x-4">
            <div className="relative z-10 flex items-center space-x-2">
              <div className="relative group">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700 flex items-center justify-center shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-12">
                  <Target className="w-4 h-4 text-white transition-transform duration-300 group-hover:scale-110" />
                </div>
                <div className="absolute inset-0 w-8 h-8 rounded-xl bg-gradient-to-br from-blue-400/50 to-purple-600/50 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <h2 className="text-base font-bold bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 bg-clip-text text-transparent">
                CRM Gestione Lead
              </h2>
            </div>

            {/* Lead Navigation */}
            <div className="flex items-center bg-white/95 backdrop-blur-md rounded-xl px-3 py-1.5 border border-blue-200/60 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
              <Button
                variant="ghost"
                onClick={prevLead}
                disabled={currentLeadIndex === 0}
                size="sm"
                className="h-7 w-7 p-0 rounded-lg hover:bg-gradient-to-r hover:from-blue-100/80 hover:to-indigo-100/80 transition-all duration-300 disabled:opacity-50 transform hover:scale-110 active:scale-95"
              >
                <ChevronLeft className="w-3 h-3 text-blue-600" />
              </Button>

              <span className="text-xs font-semibold text-gray-700 mx-3">
                {currentLeadIndex + 1} di {leads?.length || 0}
              </span>

              <Button
                variant="ghost"
                onClick={nextLead}
                disabled={currentLeadIndex === leads.length - 1}
                size="sm"
                className="h-7 w-7 p-0 rounded-lg hover:bg-gradient-to-r hover:from-blue-100/80 hover:to-indigo-100/80 transition-all duration-300 disabled:opacity-50 transform hover:scale-110 active:scale-95"
              >
                <ChevronRight className="w-3 h-3 text-blue-600" />
              </Button>
            </div>
          </div>

          {/* Center - Search Bar */}
          <div className="relative flex-1 max-w-xl z-10">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10">
              <Search className="w-4 h-4 text-gray-400" />
            </div>
            <Input
              ref={searchInputRef}
              type="text"
              placeholder="Cerca lead..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onFocus={() => {
                if (suggestions.length > 0 && searchTerm.length >= 2) {
                  setShowSuggestions(true);
                }
              }}
              onBlur={() => {
                setTimeout(() => {
                  setShowSuggestions(false);
                  setSelectedSuggestionIndex(-1);
                }, 200);
              }}
              className="pl-10 pr-20 py-2 text-sm bg-white/95 backdrop-blur-md border-blue-200/60 shadow-xl rounded-xl focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/60 transition-all duration-300 placeholder:text-gray-400 hover:shadow-2xl transform focus:scale-[1.02]"
            />
            {/* Search Actions */}
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
              <Button
                onClick={performSearch}
                disabled={isSearching}
                size="sm"
                className="h-6 px-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-xl rounded-lg text-xs transform hover:scale-105 active:scale-95 transition-all duration-300"
              >
                {isSearching ? (
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Cerca"
                )}
              </Button>

              {(searchTerm || showSearchResults) && (
                <Button
                  onClick={clearSearch}
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 hover:bg-red-50/80 rounded transition-all duration-200"
                >
                  <X className="w-3 h-3" />
                </Button>
              )}
            </div>

            {/* Dropdown suggerimenti */}
            {showSuggestions && suggestions.length > 0 && searchTerm.length >= 2 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-xl z-[9999] mt-1 max-h-48 overflow-y-auto">
                <div className="p-2 border-b border-gray-100 bg-gray-50">
                  <span className="text-xs font-medium text-gray-600">
                    {suggestions.length} risultati trovati
                  </span>
                </div>
                {suggestions.map((lead, index) => (
                  <div
                    key={lead.id}
                    className={`p-2 cursor-pointer hover:bg-blue-50 transition-colors ${
                      index === selectedSuggestionIndex ? 'bg-blue-50 border-l-3 border-blue-500' : ''
                    } ${index < suggestions.length - 1 ? 'border-b border-gray-100' : ''}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectSuggestion(lead);
                    }}
                    onMouseEnter={() => setSelectedSuggestionIndex(index)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate text-sm">
                          {lead.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {lead.phone && <span>{lead.phone}</span>}
                          {lead.phone && lead.email && <span> • </span>}
                          {lead.email && <span>{lead.email}</span>}
                        </div>
                      </div>
                      <ChevronRight className="w-3 h-3 text-blue-600 ml-2" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right - Controls */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            {/* Data di lavoro compatta */}
            <div className="bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1.5 border border-blue-200/50 shadow-md">
              <div className="flex items-center space-x-2">
                <Calendar className="w-3 h-3 text-blue-600" />
                <Input
                  type="date"
                  value={workingDate}
                  onChange={(e) => setWorkingDate(e.target.value)}
                  className="w-28 h-5 text-xs border-0 bg-transparent p-0 focus:ring-0 font-medium"
                />
              </div>
            </div>

            {/* Report Toggle compatto */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDailyReport(!showDailyReport)}
              className="h-8 px-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100/60 rounded-lg transition-all bg-white/90 border border-blue-200/50 shadow-md"
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              <span className="text-xs font-medium">Report</span>
              {showDailyReport ? (
                <ChevronUp className="w-3 h-3 ml-1" />
              ) : (
                <ChevronDown className="w-3 h-3 ml-1" />
              )}
            </Button>

            {/* Import CSV Button */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button 
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={importMutation.isPending}
              className="h-8 px-2 bg-white/90 border-blue-200/50 hover:bg-blue-50/80 shadow-md text-xs"
            >
              <Upload className="w-3 h-3 mr-1" />
              CSV
            </Button>
          </div>
        </div>

        {/* Status Bar compatto */}
        {(showSearchResults || selectedView !== null) && (
          <div className="mt-2 pt-2 border-t border-blue-200/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {showSearchResults && (
                  <div className="flex items-center space-x-1 bg-blue-100/80 text-blue-800 px-2 py-1 rounded-full text-xs border border-blue-200/50">
                    <Search className="w-3 h-3" />
                    <span>"{searchTerm}"</span>
                    <Button
                      onClick={clearSearch}
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 text-blue-700 hover:text-blue-900"
                    >
                      <X className="w-2 h-2" />
                    </Button>
                  </div>
                )}

                {selectedView !== null && selectedView !== 'all' && (
                  <div className="flex items-center space-x-1 bg-green-100/80 text-green-800 px-2 py-1 rounded-full text-xs border border-green-200/50">
                    <Filter className="w-3 h-3" />
                    <span>{customViews.find((v: any) => v.id === selectedView)?.name || 'Vista'}</span>
                    <Button
                      onClick={() => handleViewChange(null)}
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 text-green-700 hover:text-green-900"
                    >
                      <X className="w-2 h-2" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="text-xs text-gray-600 bg-white/80 px-2 py-1 rounded-full border border-gray-200/50">
                {leads?.length || 0} lead
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Daily Report with Expansion */}
      {showDailyReport && (
        <Card className="bg-gradient-to-br from-blue-50/80 via-indigo-50/60 to-purple-50/80 border-blue-200/60 shadow-xl backdrop-blur-md rounded-xl overflow-hidden">
          <CardHeader className="pb-3 border-b border-blue-200/30">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 bg-clip-text text-transparent">
                Report Giornaliero - {new Date(workingDate).toLocaleDateString('it-IT', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReportExpanded(!reportExpanded)}
                className="text-blue-600 hover:text-blue-800 hover:bg-blue-100/60 rounded-lg transition-all duration-200"
              >
                {reportExpanded ? (
                  <>
                    <Minimize className="w-4 h-4 mr-2" />
                    Comprimi
                  </>
                ) : (
                  <>
                    <Expand className="w-4 h-4 mr-2" />
                    Dettagli
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            {metricsLoading ? (
              <div className="text-center py-6">
                <div className="animate-spin w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-gray-600 text-sm">Calcolo metriche...</p>
              </div>
            ) : reportExpanded ? (
              /* Detailed Report View */
              <div className="space-y-6">
                {/* Performance Overview */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-600 font-medium">Tasso Risposta</p>
                    <p className="text-2xl font-bold text-blue-800">
                      {dailyMetrics?.chiamate_effettuate > 0 
                        ? ((dailyMetrics?.risposte_ottenute / dailyMetrics?.chiamate_effettuate) * 100).toFixed(1)
                        : 0}%
                    </p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-green-600 font-medium">Show Rate App.</p>
                    <p className="text-2xl font-bold text-green-800">
                      {dailyMetrics?.appuntamenti_previsti_oggi > 0 
                        ? ((dailyMetrics?.appuntamenti_completati / dailyMetrics?.appuntamenti_previsti_oggi) * 100).toFixed(1)
                        : 0}%
                    </p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <p className="text-sm text-purple-600 font-medium">Show Rate Demo</p>
                    <p className="text-2xl font-bold text-purple-800">
                      {dailyMetrics?.demo_previste_oggi > 0 
                        ? ((dailyMetrics?.demo_completate / dailyMetrics?.demo_previste_oggi) * 100).toFixed(1)
                        : 0}%
                    </p>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <p className="text-sm text-orange-600 font-medium">Tasso Chiusura</p>
                    <p className="text-2xl font-bold text-orange-800">
                      {dailyMetrics?.demo_completate > 0 
                        ? ((dailyMetrics?.chiusure_effettuate / dailyMetrics?.demo_completate) * 100).toFixed(1)
                        : 0}%
                    </p>
                  </div>
                </div>

                {/* Detailed Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Chiamate */}
                  <div className="bg-white/80 p-4 rounded-lg border border-blue-200/50 shadow-sm">
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2 text-blue-800">
                      📞 Attività Chiamate
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Chiamate Effettuate:</span>
                        <span className="font-semibold text-blue-700">{dailyMetrics?.chiamate_effettuate || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Risposte Ottenute:</span>
                        <span className="font-semibold text-green-700">{dailyMetrics?.risposte_ottenute || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Lead Contattati:</span>
                        <span className="font-semibold text-purple-700">{dailyMetrics?.lead_contattati || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Minuti in Chiamata:</span>
                        <span className="font-semibold text-orange-700">{dailyMetrics?.minuti_in_chiamata || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Appuntamenti */}
                  <div className="bg-white/80 p-4 rounded-lg border border-green-200/50 shadow-sm">
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2 text-green-800">
                      📅 Gestione Appuntamenti
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Fissati Oggi:</span>
                        <span className="font-semibold text-green-700">{dailyMetrics?.appuntamenti_fissati_oggi || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Previsti Oggi:</span>
                        <span className="font-semibold text-blue-700">{dailyMetrics?.appuntamenti_previsti_oggi || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Completati:</span>
                        <span className="font-semibold text-green-700">{dailyMetrics?.appuntamenti_completati || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Riprogrammati:</span>
                        <span className="font-semibold text-yellow-700">{dailyMetrics?.appuntamenti_riprogrammati || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Demo e Chiusure */}
                  <div className="bg-white/80 p-4 rounded-lg border border-purple-200/50 shadow-sm">
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-2 text-purple-800">
                      🎯 Demo e Chiusure
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Demo Fissate:</span>
                        <span className="font-semibold text-purple-700">{dailyMetrics?.demo_fissate_oggi || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Demo Previste:</span>
                        <span className="font-semibold text-blue-700">{dailyMetrics?.demo_previste_oggi || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Demo Completate:</span>
                        <span className="font-semibold text-green-700">{dailyMetrics?.demo_completate || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Chiusure:</span>
                        <span className="font-semibold text-emerald-700">{dailyMetrics?.chiusure_effettuate || 0}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-sm font-medium text-gray-700">Valore Totale:</span>
                        <span className="font-bold text-teal-700">
                          €{dailyMetrics?.valore_totale_chiusure?.toLocaleString('it-IT') || '0'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Compact Report View */
              <div className="grid grid-cols-7 gap-3">
                <div className="group bg-gradient-to-br from-blue-500/15 to-blue-600/25 rounded-xl p-3 border border-blue-200/60 shadow-lg backdrop-blur-sm hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
                  <div className="text-xs font-semibold text-blue-700 mb-2 flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-lg bg-blue-500 flex items-center justify-center shadow-md">
                      <Phone className="w-2.5 h-2.5 text-white" />
                    </div>
                    <span>Chiamate</span>
                  </div>
                  <div className="text-lg font-bold text-blue-700 group-hover:text-blue-800 transition-colors">
                    {dailyMetrics?.chiamate_effettuate || 0}
                  </div>
                </div>

                <div className="group bg-gradient-to-br from-green-500/15 to-green-600/25 rounded-xl p-3 border border-green-200/60 shadow-lg backdrop-blur-sm hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
                  <div className="text-xs font-semibold text-green-700 mb-2 flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-lg bg-green-500 flex items-center justify-center shadow-md">
                      <CheckCircle className="w-2.5 h-2.5 text-white" />
                    </div>
                    <span>Risposte</span>
                  </div>
                  <div className="text-lg font-bold text-green-700 group-hover:text-green-800 transition-colors">
                    {dailyMetrics?.risposte_ottenute || 0}
                  </div>
                </div>

                <div className="group bg-gradient-to-br from-purple-500/15 to-purple-600/25 rounded-xl p-3 border border-purple-200/60 shadow-lg backdrop-blur-sm hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
                  <div className="text-xs font-semibold text-purple-700 mb-2 flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-lg bg-purple-500 flex items-center justify-center shadow-md">
                      <Users className="w-2.5 h-2.5 text-white" />
                    </div>
                    <span>Lead</span>
                  </div>
                  <div className="text-lg font-bold text-purple-700 group-hover:text-purple-800 transition-colors">
                    {dailyMetrics?.lead_contattati || 0}
                  </div>
                </div>

                <div className="group bg-gradient-to-br from-orange-500/15 to-orange-600/25 rounded-xl p-3 border border-orange-200/60 shadow-lg backdrop-blur-sm hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
                  <div className="text-xs font-semibold text-orange-700 mb-2 flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-lg bg-orange-500 flex items-center justify-center shadow-md">
                      <Calendar className="w-2.5 h-2.5 text-white" />
                    </div>
                    <span>Appunt.</span>
                  </div>
                  <div className="text-lg font-bold text-orange-700 group-hover:text-orange-800 transition-colors">
                    {dailyMetrics?.appuntamenti_fissati_oggi || 0}
                  </div>
                </div>

                <div className="group bg-gradient-to-br from-amber-500/15 to-yellow-600/25 rounded-xl p-3 border border-yellow-200/60 shadow-lg backdrop-blur-sm hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
                  <div className="text-xs font-semibold text-yellow-700 mb-2 flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-lg bg-yellow-500 flex items-center justify-center shadow-md">
                      <PlayCircle className="w-2.5 h-2.5 text-white" />
                    </div>
                    <span>Demo</span>
                  </div>
                  <div className="text-lg font-bold text-yellow-700 group-hover:text-yellow-800 transition-colors">
                    {dailyMetrics?.demo_fissate_oggi || 0}
                  </div>
                </div>

                <div className="group bg-gradient-to-br from-emerald-500/15 to-green-600/25 rounded-xl p-3 border border-emerald-200/60 shadow-lg backdrop-blur-sm hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
                  <div className="text-xs font-semibold text-emerald-700 mb-2 flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-lg bg-emerald-500 flex items-center justify-center shadow-md">
                      <Target className="w-2.5 h-2.5 text-white" />
                    </div>
                    <span>Chiusure</span>
                  </div>
                  <div className="text-lg font-bold text-emerald-700 group-hover:text-emerald-800 transition-colors">
                    {dailyMetrics?.chiusure_effettuate || 0}
                  </div>
                </div>

                <div className="group bg-gradient-to-br from-teal-500/15 to-cyan-600/25 rounded-xl p-3 border border-teal-200/60 shadow-lg backdrop-blur-sm hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
                  <div className="text-xs font-semibold text-teal-700 mb-2 flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-lg bg-teal-500 flex items-center justify-center shadow-md">
                      <TrendingUp className="w-2.5 h-2.5 text-white" />
                    </div>
                    <span>€ Tot.</span>
                  </div>
                  <div className="text-base font-bold text-teal-700 group-hover:text-teal-800 transition-colors">
                    {dailyMetrics?.valore_totale_chiusure?.toLocaleString('it-IT', { 
                      minimumFractionDigits: 0, 
                      maximumFractionDigits: 0 
                    }) || '0'}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}





      <div className="flex gap-4">
        {/* Ultra-Compact Lead Info */}
        <Card className="relative w-72 flex-shrink-0 bg-gradient-to-br from-white/95 via-slate-50/90 to-blue-50/80 backdrop-blur-xl border border-slate-200/60 shadow-2xl rounded-2xl h-fit overflow-hidden group hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-1">
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400/10 to-indigo-500/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-purple-400/10 to-pink-500/10 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <CardHeader className="relative z-10 pb-2 border-b border-slate-100/50 p-3 bg-gradient-to-r from-slate-50/90 via-blue-50/60 to-indigo-50/50 rounded-t-2xl backdrop-blur-sm">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                {editingLead && editingLead.id === lead.id ? (
                  <div className="space-y-1">
                    <Input
                      value={editingLead.name}
                      onChange={(e) => setEditingLead({...editingLead, name: e.target.value})}
                      className="font-medium text-sm h-6"
                      placeholder="Nome della persona"
                    />
                    <Input
                      value={editingLead.business_name || ''}
                      onChange={(e) => setEditingLead({...editingLead, business_name: e.target.value})}
                      className="text-xs h-6"
                      placeholder="Nome del locale/business"
                    />
                    <Textarea
                      value={editingLead.address || ''}
                      onChange={(e) => setEditingLead({...editingLead, address: e.target.value})}
                      className="text-xs resize-none h-8"
                      placeholder="Indirizzo completo"
                      rows={1}
                    />
                  </div>
                ) : (
                  <>
                    <CardTitle className="text-sm font-medium text-gray-900 mb-0 truncate">
                      {lead.name}
                      {lead.business_name && lead.business_name !== lead.name && (
                        <span className="text-xs text-gray-500 font-normal ml-2">
                          • {lead.business_name}
                        </span>
                      )}
                    </CardTitle>
                    {lead.address && (
                      <p className="text-xs text-gray-500 line-clamp-1 mt-0">{lead.address}</p>
                    )}
                  </>
                )}
              </div>
              <div className="flex items-center space-x-1 ml-1">
                {editingLead && editingLead.id === lead.id ? (
                  <div className="flex space-x-1">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-5 w-5 p-0 text-green-600 hover:text-green-700"
                      onClick={handleSaveLead}
                      title="Salva modifiche"
                      disabled={updateLeadMutation.isPending}
                    >
                      <Save className="w-3 h-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-5 w-5 p-0 text-gray-600 hover:text-gray-700"
                      onClick={() => setEditingLead(null)}
                      title="Annulla modifiche"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ) : (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-5 w-5 p-0"
                    onClick={() => handleEditLead(lead)}
                    title="Modifica lead"
                  >
                    <Edit className="w-2 h-2" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs p-2 bg-white">
            {/* Contatti */}
            <div className="space-y-1">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                <Phone className="w-2 h-2 mr-1" />
                CONTATTI
              </h4>

              <div className="space-y-1 pl-2">
                {editingLead && editingLead.id === lead.id ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <Input
                        value={editingLead.phone || ''}
                        onChange={(e) => setEditingLead({...editingLead, phone: e.target.value})}
                        placeholder="Numero di telefono"
                        className="text-sm"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <Input
                        value={editingLead.email || ''}
                        onChange={(e) => setEditingLead({...editingLead, email: e.target.value})}
                        placeholder="Indirizzo email"
                        className="text-sm"
                        type="email"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <Input
                        value={editingLead.website || ''}
                        onChange={(e) => setEditingLead({...editingLead, website: e.target.value})}
                        placeholder="URL del sito web"
                        className="text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    {lead.phone ? (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 min-w-0">
                          <Phone className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <a 
                            href={`tel:${lead.phone}`}
                            className="text-sm text-blue-600 hover:underline truncate"
                          >
                            {lead.phone}
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 text-gray-400">
                        <Phone className="w-3 h-3" />
                        <span className="text-xs">Nessun telefono</span>
                      </div>
                    )}

                    {lead.email ? (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 min-w-0">
                          <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <a 
                            href={`mailto:${lead.email}`}
                            className="text-sm text-blue-600 hover:underline truncate"
                          >
                            {lead.email}
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 text-gray-400">
                        <Mail className="w-3 h-3" />
                        <span className="text-xs">Nessuna email</span>
                      </div>
                    )}

                    {lead.website ? (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 min-w-0">
                          <Globe className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <a 
                            href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline truncate"
                          >
                            {lead.website.replace(/^https?:\/\//, '')}
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 text-gray-400">
                        <Globe className="w-3 h-3" />
                        <span className="text-xs">Nessun sito web</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Categoria e Marketing */}
            <div className="space-y-1 border-t border-gray-100 pt-1">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                <Target className="w-2 h-2 mr-1" />
                BUSINESS
              </h4>
              <div className="space-y-1 pl-2">
                {editingLead && editingLead.id === lead.id ? (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <span className="text-xs text-gray-500">Categoria:</span>
                      <Input
                        value={editingLead.category || ''}
                        onChange={(e) => setEditingLead({...editingLead, category: e.target.value})}
                        placeholder="Categoria di business"
                        className="text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-gray-500">Marketing:</span>
                      <Input
                        value={(editingLead as any).marketing || ''}
                        onChange={(e) => setEditingLead({...editingLead, marketing: e.target.value} as any)}
                        placeholder="Tipo marketing (Facebook, Google, ecc.)"
                        className="text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    {lead.category && (
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">Categoria:</span>
                        <Badge variant="outline" className="text-xs">
                          {lead.category.split(';')[0]}
                        </Badge>
                      </div>
                    )}
                    {(lead as any).marketing && (
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">Marketing:</span>
                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                          {(lead as any).marketing}
                        </Badge>
                      </div>
                    )}
                    {!lead.category && !(lead as any).marketing && (
                      <div className="text-xs text-gray-400">Nessuna informazione business</div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Questionario Facebook */}
            <div className="space-y-1 border-t border-gray-100 pt-1">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                <Facebook className="w-2 h-2 mr-1" />
                QUESTIONARIO FB
              </h4>
              <div className="pl-2">
                {(() => {
                  // Get questionnaire data from JSON field
                  const questionnaireData = (lead as any).questionnaire_data || {};

                  if (editingLead && editingLead.id === lead.id) {
                    // Editing mode
                    const hasData = Object.keys(questionnaireData).length > 0;

                    if (!hasData) {
                      return (
                        <div className="text-xs text-gray-400">Nessuna informazione questionario</div>
                      );
                    }

                    return (
                      <div className="space-y-3">
                        {Object.entries(questionnaireData)
                          .filter(([key]) => !['facebookId', 'googleSheetTimestamp'].includes(key))
                          .map(([key, value]) => {
                            const label = key.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());

                            return (
                              <div key={key} className="space-y-1">
                                <span className="text-xs text-gray-500">{label}:</span>
                                <Input
                                  value={String(value)}
                                  onChange={(e) => {
                                    const updatedData = { ...questionnaireData, [key]: e.target.value };
                                    setEditingLead({
                                      ...editingLead, 
                                      questionnaire_data: updatedData
                                    } as any);
                                  }}
                                  placeholder={`es. ${key.replace(/_/g, ' ')}`}
                                  className="text-sm"
                                />
                              </div>
                            );
                          })}
                      </div>
                    );
                  } else {
                    // Display mode
                    const hasData = Object.keys(questionnaireData).length > 0;

                    if (!hasData) {
                      return (
                        <div className="text-xs text-gray-400">Nessuna informazione questionario</div>
                      );
                    }

                    return (
                      <div className="space-y-2">
                        {Object.entries(questionnaireData)
                          .filter(([key]) => !['facebookId', 'googleSheetTimestamp'].includes(key))
                          .map(([key, value]) => {
                            const label = key.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());

                            return (
                              <div key={key} className="space-y-1">
                                <span className="text-xs text-gray-500 font-medium">{label}:</span>
                                <div className="text-xs text-gray-700 bg-blue-50 px-2 py-1 rounded border border-blue-200">
                                  {String(value)}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    );
                  }
                })()}
              </div>
            </div>

            {/* Social */}
            <div className="space-y-1 border-t border-gray-100 pt-1">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                <Instagram className="w-2 h-2 mr-1" />
                SOCIAL
              </h4>
              <div className="pl-2">
                {editingLead && editingLead.id === lead.id ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Instagram className="w-3 h-3 text-pink-600 flex-shrink-0" />
                      <Input
                        value={editingLead.instagram || ''}
                        onChange={(e) => setEditingLead({...editingLead, instagram: e.target.value})}
                        placeholder="Profilo Instagram"
                        className="text-sm"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Facebook className="w-3 h-3 text-blue-700 flex-shrink-0" />
                      <Input
                        value={editingLead.facebook || ''}
                        onChange={(e) => setEditingLead({...editingLead, facebook: e.target.value})}
                        placeholder="Profilo Facebook"
                        className="text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    {(lead.instagram || lead.facebook) ? (
                      <div className="flex items-center space-x-3">
                        {lead.instagram && (
                          <a 
                            href={lead.instagram.startsWith('http') ? lead.instagram : `https://instagram.com/${lead.instagram}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-2 text-pink-600 hover:text-pink-700 hover:underline"
                          >
                            <Instagram className="w-4 h-4" />
                            <span className="text-xs">Instagram</span>
                          </a>
                        )}
                        {lead.facebook && (
                          <a 
                            href={lead.facebook.startsWith('http') ? lead.facebook : `https://facebook.com/${lead.facebook}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-2 text-blue-700 hover:text-blue-800 hover:underline"
                          >
                            <Facebook className="w-4 h-4" />
                            <span className="text-xs">Facebook</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-gray-400">Nessun social media</div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Opportunità in corso */}
            <div className="space-y-1 border-t border-gray-100 pt-1">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                <Target className="w-2 h-2 mr-1" />
                OPPORTUNITÀ
              </h4>
              <div className="pl-2">
                {(() => {
                  const opportunities = notes?.filter(note => note.type === 'opportunity') || [];
                  const activeOpportunities = opportunities.filter(opp => 
                    opp.opportunity_status && 
                    !['chiusura', 'demo_completata_non_chiusa'].includes(opp.opportunity_status)
                  );

                  if (activeOpportunities.length === 0) {
                    return (
                      <div className="text-xs text-gray-400">
                        Nessuna opportunità attiva
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-green-700 mb-2">
                        {activeOpportunities.length} opportunità {activeOpportunities.length === 1 ? 'attiva' : 'attive'}
                      </div>
                      {activeOpportunities.map((opp) => {
                        const statusConfig = opportunityStatuses.find(s => s.value === opp.opportunity_status);
                        const StatusIcon = statusConfig?.icon || Target;
                        const isEditing = editingOpportunityId === opp.id;

                        return (
                          <div key={opp.id} className="bg-blue-50 border border-blue-200 rounded-lg p-2">
                            <div className="flex items-center space-x-2 mb-1">
                              <StatusIcon className="w-3 h-3 text-blue-600" />
                              <span className="text-xs font-medium text-blue-800">
                                {statusConfig?.label || opp.opportunity_status}
                              </span>
                              {opp.priority && (
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs px-1 py-0 h-4 ${
                                    opp.priority === 'high' ? 'border-red-300 text-red-700' :
                                    opp.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
                                    'border-green-300 text-green-700'
                                  }`}
                                >
                                  {opp.priority === 'high' ? 'Alta' : 
                                   opp.priority === 'medium' ? 'Media' : 'Bassa'}
                                </Badge>
                              )}
                            </div>
                            {opp.scheduled_date && (
                              <div className="flex items-center space-x-1 mb-1">
                                <Calendar className="w-3 h-3 text-gray-500" />
                                <span className="text-xs text-gray-600">
                                  {new Date(opp.scheduled_date).toLocaleDateString('it-IT')}
                                </span>
                              </div>
                            )}
                            <div className="text-xs text-gray-700 line-clamp-2">
                              {opp.content}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Creata: {new Date(opp.created_at).toLocaleDateString('it-IT')}
                            </div>
                          </div>
                        );
                      })}

                      {/* Mostra anche le opportunità completate se ce ne sono */}
                      {opportunities.length > activeOpportunities.length && (
                        <div className="border-t border-gray-200 pt-2 mt-2">
                          <div className="text-xs text-gray-500 mb-1">
                            {opportunities.length - activeOpportunities.length} opportunità completate
                          </div>
                          {opportunities
                            .filter(opp => ['chiusura', 'demo_completata_non_chiusa'].includes(opp.opportunity_status || ''))
                            .slice(0, 2) // Mostra solo le ultime 2
                            .map((opp) => {
                              const statusConfig = opportunityStatuses.find(s => s.value === opp.opportunity_status);
                              const StatusIcon = statusConfig?.icon || CheckCircle;

                              return (
                                <div key={opp.id} className="bg-gray-50 border border-gray-200 rounded p-1 mb-1">
                                  <div className="flex items-center space-x-2">
                                    <StatusIcon className="w-3 h-3 text-gray-600" />
                                    <span className="text-xs text-gray-700">
                                      {statusConfig?.label || opp.opportunity_status}
                                    </span>
                                    <span className="text-xs text-gray-500 ml-auto">
                                      {new Date(opp.created_at).toLocaleDateString('it-IT')}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Note del lead */}
            <div className="space-y-1 border-t border-gray-100 pt-1">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                <FileText className="w-2 h-2 mr-1" />
                NOTE
              </h4>
              <div className="pl-2">
                {editingLead && editingLead.id === lead.id ? (
                  <Textarea
                    value={editingLead.review || ''}
                    onChange={(e) => setEditingLead({...editingLead, review: e.target.value})}
                    placeholder="Note aggiuntive sul lead"
                    className="text-sm resize-none"
                    rows={3}
                  />
                ) : (
                  <>
                    {lead.review ? (
                      <div className="text-xs text-gray-700 bg-yellow-50 px-3 py-2 rounded border-l-3 border-yellow-400">
                        {lead.review}
                      </div>
                    ) : (
                      <div className="text-xs text-gray-400">Nessuna nota</div>
                    )}
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity Management - Close CRM Style */}
        <Card className="w-full bg-white/90 backdrop-blur-md border border-slate-200/50 shadow-xl rounded-xl min-h-[70vh] mb-8">
          <CardHeader className="pb-0 border-b border-slate-100/50 flex-shrink-0 bg-gradient-to-r from-slate-50/80 to-blue-50/50 rounded-t-xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-slate-600 border-slate-300/60 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100/50 hover:border-blue-300/60 hover:text-blue-700 transition-all duration-200 rounded-lg shadow-sm"
                  onClick={handleInlineNoteClick}
                >
                  <FileText className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Note</span>
                </Button>
                <Button variant="outline" size="sm" className="text-slate-600 border-slate-300/60 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-100/50 hover:border-green-300/60 hover:text-green-700 transition-all duration-200 rounded-lg shadow-sm">
                  <Mail className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Email</span>
                </Button>
                <Button variant="outline" size="sm" className="text-slate-600 border-slate-300/60 hover:bg-gradient-to-r hover:from-purple-50 hover:to-purple-100/50 hover:border-purple-300/60 hover:text-purple-700 transition-all duration-200 rounded-lg shadow-sm">
                  <MessageSquare className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">SMS</span>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-slate-600 border-slate-300/60 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100/50 hover:border-orange-300/60 hover:text-orange-700 transition-all duration-200 rounded-lg shadow-sm"
                  onClick={handleInlineCallClick}
                >
                  <Phone className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Call</span>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-slate-600 border-slate-300/60 hover:bg-gradient-to-r hover:from-pink-50 hover:to-pink-100/50 hover:border-pink-300/60 hover:text-pink-700 transition-all duration-200 rounded-lg shadow-sm"
                  onClick={handleDiscoDemoClick}
                >
                  <Users className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden lg:inline">Disco & Demo</span>
                  <span className="lg:hidden hidden sm:inline">Demo</span>
                </Button>
                <Button variant="outline" size="sm" className="text-slate-600 border-slate-300/60 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-indigo-100/50 hover:border-indigo-300/60 hover:text-indigo-700 transition-all duration-200 rounded-lg shadow-sm">
                  <TrendingUp className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Activity</span>
                </Button>
              </div>
              <div className="flex items-center space-x-2">
                <Select defaultValue="all-activities">
                  <SelectTrigger className="w-24 sm:w-32 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>                <SelectContent>
                    <SelectItem value="all-activities">All Activities</SelectItem>
                    <SelectItem value="all-users">All Users</SelectItem>
                    <SelectItem value="all-contacts">All Contacts</SelectItem>
                    <SelectItem value="all-time">All Time</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-hidden">
            <Tabs defaultValue="timeline" className="w-full h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-7 bg-gradient-to-r from-slate-100/80 to-blue-100/50 border-b border-slate-200/50 rounded-none h-auto p-0 flex-shrink-0 backdrop-blur-sm">
                <TabsTrigger value="timeline" className="rounded-none border-b-3 border-transparent data-[state=active]:border-blue-500 data-[state=active]:bg-gradient-to-t data-[state=active]:from-blue-50/80 data-[state=active]:to-transparent py-4 text-slate-600 data-[state=active]:text-slate-900 font-medium transition-all duration-200 hover:bg-slate-50/50">
                  <FileText className="w-4 h-4 mr-2" />
                  Timeline
                </TabsTrigger>
                <TabsTrigger value="notes" className="rounded-none border-b-3 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-gradient-to-t data-[state=active]:from-green-50/80 data-[state=active]:to-transparent py-4 text-slate-600 data-[state=active]:text-slate-900 font-medium transition-all duration-200 hover:bg-slate-50/50">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Note
                </TabsTrigger>
                <TabsTrigger value="calls" className="rounded-none border-b-3 border-transparent data-[state=active]:border-purple-500 data-[state=active]:bg-gradient-to-t data-[state=active]:from-purple-50/80 data-[state=active]:to-transparent py-4 text-slate-600 data-[state=active]:text-slate-900 font-medium transition-all duration-200 hover:bg-slate-50/50">
                  <Phone className="w-4 h-4 mr-2" />
                  Chiamate
                </TabsTrigger>
                <TabsTrigger value="disco-demo" className="rounded-none border-b-3 border-transparent data-[state=active]:border-pink-500 data-[state=active]:bg-gradient-to-t data-[state=active]:from-pink-50/80 data-[state=active]:to-transparent py-4 text-slate-600 data-[state=active]:text-slate-900 font-medium transition-all duration-200 hover:bg-slate-50/50">
                  <Users className="w-4 h-4 mr-2" />
                  Disco & Demo
                </TabsTrigger>
                <TabsTrigger value="reminders" className="rounded-none border-b-3 border-transparent data-[state=active]:border-yellow-500 data-[state=active]:bg-gradient-to-t data-[state=active]:from-yellow-50/80 data-[state=active]:to-transparent py-4 text-slate-600 data-[state=active]:text-slate-900 font-medium transition-all duration-200 hover:bg-slate-50/50">
                  <Bell className="w-4 h-4 mr-2" />
                  Reminder
                </TabsTrigger>
                <TabsTrigger value="opportunities" className="rounded-none border-b-3 border-transparent data-[state=active]:border-orange-500 data-[state=active]:bg-gradient-to-t data-[state=active]:from-orange-50/80 data-[state=active]:to-transparent py-4 text-slate-600 data-[state=active]:text-slate-900 font-medium transition-all duration-200 hover:bg-slate-50/50">
                  <Target className="w-4 h-4 mr-2" />
                  Opportunità
                </TabsTrigger>
                <TabsTrigger value="daily-log" className="rounded-none border-b-3 border-transparent data-[state=active]:border-indigo-500 data-[state=active]:bg-gradient-to-t data-[state=active]:from-indigo-50/80 data-[state=active]:to-transparent py-4 text-slate-600 data-[state=active]:text-slate-900 font-medium transition-all duration-200 hover:bg-slate-50/50">
                  <Calendar className="w-4 h-4 mr-2" />
                  Registro
                </TabsTrigger>
              </TabsList>

              <TabsContent value="timeline" className="flex-1 overflow-y-auto">
                <div className="space-y-4 p-6 pb-12">
                  {/* Inline note creation form */}
                  {showInlineNoteForm && (
                    <div className="relative pl-8 pb-4">
                      <div className="absolute left-0 top-0">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 text-blue-600">
                          <FileText className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="bg-white border-2 border-blue-200 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-medium text-slate-800">Nuova Nota</span>
                          <span className="text-xs text-slate-500">Ora</span>
                        </div>
                        <textarea
                          value={inlineNoteContent}
                          onChange={(e) => {
                            setInlineNoteContent(e.target.value);
                            // Auto-resize textarea con altezza massima maggiore
                            const textarea = e.target as HTMLTextAreaElement;
                            textarea.style.height = 'auto';
                            const newHeight = Math.min(textarea.scrollHeight, 800); // Aumentato da 400px a 800px
                            textarea.style.height = newHeight + 'px';

                            // Abilita scroll se necessario
                            if (textarea.scrollHeight > 800) {
                              textarea.style.overflowY = 'auto';
                            } else {
                              textarea.style.overflowY = 'hidden';
                            }
                          }}
                          onInput={(e) => {
                            // Auto-resize on input con altezza massima maggiore
                            const textarea = e.target as HTMLTextAreaElement;
                            textarea.style.height = 'auto';
                            const newHeight = Math.min(textarea.scrollHeight, 800); // Aumentato da 400px a 800px
                            textarea.style.height = newHeight + 'px';

                            // Abilita scroll se necessario
                            if (textarea.scrollHeight > 800) {
                              textarea.style.overflowY = 'auto';
                            } else {
                              textarea.style.overflowY = 'hidden';
                            }
                          }}
                          placeholder="Scrivi la tua nota qui..."
                          className="mb-3 w-full min-h-[120px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
                          style={{ 
                            resize: 'vertical',
                            minHeight: '120px',
                            maxHeight: 'none' // Permette resize manuale illimitato
                          }}
                          autoFocus
                        />
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleInlineNoteCancel}
                            className="text-gray-600 hover:text-gray-800"
                          >
                            Annulla
                          </Button>
                          <Button
                            size="sm"
                            onClick={handleInlineNoteSave}
                            disabled={!inlineNoteContent.trim()}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <Save className="w-4 h-4 mr-1" />
                            Salva
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Inline call creation form */}
                  {showInlineCallForm && (
                    <div className="relative pl-8 pb-4">
                      <div className="absolute left-0 top-0">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-green-100 text-green-600">
                          <Phone className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="bg-white border-2 border-green-200 rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-medium text-slate-800">Nuova Chiamata</span>
                          <span className="text-xs text-slate-500">Ora</span>
                        </div>
                        <textarea
                          value={inlineCallContent}
                          onChange={(e) => {
                            setInlineCallContent(e.target.value);
                            // Auto-resize textarea con altezza massima maggiore
                            const textarea = e.target as HTMLTextAreaElement;
                            textarea.style.height = 'auto';
                            const newHeight = Math.min(textarea.scrollHeight, 800); // Aumentato da 400px a 800px
                            textarea.style.height = newHeight + 'px';

                            // Abilita scroll se necessario
                            if (textarea.scrollHeight > 800) {
                              textarea.style.overflowY = 'auto';
                            } else {
                              textarea.style.overflowY = 'hidden';
                            }
                          }}
                          onInput={(e) => {
                            // Auto-resize on input con altezza massima maggiore
                            const textarea = e.target as HTMLTextAreaElement;
                            textarea.style.height = 'auto';
                            const newHeight = Math.min(textarea.scrollHeight, 800); // Aumentato da 400px a 800px
                            textarea.style.height = newHeight + 'px';

                            // Abilita scroll se necessario
                            if (textarea.scrollHeight > 800) {
                              textarea.style.overflowY = 'auto';
                            } else {
                              textarea.style.overflowY = 'hidden';
                            }
                          }}
                          placeholder="Descrizione della chiamata, argomenti discussi..."
                          className="mb-3 w-full min-h-[120px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
                          style={{ 
                            resize: 'vertical',
                            minHeight: '120px',
                            maxHeight: 'none' // Permette resize manuale illimitato
                          }}
                          autoFocus
                        />

                        <div className="mb-3">
                          <div className="space-y-2">
                            <Label className="text-sm text-slate-600">Esito chiamata</Label>
                            <div className="flex space-x-2">
                              <Button
                                variant={inlineCallAnswered === true ? "default" : "outline"}
                                size="sm"
                                onClick={() => setInlineCallAnswered(true)}
                                className="flex-1"
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Risposto
                              </Button>
                              <Button
                                variant={inlineCallAnswered === false ? "default" : "outline"}
                                size="sm"
                                onClick={() => setInlineCallAnswered(false)}
                                className="flex-1"
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Non risposto
                              </Button>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleInlineCallCancel}
                            className="text-gray-600 hover:text-gray-800"
                          >
                            Annulla
                          </Button>
                          <Button
                            size="sm"
                            onClick={handleInlineCallSave}
                            disabled={!inlineCallContent.trim() || inlineCallAnswered === null}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Save className="w-4 h-4 mr-1" />
                            Salva
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {notes.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Nessuna attività registrata</p>
                    </div>
                  ) : (
                    [...notes]
                      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                      .map((note) => {
                      const statusConfig = opportunityStatuses.find(s => s.value === note.opportunity_status);
                      const StatusIcon = note.type === 'disco_demo' ? Users : 
                                         note.type === 'reminder' ? Bell :
                                         statusConfig?.icon || MessageSquare;
                      const isExpanded = expandedNotes.has(note.id);
                      const isLongContent = note.content && note.content.length > 200;
                      const isEditingNote = editingNoteId === note.id;
                      const isEditingCall = editingCallId === note.id;
                      const isEditing = isEditingNote || isEditingCall;

                      return (
                        <div key={note.id} className="relative pl-8 pb-4">
                          <div className="absolute left-0 top-0">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              note.type === 'opportunity' ? statusConfig?.color || 'bg-gray-100 text-gray-600' :
                              note.type === 'call' ? 'bg-blue-100 text-blue-600' :
                              note.type === 'disco_demo' ? 'bg-pink-100 text-pink-600' :
                              note.type === 'reminder' ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-600'
                            }`}>
                              <StatusIcon className="w-4 h-4" />
                            </div>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <span className="font-medium text-slate-800">
                                  {note.type === 'opportunity' ? statusConfig?.label :
                                   note.type === 'call' ? 'Chiamata' :
                                   note.type === 'disco_demo' ? 'Discovery & Demo' :
                                   note.type === 'reminder' ? 'Reminder Attivo' : 'Nota'}
                                </span>
                                {note.type === 'call' && note.call_answered !== null && (
                                  <Badge variant="secondary" className={note.call_answered ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                    {note.call_answered ? 'Risposto' : 'Non risposto'}
                                  </Badge>
                                )}
                                {note.scheduled_date && (
                                  <Badge variant="outline" className="text-xs">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {new Date(note.scheduled_date).toLocaleDateString('it-IT')}
                                  </Badge>
                                )}
                                {note.type === 'reminder' && (
                                  <>
                                    <Badge 
                                      variant="outline" 
                                      className={`text-xs ${
                                        note.priority === 'urgent' ? 'bg-red-100 text-red-800 border-red-200' :
                                        note.priority === 'high' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                                        note.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                        'bg-blue-100 text-blue-800 border-blue-200'
                                      }`}
                                    >
                                      {note.priority === 'urgent' ? 'Urgente' :
                                       note.priority === 'high' ? 'Alta' :
                                       note.priority === 'medium' ? 'Media' : 'Bassa'}
                                    </Badge>
                                    {note.reminder_time && (
                                      <Badge variant="outline" className="text-xs">
                                        <Clock className="w-3 h-3 mr-1" />
                                        {note.reminder_time}
                                      </Badge>
                                    )}
                                  </>
                                )}
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-slate-500">
                                  {new Date(note.created_at).toLocaleString('it-IT')}
                                </span>
                                {!isEditing && note.type !== 'opportunity' && note.type !== 'reminder' && (
                                  <>
                                    {note.type !== 'disco_demo' && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => note.type === 'call' ? handleEditCall(note) : handleEditNote(note)}
                                        className="h-6 w-6 p-0 text-gray-400 hover:text-blue-600"
                                        title="Modifica"
                                      >
                                        <Edit className="w-3 h-3" />
                                      </Button>
                                    )}
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDeleteNote(note.id)}
                                      className="h-6 w-6 p-0 text-gray-400 hover:text-red-600"
                                      title="Elimina"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  </>
                                )}
                                {note.type === 'reminder' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      // Complete reminder functionality can be added here
                                      // For now, we'll just show a message
                                      toast({
                                        title: "Vai al tab Reminder",
                                        description: "Per completare il reminder, vai al tab 'Reminder' specifico.",
                                      });
                                    }}
                                    className="h-6 w-6 p-0 text-green-600 hover:text-green-700"
                                    title="Vai al tab Reminder"
                                  >
                                    <CheckCircle className="w-3 h-3" />
                                  </Button>
                                )}
                              </div>
                            </div>

                            {isEditing ? (
                              <div className="space-y-3">
                                <textarea
                                  value={isEditingNote ? editingNoteContent : editingCallContent}
                                  onChange={(e) => {
                                    const content = e.target.value;
                                    if (isEditingNote) {
                                      setEditingNoteContent(content);
                                    } else {
                                      setEditingCallContent(content);
                                    }
                                    // Auto-resize textarea con altezza massima maggiore
                                    const textarea = e.target as HTMLTextAreaElement;
                                    textarea.style.height = 'auto';
                                    const newHeight = Math.min(textarea.scrollHeight, 1000); // Aumentato da 500px a 1000px
                                    textarea.style.height = newHeight + 'px';

                                    // Abilita scroll se necessario
                                    if (textarea.scrollHeight > 1000) {
                                      textarea.style.overflowY = 'auto';
                                    } else {
                                      textarea.style.overflowY = 'hidden';
                                    }
                                  }}
                                  onInput={(e) => {
                                    // Auto-resize on input con altezza massima maggiore
                                    const textarea = e.target as HTMLTextAreaElement;
                                    textarea.style.height = 'auto';
                                    const newHeight = Math.min(textarea.scrollHeight, 1000); // Aumentato da 500px a 1000px
                                    textarea.style.height = newHeight + 'px';

                                    // Abilita scroll se necessario
                                    if (textarea.scrollHeight > 1000) {
                                      textarea.style.overflowY = 'auto';
                                    } else {
                                      textarea.style.overflowY = 'hidden';
                                    }
                                  }}
                                  placeholder="Modifica il contenuto..."
                                  className="w-full min-h-[200px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
                                  style={{ 
                                    resize: 'vertical',
                                    minHeight: '200px',
                                    maxHeight: 'none' // Permette resize manuale illimitato
                                  }}
                                />

                                {isEditingCall && (
                                  <div className="space-y-2">
                                    <Label className="text-sm text-slate-600">Esito chiamata</Label>
                                    <div className="flex space-x-2">
                                      <Button
                                        variant={editingCallAnswered === true ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setEditingCallAnswered(true)}
                                        className="flex-1"
                                      >
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        Risposto
                                      </Button>
                                      <Button
                                        variant={editingCallAnswered === false ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setEditingCallAnswered(false)}
                                        className="flex-1"
                                      >
                                        <XCircle className="w-4 h-4 mr-1" />
                                        Non risposto
                                      </Button>
                                    </div>
                                  </div>
                                )}

                                <div className="flex justify-end space-x-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setEditingNoteId(null);
                                      setEditingCallId(null);
                                      setEditingNoteContent("");
                                      setEditingCallContent("");
                                      setEditingCallAnswered(null);
                                    }}
                                    className="text-gray-600 hover:text-gray-800"
                                  >
                                    Annulla
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={isEditingNote ? handleSaveEditedNote : handleSaveEditedCall}
                                    disabled={
                                      (isEditingNote && !editingNoteContent.trim()) ||
                                      (isEditingCall && (!editingCallContent.trim() || editingCallAnswered === null)) ||
                                      updateNoteMutation.isPending
                                    }
                                    className="bg-blue-600 hover:bg-blue-700"
                                  >
                                    <Save className="w-4 h-4 mr-1" />
                                    {updateNoteMutation.isPending ? 'Salvagno...' : 'Salva'}
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div>
                                {note.type === 'disco_demo' && note.disco_demo_data ? (
                                  <div className="space-y-3">
                                    <div className="text-slate-700 text-sm font-medium mb-3">{note.content}</div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                      {note.disco_demo_data.painPoints && (
                                        <div className="bg-red-50 border border-red-200 rounded p-2">
                                          <strong className="text-red-800">Pain Points:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.painPoints}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.problems && (
                                        <div className="bg-orange-50 border border-orange-200 rounded p-2">
                                          <strong className="text-orange-800">Problemi:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.problems}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.desires && (
                                        <div className="bg-green-50 border border-green-200 rounded p-2">
                                          <strong className="text-green-800">Desideri:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.desires}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.objectives && (
                                        <div className="bg-blue-50 border border-blue-200 rounded p-2">
                                          <strong className="text-blue-800">Obiettivi:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.objectives}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.urgency && (
                                        <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                                          <strong className="text-yellow-800">Urgenza:</strong>
                                          <span className="text-slate-700 ml-2">{note.disco_demo_data.urgency}/10</span>
                                        </div>
                                      )}
                                      {note.disco_demo_data.blockers && (
                                        <div className="bg-purple-50 border border-purple-200 rounded p-2">
                                          <strong className="text-purple-800">Blockers:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.blockers}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.whyNotStay && (
                                        <div className="bg-rose-50 border border-rose-200 rounded p-2">
                                          <strong className="text-rose-800">Perché non rimanere:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.whyNotStay}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.whatTried && (
                                        <div className="bg-cyan-50 border border-cyan-200 rounded p-2">
                                          <strong className="text-cyan-800">Cosa hanno provato:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.whatTried}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.callMotivation && (
                                        <div className="bg-teal-50 border border-teal-200 rounded p-2">
                                          <strong className="text-teal-800">Motivazione chiamata:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.callMotivation}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.investment && (
                                        <div className="bg-emerald-50 border border-emerald-200 rounded p-2">
                                          <strong className="text-emerald-800">Investimento:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.investment}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.timeSpent && (
                                        <div className="bg-amber-50 border border-amber-200 rounded p-2">
                                          <strong className="text-amber-800">Tempo dedicato:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.timeSpent}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.timeline && (
                                        <div className="bg-indigo-50 border border-indigo-200 rounded p-2 md:col-span-2">
                                          <strong className="text-indigo-800">Timeline:</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap">{note.disco_demo_data.timeline}</p>
                                        </div>
                                      )}
                                      {note.disco_demo_data.directTimeline && (
                                        <div className="bg-slate-50 border border-slate-200 rounded p-2 md:col-span-2">
                                          <strong className="text-slate-800">Timeline diretta (appunti):</strong>
                                          <p className="text-slate-700 mt-1 whitespace-pre-wrap font-mono text-xs">{note.disco_demo_data.directTimeline}</p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div 
                                    className={`text-slate-700 text-sm leading-relaxed break-words overflow-wrap-anywhere max-w-full whitespace-pre-wrap ${!isExpanded && isLongContent ? 'line-clamp-3' : ''}`}
                                  >
                                    {note.content || 'No content available'}
                                  </div>
                                )}

                                {isLongContent && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => toggleNoteExpansion(note.id)}
                                    className="mt-2 text-blue-600 hover:text-blue-700 p-0 h-auto font-normal"
                                  >
                                    {isExpanded ? (
                                      <>
                                        <ChevronUp className="w-4 h-4 mr-1" />
                                        Mostra meno
                                      </>
                                    ) : (
                                      <>
                                        <ChevronDown className="w-4 h-4 mr-1" />
                                        Continua a leggere...
                                      </>
                                    )}
                                  </Button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </TabsContent>

              <TabsContent value="notes" className="flex-1 overflow-y-auto">
                <div className="space-y-4 p-6 pb-12">
                  <Label className="text-base font-medium text-slate-700">Aggiungi Nota</Label>
                  <Textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Descrivi l'attività, osservazioni o informazioni importanti..."
                    className="min-h-[100px] resize-none"
                  />
                  <Button 
                    onClick={handleAddNote}
                    disabled={!newNote.trim() || addActivityMutation.isPending}
                    className="w-full bg-slate-700 hover:bg-slate-800"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {addActivityMutation.isPending ? 'Salvando...' : 'Aggiungi Nota'}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="calls" className="flex-1 overflow-y-auto">
                <div className="space-y-6 p-6 pb-12">
                  <Label className="text-base font-medium text-slate-700">Registra Chiamata</Label>

                  <div className="space-y-4">
                    <Textarea
                      value={newCall}
                      onChange={(e) => setNewCall(e.target.value)}
                      placeholder="Descrizione della chiamata, argomenti discussi, prossimi step..."
                      className="min-h-[80px] resize-none"
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm text-slate-600">Esito chiamata</Label>
                        <div className="flex space-x-2">
                          <Button
                            variant={callAnswered === true ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCallAnswered(true)}
                            className="flex-1"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Risposto
                          </Button>
                          <Button
                            variant={callAnswered === false ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCallAnswered(false)}
                            className="flex-1"
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Non risposto
                          </Button>
                        </div>
                      </div>

                      {callAnswered === true && (
                        <div className="space-y-2">
                          <Label className="text-sm text-slate-600">Appuntamento</Label>
                          <Button
                            variant={appointmentBooked ? "default" : "outline"}
                            size="sm"
                            onClick={() => setAppointmentBooked(!appointmentBooked)}
                            className="w-full"
                          >
                            <Calendar className="w-4 h-4 mr-1" />
                            {appointmentBooked ? 'Appuntamento fissato' : 'Nessun appuntamento'}
                          </Button>
                        </div>
                      )}
                    </div>

                    <Button 
                      onClick={handleAddCall}
                      disabled={!newCall.trim() || callAnswered === null || addActivityMutation.isPending}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      <PhoneCall className="w-4 h-4 mr-2" />
                      {addActivityMutation.isPending ? 'Salva Chiamata' : 'Salva Chiamata'}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="disco-demo" className="flex-1 overflow-y-auto">
                <div className="space-y-6 p-6 pb-12">
                  {showDiscoDemoForm ? (
                    <div className="bg-white border-2 border-pink-200 rounded-lg p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="font-medium text-slate-800 text-lg flex items-center">
                          <Users className="w-5 h-5 mr-2 text-pink-600" />
                          Discovery & Demo - Nuova Sessione
                        </h3>
                        <span className="text-xs text-slate-500">
                          {new Date().toLocaleDateString('it-IT')}
                        </span>
                      </div>

                      {/* Guida metodologica */}
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
                            <Target className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                              💡 Approccio Efficace per la Consulenza
                            </h4>
                            <div className="space-y-3 text-sm text-blue-800">
                              <div className="flex items-start space-x-2">
                                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <span className="text-red-700 font-bold text-xs">1</span>
                                </div>
                                <div>
                                  <strong className="text-red-700">Inizia con i Pain Points:</strong> Lascia che il cliente si sfoghi e ti racconti cosa lo sta infastidendo. Questo crea empatia e ti permette di capire le sue priorità.
                                </div>
                              </div>
                              <div className="flex items-start space-x-2">
                                <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <span className="text-orange-700 font-bold text-xs">2</span>
                                </div>
                                <div>
                                  <strong className="text-orange-700">Scava nel Problema:</strong> Una volta identificati i pain points, usa le domande del "perché" per risalire alla radice del problema.
                                </div>
                              </div>
                              <div className="flex items-start space-x-2">
                                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <span className="text-green-700 font-bold text-xs">3</span>
                                </div>
                                <div>
                                  <strong className="text-green-700">Esplora i Desideri:</strong> Chiedi al cliente di immaginare il futuro ideale, di descrivere ciò che vorrebbe ottenere. Questo ti aiuta a definire la direzione.
                                </div>
                              </div>
                              <div className="flex items-start space-x-2">
                                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <span className="text-blue-700 font-bold text-xs">4</span>
                                </div>
                                <div>
                                  <strong className="text-blue-700">Definisci gli Obiettivi:</strong> Lavora insieme al cliente per rendere i desideri specifici, misurabili, raggiungibili, rilevanti e con una scadenza definita (metodo SMART). Trasforma le aspettative in un piano d'azione concreto.
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Prima colonna - Domande iniziali */}
                        <div className="space-y-6">
                          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-teal-800 flex items-center mb-3">
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Cosa l'ha spinto a questa call?
                            </Label>
                            <Textarea
                              value={discoDemoForm.callMotivation}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, callMotivation: e.target.value})}
                              placeholder="Motivazione principale per la chiamata"
                              className="min-h-[80px] resize-vertical bg-white border-teal-200 focus:border-teal-400"
                              style={{ whiteSpace: 'pre-wrap' }}
                            />
                          </div>

                          <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-cyan-800 flex items-center mb-3">
                              <Search className="w-4 h-4 mr-2" />
                              Cosa ha già provato?
                            </Label>
                            <Textarea
                              value={discoDemoForm.whatTried}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, whatTried: e.target.value})}
                              placeholder="Soluzioni già tentate dal cliente"
                              className="min-h-[80px] resize-vertical bg-white border-cyan-200 focus:border-cyan-400"
                              style={{ whiteSpace: 'pre-wrap' }}
                            />
                          </div>

                          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-amber-800 flex items-center mb-3">
                              <Clock className="w-4 h-4 mr-2" />
                              Da quanto tempo ci sta provando?
                            </Label>
                            <Input
                              value={discoDemoForm.timeSpent}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, timeSpent: e.target.value})}
                              placeholder="Durata del problema o ricerca di soluzioni"
                              className="bg-white border-amber-200 focus:border-amber-400"
                            />
                          </div>

                          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-emerald-800 flex items-center mb-3">
                              <TrendingUp className="w-4 h-4 mr-2" />
                              Quanto ha investito finora?
                            </Label>
                            <Input
                              value={discoDemoForm.investment}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, investment: e.target.value})}
                              placeholder="Investimenti precedenti (tempo, denaro, risorse)"
                              className="bg-white border-emerald-200 focus:border-emerald-400"
                            />
                          </div>

                          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-red-800 flex items-center mb-3">
                              <AlertCircle className="w-4 h-4 mr-2" />
                              PAIN POINTS DEL CLIENTE*
                            </Label>
                            <Textarea
                              value={discoDemoForm.painPoints}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, painPoints: e.target.value})}
                              placeholder="Quali sono i principali dolori e frustrazioni del cliente? Cosa lo tiene sveglio la notte?"
                              className="min-h-[120px] resize-vertical bg-white border-red-200 focus:border-red-400"
                              style={{ whiteSpace: 'pre-wrap' }}
                            />
                          </div>

                          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-orange-800 flex items-center mb-3">
                              <XCircle className="w-4 h-4 mr-2" />
                              PROBLEMI*
                            </Label>
                            <Textarea
                              value={discoDemoForm.problems}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, problems: e.target.value})}
                              placeholder="Quali problemi specifici sta affrontando? Cosa non funziona nel suo processo attuale?"
                              className="min-h-[120px] resize-vertical bg-white border-orange-200 focus:border-orange-400"
                              style={{ whiteSpace: 'pre-wrap' }}
                            />
                          </div>
                        </div>

                        {/* Seconda colonna - Obiettivi e analisi */}
                        <div className="space-y-6">
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-green-800 flex items-center mb-3">
                              <Star className="w-4 h-4 mr-2" />
                              DESIDERI*
                            </Label>
                            <Textarea
                              value={discoDemoForm.desires}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, desires: e.target.value})}
                              placeholder="Cosa sogna di ottenere? Qual è la sua situazione ideale?"
                              className="min-h-[120px] resize-vertical bg-white border-green-200 focus:border-green-400"
                              style={{ whiteSpace: 'pre-wrap' }}
                            />
                          </div>

                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-blue-800 flex items-center mb-3">
                              <Target className="w-4 h-4 mr-2" />
                              OBIETTIVI*
                            </Label>
                            <Textarea
                              value={discoDemoForm.objectives}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, objectives: e.target.value})}
                              placeholder="Quali sono i suoi obiettivi concreti e misurabili?"
                              className="min-h-[120px] resize-vertical bg-white border-blue-200 focus:border-blue-400"
                              style={{ whiteSpace: 'pre-wrap' }}
                            />
                          </div>

                          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-purple-800 flex items-center mb-3">
                              <X className="w-4 h-4 mr-2" />
                              Cosa lo blocca dal farlo da solo?
                            </Label>
                            <Textarea
                              value={discoDemoForm.blockers}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, blockers: e.target.value})}
                              placeholder="Quali ostacoli impediscono al cliente di risolvere il problema autonomamente?"
                              className="min-h-[80px] resize-vertical bg-white border-purple-200 focus:border-purple-400"
                              style={{ whiteSpace: 'pre-wrap' }}
                            />
                          </div>

                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-gray-800 flex items-center mb-3">
                              <Timer className="w-4 h-4 mr-2" />
                              Perché non rimanere nella situazione attuale?
                            </Label>
                            <Textarea
                              value={discoDemoForm.whyNotStay}
                              onChange={(e) => setDiscoDemoForm({...discoDemoForm, whyNotStay: e.target.value})}
                              placeholder="Quali sono le conseguenze negative del non agire ora?"
                              className="min-h-[80px] resize-vertical bg-white border-gray-200 focus:border-gray-400"
                              style={{ whiteSpace: 'pre-wrap' }}
                            />
                          </div>

                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <Label className="text-sm font-medium text-yellow-800 flex items-center mb-3">
                              <AlertCircle className="w-4 h-4 mr-2" />
                              Urgenza (1-10)
                            </Label>
                            <div className="space-y-2">
                              <input
                                type="range"
                                min="1"
                                max="10"
                                value={discoDemoForm.urgency}
                                onChange={(e) => setDiscoDemoForm({...discoDemoForm, urgency: parseInt(e.target.value)})}
                                className="w-full h-2 bg-yellow-200 rounded-lg appearance-none cursor-pointer slider"
                              />
                              <div className="flex justify-between text-xs text-yellow-700">
                                <span>1 - Bassa</span>
                                <span className="font-medium">Urgenza: {discoDemoForm.urgency}</span>
                                <span>10 - Critica</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Timeline Section */}
                      <div className="mt-6 space-y-4">
                        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                          <Label className="text-sm font-medium text-indigo-800 flex items-center mb-3">
                            <Calendar className="w-4 h-4 mr-2" />
                            Domande Inquisitorie
                          </Label>
                          <Textarea
                            value={discoDemoForm.timeline}
                            onChange={(e) => setDiscoDemoForm({...discoDemoForm, timeline: e.target.value})}
                            placeholder="Domande di approfondimento per scavare nei problemi reali del cliente..."
                            className="min-h-[120px] resize-vertical bg-white border-indigo-200 focus:border-indigo-400"
                            style={{ whiteSpace: 'pre-wrap' }}
                          />
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                          <Label className="text-sm font-medium text-slate-700 flex items-center mb-3">
                            <Edit className="w-4 h-4 mr-2" />
                            Domande Demografiche
                          </Label>
                          <Textarea
                            value={discoDemoForm.directTimeline}
                            onChange={(e) => setDiscoDemoForm({...discoDemoForm, directTimeline: e.target.value})}
                            placeholder="Informazioni demografiche del cliente: età, zona geografica, dimensione business, anni di attività..."
                            className="min-h-[120px] resize-vertical bg-white border-slate-200 focus:border-slate-400 font-mono text-sm"
                            style={{ whiteSpace: 'pre-wrap' }}
                          />
                          <p className="text-xs text-slate-500 mt-2">
                            💡 Raccogli informazioni di contesto per personalizzare l'approccio
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-slate-200">
                        <Button
                          variant="ghost"
                          onClick={handleDiscoDemoCancel}
                          className="text-gray-600 hover:text-gray-800"
                        >
                          Annulla
                        </Button>
                        <Button
                          onClick={handleDiscoDemoSave}
                          className="bg-pink-600 hover:bg-pink-700 text-white"
                          disabled={![discoDemoForm.painPoints, discoDemoForm.problems, discoDemoForm.desires, discoDemoForm.objectives].some(field => field.trim())}
                        >
                          <Save className="w-4 h-4 mr-2" />
                          Salva Discovery & Demo
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Users className="w-12 h-12 text-pink-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-slate-700 mb-2">Discovery & Demo</h3>
                      <p className="text-slate-500 mb-6">
                        Registra una sessione di discovery e demo strutturata
                      </p>
                      <Button
                        onClick={handleDiscoDemoClick}
                        className="bg-pink-600 hover:bg-pink-700 text-white"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Nuova Discovery & Demo
                      </Button>
                    </div>
                  )}

                  {/* Show existing disco demo sessions */}
                  {notes && notes.filter(note => note.type === 'disco_demo').length > 0 && (
                    <div className="space-y-4">
                      <h4 className="text-lg font-medium text-slate-700 border-b border-slate-200 pb-2">
                        Sessioni Precedenti
                      </h4>
                      {notes
                        .filter(note => note.type === 'disco_demo')
                        .map((session) => (
                          <div key={session.id} className="bg-white border border-pink-200 rounded-lg p-4 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center space-x-2">
                                <Users className="w-4 h-4 text-pink-600" />
                                <span className="font-medium text-slate-800">{session.content}</span>
                              </div>
                              <span className="text-xs text-slate-500">
                                {new Date(session.created_at).toLocaleDateString('it-IT')}
                              </span>
                            </div>
                            {session.disco_demo_data && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                {session.disco_demo_data.painPoints && (
                                  <div className="bg-red-50 border border-red-200 rounded p-3">
                                    <strong className="text-red-800">Pain Points:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.painPoints}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.problems && (
                                  <div className="bg-orange-50 border border-orange-200 rounded p-3">
                                    <strong className="text-orange-800">Problemi:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.problems}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.desires && (
                                  <div className="bg-green-50 border border-green-200 rounded p-3">
                                    <strong className="text-green-800">Desideri:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.desires}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.objectives && (
                                  <div className="bg-blue-50 border border-blue-200 rounded p-3">
                                    <strong className="text-blue-800">Obiettivi:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.objectives}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.urgency && (
                                  <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                                    <strong className="text-yellow-800">Urgenza:</strong>
                                    <span className="text-slate-700 ml-2">{session.disco_demo_data.urgency}/10</span>
                                  </div>
                                )}
                                {session.disco_demo_data.blockers && (
                                  <div className="bg-purple-50 border border-purple-200 rounded p-3">
                                    <strong className="text-purple-800">Blockers:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.blockers}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.whyNotStay && (
                                  <div className="bg-rose-50 border border-rose-200 rounded p-3">
                                    <strong className="text-rose-800">Perché non rimanere:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.whyNotStay}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.whatTried && (
                                  <div className="bg-cyan-50 border border-cyan-200 rounded p-3">
                                    <strong className="text-cyan-800">Cosa hanno provato:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.whatTried}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.callMotivation && (
                                  <div className="bg-teal-50 border border-teal-200 rounded p-3">
                                    <strong className="text-teal-800">Motivazione chiamata:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.callMotivation}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.investment && (
                                  <div className="bg-emerald-50 border border-emerald-200 rounded p-3">
                                    <strong className="text-emerald-800">Investimento:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.investment}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.timeSpent && (
                                  <div className="bg-amber-50 border border-amber-200 rounded p-3">
                                    <strong className="text-amber-800">Tempo dedicato:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.timeSpent}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.timeline && (
                                  <div className="bg-indigo-50 border border-indigo-200 rounded p-3 md:col-span-2">
                                    <strong className="text-indigo-800">Timeline:</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap">{session.disco_demo_data.timeline}</p>
                                  </div>
                                )}
                                {session.disco_demo_data.directTimeline && (
                                  <div className="bg-slate-50 border border-slate-200 rounded p-3 md:col-span-2">
                                    <strong className="text-slate-800">Timeline diretta (appunti):</strong>
                                    <p className="text-slate-700 mt-1 whitespace-pre-wrap font-mono text-sm">{session.disco_demo_data.directTimeline}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="reminders" className="flex-1 overflow-y-auto">
                <div className="h-full p-6 pb-12">
                  <ReminderManager 
                    leadId={selectedLeadId || undefined} 
                    leadName={lead?.name}
                    showAll={false} 
                  />
                </div>
              </TabsContent>

              <TabsContent value="opportunities" className="flex-1 overflow-y-auto">
                <div className="space-y-6 p-6 pb-12">
                  {/* Lead Opportunities Management */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Create New Opportunity */}
                    <Card className="border-green-200">
                      <CardHeader className="bg-green-50 border-b border-green-200">
                        <CardTitle className="text-lg text-green-800 flex items-center space-x-2">
                          <Plus className="w-5 h-5" />
                          <span>Nuova Opportunità</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 space-y-4">
                        <div className="space-y-2">
                          <Label className="text-sm text-slate-600">Stato Opportunità</Label>
                          <Select value={opportunityStatus} onValueChange={setOpportunityStatus}>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleziona stato opportunità..." />
                            </SelectTrigger>
                            <SelectContent>
                              {opportunityStatuses.map((status) => {
                                const StatusIcon = status.icon;
                                return (
                                  <SelectItem key={status.value} value={status.value}>
                                    <div className="flex items-center space-x-2">
                                      <StatusIcon className="w-4 h-4" />
                                      <span>{status.label}</span>
                                    </div>
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                        </div>

                        <Textarea
                          value={opportunityContent}
                          onChange={(e) => setOpportunityContent(e.target.value)}
                          placeholder="Descrivi i dettagli dell'opportunità, note aggiuntive..."
                          className="min-h-[80px] resize-none"
                        />

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-sm text-slate-600">Data programmata</Label>
                            <Input
                              type="date"
                              value={scheduledDate}
                              onChange={(e) => setScheduledDate(e.target.value)}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label className="text-sm text-slate-600">Orario</Label>
                            <Input
                              type="time"
                              value={scheduledTime}
                              onChange={(e) => setScheduledTime(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-sm text-slate-600">Priorità</Label>
                          <Select value={priority} onValueChange={(value: 'low' | 'medium' | 'high') => setPriority(value)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">
                                <div className="flex items-center space-x-2">
                                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                  <span>Bassa</span>
                                </div>
                              </SelectItem>
                              <SelectItem value="medium">
                                <div className="flex items-center space-x-2">
                                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                  <span>Media</span>
                                </div>
                              </SelectItem>
                              <SelectItem value="high">
                                <div className="flex items-center space-x-2">
                                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                  <span>Alta</span>
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <Button 
                          onClick={handleAddOpportunity}
                          disabled={!opportunityContent.trim() || !opportunityStatus || addActivityMutation.isPending}
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          <Target className="w-4 h-4 mr-2" />
                          {addActivityMutation.isPending ? 'Crea Opportunità' : 'Crea Opportunità'}
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Lead Opportunities List */}
                    <Card className="border-blue-200 h-fit">
                      <CardHeader className="bg-blue-50 border-b border-blue-200">
                        <CardTitle className="text-lg text-blue-800 flex items-center space-x-2">
                          <TrendingUp className="w-5 h-5" />
                          <span>Opportunità di {lead.name}</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0 max-h-96 overflow-y-auto">
                        {notes.filter(note => note.type === 'opportunity').length === 0 ? (
                          <div className="p-8 text-center text-gray-500">
                            <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>Nessuna opportunità creata per questo lead</p>
                          </div>
                        ) : (
                          <Table>
                            <TableHeader>                            <TableRow className="bg-blue-50">
                                <TableHead>Stato</TableHead>
                                <TableHead>Priorità</TableHead>
                                <TableHead>Data</TableHead>
                                <TableHead className="w-[80px]">Azioni</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {notes
                                .filter(note => note.type === 'opportunity')
                                .map((opportunity) => {
                                  const statusConfig = opportunityStatuses.find(s => s.value === opportunity.opportunity_status);
                                  const StatusIcon = statusConfig?.icon || Target;
                                  const isEditing = editingOpportunityId === opportunity.id;

                                  return (
                                    <TableRow key={opportunity.id} className="hover:bg-gray-50">
                                      <TableCell>
                                        {isEditing ? (
                                          <Select 
                                            value={editOpportunityStatus} 
                                            onValueChange={setEditOpportunityStatus}
                                          >
                                            <SelectTrigger className="w-full">
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {opportunityStatuses.map((status) => (
                                                <SelectItem key={status.value} value={status.value}>
                                                  <div className="flex items-center space-x-2">
                                                    <status.icon className="w-4 h-4" />
                                                    <span>{status.label}</span>
                                                  </div>
                                                </SelectItem>
                                              ))}
                                            </SelectContent>
                                          </Select>
                                        ) : (
                                          <div className="space-y-1">
                                            <Badge className={statusConfig?.color || 'bg-gray-100 text-gray-800'}>
                                              <StatusIcon className="w-3 h-3 mr-1" />
                                              {statusConfig?.label || 'Stato sconosciuto'}
                                            </Badge>
                                            <div className="text-xs text-gray-600 max-w-xs truncate">
                                              {opportunity.content}
                                            </div>
                                          </div>
                                        )}
                                      </TableCell>

                                      <TableCell>
                                        {isEditing ? (
                                          <Select 
                                            value={editOpportunityPriority} 
                                            onValueChange={(value: 'low' | 'medium' | 'high') => setEditOpportunityPriority(value)}
                                          >
                                            <SelectTrigger className="w-full">
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="low">
                                                <div className="flex items-center space-x-2">
                                                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                  <span>Bassa</span>
                                                </div>
                                              </SelectItem>
                                              <SelectItem value="medium">
                                                <div className="flex items-center space-x-2">
                                                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                                  <span>Media</span>
                                                </div>
                                              </SelectItem>
                                              <SelectItem value="high">
                                                <div className="flex items-center space-x-2">
                                                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                                  <span>Alta</span>
                                                </div>
                                              </SelectItem>
                                            </SelectContent>
                                          </Select>
                                        ) : (
                                          <Badge variant="outline" className={
                                            opportunity.priority === 'high' ? 'bg-red-50 text-red-700 border-red-200' :
                                            opportunity.priority === 'medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                            'bg-green-50 text-green-700 border-green-200'
                                          }>
                                            <div className={`w-2 h-2 rounded-full mr-1 ${
                                              opportunity.priority === 'high' ? 'bg-red-500' :
                                              opportunity.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                                            }`}></div>
                                            {opportunity.priority === 'high' ? 'Alta' : 
                                             opportunity.priority === 'medium' ? 'Media' : 'Bassa'}
                                          </Badge>
                                        )}
                                      </TableCell>

                                      <TableCell>
                                        <div className="text-xs text-gray-600">
                                          {opportunity.scheduled_date ? (
                                            <>
                                              <div>{new Date(opportunity.scheduled_date).toLocaleDateString('it-IT')}</div>
                                              <div>{new Date(opportunity.scheduled_date).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}</div>
                                            </>
                                          ) : (
                                            <span className="text-gray-400">Non programmato</span>
                                          )}
                                        </div>
                                      </TableCell>

                                      <TableCell>
                                        {isEditing ? (
                                          <div className="flex space-x-1">
                                            <Button
                                              size="sm"
                                              onClick={() => {
                                                updateOpportunityMutation.mutate({
                                                  id: opportunity.id,
                                                  status: editOpportunityStatus,
                                                  priority: editOpportunityPriority
                                                });
                                              }}
                                              disabled={updateOpportunityMutation.isPending}
                                              className="h-7 w-7 p-0"
                                            >
                                              <Save className="w-3 h-3" />
                                            </Button>
                                            <Button
                                              size="sm"
                                              variant="outline"
                                              onClick={() => setEditingOpportunityId(null)}
                                              className="h-7 w-7 p-0"
                                            >
                                              <X className="w-3 h-3" />
                                            </Button>
                                          </div>
                                        ) : (
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                              setEditingOpportunityId(opportunity.id);
                                              setEditOpportunityStatus(opportunity.opportunity_status || '');
                                              setEditOpportunityPriority(opportunity.priority);
                                            }}
                                            className="h-7 w-7 p-0"
                                          >
                                            <Edit className="w-3 h-3" />
                                          </Button>
                                        )}
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                            </TableBody>
                          </Table>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="daily-log" className="flex-1 overflow-y-auto">
                <div className="h-full">
                  <DailyActivityLog workingDate={workingDate} />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>


        </div>
      </div>
    </div>

      {/* Edit View Dialog */}
      <Dialog open={showEditViewDialog} onOpenChange={setShowEditViewDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifica Vista Personalizzata</DialogTitle>
            <DialogDescription>
              Modifica i filtri e le impostazioni della vista selezionata
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-view-name">Nome Vista</Label>
                <Input
                  id="edit-view-name"
                  value={newViewForm.name}
                  onChange={(e) => setNewViewForm({...newViewForm, name: e.target.value})}
                  placeholder="es. Lead da ricontattare"
                />
              </div>

              <div>
                <Label htmlFor="edit-view-description">Descrizione</Label>
                <Input
                  id="edit-view-description"
                  value={newViewForm.description}
                  onChange={(e) => setNewViewForm({...newViewForm, description: e.target.value})}
                  placeholder="Breve descrizione..."
                />
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">Filtri di Ricerca</Label>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <Label className="text-sm text-gray-600">Stato Opportunità</Label>
                  <Select 
                    value={newViewForm.filters.opportunityStatus} 
                    onValueChange={(value) => setNewViewForm({
                      ...newViewForm, 
                      filters: {...newViewForm.filters, opportunityStatus: value}
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Qualsiasi stato" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutti gli stati</SelectItem>
                      <SelectItem value="discovery_programmata">Discovery programmata</SelectItem>
                      <SelectItem value="discovery_completata">Discovery completata</SelectItem>
                      <SelectItem value="demo_programmata">Demo programmata</SelectItem>
                      <SelectItem value="demo_completata_non_chiusa">Demo completata non chiusa</SelectItem>
                      <SelectItem value="chiusura">Chiusura</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm text-gray-600">Stato Chiamate</Label>
                  <Select 
                    value={newViewForm.filters.callStatus} 
                    onValueChange={(value) => setNewViewForm({
                      ...newViewForm, 
                      filters: {...newViewForm.filters, callStatus: value}
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Qualsiasi stato" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutti gli stati</SelectItem>
                      <SelectItem value="answered">Hanno risposto</SelectItem>
                      <SelectItem value="not_answered">Non hanno risposto</SelectItem>
                      <SelectItem value="never_called">Mai chiamati</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm text-gray-600">Chiamate recenti (giorni)</Label>
                  <Input
                    type="number"
                    value={newViewForm.filters.recentCalls}
                    onChange={(e) => setNewViewForm({
                      ...newViewForm, 
                      filters: {...newViewForm.filters, recentCalls: e.target.value}
                    })}
                    placeholder="es. 7"
                    min="1"
                  />
                </div>

                <div>
                  <Label className="text-sm text-gray-600">Ultima chiamata (giorni fa)</Label>
                  <Input
                    type="number"
                    value={newViewForm.filters.lastCallDays}
                    onChange={(e) => setNewViewForm({
                      ...newViewForm, 
                      filters: {...newViewForm.filters, lastCallDays: e.target.value}
                    })}
                    placeholder="es. 3"
                    min="1"
                  />
                </div>

                <div>
                  <Label className="text-sm text-gray-600">Tipo Marketing</Label>
                  <Input
                    value={newViewForm.filters.marketing}
                    onChange={(e) => setNewViewForm({
                      ...newViewForm, 
                      filters: {...newViewForm.filters, marketing: e.target.value}
                    })}
                    placeholder="es. Facebook, Google, Instagram..."
                  />
                </div>
              </div>

              <div className="flex items-center space-x-6 mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="edit-never-contacted"
                    checked={newViewForm.filters.neverContacted}
                    onChange={(e) => setNewViewForm({
                      ...newViewForm, 
                      filters: {...newViewForm.filters, neverContacted: e.target.checked}
                    })}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="edit-never-contacted" className="text-sm">Mai contattati</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="edit-has-appointments"
                    checked={newViewForm.filters.hasAppointments || false}
                    onChange={(e) => setNewViewForm({
                      ...newViewForm, 
                      filters: {...newViewForm.filters, hasAppointments: e.target.checked ? true : undefined}
                    })}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="edit-has-appointments" className="text-sm">Con appuntamenti</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="edit-created-today"
                    checked={newViewForm.filters.createdToday}
                    onChange={(e) => setNewViewForm({
                      ...newViewForm, 
                      filters: {...newViewForm.filters, createdToday: e.target.checked}
                    })}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="edit-created-today" className="text-sm">Creati oggi</Label>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4 border-t border-gray-200">
              <Button 
                onClick={handleUpdateView}
                disabled={updateViewMutation.isPending}
                className="flex-1"
              >
                {updateViewMutation.isPending ? "Aggiornamento..." : "Aggiorna Vista"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowEditViewDialog(false);
                  setEditingView(null);
                  resetViewForm();
                }}
                className="flex-1"
              >
                Annulla
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import CSV Dialog */}
      <ImportCSVDialog 
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
      />

      {/* Lead Reminders Dialog */}
      {showLeadReminders && (
        <Dialog open={!!showLeadReminders} onOpenChange={() => setShowLeadReminders(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Gestione Reminder - {leads?.find(l => l.id === showLeadReminders)?.name || 'Lead'}
              </DialogTitle>
              <DialogDescription>
                Crea e gestisci i reminder per questo lead specifico
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <ReminderManager 
                leadId={showLeadReminders} 
                leadName={leads?.find(l => l.id === showLeadReminders)?.name}
                showAll={false} 
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog moved to global scope - now available in both list and detail views */}
    </div>
  );
}