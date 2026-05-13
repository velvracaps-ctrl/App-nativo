// Badge images utility - centralizes all badge image imports and mapping

import primeiroPasso from "@/assets/badges/primeiro-passo.png";
import iniciante from "@/assets/badges/iniciante.png";
import primeiraVitoria from "@/assets/badges/primeira-vitoria.png";
import tipsterIniciante from "@/assets/badges/tipster-iniciante.png";
import sequenciaVitorias from "@/assets/badges/sequencia-vitorias.png";
import tipsterPreciso from "@/assets/badges/tipster-preciso.png";
import faFavoritos from "@/assets/badges/fa-favoritos.png";
import tipsterCerteiro from "@/assets/badges/tipster-certeiro.png";
import apostador from "@/assets/badges/apostador.png";
import apostadorIniciante from "@/assets/badges/apostador-iniciante.png";
import tipsterAtivo from "@/assets/badges/tipster-ativo.png";
import tipsterLendario from "@/assets/badges/tipster-lendario.png";
import vozComunidade from "@/assets/badges/voz-comunidade.png";
import investidor from "@/assets/badges/investidor.png";
import analista from "@/assets/badges/analista.png";
import ativoComunidade from "@/assets/badges/ativo-comunidade.png";
import tipsterExpert from "@/assets/badges/tipster-expert.png";
import veterano from "@/assets/badges/veterano.png";
import estrelaComunidade from "@/assets/badges/estrela-comunidade.png";
import apostadorExperiente from "@/assets/badges/apostador-experiente.png";
import precisao from "@/assets/badges/precisao.png";
import campeao from "@/assets/badges/campeao.png";
import lenda from "@/assets/badges/lenda.png";
import mestreApostas from "@/assets/badges/mestre-apostas.png";
import mestre from "@/assets/badges/mestre.png";
import lucrativos from "@/assets/badges/lucrativos.png";

// Map badge names to their images
export const badgeImageMap: Record<string, string> = {
  "Primeiro Passo": primeiroPasso,
  "Iniciante": iniciante,
  "Primeira Vitória": primeiraVitoria,
  "Tipster Iniciante": tipsterIniciante,
  "Sequência de Vitórias": sequenciaVitorias,
  "Tipster Preciso": tipsterPreciso,
  "Fã de Favoritos": faFavoritos,
  "Tipster Certeiro": tipsterCerteiro,
  "Apostador": apostador,
  "Apostador Iniciante": apostadorIniciante,
  "Tipster Ativo": tipsterAtivo,
  "Tipster Lendário": tipsterLendario,
  "Voz da Comunidade": vozComunidade,
  "Investidor": investidor,
  "Analista": analista,
  "Ativo na Comunidade": ativoComunidade,
  "Tipster Expert": tipsterExpert,
  "Veterano": veterano,
  "Estrela da Comunidade": estrelaComunidade,
  "Apostador Experiente": apostadorExperiente,
  "Precisão": precisao,
  "Campeão": campeao,
  "Lenda": lenda,
  "Mestre das Apostas": mestreApostas,
  "Mestre": mestre,
  "Lucrativo": lucrativos,
};

/**
 * Get badge image URL by badge name
 * @param badgeName - The name of the badge
 * @returns The image URL or null if not found
 */
export const getBadgeImage = (badgeName: string): string | null => {
  return badgeImageMap[badgeName] || null;
};

/**
 * Get badge color gradient based on requirement type
 * @param requirementType - The type of badge requirement
 * @returns Tailwind gradient class string
 */
export const getBadgeColor = (requirementType: string): string => {
  switch (requirementType) {
    case 'bets':
      return 'from-blue-500 to-cyan-500';
    case 'wins':
      return 'from-green-500 to-emerald-500';
    case 'streak':
      return 'from-orange-500 to-amber-500';
    case 'accuracy':
      return 'from-purple-500 to-violet-500';
    case 'roi':
      return 'from-yellow-500 to-orange-500';
    case 'community_predictions':
    case 'community_accuracy_60':
    case 'community_accuracy_70':
    case 'community_accuracy_80':
    case 'community_likes_received':
    case 'community_comments_received':
      return 'from-emerald-500 to-teal-500';
    case 'favorites':
      return 'from-pink-500 to-rose-500';
    default:
      return 'from-primary to-accent';
  }
};
