import React, { useState } from 'react';
import { AppSettings } from '../types';
import { X, Save, Trash2, Settings as SettingsIcon } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  onClearAllData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onClearAllData,
}) => {
  const [formData, setFormData] = useState<AppSettings>(settings);

  if (!isOpen) return null;

  const handleChange = (field: keyof AppSettings, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    onClose();
  };

  const handleResetData = () => {
    if (window.confirm('Tem certeza que deseja apagar TODOS os dados salvos (posts recentes, configurações e glossário)? Esta ação não pode ser desfeita.')) {
      onClearAllData();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#FFD2E2] relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <SettingsIcon className="w-5 h-5 text-[#FF9EBC]" />
          <h3 className="text-xl font-bold text-[#E57FA2] font-['Fredoka',sans-serif]">
            Configurações & Links Externos
          </h3>
        </div>
        <p className="text-xs text-gray-500 mb-5">
          Configure as URLs dos sites de download e perfis oficiais do AHOF usados no rodapé.
        </p>

        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#5E4952] mb-1">Site de Download do Instagram:</label>
            <input
              type="url"
              required
              value={formData.igDownloadUrl}
              onChange={(e) => handleChange('igDownloadUrl', e.target.value)}
              className="w-full bg-[#FFF9FB] border border-[#FFD2E2] rounded-xl px-3.5 py-2 text-xs text-[#5E4952] focus:outline-none focus:ring-2 focus:ring-[#FF9EBC]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E4952] mb-1">Site de Download do TikTok:</label>
            <input
              type="url"
              required
              value={formData.ttDownloadUrl}
              onChange={(e) => handleChange('ttDownloadUrl', e.target.value)}
              className="w-full bg-[#FFF9FB] border border-[#FFD2E2] rounded-xl px-3.5 py-2 text-xs text-[#5E4952] focus:outline-none focus:ring-2 focus:ring-[#FF9EBC]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E4952] mb-1">Perfil Oficial do AHOF no Instagram:</label>
            <input
              type="url"
              required
              value={formData.igProfileUrl}
              onChange={(e) => handleChange('igProfileUrl', e.target.value)}
              className="w-full bg-[#FFF9FB] border border-[#FFD2E2] rounded-xl px-3.5 py-2 text-xs text-[#5E4952] focus:outline-none focus:ring-2 focus:ring-[#FF9EBC]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E4952] mb-1">Perfil Oficial do AHOF no TikTok:</label>
            <input
              type="url"
              required
              value={formData.ttProfileUrl}
              onChange={(e) => handleChange('ttProfileUrl', e.target.value)}
              className="w-full bg-[#FFF9FB] border border-[#FFD2E2] rounded-xl px-3.5 py-2 text-xs text-[#5E4952] focus:outline-none focus:ring-2 focus:ring-[#FF9EBC]"
            />
          </div>

          <div className="pt-2 border-t border-[#FFD2E2]/60 flex items-center justify-between">
            <button
              type="button"
              onClick={handleResetData}
              className="text-xs text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-2 rounded-xl transition-colors flex items-center gap-1 cursor-pointer font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar todos os dados</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl text-xs font-medium text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-[#FF9EBC] hover:bg-[#f48bb0] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Salvar</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
