import jsPDF from 'jspdf';
import { Receipt, ProductItem } from './types';
import { STORE_INFO } from './constants';
import { getLogo, getSignature } from './storageService';

// Helper to format currency
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

export const generateReceiptPDF = (receipt: Receipt, download: boolean = true): string => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 10;
  const contentWidth = pageWidth - (margin * 2);
  let yPos = 10;

  // --- Header Section ---
  doc.setLineWidth(0.1);
  doc.setDrawColor(0);

  // Logo Area (Left)
  const logoWidth = 50;
  const headerHeight = 35;
  const logo = getLogo();
  
  if (logo) {
    try {
        const props = doc.getImageProperties(logo);
        const ratio = props.width / props.height;
        
        // Calculate dimensions to fit within 50x30, keeping aspect ratio
        const maxWidth = logoWidth;
        const maxHeight = headerHeight - 5;
        
        let w = maxWidth;
        let h = w / ratio;
        
        if (h > maxHeight) {
            h = maxHeight;
            w = h * ratio;
        }

        // Center vertically and horizontally in the allocated box
        const xCentered = margin + (logoWidth - w) / 2;
        const yCentered = yPos + (headerHeight - h) / 2;

        doc.addImage(logo, 'JPEG', xCentered, yCentered, w, h);
    } catch (e) {
        // Fallback or ignore if invalid image
        doc.setFontSize(8);
        doc.text("LOGO", margin + 10, yPos + 15);
    }
  }

  // Store Info Box (Right)
  const infoX = margin + logoWidth + 5;
  const infoWidth = contentWidth - logoWidth - 5;
  
  // Draw Box
  doc.rect(infoX, yPos, infoWidth, headerHeight);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(STORE_INFO.name, infoX + 2, yPos + 5);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(`CNPJ: ${STORE_INFO.cnpj}`, infoX + 2, yPos + 10);
  doc.text(`Instagram: ${STORE_INFO.instagram}`, infoX + 2, yPos + 14);
  doc.text(`Site: ${STORE_INFO.site}`, infoX + 2, yPos + 18);
  doc.text(`Email: ${STORE_INFO.email}`, infoX + 2, yPos + 22);
  doc.text(`WhatsApp: ${STORE_INFO.whatsapp}`, infoX + 2, yPos + 26);
  
  doc.setFont("helvetica", "bold");
  doc.text(STORE_INFO.headerText, infoX + 2, yPos + 32);

  yPos += headerHeight + 2;

  // --- Title / Nota Info ---
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text(`COMPROVANTE DE COMPRA E GARANTIA`, margin, yPos + 4);
  
  // Right aligned sequence and date
  const dateStr = new Date(receipt.date).toLocaleDateString('pt-BR');
  const seqStr = `Nº ${receipt.sequenceNumber}`;
  doc.text(`${seqStr}  |  Emissão: ${dateStr}`, pageWidth - margin, yPos + 4, { align: 'right' });

  yPos += 6;

  // --- Customer Section (Destinatário) ---
  const custHeight = 25;
  doc.rect(margin, yPos, contentWidth, custHeight);
  
  // Header line of box
  doc.line(margin, yPos + 5, pageWidth - margin, yPos + 5);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text("DESTINATÁRIO / CLIENTE", margin + 2, yPos + 3.5);

  // Content
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const c = receipt.customer;
  
  doc.text(`NOME: ${c.name.toUpperCase()}`, margin + 2, yPos + 9);
  doc.text(`TEL: ${c.phone}`, margin + 120, yPos + 9);
  
  doc.text(`ENDEREÇO: ${c.address.street}, ${c.address.number} ${c.address.complement || ''}`, margin + 2, yPos + 14);
  doc.text(`BAIRRO: ${c.address.district}`, margin + 120, yPos + 14);
  
  doc.text(`CIDADE: ${c.address.city} - ${c.address.state}`, margin + 2, yPos + 19);
  doc.text(`CEP: ${c.address.zip}`, margin + 120, yPos + 19);

  yPos += custHeight + 2;

  // --- Products Section ---
  // Table Header
  const colX = { name: 2, qty: 110, price: 130, total: 160 };
  const tableHeadHeight = 6;
  
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, yPos, contentWidth, tableHeadHeight, 'F');
  doc.rect(margin, yPos, contentWidth, tableHeadHeight, 'S'); // Border
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("DESCRIÇÃO DO PRODUTO / SERVIÇO", margin + colX.name, yPos + 4);
  doc.text("QTD", margin + colX.qty, yPos + 4);
  doc.text("VALOR UNIT.", margin + colX.price, yPos + 4);
  doc.text("VALOR TOTAL", margin + colX.total, yPos + 4);

  yPos += tableHeadHeight;

  // Items
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);

  receipt.items.forEach((item) => {
    const startY = yPos;
    // Main Product Line
    doc.text(item.name.toUpperCase(), margin + colX.name, yPos + 4);
    doc.text(item.quantity.toString(), margin + colX.qty, yPos + 4);
    doc.text(formatCurrency(item.unitPrice), margin + colX.price, yPos + 4);
    doc.text(formatCurrency(item.totalPrice), margin + colX.total, yPos + 4);
    
    yPos += 5;

    // Identifiers (IMEI/Serial)
    doc.setFont("courier", "normal"); // Monospace for numbers looks clearer
    doc.setFontSize(7);
    let identifierText = '';
    if (item.isPhone) {
      if (item.imei1) identifierText += `IMEI 1: ${item.imei1} `;
      if (item.imei2) identifierText += `IMEI 2: ${item.imei2} `;
    } else {
      if (item.serial) identifierText += `SERIAL: ${item.serial} `;
    }
    
    if (identifierText) {
      doc.text(identifierText, margin + colX.name + 5, yPos + 3);
      yPos += 5;
    }
    
    // Line separator
    doc.setDrawColor(200);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    doc.setDrawColor(0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
  });

  // Ensure minimum height for table area
  if (yPos < 140) yPos = 140;

  // --- Totals & Payment Section ---
  const totalBoxHeight = 25;
  doc.rect(margin, yPos + 2, contentWidth, totalBoxHeight);
  
  // Total
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("TOTAL JÁ COM ENTREGA:", margin + 110, yPos + 10);
  doc.setFontSize(12);
  doc.text(formatCurrency(receipt.totalAmount), pageWidth - margin - 5, yPos + 10, { align: 'right' });

  // Payment Method
  doc.setFontSize(8);
  doc.text("FORMA DE PAGAMENTO:", margin + 5, yPos + 10);
  doc.setFont("helvetica", "normal");
  doc.text(receipt.paymentMethod, margin + 5, yPos + 15);
  
  // Seller
  doc.setFont("helvetica", "bold");
  doc.text("VENDEDOR:", margin + 5, yPos + 20);
  doc.setFont("helvetica", "normal");
  doc.text(receipt.sellerName.toUpperCase(), margin + 25, yPos + 20);

  yPos += totalBoxHeight + 5;

  // --- Observation & Warranty Section ---
  // Increased height to 75mm to fit warranty text + signature
  const obsHeight = 75; 
  doc.rect(margin, yPos, contentWidth, obsHeight);
  
  doc.line(margin, yPos + 6, pageWidth - margin, yPos + 6);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("OBSERVAÇÕES E TERMOS DE GARANTIA", margin + 2, yPos + 4);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  
  // Fixed Observation
  let textY = yPos + 10;
  doc.text(STORE_INFO.obsFixed, margin + 2, textY);
  textY += 5;

  // Warranty Text (Wrapped)
  // Ensure we don't write over the signature area by reducing the width slightly or just relying on vertical flow
  const splitWarranty = doc.splitTextToSize(receipt.warrantyText || '', contentWidth - 4);
  doc.text(splitWarranty, margin + 2, textY);

  // --- Signatures (Moved inside Observation Box, bottom right) ---
  const signatureImg = getSignature();
  
  // Adjusted position: Lower and smaller box to be asymmetrical
  const sigBoxWidth = 70;
  const sigBoxX = pageWidth - margin - sigBoxWidth - 5;
  
  // Position signature closer to bottom of the box
  // Box ends at yPos + obsHeight
  // Signature line/image base at yPos + obsHeight - 15
  const sigBaseY = yPos + obsHeight - 15;

  if (signatureImg) {
    // Add Image signature
    try {
        const props = doc.getImageProperties(signatureImg);
        const ratio = props.width / props.height;
        let w = 40;
        let h = w / ratio;
        if (h > 15) { h = 15; w = h * ratio; }

        // Center image over the text line area
        const imgX = sigBoxX + (sigBoxWidth - w) / 2;
        // Position image ABOVE the base line
        doc.addImage(signatureImg, 'PNG', imgX, sigBaseY - h, w, h);
    } catch (e) {
        console.error("Error adding signature image", e);
    }
  } else {
    // Line fallback
    doc.line(sigBoxX, sigBaseY, sigBoxX + sigBoxWidth, sigBaseY);
  }

  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text("ASSINATURA DO RESPONSÁVEL", sigBoxX + (sigBoxWidth / 2), sigBaseY + 4, { align: 'center' });
  doc.text("VOLEVAR XIAOMI", sigBoxX + (sigBoxWidth / 2), sigBaseY + 7, { align: 'center' });
  
  if (download) {
    doc.save(`Comprovante_Volevar_${receipt.sequenceNumber}.pdf`);
  }
  
  return doc.output('bloburl');
};