'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Wrench, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError('Credenciales incorrectas. Verifica tu email y contraseña.');
    } else {
      router.push('/dashboard');
    }
  }

  return (
    <div className="bp-grid relative flex min-h-screen items-center justify-center bg-background p-4">
      {/* Línea de acento superior */}
      <div className="absolute inset-x-0 top-0 h-1 bg-primary" />

      <div className="w-full max-w-sm">
        {/* Marca */}
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center bg-primary text-primary-foreground">
            <Wrench className="h-5 w-5" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-2xl font-extrabold tracking-tight">MantePro</span>
            <span className="label-tech mt-1 text-muted-foreground">gestión de instalaciones</span>
          </div>
        </div>

        <Card className="border-t-2 border-t-primary">
          <CardHeader className="gap-1">
            <CardTitle className="text-base">Acceso al sistema</CardTitle>
            <CardDescription className="font-mono text-xs">
              Ingresa tus credenciales para continuar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="label-tech text-muted-foreground">
                  Correo electrónico
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@mantepro.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="label-tech text-muted-foreground">
                  Contraseña
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>

              {error && <p className="text-center text-sm text-destructive">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Iniciar sesión
              </Button>
            </form>

            <div className="mt-5 border-l-2 border-primary/40 bg-muted/60 p-3">
              <p className="label-tech mb-1.5 text-muted-foreground">Cuentas de prueba</p>
              <div className="space-y-0.5 font-mono text-xs text-muted-foreground">
                <p>admin@mantepro.local / admin123</p>
                <p>staff@mantepro.local / staff123</p>
                <p>tecnico@mantepro.local / tecnico123</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
