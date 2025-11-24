import React, { useState, useEffect } from 'react';
import { ProductModel } from './types';
import { CATEGORIES } from './constants';
import { getProducts, saveProducts, saveLogo, getLogo, saveSignature, getSignature } from './storageService';
import { Trash2, Plus, Upload, PenTool } from 'lucide-react';

export const ProductSettings: React.FC = () => {
  const [products, setProducts] = useState<ProductModel[]>([]);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState(CATEGORIES[0]);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [signaturePreview, setSignaturePreview] = useState<string | null>(null);

  useEffect(() => {
    setProducts(getProducts());
    setLogoPreview(getLogo());
    setSignaturePreview(getSignature());
  }, []);

  const handleAdd = () => {
    if (!newProdName) return;
    const newItem: ProductModel = {
      id: Date.now().toString(),
      category: newProdCat,
      name: newProdName
    };
    const updated = [...products, newItem];
    setProducts(updated);
    saveProducts(updated);
    setNewProdName('');
  };

  const handleDelete = (id: string) => {
    if(!window.confirm('Remover este produto da lista?')) return;
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    saveProducts(updated);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        saveLogo(base64);
        setLogoPreview(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        saveSignature(base64);
        setSignaturePreview(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6 space-y-8">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Logo Settings */}
        <section className="bg-white border rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
             Logo do Comprovante
          </h3>
          <div className="flex flex-col items-center gap-4">
            <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded flex items-center justify-center overflow-hidden bg-gray-50">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" className="object-contain w-full h-full" />
              ) : (
                <span className="text-gray-400 text-sm">Sem Logo</span>
              )}
            </div>
            <label className="cursor-pointer w-full bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md shadow-sm text-sm font-medium text-gray-700 flex items-center justify-center gap-2">
              <Upload size={16} /> Carregar Logo
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            </label>
          </div>
        </section>

        {/* Signature Settings */}
        <section className="bg-white border rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <PenTool size={18} /> Assinatura do Responsável
          </h3>
          <div className="flex flex-col items-center gap-4">
            <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded flex items-center justify-center overflow-hidden bg-gray-50">
              {signaturePreview ? (
                <img src={signaturePreview} alt="Assinatura" className="object-contain w-full h-full" />
              ) : (
                <span className="text-gray-400 text-sm">Sem Assinatura</span>
              )}
            </div>
            <div className="text-xs text-center text-gray-500 mb-1">
              A assinatura substituirá a linha pontilhada no PDF. <br/> Recomendo imagem PNG com fundo transparente.
            </div>
            <label className="cursor-pointer w-full bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md shadow-sm text-sm font-medium text-gray-700 flex items-center justify-center gap-2">
              <Upload size={16} /> Carregar Assinatura
              <input type="file" accept="image/*" className="hidden" onChange={handleSignatureUpload} />
            </label>
          </div>
        </section>
      </div>

      {/* Product List Settings */}
      <section>
        <h3 className="text-lg font-bold text-gray-800 mb-4">Gerenciar Produtos Pré-definidos</h3>
        
        {/* Add New */}
        <div className="flex flex-col md:flex-row gap-3 mb-6 bg-gray-50 p-4 rounded-lg">
          <select 
            value={newProdCat} 
            onChange={e => setNewProdCat(e.target.value)}
            className="border p-2 rounded"
          >
            {CATEGORIES.filter(c => c !== 'OUTROS').map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input 
            type="text" 
            placeholder="Nome do Modelo" 
            className="border p-2 rounded flex-grow"
            value={newProdName}
            onChange={e => setNewProdName(e.target.value)}
          />
          <button 
            onClick={handleAdd}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2 justify-center"
          >
            <Plus size={18} /> Adicionar
          </button>
        </div>

        {/* List */}
        <div className="bg-white border rounded-lg overflow-hidden">
          {CATEGORIES.filter(c => c !== 'OUTROS').map(category => (
            <div key={category}>
              <div className="bg-gray-100 px-4 py-2 font-semibold text-gray-700 text-sm border-b border-t first:border-t-0 border-gray-200">
                {category}
              </div>
              <ul className="divide-y divide-gray-100">
                {products.filter(p => p.category === category).map(p => (
                  <li key={p.id} className="px-4 py-3 flex justify-between items-center hover:bg-gray-50">
                    <span className="text-gray-800">{p.name}</span>
                    <button onClick={() => handleDelete(p.id)} className="text-gray-400 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};