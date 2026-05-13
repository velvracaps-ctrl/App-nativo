import { useState, useEffect } from 'react';

import aiMascot from '@/assets/ai-mascot.png';
import worldcupMascot from '@/assets/worldcup-mascot.png';
import trophyMascot from '@/assets/worldcup-trophy-mascot.png';
import goalkeeperMascot from '@/assets/mascots/goalkeeper.png';
import refereeMascot from '@/assets/mascots/referee.png';
import bootMascot from '@/assets/mascots/boot.png';
import whistleMascot from '@/assets/mascots/whistle.png';
// Américas
import brazilMascot from '@/assets/mascots/brazil.png';
import usaMascot from '@/assets/mascots/usa.png';
import argentinaMascot from '@/assets/mascots/argentina.png';
import mexicoMascot from '@/assets/mascots/mexico.png';
import canadaMascot from '@/assets/mascots/canada.png';
import colombiaMascot from '@/assets/mascots/colombia.png';
import uruguayMascot from '@/assets/mascots/uruguay.png';
import chileMascot from '@/assets/mascots/chile.png';
import ecuadorMascot from '@/assets/mascots/ecuador.png';
import paraguayMascot from '@/assets/mascots/paraguay.png';
import venezuelaMascot from '@/assets/mascots/venezuela.png';
import boliviaMascot from '@/assets/mascots/bolivia.png';
import costaricaMascot from '@/assets/mascots/costarica.png';
import panamaMascot from '@/assets/mascots/panama.png';
import hondurasMascot from '@/assets/mascots/honduras.png';
import jamaicaMascot from '@/assets/mascots/jamaica.png';
// Europa
import franceMascot from '@/assets/mascots/france.png';
import englandMascot from '@/assets/mascots/england.png';
import germanyMascot from '@/assets/mascots/germany.png';
import spainMascot from '@/assets/mascots/spain.png';
import portugalMascot from '@/assets/mascots/portugal.png';
import italyMascot from '@/assets/mascots/italy.png';
import netherlandsMascot from '@/assets/mascots/netherlands.png';
import belgiumMascot from '@/assets/mascots/belgium.png';
import croatiaMascot from '@/assets/mascots/croatia.png';
import serbiaMascot from '@/assets/mascots/serbia.png';
import switzerlandMascot from '@/assets/mascots/switzerland.png';
import polandMascot from '@/assets/mascots/poland.png';
import denmarkMascot from '@/assets/mascots/denmark.png';
import turkeyMascot from '@/assets/mascots/turkey.png';
import austriaMascot from '@/assets/mascots/austria.png';
import swedenMascot from '@/assets/mascots/sweden.png';
import ukraineMascot from '@/assets/mascots/ukraine.png';
// África
import moroccoMascot from '@/assets/mascots/morocco.png';
import senegalMascot from '@/assets/mascots/senegal.png';
import nigeriaMascot from '@/assets/mascots/nigeria.png';
import egyptMascot from '@/assets/mascots/egypt.png';
import ghanaMascot from '@/assets/mascots/ghana.png';
import cameroonMascot from '@/assets/mascots/cameroon.png';
import tunisiaMascot from '@/assets/mascots/tunisia.png';
import ivorycoastMascot from '@/assets/mascots/ivorycoast.png';
// Ásia & Oceania
import japanMascot from '@/assets/mascots/japan.png';
import southKoreaMascot from '@/assets/mascots/south-korea.png';
import saudiArabiaMascot from '@/assets/mascots/saudi-arabia.png';
import iranMascot from '@/assets/mascots/iran.png';
import qatarMascot from '@/assets/mascots/qatar.png';
import australiaMascot from '@/assets/mascots/australia.png';
import newzealandMascot from '@/assets/mascots/newzealand.png';

export type MascotCategory = 'geral' | 'americas' | 'europa' | 'africa' | 'asiaoceania';

export interface Mascot {
  id: string;
  name: string;
  image: string;
  description: string;
  category: MascotCategory;
}

export const MASCOTS: Mascot[] = [
  // ⚽ Geral (7)
  { id: 'robot', name: 'Concierge', image: aiMascot, description: 'Assistente VIP', category: 'geral' },
  { id: 'ball', name: 'Bolinha', image: worldcupMascot, description: 'Bola com coroa', category: 'geral' },
  { id: 'trophy', name: 'Tacinha', image: trophyMascot, description: 'Taça da Copa', category: 'geral' },
  { id: 'goalkeeper', name: 'Goleirinho', image: goalkeeperMascot, description: 'Goleiro pega-tudo', category: 'geral' },
  { id: 'referee', name: 'Juizão', image: refereeMascot, description: 'Árbitro cartão', category: 'geral' },
  { id: 'boot', name: 'Chuteirinha', image: bootMascot, description: 'Chuteira veloz', category: 'geral' },
  { id: 'whistle', name: 'Apitinho', image: whistleMascot, description: 'Apito animado', category: 'geral' },
  // 🌎 Américas (16)
  { id: 'brazil', name: 'Periquito', image: brazilMascot, description: '🇧🇷 Brasil', category: 'americas' },
  { id: 'usa', name: 'Liberty', image: usaMascot, description: '🇺🇸 EUA', category: 'americas' },
  { id: 'mexico', name: 'Azteca', image: mexicoMascot, description: '🇲🇽 México', category: 'americas' },
  { id: 'canada', name: 'Maple', image: canadaMascot, description: '🇨🇦 Canadá', category: 'americas' },
  { id: 'argentina', name: 'Torito', image: argentinaMascot, description: '🇦🇷 Argentina', category: 'americas' },
  { id: 'colombia', name: 'Cóndor', image: colombiaMascot, description: '🇨🇴 Colômbia', category: 'americas' },
  { id: 'uruguay', name: 'Solcito', image: uruguayMascot, description: '🇺🇾 Uruguai', category: 'americas' },
  { id: 'chile', name: 'Huemul', image: chileMascot, description: '🇨🇱 Chile', category: 'americas' },
  { id: 'ecuador', name: 'Cóndor Jr', image: ecuadorMascot, description: '🇪🇨 Equador', category: 'americas' },
  { id: 'paraguay', name: 'Jaguá', image: paraguayMascot, description: '🇵🇾 Paraguai', category: 'americas' },
  { id: 'venezuela', name: 'Turpial', image: venezuelaMascot, description: '🇻🇪 Venezuela', category: 'americas' },
  { id: 'bolivia', name: 'Llamita', image: boliviaMascot, description: '🇧🇴 Bolívia', category: 'americas' },
  { id: 'costarica', name: 'Perezoso', image: costaricaMascot, description: '🇨🇷 Costa Rica', category: 'americas' },
  { id: 'panama', name: 'Harpía', image: panamaMascot, description: '🇵🇦 Panamá', category: 'americas' },
  { id: 'honduras', name: 'Guara', image: hondurasMascot, description: '🇭🇳 Honduras', category: 'americas' },
  { id: 'jamaica', name: 'Hummy', image: jamaicaMascot, description: '🇯🇲 Jamaica', category: 'americas' },
  // 🏰 Europa (17)
  { id: 'france', name: 'Le Coq', image: franceMascot, description: '🇫🇷 França', category: 'europa' },
  { id: 'england', name: 'Leo', image: englandMascot, description: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Inglaterra', category: 'europa' },
  { id: 'germany', name: 'Adler', image: germanyMascot, description: '🇩🇪 Alemanha', category: 'europa' },
  { id: 'spain', name: 'Toro', image: spainMascot, description: '🇪🇸 Espanha', category: 'europa' },
  { id: 'portugal', name: 'Galo', image: portugalMascot, description: '🇵🇹 Portugal', category: 'europa' },
  { id: 'italy', name: 'Lupo', image: italyMascot, description: '🇮🇹 Itália', category: 'europa' },
  { id: 'netherlands', name: 'Oranje', image: netherlandsMascot, description: '🇳🇱 Holanda', category: 'europa' },
  { id: 'belgium', name: 'Diablo', image: belgiumMascot, description: '🇧🇪 Bélgica', category: 'europa' },
  { id: 'croatia', name: 'Kuna', image: croatiaMascot, description: '🇭🇷 Croácia', category: 'europa' },
  { id: 'serbia', name: 'Orao', image: serbiaMascot, description: '🇷🇸 Sérvia', category: 'europa' },
  { id: 'switzerland', name: 'Berni', image: switzerlandMascot, description: '🇨🇭 Suíça', category: 'europa' },
  { id: 'poland', name: 'Bialy', image: polandMascot, description: '🇵🇱 Polônia', category: 'europa' },
  { id: 'denmark', name: 'Viking', image: denmarkMascot, description: '🇩🇰 Dinamarca', category: 'europa' },
  { id: 'turkey', name: 'Ay', image: turkeyMascot, description: '🇹🇷 Turquia', category: 'europa' },
  { id: 'austria', name: 'Steinbock', image: austriaMascot, description: '🇦🇹 Áustria', category: 'europa' },
  { id: 'sweden', name: 'Älgen', image: swedenMascot, description: '🇸🇪 Suécia', category: 'europa' },
  { id: 'ukraine', name: 'Soniach', image: ukraineMascot, description: '🇺🇦 Ucrânia', category: 'europa' },
  // 🌍 África (8)
  { id: 'morocco', name: 'Atlas', image: moroccoMascot, description: '🇲🇦 Marrocos', category: 'africa' },
  { id: 'senegal', name: 'Teranga', image: senegalMascot, description: '🇸🇳 Senegal', category: 'africa' },
  { id: 'nigeria', name: 'Naija', image: nigeriaMascot, description: '🇳🇬 Nigéria', category: 'africa' },
  { id: 'egypt', name: 'Pharaoh', image: egyptMascot, description: '🇪🇬 Egito', category: 'africa' },
  { id: 'ghana', name: 'Starboy', image: ghanaMascot, description: '🇬🇭 Gana', category: 'africa' },
  { id: 'cameroon', name: 'Simba', image: cameroonMascot, description: '🇨🇲 Camarões', category: 'africa' },
  { id: 'tunisia', name: 'Fennec', image: tunisiaMascot, description: '🇹🇳 Tunísia', category: 'africa' },
  { id: 'ivorycoast', name: 'Elefante', image: ivorycoastMascot, description: '🇨🇮 C. Marfim', category: 'africa' },
  // 🌏 Ásia & Oceania (7)
  { id: 'japan', name: 'Tama', image: japanMascot, description: '🇯🇵 Japão', category: 'asiaoceania' },
  { id: 'southkorea', name: 'Hodori', image: southKoreaMascot, description: '🇰🇷 Coreia', category: 'asiaoceania' },
  { id: 'saudiarabia', name: 'Saqr', image: saudiArabiaMascot, description: '🇸🇦 Arábia', category: 'asiaoceania' },
  { id: 'iran', name: 'Pishi', image: iranMascot, description: '🇮🇷 Irã', category: 'asiaoceania' },
  { id: 'qatar', name: 'Oryx', image: qatarMascot, description: '🇶🇦 Catar', category: 'asiaoceania' },
  { id: 'australia', name: 'Skippy', image: australiaMascot, description: '🇦🇺 Austrália', category: 'asiaoceania' },
  { id: 'newzealand', name: 'Kiwi', image: newzealandMascot, description: '🇳🇿 N. Zelândia', category: 'asiaoceania' },
];

export const CATEGORY_LABELS: Record<MascotCategory, string> = {
  geral: '⚽ Futebol',
  americas: '🌎 Américas',
  europa: '🏰 Europa',
  africa: '🌍 África',
  asiaoceania: '🌏 Ásia & Oceania',
};

const STORAGE_KEY = 'tipstermax-selected-mascot';

export const useMascotSelector = () => {
  const [selectedMascotId, setSelectedMascotId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY) || 'robot';
    }
    return 'robot';
  });

  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, selectedMascotId);
  }, [selectedMascotId]);

  const selectedMascot = MASCOTS.find(m => m.id === selectedMascotId) || MASCOTS[0];

  const selectMascot = (id: string) => {
    setSelectedMascotId(id);
  };

  return {
    selectedMascot,
    mascots: MASCOTS,
    selectMascot,
    isGalleryOpen,
    setIsGalleryOpen,
  };
};
