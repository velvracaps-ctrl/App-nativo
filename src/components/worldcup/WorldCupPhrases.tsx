import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WCMessageIcon,
  WCVolumeIcon,
  WCChevronDownIcon,
  WCCopyIcon,
  WCCheckIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

interface Phrase {
  id: string;
  portuguese: string;
  english: string;
  spanish: string;
  phonetic?: {
    english: string;
    spanish: string;
  };
}

interface PhraseCategory {
  id: string;
  name: string;
  emoji: string;
  phrases: Phrase[];
}

const PHRASE_CATEGORIES: PhraseCategory[] = [
  {
    id: "stadium",
    name: "No Estádio",
    emoji: "🏟️",
    phrases: [
      {
        id: "1",
        portuguese: "Onde fica meu assento?",
        english: "Where is my seat?",
        spanish: "¿Dónde está mi asiento?",
        phonetic: { english: "Wér is mai sít?", spanish: "¿Dónde está mi asiénto?" },
      },
      {
        id: "2",
        portuguese: "Uma cerveja, por favor",
        english: "One beer, please",
        spanish: "Una cerveza, por favor",
        phonetic: { english: "Wan bír, plís", spanish: "Una servésa, por favor" },
      },
      {
        id: "3",
        portuguese: "Onde fica o banheiro?",
        english: "Where is the restroom?",
        spanish: "¿Dónde está el baño?",
        phonetic: { english: "Wér is de réstrum?", spanish: "¿Dónde está el bánio?" },
      },
      {
        id: "4",
        portuguese: "Quanto custa isso?",
        english: "How much is this?",
        spanish: "¿Cuánto cuesta esto?",
        phonetic: { english: "Ráu match is dis?", spanish: "¿Cuánto cuésta ésto?" },
      },
      {
        id: "5",
        portuguese: "Qual é o placar?",
        english: "What's the score?",
        spanish: "¿Cuál es el marcador?",
        phonetic: { english: "Wóts de scór?", spanish: "¿Cuál es el marcadór?" },
      },
    ],
  },
  {
    id: "transport",
    name: "Transporte",
    emoji: "🚇",
    phrases: [
      {
        id: "6",
        portuguese: "Como chego ao estádio?",
        english: "How do I get to the stadium?",
        spanish: "¿Cómo llego al estadio?",
        phonetic: { english: "Ráu du ai guét tu de stéidium?", spanish: "¿Cómo yégo al estadio?" },
      },
      {
        id: "7",
        portuguese: "Onde pego o metrô?",
        english: "Where do I catch the subway?",
        spanish: "¿Dónde tomo el metro?",
        phonetic: { english: "Wér du ai ketch de sábwei?", spanish: "¿Dónde tomo el métro?" },
      },
      {
        id: "8",
        portuguese: "Pode me levar a este endereço?",
        english: "Can you take me to this address?",
        spanish: "¿Puede llevarme a esta dirección?",
        phonetic: { english: "Kén iú teik mi tu dis ádrés?", spanish: "¿Puede yevarme a esta direccion?" },
      },
      {
        id: "9",
        portuguese: "Está muito longe?",
        english: "Is it very far?",
        spanish: "¿Está muy lejos?",
        phonetic: { english: "Is it vêri far?", spanish: "¿Está mui léjos?" },
      },
    ],
  },
  {
    id: "food",
    name: "Restaurante",
    emoji: "🍽️",
    phrases: [
      {
        id: "10",
        portuguese: "Uma mesa para dois, por favor",
        english: "A table for two, please",
        spanish: "Una mesa para dos, por favor",
        phonetic: { english: "A téibol for tu, plís", spanish: "Una mésa para dos, por favor" },
      },
      {
        id: "11",
        portuguese: "O que você recomenda?",
        english: "What do you recommend?",
        spanish: "¿Qué recomienda?",
        phonetic: { english: "Wót du iú recómend?", spanish: "¿Ké recomiénda?" },
      },
      {
        id: "12",
        portuguese: "A conta, por favor",
        english: "The check, please",
        spanish: "La cuenta, por favor",
        phonetic: { english: "De tchék, plís", spanish: "La cuénta, por favor" },
      },
      {
        id: "13",
        portuguese: "Aceita cartão?",
        english: "Do you accept credit card?",
        spanish: "¿Acepta tarjeta?",
        phonetic: { english: "Du iú acépt crédit card?", spanish: "¿Asépta tarjéta?" },
      },
    ],
  },
  {
    id: "emergency",
    name: "Emergência",
    emoji: "🆘",
    phrases: [
      {
        id: "14",
        portuguese: "Preciso de ajuda!",
        english: "I need help!",
        spanish: "¡Necesito ayuda!",
        phonetic: { english: "Ai níd rélp!", spanish: "¡Nesesito aiúda!" },
      },
      {
        id: "15",
        portuguese: "Chame a polícia!",
        english: "Call the police!",
        spanish: "¡Llame a la policía!",
        phonetic: { english: "Cól de polís!", spanish: "¡Yame a la polisía!" },
      },
      {
        id: "16",
        portuguese: "Onde fica o hospital?",
        english: "Where is the hospital?",
        spanish: "¿Dónde está el hospital?",
        phonetic: { english: "Wér is de róspital?", spanish: "¿Dónde está el ospital?" },
      },
      {
        id: "17",
        portuguese: "Perdi meu passaporte",
        english: "I lost my passport",
        spanish: "Perdí mi pasaporte",
        phonetic: { english: "Ai lóst mai pásport", spanish: "Perdí mi pasapórte" },
      },
    ],
  },
  {
    id: "celebration",
    name: "Celebração",
    emoji: "🎉",
    phrases: [
      {
        id: "18",
        portuguese: "Goool!",
        english: "Goaal!",
        spanish: "¡Goool!",
      },
      {
        id: "19",
        portuguese: "Que jogo incrível!",
        english: "What an amazing game!",
        spanish: "¡Qué partido increíble!",
        phonetic: { english: "Wót an améizing gueim!", spanish: "¡Ké partido incréible!" },
      },
      {
        id: "20",
        portuguese: "Somos campeões!",
        english: "We are the champions!",
        spanish: "¡Somos campeones!",
        phonetic: { english: "Wi ar de tchémpions!", spanish: "¡Somos campeónes!" },
      },
      {
        id: "21",
        portuguese: "Saúde! / Um brinde!",
        english: "Cheers!",
        spanish: "¡Salud!",
        phonetic: { english: "Tchírs!", spanish: "¡Salúd!" },
      },
    ],
  },
];

export const WorldCupPhrases = () => {
  const [selectedCategory, setSelectedCategory] = useState(PHRASE_CATEGORIES[0].id);
  const [targetLanguage, setTargetLanguage] = useState<"english" | "spanish">("english");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  const currentCategory = PHRASE_CATEGORIES.find((c) => c.id === selectedCategory)!;

  const copyPhrase = (phrase: Phrase) => {
    const text = targetLanguage === "english" ? phrase.english : phrase.spanish;
    navigator.clipboard.writeText(text);
    setCopiedId(phrase.id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: "Copiado!",
      description: text,
    });
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-violet-500/10">
              <WCMessageIcon className="h-4 w-4 text-violet-500" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-sm">Frases Úteis</h3>
              <p className="text-[10px] text-muted-foreground">Com pronúncia</p>
            </div>
          </div>

          <div className="flex gap-1">
            <Button
              variant={targetLanguage === "english" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setTargetLanguage("english")}
            >
              🇺🇸 EN
            </Button>
            <Button
              variant={targetLanguage === "spanish" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setTargetLanguage("spanish")}
            >
              🇲🇽 ES
            </Button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
          {PHRASE_CATEGORIES.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "ghost"}
              size="sm"
              className="h-8 text-xs gap-1 shrink-0"
              onClick={() => setSelectedCategory(cat.id)}
            >
              <span>{cat.emoji}</span>
              <span className="hidden sm:inline">{cat.name}</span>
            </Button>
          ))}
        </div>

        {/* Phrases */}
        <div className="space-y-2">
          {currentCategory.phrases.map((phrase) => (
            <motion.div
              key={phrase.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-lg bg-background/50 border border-border/30 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">🇧🇷 {phrase.portuguese}</p>
                  <p className="text-sm font-medium text-foreground">
                    {targetLanguage === "english" ? "🇺🇸" : "🇲🇽"}{" "}
                    {targetLanguage === "english" ? phrase.english : phrase.spanish}
                  </p>
                  {phrase.phonetic && (
                    <p className="text-xs text-primary/70 italic mt-1">
                      📢 {phrase.phonetic[targetLanguage]}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={() => copyPhrase(phrase)}
                >
                  {copiedId === phrase.id ? (
                    <WCCheckIcon className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <WCCopyIcon className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
