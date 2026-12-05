import React, { useState } from 'react';
import { Code2, FileText, Palette, Presentation } from 'lucide-react';
import { ProductCategory } from '../types';

export function getCategoryMeta(category: ProductCategory) {
  switch (category) {
    case 'Word':
      return {
        label: 'Word',
        shortLabel: 'Word',
        extHint: '.doc, .docx',
        bgClass: 'bg-sky-500/15',
        textClass: 'text-sky-300',
        borderClass: 'border-sky-500/30',
        gradientClass: 'from-sky-500 to-blue-600',
        Icon: FileText,
      };
    case 'PowerPoint (PPT)':
      return {
        label: 'PowerPoint (PPT)',
        shortLabel: 'PPT',
        extHint: '.ppt, .pptx',
        bgClass: 'bg-orange-500/15',
        textClass: 'text-orange-300',
        borderClass: 'border-orange-500/30',
        gradientClass: 'from-orange-500 to-rose-500',
        Icon: Presentation,
      };
    case 'Scratch':
      return {
        label: 'Scratch',
        shortLabel: 'Scratch',
        extHint: '.sb3 hoặc link Scratch',
        bgClass: 'bg-amber-500/15',
        textClass: 'text-amber-300',
        borderClass: 'border-amber-500/30',
        gradientClass: 'from-amber-400 to-orange-500',
        Icon: Code2,
      };
    case 'Paint':
      return {
        label: 'Paint',
        shortLabel: 'Paint',
        extHint: '.png, .jpg',
        bgClass: 'bg-emerald-500/15',
        textClass: 'text-emerald-300',
        borderClass: 'border-emerald-500/30',
        gradientClass: 'from-emerald-500 to-teal-600',
        Icon: Palette,
      };
  }
}

interface CategoryArtworkProps {
  category: ProductCategory;
  thumbnailUrl?: string;
  title: string;
  className?: string;
}

export const CategoryArtwork: React.FC<CategoryArtworkProps> = ({
  category,
  thumbnailUrl,
  title,
  className = 'w-full h-full',
}) => {
  const [imgError, setImgError] = useState(false);
  const meta = getCategoryMeta(category);
  const Icon = meta.Icon;

  if (thumbnailUrl && !imgError) {
    return (
      <img
        src={thumbnailUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-cover`}
      />
    );
  }

  // Giao diện minh họa dự phòng sắc nét bằng CSS/SVG theo đúng nhóm sản phẩm
  return (
    <div
      className={`${className} relative overflow-hidden bg-gradient-to-br ${meta.gradientClass} flex flex-col items-center justify-center p-6 text-white select-none`}
    >
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #ffffff 2px, transparent 2px), radial-gradient(circle at 80% 70%, #ffffff 2px, transparent 2px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="relative z-10 flex flex-col items-center text-center gap-3">
        <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs border border-white/30 flex items-center justify-center shadow-sm">
          <Icon className="w-8 h-8 text-white" strokeWidth={2.2} />
        </div>
        <span className="font-display font-bold text-base tracking-tight text-white/95 line-clamp-2 max-w-[220px]">
          {title}
        </span>
        <span className="text-xs font-medium text-white/80">{meta.label}</span>
      </div>
    </div>
  );
};
