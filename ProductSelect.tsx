import React, { useState, useEffect } from 'react';
import { ProductItem, ProductModel } from './types';
import { CATEGORIES } from './constants';
import { getProducts } from './storageService';
import { Plus, Trash2 } from 'lucide-react';

interface ProductSelectProps {
  onAddItem: (item: ProductItem) => void;
}

export const ProductSelect: React.FC<ProductSelectProps> = ({ onAddItem }) => {
  const [availableProducts, setAvailableProducts] = useState<ProductModel[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(CATEGORIES[0]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  
  // Form State
  const [isManual, setIsManual] = useState(false);
  const [manualName, setManualName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState('');
  const [imei1, setImei1] = useState('');
  const [imei2, setImei2] = useState('');
  const [serial, setSerial] = useState('');
  const [isPhone, setIsPhone] = useState(true);

  useEffect(() => {
    setAvailableProducts(getProducts());
  }, []);

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cat = e.target.value;
    setSelectedCategory(cat);
    if (cat === 'OUTROS') {
      setIsManual(true);
      setSelectedProductId('');
    } else {
      setIsManual(false);
      setSelectedProductId('');
    }
  };

  const filteredProducts = availableProducts.filter(p => p.category === selectedCategory);

  const handleAdd = () => {
    let finalName = '';
    
    if (isManual) {
      if (!manualName) return alert('Digite o nome do produto');
      finalName = manualName;
    } else {
      if (!selectedProductId) return alert('Selecione um produto');
      const prod = availableProducts.find(p => p.id === selectedProductId);
      if (prod) finalName = prod.name;
    }

    if (!unitPrice) return alert('Digite o valor');

    const price = parseFloat(unitPrice.replace(',', '.'));
    
    const newItem: ProductItem = {
      name: finalName,
      quantity,
      unitPrice: price,
      totalPrice: price * quantity,
      isPhone,
      imei1: isPhone ? imei1 : undefined,
      imei2: isPhone ? imei2 : undefined,
      serial: !isPhone ? serial : undefined
    };

    onAddItem(newItem);

    // Reset fields
    setManualName('');
    setQuantity(1);
    setUnitPrice('');
    setImei1('');
    setImei2('');
    setSerial('');
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
      <h3 className="font-semibold text-gray-700 flex items-center gap-2">
        <Plus className="w-4 h-4" /> Adicionar Produto
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Category Select */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
          <select 
            className="w-full border-gray-300 rounded-md shadow-sm p-2 border"
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Product Select or Manual Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Produto</label>
          {isManual ? (
            <input 
              type="text" 
              placeholder="Digite o nome do produto..." 
              className="w-full border-gray-300 rounded-md shadow-sm p-2 border"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
            />
          ) : (
            <select 
              className="w-full border-gray-300 rounded-md shadow-sm p-2 border"
              value={selectedProductId}
              onChange={(e) => {
                if(e.target.value === 'manual') {
                  setIsManual(true);
                  setSelectedCategory('OUTROS');
                } else {
                  setSelectedProductId(e.target.value);
                }
              }}
            >
              <option value="">Selecione...</option>
              {filteredProducts.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
              <option value="manual">Outros...</option>
            </select>
          )}
        </div>

        {/* Quantity & Price */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Qtd</label>
            <input 
              type="number" 
              min="1"
              className="w-full border-gray-300 rounded-md shadow-sm p-2 border"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Valor Unit. (R$)</label>
            <input 
              type="number" 
              step="0.01"
              placeholder="0,00"
              className="w-full border-gray-300 rounded-md shadow-sm p-2 border"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
            />
          </div>
        </div>

        {/* Type Toggle */}
        <div className="flex items-center pt-6">
           <label className="flex items-center space-x-2 cursor-pointer">
             <input 
               type="checkbox" 
               checked={isPhone} 
               onChange={(e) => setIsPhone(e.target.checked)}
               className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
             />
             <span className="text-sm font-medium text-gray-700">É Celular? (Habilita IMEI)</span>
           </label>
        </div>
      </div>

      {/* Identifiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isPhone ? (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">IMEI 1</label>
              <input 
                type="text" 
                className="w-full border-gray-300 rounded-md shadow-sm p-2 border font-mono text-sm"
                value={imei1}
                onChange={(e) => setImei1(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">IMEI 2 (Opcional)</label>
              <input 
                type="text" 
                className="w-full border-gray-300 rounded-md shadow-sm p-2 border font-mono text-sm"
                value={imei2}
                onChange={(e) => setImei2(e.target.value)}
              />
            </div>
          </>
        ) : (
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Serial Number</label>
            <input 
              type="text" 
              className="w-full border-gray-300 rounded-md shadow-sm p-2 border font-mono text-sm"
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
            />
          </div>
        )}
      </div>

      <button 
        onClick={handleAdd}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium flex justify-center items-center gap-2"
      >
        <Plus size={18} /> Adicionar Item à Lista
      </button>
    </div>
  );
};