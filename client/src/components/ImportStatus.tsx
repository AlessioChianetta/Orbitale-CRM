
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Loader2, Play, Square, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface ImportStats {
  lastImportTimestamp: string | null;
  isRunning: boolean;
  pollInterval: number;
}

interface ImportResult {
  imported: number;
  skipped: number;
  errors: number;
}

export function ImportStatus() {
  const [stats, setStats] = useState<ImportStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<ImportResult | null>(null);
  const [message, setMessage] = useState<string>('');

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/import/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching import stats:', error);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleStart = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/import/start', { method: 'POST' });
      const data = await response.json();
      setMessage(data.message || 'Import service started');
      await fetchStats();
    } catch (error) {
      setMessage('Error starting import service');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStop = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/import/stop', { method: 'POST' });
      const data = await response.json();
      setMessage(data.message || 'Import service stopped');
      await fetchStats();
    } catch (error) {
      setMessage('Error stopping import service');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualImport = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/import/manual', { method: 'POST' });
      const data = await response.json();
      setLastResult({
        imported: data.imported,
        skipped: data.skipped,
        errors: data.errors
      });
      setMessage(`Import completed: ${data.imported} nuovi, ${data.skipped} saltati, ${data.errors} errori`);
      await fetchStats();
    } catch (error) {
      setMessage('Error in manual import');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5" />
          Turbo Import - Marketing Leads
        </CardTitle>
        <CardDescription>
          Importazione automatica dei lead da API esterna
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>Stato servizio:</span>
            {stats?.isRunning ? (
              <Badge variant="default" className="bg-green-500">
                <Play className="h-3 w-3 mr-1" />
                Attivo
              </Badge>
            ) : (
              <Badge variant="secondary">
                <Square className="h-3 w-3 mr-1" />
                Fermo
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={stats?.isRunning ? "destructive" : "default"}
              size="sm"
              onClick={stats?.isRunning ? handleStop : handleStart}
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {stats?.isRunning ? 'Stop' : 'Start'}
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleManualImport}
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Import Manuale
            </Button>
          </div>
        </div>

        {/* Polling interval */}
        {stats && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Controllo automatico ogni {stats.pollInterval} secondi</span>
          </div>
        )}

        {/* Last import */}
        {stats?.lastImportTimestamp && (
          <div className="text-sm text-muted-foreground">
            Ultimo import: {new Date(stats.lastImportTimestamp).toLocaleString('it-IT')}
          </div>
        )}

        {/* Last result */}
        {lastResult && (
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span>{lastResult.imported} importati</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4 text-yellow-500" />
              <span>{lastResult.skipped} saltati</span>
            </div>
            {lastResult.errors > 0 && (
              <div className="flex items-center gap-1">
                <XCircle className="h-4 w-4 text-red-500" />
                <span>{lastResult.errors} errori</span>
              </div>
            )}
          </div>
        )}

        {/* Message */}
        {message && (
          <Alert>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {/* Info */}
        <div className="text-xs text-muted-foreground">
          I lead importati appariranno automaticamente nella vista "Marketing" con filtro facebook.
          Il sistema evita automaticamente i duplicati controllando email e telefono.
        </div>
      </CardContent>
    </Card>
  );
}
