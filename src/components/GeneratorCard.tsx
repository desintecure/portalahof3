import React, { useState, useEffect } from 'react';
import { OFFICIAL_MEMBERS, Member, GlossaryItem } from '../types';
import { cleanPostLink, generatePostText } from '../utils/formatter';
import { Sparkles, Copy, Check, BookmarkCheck, RefreshCw, AlertCircle, Link as LinkIcon, MessageSquare, Users } from 'lucide-react';

interface GeneratorCardProps {
  network: 'instagram' | 'tiktok';
  glossary: GlossaryItem[];
  onSaveLastPost: (postData: { link: string; caption: string; memberName: string; memberEmoji: string }) => void;
  initialLoadPost?: { link: string; caption: string; memberName: string } | null;
}

export const GeneratorCard: React.FC<GeneratorCardProps> = ({
  network,
  glossary,
  onSaveLastPost,
  initialLoadPost,
}) => {
  const [linkInput, setLinkInput] = useState('');
  const [captionInput, setCaptionInput] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(['shuaibo']);
  const [tone, setTone] = useState<'natural' | 'literal' | 'fofo'>('natural');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [translatedCaption, setTranslatedCaption] = useState('');
  const [generatedPostText, setGeneratedPostText] = useState('');
  const [copiedPost, setCopiedPost] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Handle loading from last post card
  useEffect(() => {
    if (initialLoadPost) {
      setLinkInput(initialLoadPost.link || '');
      setCaptionInput(initialLoadPost.caption || '');
    }
  }, [initialLoadPost]);

  // Clean link automatically on blur or change
  const [isFetchingCaption, setIsFetchingCaption] = useState(false);

  const fetchCaptionFromLink = async (urlToFetch: string) => {
    if (!urlToFetch || (!urlToFetch.includes('instagram.com') && !urlToFetch.includes('tiktok.com') && !urlToFetch.includes('vt.tiktok.com'))) {
      return;
    }

    setIsFetchingCaption(true);
    try {
      const res = await fetch('/api/fetch-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToFetch }),
      });
      const data = await res.json();
      if (data.caption) {
        setCaptionInput(data.caption);
      }
    } catch (e) {
      console.error('Error fetching caption:', e);
    } finally {
      setIsFetchingCaption(false);
    }
  };

  const handleLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLinkInput(val);
  };

  const handleLinkBlur = () => {
    if (linkInput.trim() && network === 'instagram') {
      fetchCaptionFromLink(linkInput);
    }
  };

  const handleMemberToggle = (memberId: string) => {
    const member = OFFICIAL_MEMBERS.find(m => m.id === memberId);
    if (!member) return;

    if (member.isGroup) {
      // If group is selected, select only group
      setSelectedMemberIds([memberId]);
      return;
    }

    // If group was selected, remove it and select this member
    let current = selectedMemberIds.filter(id => {
      const m = OFFICIAL_MEMBERS.find(item => item.id === id);
      return !m?.isGroup;
    });

    if (current.includes(memberId)) {
      current = current.filter(id => id !== memberId);
      if (current.length === 0) current = ['shuaibo']; // Keep at least one
    } else {
      current.push(memberId);
    }
    setSelectedMemberIds(current);
  };

  // Build combined member name & emoji string
  const getFormattedMemberString = () => {
    const selected = OFFICIAL_MEMBERS.filter(m => selectedMemberIds.includes(m.id));
    if (selected.length === 0) return { name: 'Shuaibo', emoji: '🐸' };
    
    if (selected.length === 1) {
      return { name: selected[0].name, emoji: selected[0].emoji };
    }

    // Multiple members
    const names = selected.map(s => s.name).join(' e ');
    const emojis = selected.map(s => s.emoji).join('');
    return { name: names, emoji: emojis };
  };

  const handleGenerate = async () => {
    setErrorMsg('');
    setIsGenerating(true);

    try {
      let finalTranslated = captionInput.trim();

      if (captionInput.trim()) {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            caption: captionInput,
            tone,
            glossary,
          }),
        });

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          finalTranslated = captionInput;
        } else {
          const data = await response.json();
          if (data.error) {
            throw new Error(data.error);
          }
          finalTranslated = data.translated || captionInput;
        }
      }

      setTranslatedCaption(finalTranslated);

      const { name, emoji } = getFormattedMemberString();
      const networkLabel = network === 'instagram' ? 'Instagram' : 'TikTok';

      const fullText = generatePostText({
        memberName: name,
        memberEmoji: emoji,
        network: networkLabel,
        caption: finalTranslated,
        link: linkInput,
      });

      setGeneratedPostText(fullText);

      // Automatically save as last post upon generating
      if (linkInput.trim()) {
        onSaveLastPost({
          link: linkInput,
          caption: finalTranslated || captionInput,
          memberName: name,
          memberEmoji: emoji,
        });
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Erro ao gerar descrição com Gemini.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Update generated text if result textarea is manually edited
  const handleResultChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setGeneratedPostText(e.target.value);
  };

  const handleCopyPost = () => {
    if (!generatedPostText) return;
    navigator.clipboard.writeText(generatedPostText);
    setCopiedPost(true);
    setTimeout(() => setCopiedPost(false), 2000);
  };

  const handleSaveLast = () => {
    if (!linkInput.trim()) {
      alert('Por favor, informe o link do post antes de salvar.');
      return;
    }
    const { name, emoji } = getFormattedMemberString();
    onSaveLastPost({
      link: linkInput,
      caption: translatedCaption || captionInput,
      memberName: name,
      memberEmoji: emoji,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const charCount = generatedPostText.length;
  const isOverLimit = charCount > 280;

  return (
    <div className="flex flex-col gap-5">
      {/* Box 1: Link do post */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs sm:text-sm font-semibold text-[#E57FA2] flex items-center gap-1.5">
          <LinkIcon className="w-4 h-4 text-[#FF9EBC]" />
          <span>Caixa 1 — Link do post</span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={linkInput}
            onChange={handleLinkChange}
            onBlur={handleLinkBlur}
            placeholder="Cole o link aqui (ex: instagram.com/p/... ou vt.tiktok.com/...)"
            className="w-full bg-[#FFF9FB] border border-[#FFD2E2] rounded-xl px-3.5 py-2.5 text-sm text-[#5E4952] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF9EBC] transition-all"
          />
        </div>
        {linkInput && (
          <p className="text-[11px] text-gray-400 pl-1">
            Link limpo automático: <span className="text-[#E57FA2] font-mono">{cleanPostLink(linkInput)}</span>
          </p>
        )}
      </div>

      {/* Box 2: Legenda original */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs sm:text-sm font-semibold text-[#E57FA2] flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-[#FF9EBC]" />
          <span>Caixa 2 — Legenda original (Coreano, Inglês, Emojis...)</span>
        </label>
        <textarea
          rows={3}
          value={captionInput}
          onChange={(e) => setCaptionInput(e.target.value)}
          placeholder="Cole a legenda original aqui (ou deixe vazio se o post tiver apenas mídia/emojis)"
          className="w-full bg-[#FFF9FB] border border-[#FFD2E2] rounded-xl p-3 text-sm text-[#5E4952] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF9EBC] transition-all resize-y"
        />
      </div>

      {/* Seleção de membro(s) */}
      <div className="flex flex-col gap-2">
        <label className="text-xs sm:text-sm font-semibold text-[#E57FA2] flex items-center gap-1.5">
          <Users className="w-4 h-4 text-[#FF9EBC]" />
          <span>Seleção de Membro(s) / Grupo</span>
        </label>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {OFFICIAL_MEMBERS.map((member) => {
            const isSelected = selectedMemberIds.includes(member.id);
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => handleMemberToggle(member.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer select-none ${
                  isSelected
                    ? 'bg-[#FF9EBC] text-white shadow-sm ring-2 ring-white scale-105'
                    : 'bg-[#FFF9FB] border border-[#FFD2E2] text-[#5E4952] hover:bg-[#FFE0EC]'
                }`}
              >
                <span>{member.emoji}</span>
                <span>{member.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tom da tradução */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FFF5F8] p-3 rounded-xl border border-[#FFE0EC]">
        <span className="text-xs font-semibold text-[#E57FA2]">Tom da tradução:</span>
        <div className="flex items-center gap-2">
          {(
            [
              { id: 'natural', label: 'Natural' },
              { id: 'literal', label: 'Mais literal' },
              { id: 'fofo', label: 'Mais fofo' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTone(t.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                tone === t.id
                  ? 'bg-[#FFA9C6] text-white font-semibold'
                  : 'bg-white text-[#5E4952] border border-[#FFD2E2] hover:bg-[#FFE0EC]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Botão Gerar descrição */}
      <button
        type="button"
        onClick={handleGenerate}
        disabled={isGenerating}
        className="w-full bg-gradient-to-r from-[#FF9EBC] to-[#FFA9C6] hover:from-[#f48bb0] hover:to-[#ff9ebc] text-white font-semibold py-3 px-6 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 select-none text-base"
      >
        {isGenerating ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span>Traduzindo e gerando com Gemini...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            <span>Gerar descrição</span>
          </>
        )}
      </button>

      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Caixa de resultado (editável) */}
      {(generatedPostText || isGenerating) && (
        <div className="flex flex-col gap-2 pt-2 border-t border-[#FFD2E2]">
          <div className="flex items-center justify-between">
            <label className="text-xs sm:text-sm font-semibold text-[#E57FA2]">
              Resultado para o X (Twitter) — Editável:
            </label>
            <span className={`text-xs font-mono font-medium ${isOverLimit ? 'text-rose-500 font-bold' : 'text-gray-400'}`}>
              {charCount}/280
            </span>
          </div>

          <textarea
            rows={6}
            value={generatedPostText}
            onChange={handleResultChange}
            className="w-full bg-white border border-[#FFD2E2] rounded-xl p-3.5 text-sm sm:text-base text-[#5E4952] font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF9EBC] transition-all resize-y shadow-inner"
          />

          {isOverLimit && (
            <p className="text-[11px] text-rose-500 font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              O texto ultrapassou o limite padrão de 280 caracteres do X.
            </p>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleCopyPost}
              className="bg-[#FF9EBC] hover:bg-[#f48bb0] text-white text-xs sm:text-sm font-semibold py-2 px-5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {copiedPost ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
              <span>{copiedPost ? 'Copiado!' : 'Copiar postagem'}</span>
            </button>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="bg-[#FFE0EC] hover:bg-[#ffd1e3] text-[#E57FA2] text-xs sm:text-sm font-medium py-2 px-4 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Regerar</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
