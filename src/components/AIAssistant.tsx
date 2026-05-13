import { useState, useRef, useEffect } from 'react';
import { CloseIcon, SparkleIcon, ZapIcon, ClockIcon } from '@/components/icons';
import { useMascotContext } from '@/contexts/MascotContext';
import { MascotGallery } from '@/components/MascotGallery';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAIAssistant } from '@/hooks/useAIAssistant';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import conciergeMascot from '@/assets/ai-mascot.png';
import conciergeMascotElite from '@/assets/ai-assistant-elite.png';
import { useSubscription } from '@/hooks/useSubscription';


// World Cup special floating icon - trophy + AI fusion
const WorldCupBotIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    {/* Trophy body */}
    <path d="M6 3H18V8C18 11.31 15.31 14 12 14C8.69 14 6 11.31 6 8V3Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    {/* Left handle */}
    <path d="M6 5H4C3.45 5 3 5.45 3 6V7C3 8.66 4.34 10 6 10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    {/* Right handle */}
    <path d="M18 5H20C20.55 5 21 5.45 21 6V7C21 8.66 19.66 10 18 10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    {/* Stem */}
    <path d="M12 14V17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    {/* Base */}
    <path d="M8 21H16" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M10 17H14V21H10V17Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    {/* AI sparkle inside trophy */}
    <circle cx="12" cy="8" r="1" fill="currentColor" />
    <path d="M12 5.5V6.5" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
    <path d="M12 9.5V10.5" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
    <path d="M9.5 8H10.5" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
    <path d="M13.5 8H14.5" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
  </svg>
);

// Local icon definitions
const BotIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="3" y="8" width="18" height="12" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <path d="M12 8V5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <circle cx="12" cy="3" r="1.5" stroke="currentColor" strokeWidth={1.5} />
    <circle cx="8" cy="14" r="1.5" fill="currentColor" />
    <circle cx="16" cy="14" r="1.5" fill="currentColor" />
    <path d="M9 17H15" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

const SendIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M22 2L11 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TrashIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M3 6H5H21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M19 6V20C19 21.1 18.1 22 17 22H7C5.9 22 5 21.1 5 20V6M8 6V4C8 2.9 8.9 2 10 2H14C15.1 2 16 2.9 16 4V6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const HelpCircleIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={1.5} />
    <path d="M9 9C9 7.34 10.34 6 12 6C13.66 6 15 7.34 15 9C15 10.31 13.66 11 12 12V14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <circle cx="12" cy="17" r="1" fill="currentColor" />
  </svg>
);

export const AIAssistant = () => {
  const {
    messages,
    isLoading,
    isOpen,
    setIsOpen,
    sendMessage,
    clearMessages,
    quickActions,
    troubleshootActions,
    isWorldCupMode,
  } = useAIAssistant();

  const { selectedMascot, mascots, selectMascot, isGalleryOpen, setIsGalleryOpen } = useMascotContext();
  const { subscriptionStatus } = useSubscription();
  const isEliteAssistant = subscriptionStatus.tier?.name === 'Elite';
  const conciergeImage = isEliteAssistant ? conciergeMascotElite : conciergeMascot;

  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Não focamos automaticamente no input ao abrir: em iOS isso dispara o
  // teclado nativo e empurra toda a tela para cima. O usuário foca manualmente.

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const floatingAssistant = (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="fixed right-2 sm:right-4 z-[60] md:bottom-6"
            style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 5.5rem)' }}
          >
            <Button
              onClick={() => setIsOpen(true)}
              className={cn(
                "h-12 w-12 sm:h-14 sm:w-14 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 group",
                isWorldCupMode
                  ? "bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-600 hover:shadow-amber-500/30"
                  : "bg-gradient-to-br from-primary via-primary to-accent hover:shadow-primary/25"
              )}
              size="icon"
            >
              {isWorldCupMode ? (
                <img src={selectedMascot.image} alt={selectedMascot.name} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover transition-transform duration-300 group-hover:scale-110" />
              ) : (
                <img src={conciergeImage} alt="Concierge" className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover transition-transform duration-300 group-hover:scale-110" />
              )}
              <span className={cn(
                "absolute -top-1 -right-1 h-4 w-4 rounded-full border-2 border-background animate-pulse",
                isWorldCupMode ? "bg-emerald-500" : "bg-emerald-500"
              )} />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed left-2 right-2 sm:left-4 sm:right-4 z-[60] w-auto max-w-md md:left-auto md:bottom-6 md:right-6"
            style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 5.5rem)' }}
          >
            <div className="bg-card/95 backdrop-blur-xl border border-border/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
              {/* Header */}
              <div className={cn(
                "relative p-5",
                isWorldCupMode
                  ? "bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500"
                  : "bg-gradient-to-r from-primary via-primary to-accent"
              )}>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxjaXJjbGUgY3g9IjIwIiBjeT0iMjAiIHI9IjIiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvZz48L3N2Zz4=')] opacity-30" />
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <motion.div 
                      initial={{ rotate: -10 }}
                      animate={{ rotate: 0 }}
                      className={cn(
                        "h-12 w-12 rounded-2xl backdrop-blur-sm flex items-center justify-center border",
                        isWorldCupMode
                          ? "bg-amber-900/30 border-amber-300/30"
                          : "bg-white/20 border-white/20"
                      )}
                    >
                      {isWorldCupMode ? (
                        <img src={selectedMascot.image} alt={selectedMascot.name} className="w-8 h-8 rounded-full object-cover cursor-pointer" onClick={() => setIsGalleryOpen(true)} />
                      ) : (
                        <img src={conciergeImage} alt="Concierge" className="w-10 h-10 rounded-full object-cover" />
                      )}
                    </motion.div>
                    <div>
                      <h3 className="font-bold text-white text-lg tracking-tight">
                        {isWorldCupMode ? 'Copa 2026 IA' : 'Assistente IA'}
                      </h3>
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <p className="text-xs text-white/80 font-medium">
                          {isLoading ? 'Processando...' : 'Online'} • {isWorldCupMode 
                            ? 'Seu guia da Copa'
                            : messages.length > 0 ? `${messages.length} mensagens` : 'Seu analista pessoal'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {messages.length > 0 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={clearMessages}
                        className="text-white/70 hover:text-white hover:bg-white/20 rounded-xl h-9 w-9"
                      >
                        <TrashIcon size={16} />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsOpen(false)}
                      className="text-white/70 hover:text-white hover:bg-white/20 rounded-xl h-9 w-9"
                    >
                      <CloseIcon size={20} />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                {messages.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-4"
                  >
                    <div className="text-center py-4">
                      <motion.div
                        animate={{ 
                          scale: [1, 1.05, 1],
                          rotate: [0, 5, -5, 0]
                        }}
                        transition={{ 
                          duration: 3,
                          repeat: Infinity,
                          repeatType: "reverse"
                        }}
                      >
                        {isWorldCupMode ? (
                          <img src={selectedMascot.image} alt={selectedMascot.name} className="mx-auto w-14 h-14 rounded-full object-cover mb-3 opacity-60" />
                        ) : (
                          <img src={conciergeImage} alt="Concierge" className="mx-auto w-16 h-16 rounded-full object-cover mb-3" />
                        )}
                      </motion.div>
                      <h4 className="font-semibold text-foreground text-lg">
                        {isWorldCupMode ? '🏆 Guia Copa 2026' : 'Como posso ajudar?'}
                      </h4>
                      <p className="text-sm text-muted-foreground mt-1.5 max-w-[250px] mx-auto leading-relaxed">
                        {isWorldCupMode 
                          ? 'Palpites, análises, viagem e tudo sobre a Copa!'
                          : 'Escolha uma ação rápida ou digite sua pergunta'}
                      </p>
                    </div>
                    
                    <Tabs defaultValue="quick" className="w-full">
                      <TabsList className="grid w-full grid-cols-2 h-9 bg-muted/50">
                        <TabsTrigger value="quick" className="text-xs gap-1.5 data-[state=active]:bg-background">
                          <ZapIcon size={14} />
                          {isWorldCupMode ? 'Copa 2026' : 'Ações Rápidas'}
                        </TabsTrigger>
                        <TabsTrigger value="help" className="text-xs gap-1.5 data-[state=active]:bg-background">
                          <HelpCircleIcon size={14} />
                          {isWorldCupMode ? 'Viajante' : 'Preciso de Ajuda'}
                        </TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="quick" className="mt-3 space-y-1.5">
                        {quickActions.map((action, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 + idx * 0.03 }}
                          >
                            <Button
                              variant="ghost"
                              className="w-full h-auto py-2.5 px-3 text-xs text-left justify-start bg-muted/40 hover:bg-muted border border-border/30 rounded-lg transition-all duration-200 hover:scale-[1.01]"
                              onClick={() => sendMessage(action.message)}
                            >
                              {action.label}
                            </Button>
                          </motion.div>
                        ))}
                      </TabsContent>
                      
                      <TabsContent value="help" className="mt-3 space-y-1.5">
                        {troubleshootActions.map((action, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 + idx * 0.03 }}
                          >
                            <Button
                              variant="ghost"
                              className="w-full h-auto py-2.5 px-3 text-xs text-left justify-start bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 rounded-lg transition-all duration-200 hover:scale-[1.01] text-foreground"
                              onClick={() => sendMessage(action.message)}
                            >
                              {action.label}
                            </Button>
                          </motion.div>
                        ))}
                      </TabsContent>
                    </Tabs>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                      {messages.map((message) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          className={cn(
                            "flex flex-col gap-1",
                            message.role === 'user' ? 'items-end' : 'items-start'
                          )}
                        >
                          <div className={cn(
                            "flex",
                            message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                          )}>
                            {message.role === 'assistant' && (
                              <motion.div 
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="h-8 w-8 rounded-xl overflow-hidden flex items-center justify-center mr-2 mt-1 flex-shrink-0 border border-primary/10"
                              >
                                {isWorldCupMode ? (
                                  <img src={selectedMascot.image} alt={selectedMascot.name} className="w-8 h-8 object-cover" />
                                ) : (
                                  <img src={conciergeImage} alt="Concierge" className="w-8 h-8 object-cover" />
                                )}
                              </motion.div>
                            )}
                            <div
                              className={cn(
                                "max-w-[85%] rounded-2xl px-4 py-3 shadow-sm relative group",
                                message.role === 'user'
                                  ? 'bg-gradient-to-br from-primary to-primary/90 text-primary-foreground rounded-br-md'
                                  : 'bg-muted/60 text-foreground rounded-bl-md border border-border/40 backdrop-blur-sm'
                              )}
                            >
                              {message.content ? (
                                message.role === 'assistant' ? (
                                  <div className="text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-headings:my-2 prose-code:bg-background/50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-pre:bg-background/50 prose-pre:border prose-pre:border-border/50">
                                    <ReactMarkdown>{message.content}</ReactMarkdown>
                                  </div>
                                ) : (
                                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                                )
                              ) : isLoading && message.role === 'assistant' ? (
                                <div className="flex items-center gap-2 py-1">
                                  <div className="flex gap-1">
                                    <motion.span 
                                      animate={{ y: [0, -5, 0] }}
                                      transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                                      className="w-2 h-2 bg-primary rounded-full" 
                                    />
                                    <motion.span 
                                      animate={{ y: [0, -5, 0] }}
                                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }}
                                      className="w-2 h-2 bg-primary/70 rounded-full" 
                                    />
                                    <motion.span 
                                      animate={{ y: [0, -5, 0] }}
                                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }}
                                      className="w-2 h-2 bg-primary/40 rounded-full" 
                                    />
                                  </div>
                                  <span className="text-xs text-muted-foreground animate-pulse">Analisando...</span>
                                </div>
                              ) : null}
                            </div>
                          </div>
                          <span className={cn(
                            "text-[10px] text-muted-foreground/60 flex items-center gap-1",
                            message.role === 'user' ? 'pr-1' : 'pl-10'
                          )}>
                            <ClockIcon size={10} />
                            {format(message.timestamp, "HH:mm", { locale: ptBR })}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                )}
              </ScrollArea>

              {/* Input */}
              <div className="p-4 border-t border-border/50 bg-background/50">
                <div className="flex gap-2 items-end">
                  <div className="flex-1 relative">
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Digite sua pergunta..."
                      disabled={isLoading}
                      rows={1}
                      className="w-full resize-none rounded-xl border border-border/50 bg-muted/50 px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all duration-200 disabled:opacity-50"
                      style={{ minHeight: '44px', maxHeight: '120px' }}
                    />
                  </div>
                  <Button
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    size="icon"
                    className="h-11 w-11 rounded-xl bg-primary hover:bg-primary/90 transition-all duration-200 hover:scale-105 disabled:hover:scale-100 shadow-md hover:shadow-lg disabled:shadow-none"
                  >
                    <SendIcon size={16} />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center mt-2 opacity-60">
                  Powered by IA • Respostas baseadas em análises estatísticas
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  return (
    <>
      {typeof document !== 'undefined' ? createPortal(floatingAssistant, document.body) : floatingAssistant}

      {/* Mascot Gallery */}
      <MascotGallery
        open={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        mascots={mascots}
        selectedId={selectedMascot.id}
        onSelect={selectMascot}
      />
    </>
  );
};