import { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, UserPlus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

const registerSchema = z.object({
  username: z.string().min(3, 'Username deve essere almeno 3 caratteri'),
  password: z.string().min(6, 'Password deve essere almeno 6 caratteri'),
  confirmPassword: z.string().min(1, 'Conferma password è richiesta'),
  nome_commerciale: z.string().min(1, 'Nome commerciale è richiesto'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Le password non corrispondono",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { register: registerUser, registerLoading, registerError } = useAuth();
  const { toast } = useToast();

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      password: '',
      confirmPassword: '',
      nome_commerciale: '',
    },
  });

  const onSubmit = async (data: RegisterForm) => {
    try {
      const { confirmPassword, ...registerData } = data;
      await registerUser(registerData);
      toast({
        title: 'Registrazione completata!',
        description: 'Account creato con successo. Benvenuto nel sistema CRM.',
      });
      setLocation('/dashboard');
    } catch (error: any) {
      console.error('Registration error:', error);
      toast({
        title: 'Errore di registrazione',
        description: error.message || 'Errore durante la registrazione',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2 justify-center mb-4">
            <UserPlus className="h-6 w-6 text-blue-600" />
            <CardTitle className="text-2xl text-center">SalesTracker Pro</CardTitle>
          </div>
          <CardDescription className="text-center">
            Crea il tuo account per iniziare a gestire lead e opportunità
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              {registerError && (
                <Alert variant="destructive">
                  <AlertDescription>
                    {(registerError as any)?.message || 'Errore durante la registrazione. Riprova.'}
                  </AlertDescription>
                </Alert>
              )}
              
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Scegli un username" 
                        data-testid="input-username"
                        autoComplete="username"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="nome_commerciale"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Commerciale</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        placeholder="Il tuo nome o azienda" 
                        data-testid="input-nome-commerciale"
                        autoComplete="organization"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="password" 
                        placeholder="Scegli una password sicura" 
                        data-testid="input-password"
                        autoComplete="new-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Conferma Password</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="password" 
                        placeholder="Ripeti la password" 
                        data-testid="input-confirm-password"
                        autoComplete="new-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button 
                type="submit" 
                className="w-full" 
                disabled={registerLoading}
                data-testid="button-register"
              >
                {registerLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Registrati
              </Button>
              
              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                Hai già un account?{' '}
                <button
                  type="button"
                  onClick={() => setLocation('/login')}
                  className="text-blue-600 hover:text-blue-500 font-medium"
                  data-testid="link-login"
                >
                  Accedi qui
                </button>
              </div>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}