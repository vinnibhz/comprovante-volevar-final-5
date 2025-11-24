import React, { useState, useEffect } from 'react';
import { Customer, ProductItem, Receipt, PaymentMethod } from './types';
import { ProductSelect } from './ProductSelect';
import { generateReceiptPDF } from './pdfGenerator';
import { getNextSequenceNumber, incrementSequenceNumber, saveReceipt } from './storageService';
import { Trash2, Save, Share2, RefreshCw, CheckCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { WARRANTY_OPTIONS } from './constants';

interface ReceiptFormProps {
  onSaveSuccess?: () => void;
}

export const ReceiptForm: React.FC<ReceiptFormProps> = ({ onSaveSuccess }) => {
  // Customer State
  const [customer, setCustomer] = useState<Customer>({
    name: '',
    phone: '',
    address: { street: '', number: '', complement: '', district: '', city: 'Belo Horizonte', state: 'MG', zip: '' }
  });

  const [isLoadingCep, setIsLoadingCep] = useState(false);

  // Receipt State
  const [items, setItems] = useState<ProductItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState(PaymentMethod.PIX);
  const [sellerName, setSellerName] = useState('');
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);
  const [currentSequence, setCurrentSequence] = useState(getNextSequenceNumber());
  const [isFinalized, setIsFinalized] = useState(false);

  // Warranty State
  const [warrantyId, setWarrantyId] = useState(WARRANTY_OPTIONS[0].id);
  const [customWarranty, setCustomWarranty] = useState('');

  const handleAddItem = (item: ProductItem) => {
    setItems([...items, item]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);

  const handleCepBlur = async () => {
    const cep = customer.address.zip.replace(/\D/g, '');
    if (cep.length !== 8) return;

    setIsLoadingCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();

      if (!data.erro) {
        setCustomer(prev => ({
          ...prev,
          address: {
            ...prev.address,
            street: data.logradouro,
            district: data.bairro,
            city: data.localidade,
            state: data.uf
          }
        }));
      }
    } catch (error) {
      console.error("Erro ao buscar CEP", error);
    } finally {
      setIsLoadingCep(false);
    }
  };

  const handleGenerateAndSave = () => {
    if (!customer.name || items.length === 0 || !sellerName) {
      alert('Preencha os dados do cliente, vendedor e adicione produtos.');
      return;
    }

    // Determine final warranty text
    let finalWarranty = '';
    if (warrantyId === 'custom') {
      if (!customWarranty.trim()) {
        alert('Por favor, digite o texto da garantia personalizada.');
        return;
      }
      finalWarranty = customWarranty;
    } else {
      const opt = WARRANTY_OPTIONS.find(o => o.id === warrantyId);
      finalWarranty = opt ? opt.text : '';
    }

    const receipt: Receipt = {
      id: Date.now().toString(),
      sequenceNumber: currentSequence,
      date: new Date().toISOString(),
      customer,
      items,
      paymentMethod,
      sellerName,
      totalAmount,
      warrantyText: finalWarranty
    };

    try {
      // 1. Generate PDF
      const url = generateReceiptPDF(receipt, true); 
      setGeneratedPdfUrl(url);

      // 2. Save to Storage
      saveReceipt(receipt);
      incrementSequenceNumber();
      
      // 3. Update UI to Finalized State
      setIsFinalized(true);
      
    } catch (error) {
      console.error(error);
      alert('Erro ao gerar PDF. Tente novamente.');
    }
  };

  const handleStartNew = () => {
    // Reset Form
    setCustomer({
      name: '',
      phone: '',
      address: { street: '', number: '', complement: '', district: '', city: 'Belo Horizonte', state: 'MG', zip: '' }
    });
    setItems([]);
    setPaymentMethod(PaymentMethod.PIX);
    setGeneratedPdfUrl(null);
    setIsFinalized(false);
    setCurrentSequence(getNextSequenceNumber());
    setWarrantyId(WARRANTY_OPTIONS[0].id);
    setCustomWarranty('');
  };

  const handleShareWhatsApp = () => {
    const text = `*Comprovante Volevar*\n` +
      `Olá *${customer.name}*, segue o resumo da sua compra:\n\n` +
      items.map(i => `▪ ${i.quantity}x ${i.name}`).join('\n') +
      `\n\n*Total: ${totalAmount.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}*\n\n` +
      `_Por favor, veja o comprovante PDF detalhado em anexo._`;
    
    const encodedText = encodeURIComponent(text);
    const phone = customer.phone.replace(/\D/g, ''); // strip non-digits
    
    const link = phone.length >= 10 
      ? `https://wa.me/55${phone}?text=${encodedText}`
      : `https://wa.me/?text=${encodedText}`;
      
    window.open(link, '_blank');
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex justify-between items-center border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-800">Novo Comprovante #{currentSequence}</h2>
        {isFinalized && (
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
            <CheckCircle size={16} /> Salvo com sucesso
          </span>
        )}
      </div>

      {/* 1. Customer Data */}
      <section className={`space-y-4 transition-opacity ${isFinalized ? 'opacity-50 pointer-events-none' : ''}`}>
        <h3 className="text-lg font-semibold text-gray-700">Dados do Cliente</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input 
            type="text" placeholder="Nome Completo"
            className="w-full border p-2 rounded"
            value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})}
          />
          <input 
            type="text" placeholder="Telefone / WhatsApp"
            className="w-full border p-2 rounded"
            value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
             <input 
              type="text" placeholder="CEP (ex: 31130280)"
              className="w-full border p-2 rounded pr-8"
              value={customer.address.zip} 
              onChange={e => setCustomer({...customer, address: {...customer.address, zip: e.target.value}})}
              onBlur={handleCepBlur}
            />
            {isLoadingCep && <div className="absolute right-2 top-2.5 animate-spin h-5 w-5 border-2 border-blue-500 rounded-full border-t-transparent"></div>}
          </div>
          
          <input 
            type="text" placeholder="Rua" className="md:col-span-2 w-full border p-2 rounded"
            value={customer.address.street} onChange={e => setCustomer({...customer, address: {...customer.address, street: e.target.value}})}
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <input 
            type="text" placeholder="Número" className="w-full border p-2 rounded"
            value={customer.address.number} onChange={e => setCustomer({...customer, address: {...customer.address, number: e.target.value}})}
          />
          <input 
            type="text" placeholder="Comp." className="w-full border p-2 rounded"
            value={customer.address.complement} onChange={e => setCustomer({...customer, address: {...customer.address, complement: e.target.value}})}
          />
          <input 
            type="text" placeholder="Bairro" className="w-full border p-2 rounded"
            value={customer.address.district} onChange={e => setCustomer({...customer, address: {...customer.address, district: e.target.value}})}
          />
          <input 
            type="text" placeholder="Cidade" className="w-full border p-2 rounded"
            value={customer.address.city} onChange={e => setCustomer({...customer, address: {...customer.address, city: e.target.value}})}
          />
        </div>
      </section>

      <hr />

      {/* 2. Products */}
      <section className={`space-y-4 transition-opacity ${isFinalized ? 'opacity-50 pointer-events-none' : ''}`}>
        <h3 className="text-lg font-semibold text-gray-700">Itens do Pedido</h3>
        
        <ProductSelect onAddItem={handleAddItem} />

        {/* Warranty Selector - Placed immediately after Product Select */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mt-4">
          <label className="block text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
             <ShieldCheck size={18} /> Tipo de Garantia Aplicada
          </label>
          <select 
            className="w-full border border-blue-300 rounded-md p-2 text-sm text-gray-800"
            value={warrantyId}
            onChange={(e) => setWarrantyId(e.target.value)}
          >
            {WARRANTY_OPTIONS.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
            <option value="custom">Outro / Personalizado...</option>
          </select>
          
          {warrantyId === 'custom' ? (
             <textarea 
               className="w-full mt-2 p-2 border border-blue-300 rounded text-sm"
               rows={4}
               placeholder="Digite os termos de garantia para esta venda..."
               value={customWarranty}
               onChange={e => setCustomWarranty(e.target.value)}
             />
          ) : (
             <p className="mt-2 text-xs text-gray-600 italic bg-white p-2 rounded border border-gray-100">
               {WARRANTY_OPTIONS.find(o => o.id === warrantyId)?.text}
             </p>
          )}
        </div>

        {items.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-gray-200 bg-white border rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left">Produto</th>
                  <th className="px-4 py-2 text-center">Qtd</th>
                  <th className="px-4 py-2 text-right">Total</th>
                  <th className="px-4 py-2 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-gray-500">
                        {item.isPhone ? `IMEI: ${item.imei1}` : `SN: ${item.serial}`}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-center">{item.quantity}</td>
                    <td className="px-4 py-2 text-right">
                      {item.totalPrice.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <button onClick={() => handleRemoveItem(idx)} className="text-red-600 hover:text-red-800">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-100 font-bold">
                <tr>
                  <td colSpan={2} className="px-4 py-2 text-right">TOTAL:</td>
                  <td className="px-4 py-2 text-right">
                    {totalAmount.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <hr />

      {/* 3. Payment & Seller */}
      <section className={`grid grid-cols-1 md:grid-cols-2 gap-6 transition-opacity ${isFinalized ? 'opacity-50 pointer-events-none' : ''}`}>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Forma de Pagamento</label>
          <select 
            className="w-full border p-2 rounded bg-white"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
          >
            {Object.values(PaymentMethod).map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Vendedor</label>
          <input 
            type="text" 
            className="w-full border p-2 rounded"
            placeholder="Quem está vendendo?"
            value={sellerName}
            onChange={(e) => setSellerName(e.target.value)}
          />
        </div>
      </section>

      {/* Actions */}
      {!isFinalized ? (
        <div className="pt-4">
          <button 
            onClick={handleGenerateAndSave}
            className="w-full bg-green-600 text-white py-4 rounded-lg font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 text-lg shadow-lg"
          >
            <Save size={24} /> Gerar PDF e Finalizar
          </button>
        </div>
      ) : (
        <div className="bg-green-50 p-6 rounded-lg border border-green-200 space-y-4 mt-4">
          <div className="text-center text-green-800 mb-4">
            <p className="font-bold text-xl">Comprovante Gerado!</p>
            <p className="text-sm">O PDF deve ter sido baixado automaticamente.</p>
          </div>
          
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleShareWhatsApp}
              className="w-full bg-[#25D366] text-white py-3 rounded-lg font-bold hover:bg-[#20bd5a] transition-colors flex items-center justify-center gap-2"
            >
              <Share2 size={20} /> Enviar Resumo no WhatsApp
            </button>

            <div className="flex gap-3">
               {generatedPdfUrl && (
                 <a 
                   href={generatedPdfUrl} 
                   download={`Comprovante_Volevar_${currentSequence}.pdf`}
                   className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 flex items-center justify-center gap-2"
                 >
                   <Save size={20} /> Baixar Novamente
                 </a>
               )}
               
               <button 
                 onClick={handleStartNew}
                 className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
               >
                 <RefreshCw size={20} /> Novo Comprovante
               </button>
            </div>

            <button 
               onClick={() => onSaveSuccess && onSaveSuccess()}
               className="w-full text-gray-500 py-2 text-sm hover:text-gray-700 flex items-center justify-center gap-1"
            >
              Ir para o Histórico <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};