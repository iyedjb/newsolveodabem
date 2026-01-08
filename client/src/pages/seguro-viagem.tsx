import { useQuery } from "@tanstack/react-query";
import { type Client } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, Info, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { type Child } from "@shared/schema";

export default function SeguroViagem() {
  const { data: clientsData = [], isLoading } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: allChildrenData = [] } = useQuery<Child[]>({
    queryKey: ["/api/children"],
    enabled: !!clientsData,
  });

  const clients = Array.isArray(clientsData) ? clientsData : [];
  
  // Collect both main clients and companions who have insurance
  const insuredPassengers: Array<{ name: string; destination: string; type: 'Titular' | 'Acompanhante' }> = [];
  
  clients.forEach(client => {
    if (client.is_deleted) return;
    
    // Check main client
    if (client.travel_insurance) {
      insuredPassengers.push({
        name: `${client.first_name} ${client.last_name}`,
        destination: client.destination || '',
        type: 'Titular'
      });
    }

    // Check companions attached to this client
    if (client.children && Array.isArray(client.children)) {
      client.children.forEach((child: any) => {
        if (child.travel_insurance) {
          insuredPassengers.push({
            name: child.name,
            destination: client.destination || '',
            type: 'Acompanhante'
          });
        }
      });
    }
  });

  // Also collect companions from the children endpoint/data (backup for orphaned/unlinked)
  const companions = Array.isArray(allChildrenData) ? allChildrenData : [];
  companions.forEach(child => {
    if (child.travel_insurance) {
      // Check if we already added this child from the client.children loop
      const alreadyAdded = insuredPassengers.find(p => p.name === child.name && p.type === 'Acompanhante');
      if (!alreadyAdded) {
        // Find the client to get the destination
        const parentClient = clients.find(c => c.id === child.client_id);
        if (parentClient && !parentClient.is_deleted) {
          insuredPassengers.push({
            name: child.name,
            destination: parentClient.destination || '',
            type: 'Acompanhante'
          });
        }
      }
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Seguro Viagem</h1>
        <p className="text-muted-foreground">
          Gerenciamento e instruções para o Seguro Viagem dos passageiros.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Passo a Passo do Processo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  1
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Verificação de Adesão</p>
                  <p className="text-xs text-muted-foreground">Identifique na tabela ao lado os clientes que optaram pelo seguro (taxa de R$ 35,00 inclusa).</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  2
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Coleta de Dados</p>
                  <p className="text-xs text-muted-foreground">Certifique-se de que o CPF e data de nascimento estão preenchidos corretamente.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  3
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Emissão da Apólice</p>
                  <p className="text-xs text-muted-foreground">Acesse o portal da seguradora parceira e emita o certificado individual.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  4
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">Envio ao Cliente</p>
                  <p className="text-xs text-muted-foreground">Anexe a apólice ao contrato de viagem ou envie via WhatsApp/E-mail.</p>
                </div>
              </div>
            </div>

            <Alert className="mt-4 bg-primary/5 border-primary/20">
              <Info className="h-4 w-4" />
              <AlertTitle>Informação Importante</AlertTitle>
              <AlertDescription className="text-xs">
                O valor de R$ 35,00 é fixo por passageiro e deve ser repassado integralmente à seguradora conforme o faturamento mensal.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle>Passageiros com Seguro</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : insuredPassengers.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground">
                Nenhum passageiro com seguro viagem ativo.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Destino</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {insuredPassengers.map((passenger, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">
                        {passenger.name}
                      </TableCell>
                      <TableCell>{passenger.destination}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] h-5 uppercase">
                          {passenger.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-emerald-600 font-medium text-xs">
                          <CheckCircle2 className="h-3 w-3" />
                          Segurado
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
