import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button, Card, CardBody, Input } from '@heroui/react';
import { demoEmail, useHydroStore } from '../../mocks/store';

export function EnterPage() {
  const session = useHydroStore((s) => s.session);
  const login = useHydroStore((s) => s.login);
  const navigate = useNavigate();
  const [email, setEmail] = useState(demoEmail());
  const [error, setError] = useState<string | null>(null);

  if (session) return <Navigate to="/admin" replace />;

  const submit = () => {
    const msg = login(email);
    setError(msg);
    if (!msg) navigate('/admin');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md shadow-sm">
        <CardBody className="gap-4 p-6">
          <div>
            <p className="text-xl font-semibold text-primary">HydroMetric</p>
            <p className="text-sm text-slate-500">Acesso ao backoffice</p>
          </div>
          <Input label="E-mail" value={email} onValueChange={setEmail} type="email" />
          <Input label="Senha" type="password" value="demo" isReadOnly description="Ambiente de demonstração: qualquer senha." />
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button color="primary" onPress={submit}>
            Entrar
          </Button>
          <Button variant="light" onPress={() => navigate('/')}>
            Voltar à área pública
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
