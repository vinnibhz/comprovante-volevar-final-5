import React, { useState } from 'react';
import { ReceiptForm } from './ReceiptForm';
import { History } from './History';
import { ProductSettings } from './ProductSettings';
import { FileText, History as HistoryIcon, Settings, Menu } from 'lucide-react';

enum Tab {
  NEW_RECEIPT = 'new',
  HISTORY = 'history',
  SETTINGS = 'settings'
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.NEW_RECEIPT);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.NEW_RECEIPT:
        return <ReceiptForm onSaveSuccess={() => setActiveTab(Tab.HISTORY)} />;
      case Tab.HISTORY:
        return <History />;
      case Tab.SETTINGS:
        return <ProductSettings />;
      default:
        return <ReceiptForm />;
    }
  };

  const NavItem = ({ tab, label, icon: Icon }: { tab: Tab; label: string; icon: any }) => (
    <button
      onClick={() => {
        setActiveTab(tab);
        setMobileMenuOpen(false);
      }}
      className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-colors w-full md:w-auto ${
        activeTab === tab 
          ? 'bg-blue-600 text-white font-medium' 
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-gray-900">Volevar NF-e</span>
            </div>
            
            {/* Desktop Nav */}
            <nav className="hidden md:flex space-x-2">
              <NavItem tab={Tab.NEW_RECEIPT} label="Novo Comprovante" icon={FileText} />
              <NavItem tab={Tab.HISTORY} label="Histórico" icon={HistoryIcon} />
              <NavItem tab={Tab.SETTINGS} label="Produtos/Modelos" icon={Settings} />
            </nav>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg absolute w-full">
            <NavItem tab={Tab.NEW_RECEIPT} label="Novo Comprovante" icon={FileText} />
            <NavItem tab={Tab.HISTORY} label="Histórico" icon={HistoryIcon} />
            <NavItem tab={Tab.SETTINGS} label="Produtos/Modelos" icon={Settings} />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[500px]">
          {renderContent()}
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Volevar Xiaomi - Sistema Interno
        </div>
      </footer>
    </div>
  );
}