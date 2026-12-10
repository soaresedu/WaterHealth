import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Card, CardBody, CardHeader, Input, Button } from '@heroui/react';
import { useAuth } from '../../lib/auth';
import { ptBR } from '../../i18n/pt-BR';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@hydrometric.local');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : ptBR.login.erroLogin);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-default-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-col items-start gap-1">
          <h1 className="text-2xl font-bold text-primary">HydroMetric</h1>
          <p className="text-sm text-default-500">{ptBR.login.subtitulo}</p>
        </CardHeader>
        <CardBody>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            {error && <p className="text-sm text-danger">{error}</p>}
            <Input
              type="email"
              label={ptBR.login.email}
              value={email}
              onValueChange={setEmail}
              isRequired
              variant="bordered"
            />
            <Input
              type="password"
              label={ptBR.login.senha}
              value={password}
              onValueChange={setPassword}
              isRequired
              variant="bordered"
            />
            <Button type="submit" color="primary" isLoading={loading} className="w-full">
              {loading ? ptBR.login.entrando : ptBR.login.entrar}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
