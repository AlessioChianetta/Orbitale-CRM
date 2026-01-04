import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Upload, AlertCircle, CheckCircle, X, FileText } from "lucide-react";

interface ImportCSVDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface DuplicateLead {
  lead: any;
  matches: Array<{
    id: number;
    name: string;
    phone: string;
    matchType: 'phone' | 'name' | 'both';
  }>;
}

export default function ImportCSVDialog({ open, onOpenChange }: ImportCSVDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [duplicateStrategy, setDuplicateStrategy] = useState<'skip' | 'update' | 'create'>('skip');
  const [importResult, setImportResult] = useState<any>(null);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // Import mutation
  const importMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/leads/import', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Import failed');
      return response.json();
    },
    onSuccess: (data) => {
      setImportResult(data);
      if (data.duplicates && data.duplicates.length > 0) {
        setShowDuplicates(true);
      }
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
      queryClient.invalidateQueries({ queryKey: ['/api/leads/categories'] });
      toast({
        title: "Import completato",
        description: data.message,
      });
    },
    onError: (error) => {
      toast({
        title: "Errore import",
        description: error.message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsImporting(false);
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setImportResult(null);
      setShowDuplicates(false);
    }
  };

  const handleImport = () => {
    if (!file) return;
    
    setIsImporting(true);
    const formData = new FormData();
    formData.append('csvFile', file);
    formData.append('duplicateStrategy', duplicateStrategy);
    
    importMutation.mutate(formData);
  };

  const handleClose = () => {
    setFile(null);
    setImportResult(null);
    setShowDuplicates(false);
    setDuplicateStrategy('skip');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Importa Lead da CSV</DialogTitle>
          <DialogDescription>
            Carica un file CSV con i dati dei lead. Il sistema verificherà automaticamente la presenza di duplicati.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* CSV Format Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
              <FileText className="w-4 h-4 mr-2" />
              Formato CSV Richiesto
            </h4>
            <div className="text-sm text-blue-800 space-y-3">
              <p>Il file CSV deve contenere le seguenti colonne nell'ordine specificato:</p>
              <div className="bg-white border border-blue-200 rounded p-3 font-mono text-xs overflow-x-auto">
                <div className="font-bold text-blue-900 mb-2">Intestazioni (prima riga):</div>
                <div className="text-blue-700">Name,Business Name,Phone,Email,Website,Address,Instagram,Facebook,Category,Review</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <strong>Name:</strong> Nome della persona di contatto (obbligatorio)
                </div>
                <div>
                  <strong>Business Name:</strong> Nome del locale/azienda
                </div>
                <div>
                  <strong>Phone:</strong> Numero di telefono
                </div>
                <div>
                  <strong>Email:</strong> Indirizzo email
                </div>
                <div>
                  <strong>Website:</strong> Sito web
                </div>
                <div>
                  <strong>Address:</strong> Indirizzo completo
                </div>
                <div>
                  <strong>Instagram:</strong> Profilo Instagram
                </div>
                <div>
                  <strong>Facebook:</strong> Profilo Facebook
                </div>
                <div>
                  <strong>Category:</strong> Categoria di business
                </div>
                <div>
                  <strong>Review:</strong> Note aggiuntive
                </div>
              </div>
              <div className="bg-white border border-blue-200 rounded p-3">
                <div className="font-bold text-blue-900 mb-2">Esempio di righe dati:</div>
                <div className="font-mono text-xs text-blue-700 space-y-1">
                  <div>Marco Rossi,Pizzeria Da Marco,+39 123 456 7890,marco@pizzeria.it,www.pizzeriadamarco.it,"Via Roma 123, Milano",@pizzeriamarco,pizzeriadamarco,Ristorazione,Ottimo cliente</div>
                  <div>Anna Bianchi,Bar Centrale,+39 987 654 3210,anna@barcentrale.it,,,,"Piazza Garibaldi 45, Roma",,barcentrale,Bar,</div>
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="text-yellow-800 text-xs">
                    <strong>Note importanti:</strong>
                    <ul className="list-disc list-inside mt-1 space-y-1">
                      <li>Solo il campo "Name" è obbligatorio</li>
                      <li>I campi vuoti possono essere lasciati in bianco ma le virgole devono essere mantenute</li>
                      <li>Se un campo contiene virgole, racchiudilo tra virgolette doppie</li>
                      <li>Il file deve essere salvato in formato CSV (UTF-8)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* File Selection */}
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              {file ? (
                <div className="space-y-2">
                  <FileText className="w-12 h-12 mx-auto text-blue-500" />
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Cambia file
                  </Button>
                </div>
              ) : (
                <>
                  <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-2">
                    Trascina un file CSV qui o clicca per selezionare
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Seleziona file CSV
                  </Button>
                </>
              )}
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Importante:</strong> Assicurati che il tuo file CSV segua esattamente il formato mostrato sopra per evitare errori durante l'importazione.
              </AlertDescription>
            </Alert>
          </div>

          {/* Duplicate Strategy */}
          {file && !importResult && (
            <div className="space-y-3">
              <Label className="text-base font-semibold">Gestione duplicati</Label>
              <RadioGroup value={duplicateStrategy} onValueChange={(value: any) => setDuplicateStrategy(value)}>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="skip" id="skip" />
                  <Label htmlFor="skip" className="flex-1 cursor-pointer">
                    <span className="font-medium">Salta duplicati</span>
                    <p className="text-sm text-gray-500">Non importare i lead che già esistono nel sistema</p>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="update" id="update" />
                  <Label htmlFor="update" className="flex-1 cursor-pointer">
                    <span className="font-medium">Aggiorna esistenti</span>
                    <p className="text-sm text-gray-500">Aggiorna i dati dei lead esistenti con le nuove informazioni</p>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="create" id="create" />
                  <Label htmlFor="create" className="flex-1 cursor-pointer">
                    <span className="font-medium">Crea comunque</span>
                    <p className="text-sm text-gray-500">Crea nuovi lead anche se esistono già duplicati</p>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Import Result */}
          {importResult && (
            <div className="space-y-4">
              <Alert>
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription>
                  <div className="space-y-1">
                    <p className="font-medium">Import completato con successo!</p>
                    <ul className="text-sm space-y-1">
                      {importResult.created > 0 && (
                        <li>• {importResult.created} nuovi lead creati</li>
                      )}
                      {importResult.updated > 0 && (
                        <li>• {importResult.updated} lead aggiornati</li>
                      )}
                      {importResult.skipped > 0 && (
                        <li>• {importResult.skipped} duplicati saltati</li>
                      )}
                    </ul>
                  </div>
                </AlertDescription>
              </Alert>

              {/* Show duplicates if any */}
              {showDuplicates && importResult.duplicates && importResult.duplicates.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Duplicati trovati ({importResult.duplicates.length})</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowDuplicates(false)}
                    >
                      Nascondi
                    </Button>
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-2 border rounded-lg p-3">
                    {importResult.duplicates.map((dup: DuplicateLead, index: number) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg text-sm">
                        <p className="font-medium">{dup.lead.name}</p>
                        <p className="text-gray-600">
                          Corrisponde con: {dup.matches.map(m => 
                            `${m.name} (${m.matchType === 'both' ? 'nome e telefono' : m.matchType === 'phone' ? 'telefono' : 'nome'})`
                          ).join(', ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-gray-500">
            {importResult && (
              <span>Import completato</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClose}>
              {importResult ? 'Chiudi' : 'Annulla'}
            </Button>
            {!importResult && (
              <Button 
                onClick={handleImport}
                disabled={!file || isImporting}
              >
                {isImporting ? (
                  <>Importando...</>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Importa
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}