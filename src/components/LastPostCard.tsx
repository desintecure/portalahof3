import React, { useState } from 'react';
import { SavedPost } from '../types';
import { ExternalLink, Copy, Check, Trash2, Edit3, Bookmark } from 'lucide-react';

interface LastPostCardProps {
  network: 'instagram' | 'tiktok';
  savedPost: SavedPost | null;
  onClear: () => void;
  onOpenManualSet: () => void;
  onLoadIntoGenerator: (post: SavedPost) => void;
}

export const LastPostCard: React.FC<LastPostCardProps> = ({
  network,
  savedPost,
  onClear,
  onOpenManualSet,
  onLoadIntoGenerator,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const networkName = network === 'instagram' ? 'Instagram' : 'TikTok';

  const handleCopyLink = (e: React.MouseEvent, link: string) => {
    e.stopPropagation();
    const fullLink = link.startsWith('http') ? link : `https://${link}`;
    navigator.clipboard.writeText(fullLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="bg-[#FFF9FB] border border-[#FFD2E2] rounded-2xl p-4 sm:p-5 shadow-sm transition-all hover:shadow-md mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-[#E57FA2] font-semibold text-sm sm:text-base">
          <Bookmark className="w-4 h-4 text-[#FF9EBC]" />
          <span>Último post salvo no {networkName}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenManualSet}
            className="text-xs font-medium text-[#E57FA2] hover:text-[#d1688d] bg-[#FFE0EC] hover:bg-[#ffd1e3] px-2.5 py-1 rounded-full transition-colors cursor-pointer flex items-center gap-1"
            title="Definir manualmente onde parou"
          >
            <Edit3 className="w-3 h-3" />
            <span>Definir manualmente</span>
          </button>
          {savedPost && (
            <button
              onClick={() => {
                if (window.confirm(`Deseja realmente limpar o registro salvo no ${networkName}?`)) {
                  onClear();
                }
              }}
              className="text-xs font-medium text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded-full transition-colors cursor-pointer flex items-center gap-1"
              title="Limpar registro"
            >
              <Trash2 className="w-3 h-3" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </div>

      {savedPost ? (
        <div className="bg-white rounded-xl p-3.5 border border-[#FFD2E2]/60 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">{savedPost.memberEmoji}</span>
              <span className="font-semibold text-[#5E4952] text-sm sm:text-base">{savedPost.memberName}</span>
            </div>
            <span className="text-xs text-gray-400">{savedPost.timestamp}</span>
          </div>

          {savedPost.caption && (
            <p className="text-xs sm:text-sm text-[#5E4952]/90 italic bg-[#FFF5F8] p-2 rounded-lg border border-[#FFE0EC] line-clamp-2">
              "{savedPost.caption}"
            </p>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-gray-100 mt-1">
            <a
              href={savedPost.link.startsWith('http') ? savedPost.link : `https://${savedPost.link}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#E57FA2] hover:underline flex items-center gap-1 truncate max-w-[200px] sm:max-w-xs"
              title={savedPost.link}
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              <span className="truncate">{savedPost.link}</span>
            </a>

            <div className="flex items-center gap-1.5">
              <button
                onClick={(e) => handleCopyLink(e, savedPost.link)}
                className="text-[11px] bg-[#FFE0EC] hover:bg-[#ffd1e3] text-[#E57FA2] px-2 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
                title="Copiar link"
              >
                {copiedLink ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedLink ? 'Copiado!' : 'Copiar link'}</span>
              </button>
              <button
                onClick={() => onLoadIntoGenerator(savedPost)}
                className="text-[11px] bg-[#FF9EBC] hover:bg-[#f48bb0] text-white px-2.5 py-1 rounded-md transition-colors cursor-pointer shadow-xs"
                title="Carregar dados no gerador abaixo"
              >
                Carregar no gerador
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white/60 rounded-xl p-4 text-center border border-dashed border-[#FFD2E2]">
          <p className="text-xs sm:text-sm text-gray-400">
            Nenhum post salvo no {networkName} ainda.
          </p>
          <button
            onClick={onOpenManualSet}
            className="mt-2 text-xs text-[#E57FA2] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <span>+ Adicionar manualmente o último post</span>
          </button>
        </div>
      )}
    </div>
  );
};
