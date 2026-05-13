import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AnimatedAvatarsProps {
  count?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Gradientes vibrantes para avatares ilustrados
const avatarGradients = [
  'from-violet-500 to-purple-600',
  'from-cyan-400 to-blue-500', 
  'from-emerald-400 to-teal-500',
  'from-orange-400 to-rose-500',
  'from-pink-400 to-fuchsia-500',
  'from-amber-400 to-orange-500',
  'from-indigo-400 to-violet-500',
  'from-teal-400 to-cyan-500',
];

// Emojis de rostos estilizados para dar personalidade
const avatarEmojis = ['😊', '🔥', '⚽', '💎', '🎯', '🚀', '✨', '💪'];

// Padrões de avatar ilustrado (ícones minimalistas)
const avatarPatterns = [
  // Rosto minimalista 1
  <svg key="face1" viewBox="0 0 32 32" className="w-full h-full p-1.5">
    <circle cx="11" cy="13" r="2" fill="currentColor" opacity="0.9"/>
    <circle cx="21" cy="13" r="2" fill="currentColor" opacity="0.9"/>
    <path d="M11 20 Q16 24 21 20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
  </svg>,
  // Rosto minimalista 2
  <svg key="face2" viewBox="0 0 32 32" className="w-full h-full p-1.5">
    <circle cx="11" cy="13" r="2" fill="currentColor" opacity="0.9"/>
    <circle cx="21" cy="13" r="2" fill="currentColor" opacity="0.9"/>
    <circle cx="16" cy="21" r="3" fill="currentColor" opacity="0.7"/>
  </svg>,
  // Rosto com óculos
  <svg key="face3" viewBox="0 0 32 32" className="w-full h-full p-1.5">
    <circle cx="11" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    <circle cx="21" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    <line x1="15" y1="12" x2="17" y2="12" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M10 20 Q16 24 22 20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
  </svg>,
  // Rosto feliz
  <svg key="face4" viewBox="0 0 32 32" className="w-full h-full p-1.5">
    <path d="M9 12 L13 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <path d="M23 12 L19 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <path d="M10 19 Q16 25 22 19" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
  </svg>,
  // Rosto legal
  <svg key="face5" viewBox="0 0 32 32" className="w-full h-full p-1.5">
    <rect x="7" y="10" width="8" height="4" rx="2" fill="currentColor" opacity="0.9"/>
    <rect x="17" y="10" width="8" height="4" rx="2" fill="currentColor" opacity="0.9"/>
    <path d="M12 20 L20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>,
  // Rosto expressivo
  <svg key="face6" viewBox="0 0 32 32" className="w-full h-full p-1.5">
    <circle cx="11" cy="12" r="2.5" fill="currentColor" opacity="0.9"/>
    <circle cx="21" cy="12" r="2.5" fill="currentColor" opacity="0.9"/>
    <ellipse cx="16" cy="21" rx="5" ry="3" fill="currentColor" opacity="0.8"/>
  </svg>,
  // Rosto com estrela
  <svg key="face7" viewBox="0 0 32 32" className="w-full h-full p-1.5">
    <polygon points="11,10 12.5,13 16,13 13.5,15 14.5,19 11,16 7.5,19 8.5,15 6,13 9.5,13" fill="currentColor" opacity="0.8"/>
    <circle cx="22" cy="12" r="2" fill="currentColor" opacity="0.9"/>
    <path d="M11 22 Q16 25 21 22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
  </svg>,
  // Rosto piscando
  <svg key="face8" viewBox="0 0 32 32" className="w-full h-full p-1.5">
    <circle cx="11" cy="12" r="2" fill="currentColor" opacity="0.9"/>
    <line x1="18" y1="12" x2="24" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <path d="M11 20 Q16 24 21 20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
  </svg>,
];

const sizeClasses = {
  sm: 'w-7 h-7',
  md: 'w-8 h-8',
  lg: 'w-10 h-10',
};

export const AnimatedAvatars: React.FC<AnimatedAvatarsProps> = ({
  count = 4,
  size = 'md',
  className,
}) => {
  return (
    <div className={cn('flex -space-x-2', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 20,
            delay: i * 0.08,
          }}
          whileHover={{ 
            scale: 1.15, 
            zIndex: 10,
            transition: { duration: 0.2 }
          }}
          className={cn(
            sizeClasses[size],
            'rounded-full border-2 border-background flex items-center justify-center text-white relative cursor-pointer',
            'bg-gradient-to-br',
            avatarGradients[i % avatarGradients.length],
            'shadow-lg shadow-black/20'
          )}
        >
          {/* Efeito de brilho animado */}
          <motion.div
            className="absolute inset-0 rounded-full bg-white/20"
            animate={{
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
          
          {/* Ícone do rosto ilustrado */}
          <div className="relative z-10 text-white/95 w-full h-full">
            {avatarPatterns[i % avatarPatterns.length]}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// Componente alternativo com emojis para uma versão mais divertida
export const AnimatedAvatarsEmoji: React.FC<AnimatedAvatarsProps> = ({
  count = 4,
  size = 'md',
  className,
}) => {
  const emojiSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className={cn('flex -space-x-2', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 20,
            delay: i * 0.08,
          }}
          whileHover={{ 
            scale: 1.15, 
            zIndex: 10,
            rotate: [0, -5, 5, 0],
            transition: { duration: 0.3 }
          }}
          className={cn(
            sizeClasses[size],
            'rounded-full border-2 border-background flex items-center justify-center relative cursor-pointer',
            'bg-gradient-to-br',
            avatarGradients[i % avatarGradients.length],
            'shadow-lg shadow-black/20'
          )}
        >
          <span className={cn(emojiSizes[size], 'select-none')}>
            {avatarEmojis[i % avatarEmojis.length]}
          </span>
        </motion.div>
      ))}
    </div>
  );
};

export default AnimatedAvatars;
