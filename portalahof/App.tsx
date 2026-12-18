import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { LastPostCard } from './components/LastPostCard';
import { GeneratorCard } from './components/GeneratorCard';
import { FooterShortcuts } from './components/FooterShortcuts';
import { ManualSetModal } from './components/ManualSetModal';
import { GlossaryModal } from './components/GlossaryModal';
import { SettingsModal } from './components/SettingsModal';
import { 
  getSavedPost, 
  savePost, 
  clearSavedPost, 
  getAppSettings, 
  saveAppSettings, 
  getGlossary, 
  saveGlossary, 
  clearAllAppData 
} from './utils/storage';
import { SavedPost, AppSettings, GlossaryItem } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'instagram' | 'tiktok'>('instagram');
  
  const [instagramPost, setInstagramPost] = useState<SavedPost | null>(null);
  const [tiktokPost, setTiktokPost] = useState<SavedPost | null>(null);
  const [settings, setSettings] = useState<AppSettings>(getAppSettings());
  const [glossary, setGlossary] = useState<GlossaryItem[]>(getGlossary());

  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isGlossaryModalOpen, setIsGlossaryModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const [loadedPostForGenerator, setLoadedPostForGenerator] = useState<{ link: string; caption: string; memberName: string } | null>(null);

  // Load saved posts on mount
  useEffect(() => {
    setInstagramPost(getSavedPost('instagram'));
    setTiktokPost(getSavedPost('tiktok'));
  }, []);

  const handleSaveLastPost = (postData: { link: string; caption: string; memberName: string; memberEmoji: string }) => {
    const now = new Date();
    const timestamp = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const newPost: SavedPost = {
      link: postData.link,
      caption: postData.caption,
      memberName: postData.memberName,
      memberEmoji: postData.memberEmoji,
      timestamp,
      network: activeTab,
    };

    savePost(activeTab, newPost);

    if (activeTab === 'instagram') {
      setInstagramPost(newPost);
    } else {
      setTiktokPost(newPost);
    }
  };

  const handleClearPost = (net: 'instagram' | 'tiktok') => {
    clearSavedPost(net);
    if (net === 'instagram') {
      setInstagramPost(null);
    } else {
      setTiktokPost(null);
    }
  };

  const handleManualSave = (post: SavedPost) => {
    savePost(post.network, post);
    if (post.network === 'instagram') {
      setInstagramPost(post);
    } else {
      setTiktokPost(post);
    }
  };

  const handleClearAll = () => {
    clearAllAppData();
    setInstagramPost(null);
    setTiktokPost(null);
    setSettings(getAppSettings());
    setGlossary(getGlossary());
  };

  const currentSavedPost = activeTab === 'instagram' ? instagramPost : tiktokPost;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF5F8] via-[#FFEDF3] to-[#FFD6E7] text-[#5E4952] flex flex-col font-['Quicksand',sans-serif] relative overflow-x-hidden">
      {/* Decorative floating hearts in background */}
      <div className="absolute top-1/4 left-4 text-pink-200/60 text-3xl animate-bounce pointer-events-none select-none" style={{ animationDuration: '4s' }}>💖</div>
      <div className="absolute top-1/3 right-6 text-pink-200/50 text-2xl animate-bounce pointer-events-none select-none" style={{ animationDuration: '5s', animationDelay: '1s' }}>🤍</div>
      <div className="absolute bottom-20 left-10 text-pink-200/50 text-3xl animate-bounce pointer-events-none select-none" style={{ animationDuration: '6s', animationDelay: '2s' }}>💗</div>
      <div className="absolute bottom-1/4 right-12 text-pink-200/60 text-2xl animate-bounce pointer-events-none select-none" style={{ animationDuration: '4.5s', animationDelay: '1.5s' }}>🤍</div>

      {/* Header with Retro Title & Instagram/TikTok Pill Menu */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Container / Card */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 pb-12 z-10">
        <div className="bg-white rounded-3xl shadow-[0_10px_30px_rgba(255,180,205,0.25)] border border-[#FFD2E2] p-6 sm:p-8 backdrop-blur-sm">
          
          {/* Top Section: Last Saved Post */}
          <LastPostCard
            network={activeTab}
            savedPost={currentSavedPost}
            onClear={() => handleClearPost(activeTab)}
            onOpenManualSet={() => setIsManualModalOpen(true)}
            onLoadIntoGenerator={(post) => {
              setLoadedPostForGenerator({
                link: post.link,
                caption: post.caption,
                memberName: post.memberName,
              });
            }}
          />

          {/* Dotted separator */}
          <div className="border-b border-dashed border-[#FFD2E2] my-6"></div>

          {/* Bottom Section: Generator Card */}
          <GeneratorCard
            key={activeTab} // Reset component state when switching network tab
            network={activeTab}
            glossary={glossary}
            onSaveLastPost={handleSaveLastPost}
            initialLoadPost={loadedPostForGenerator}
          />

          {/* Footer Shortcuts inside or right below the card */}
          <FooterShortcuts
            activeTab={activeTab}
            settings={settings}
            onOpenGlossary={() => setIsGlossaryModalOpen(true)}
            onOpenSettings={() => setIsSettingsModalOpen(true)}
          />
        </div>

        {/* Footer credits */}
        <footer className="text-center mt-6 text-xs text-[#E57FA2]/80 font-medium select-none">
          Portal AHOF | Brasil • Feito com 💖 para os fãs do AHOF (아홉)
        </footer>
      </main>

      {/* Modals */}
      <ManualSetModal
        network={activeTab}
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSave={handleManualSave}
      />

      <GlossaryModal
        isOpen={isGlossaryModalOpen}
        onClose={() => setIsGlossaryModalOpen(false)}
        glossary={glossary}
        onSaveGlossary={(items) => {
          saveGlossary(items);
          setGlossary(items);
        }}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onSaveSettings={(newSettings) => {
          saveAppSettings(newSettings);
          setSettings(newSettings);
        }}
        onClearAllData={handleClearAll}
      />
    </div>
  );
}
