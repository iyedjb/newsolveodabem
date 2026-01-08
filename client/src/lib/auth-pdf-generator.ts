import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface AuthData {
  parentName: string;
  parentRG: string;
  parentCPF: string;
  address: string;
  neighborhood: string;
  city: string;
  childName: string;
  childBirthdate: Date;
  destination: string;
  companionName: string;
  companionRG: string;
  validUntil: Date;
}

export async function generateTravelAuthorization(data: AuthData): Promise<void> {
  const doc = new jsPDF();
  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = 25;

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("FORMULÁRIO DE AUTORIZAÇÃO DE VIAGEM", pageWidth / 2, currentY, { align: "center" });
  currentY += 15;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  const lineSpacing = 8;
  const dotLine = "____________________________________________________________";

  // Section 1: Parent Info
  doc.text(`Eu, ${data.parentName || dotLine}, portador(a) do RG`, margin, currentY);
  currentY += lineSpacing;
  doc.text(`${data.parentRG || '_________________________'}, e CPF ${data.parentCPF || '_________________________'},`, margin, currentY);
  currentY += lineSpacing;
  doc.text(`domiciliado(a) e residente na ${data.address || dotLine}, Nº`, margin, currentY);
  currentY += lineSpacing;
  doc.text(`_______, no bairro ${data.neighborhood || '_________________________'}, em`, margin, currentY);
  currentY += lineSpacing;
  doc.text(`${data.city || '_________________________'}, autorizo`, margin, currentY);
  currentY += lineSpacing;
  doc.text(`meu/minha ________________________,`, margin, currentY);
  currentY += lineSpacing;
  
  // Section 2: Child Info
  doc.text(`${data.childName || dotLine}, nascido(a) em`, margin, currentY);
  currentY += lineSpacing;
  const birthdateStr = data.childBirthdate ? format(data.childBirthdate, "dd / MM / yyyy") : "__ / __ / ____";
  doc.text(`no dia ${birthdateStr}, a empreender viagem nacional com destino à`, margin, currentY);
  currentY += lineSpacing;
  doc.text(`${data.destination || dotLine}`, margin, currentY);
  currentY += lineSpacing;
  
  // Section 3: Companion Info
  doc.text(`na companhia de ${data.companionName || dotLine}`, margin, currentY);
  currentY += lineSpacing;
  doc.text(`maior de idade, portador(a) do RG ${data.companionRG || '_________________________'},`, margin, currentY);
  currentY += lineSpacing;
  
  // Section 4: Legal Reference
  const legalText = `consoante ao que estabelece a Lei Federal Nº 8.069/90, art. 83, § 1º, letra "b", 2. A presente autorização tem a validade de __ / __ / ____, a contar desta data.`;
  const splitLegalText = doc.splitTextToSize(legalText, pageWidth - (2 * margin));
  doc.text(splitLegalText, margin, currentY);
  currentY += (splitLegalText.length * lineSpacing) + 20;

  // Date line
  const todayStr = format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  doc.text(`_________________________, ____ de _________________ de ________.`, pageWidth / 2, currentY, { align: "center" });
  currentY += 40;

  // Signature line
  doc.line(margin + 20, currentY, pageWidth - margin - 20, currentY);
  currentY += 5;
  doc.setFontSize(10);
  doc.text("Assinatura do Pai, Mãe ou Responsável Legal", pageWidth / 2, currentY, { align: "center" });

  doc.save(`Autorizacao_Viagem_${(data.childName || 'Menor').replace(/\s+/g, '_')}.pdf`);
}
