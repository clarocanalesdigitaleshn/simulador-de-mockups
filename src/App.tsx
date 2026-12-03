import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  ChevronLeft, 
  Phone, 
  MoreVertical, 
  Wifi, 
  Battery, 
  Image as ImageIcon,
  FileImage,
  FileText,
  Info,
  RefreshCw,
  CheckCheck,
  Undo2,
  Redo2,
  Copy,
  Check,
  Download,
  List,
  Video,
  Layers,
  Zap,
  Play,
  FolderOpen,
  Save,
  Upload,
  Trash2,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FlowStep, ActiveFlow, SurveyConfig, VisualFlowConfig, SavedProject } from './types';
import { parseNaturalFlow } from './services/parserService';
import {
  exportToImage,
  exportToPDF,
  exportToPPT,
  exportToTransparentImage,
  copyImageToClipboard,
  exportFlowSpecToPPTX,
  exportFlowSpecToPDF,
} from './services/exportService';
import {
  DEFAULT_VISUAL_FLOW,
  visualFlowToPages,
  visualFlowToScript,
  pagesToVisualFlow,
  generateFlowSpecText,
  exportWhatsAppFlowToTxtFile,
  createId,
} from './services/flowBuilderService';
import {
  loadAutosave,
  saveAutosave,
  loadSavedProjects,
  saveProjectToLibrary,
  deleteProjectFromLibrary,
  exportProjectToJsonFile,
} from './services/storageService';
import { ChatBubble, WebInlineFlow } from './components/ChatBubble';
import { ListOverlay } from './components/ListOverlay';
import { FlowOverlay } from './components/FlowOverlay';
import { SurveyOverlay } from './components/SurveyOverlay';
import { FormatGuide } from './components/FormatGuide';
import { FlowBuilder } from './components/FlowBuilder';

const DEFAULT_TEXT = `Cliente: Hola
Bot: ¡Hola! Soy ClaroBot, tu asistente virtual.
Bot: ¿En qué puedo ayudarte hoy?`;

export default function App() {
  const savedDraft = useRef(loadAutosave());

  const [inputText, setInputText] = useState(DEFAULT_TEXT);
  const [history, setHistory] = useState<string[]>([DEFAULT_TEXT]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [flowData, setFlowData] = useState<FlowStep[]>([]);
  const [displayedMessages, setDisplayedMessages] = useState<FlowStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [uploadedImages, setUploadedImages] = useState<Record<string, string>>({});
  const [isTyping, setIsTyping] = useState(false);
  const [userInputValue, setUserInputValue] = useState('');
  const [time, setTime] = useState('');
  const [instantMode, setInstantMode] = useState(() => savedDraft.current?.instantMode ?? true);
  
  // Overlays state
  const [listOverlay, setListOverlay] = useState<{ isOpen: boolean; title: string; options: string[] }>({
    isOpen: false,
    title: '',
    options: [],
  });
  const [flowOverlay, setFlowOverlay] = useState<{ isOpen: boolean; flow: ActiveFlow }>({
    isOpen: false,
    flow: { title: '', buttonText: '', pages: [], currentPage: 0 },
  });
  const [isExporting, setIsExporting] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);
  const [isCopyingText, setIsCopyingText] = useState(false);
  const [isCopyingSpec, setIsCopyingSpec] = useState(false);
  const [chatMode, setChatMode] = useState<'whatsapp' | 'web' | 'messenger' | 'instagram'>(
    () => savedDraft.current?.chatMode || 'whatsapp'
  );

  // Visual WhatsApp Flow Builder state
  const [visualFlow, setVisualFlow] = useState<VisualFlowConfig>(
    () => savedDraft.current?.visualFlow || DEFAULT_VISUAL_FLOW
  );
  const [flowScreenIndex, setFlowScreenIndex] = useState(0);

  // Projects Library state
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() => loadSavedProjects());
  const [showProjectsDrawer, setShowProjectsDrawer] = useState(false);
  const [projectNameInput, setProjectNameInput] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const jsonFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(prev => (prev === msg ? null : prev)), 2500);
  };

  // Tabs
  const [activeTab, setActiveTab] = useState<'chat' | 'flow' | 'survey' | 'binary_survey'>('chat');
  const [surveyOverlay, setSurveyOverlay] = useState<{ isOpen: boolean; title: string; buttonText: string; surveyType: 'tnps' | 'binary' }>({
    isOpen: false,
    title: '',
    buttonText: '',
    surveyType: 'tnps',
  });
  const [surveyConfig, setSurveyConfig] = useState<SurveyConfig>({
    title: 'Encuesta tNPS Qualtrics',
    administeredBy: 'Claro Honduras',
    thankYouMessage: 'Gracias por tus comentarios',
    thankYouSubtitle: '!Hasta pronto!',
    buttonTextNext: 'Siguiente',
    buttonTextClose: 'Cerrar',
    questions: [
      {
        id: 'q1',
        type: 'tnps',
        question: 'Basado en tu experiencia, ¿qué tan probable es que recomiendes nuestro asistente virtual ClaroBot a un familiar o amigo?',
        required: true,
        minLabel: 'Nada probable',
        maxLabel: 'Muy probable',
      },
      {
        id: 'q2',
        type: 'text',
        question: '¿Cuál es la razón de tu respuesta?',
        required: true,
      },
      {
        id: 'q3',
        type: 'csat',
        question: '¿Cómo calificas tu experiencia con la atención y opciones brindadas por nuestro asistente virtual ClaroBot?',
        required: true,
        minLabel: 'Nada satisfecho',
        maxLabel: 'Muy satisfecho',
      },
      {
        id: 'q4',
        type: 'yesno',
        question: '¿Pudiste resolver tu requerimiento / consulta a través de ClaroBot?',
        required: true,
      },
      {
        id: 'q5',
        type: 'ces',
        question: '¿Cómo calificar la facilidad para realizar tu gestión en ClaroBot?',
        required: true,
        minLabel: 'Muy difícil',
        maxLabel: 'Muy fácil',
      },
    ],
  });

  const [binarySurveyConfig, setBinarySurveyConfig] = useState<SurveyConfig>({
    title: 'Encuesta Binaria Qualtrics',
    administeredBy: 'Claro Honduras',
    thankYouMessage: 'Gracias por tus comentarios',
    thankYouSubtitle: '!Hasta pronto!',
    buttonTextNext: 'Enviar',
    buttonTextClose: 'Cerrar',
    questions: [
      {
        id: 'bq1',
        type: 'yesno',
        question: '¿Logré ayudarte a resolver lo que necesitabas? 🤖',
        required: true,
      },
      {
        id: 'bq2',
        type: 'text',
        question: 'Según tu evaluación anterior, te invito a dejarme un comentario sobre tu experiencia con ClaroBot.',
        required: false,
      },
    ],
  });

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateTime = () => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    handleUpdate(undefined, instantMode);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      saveAutosave({
        inputText,
        chatMode,
        visualFlow,
        surveyConfig,
        binarySurveyConfig,
        instantMode,
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [inputText, chatMode, visualFlow, surveyConfig, binarySurveyConfig, instantMode]);

  // Live instant preview while typing in chat when instantMode is on
  useEffect(() => {
    if (!instantMode) return;
    const timer = setTimeout(() => {
      handleUpdate(inputText, true);
    }, 250);
    return () => clearTimeout(timer);
  }, [inputText, instantMode]);

  // Undo/Redo history tracking
  const isInternalChange = useRef(false);
  useEffect(() => {
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }

    const timer = setTimeout(() => {
      if (inputText !== history[historyIndex]) {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(inputText);
        // Limit history size
        if (newHistory.length > 50) newHistory.shift();
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [inputText]);

  const undo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      isInternalChange.current = true;
      setHistoryIndex(prevIndex);
      setInputText(history[prevIndex]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      isInternalChange.current = true;
      setHistoryIndex(nextIndex);
      setInputText(history[nextIndex]);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, history]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [displayedMessages, isTyping]);

  const simulationIdRef = useRef(0);
  const activeSimulatorRunningRef = useRef(false);
  const currentStepIndexRef = useRef(0);
  const flowDataRef = useRef<FlowStep[]>([]);

  const handleUpdate = (overrideText?: string, forceInstant?: boolean) => {
    const simulationId = ++simulationIdRef.current;
    const textToParse = overrideText !== undefined ? overrideText : inputText;
    const parsed = parseNaturalFlow(textToParse);
    setFlowData(parsed);
    flowDataRef.current = parsed;
    setIsTyping(false);

    const useInstant = forceInstant !== undefined ? forceInstant : instantMode;
    if (useInstant) {
      let baseDate = new Date();
      const instantMessages = parsed.map((rawStep, idx) => {
        const step = { ...rawStep };
        if (step.type === 'image' && step.id && uploadedImages[step.id]) {
          step.imageUrl = uploadedImages[step.id];
        }
        const isFlowButton = step.type === 'flow' || step.type === 'preform' || step.type === 'preform_error';
        if (isFlowButton && idx > 0) {
          baseDate = new Date(baseDate.getTime() + 10 * 60 * 1000);
        }
        step.time = baseDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        return step;
      });
      setDisplayedMessages(instantMessages);
      setCurrentStepIndex(parsed.length);
      currentStepIndexRef.current = parsed.length;
      activeSimulatorRunningRef.current = false;
      return;
    }

    setDisplayedMessages([]);
    setCurrentStepIndex(0);
    currentStepIndexRef.current = 0;
    
    // Start the animated simulation
    setTimeout(() => {
      if (simulationId === simulationIdRef.current) {
        activeSimulatorRunningRef.current = true;
        runNextStep(parsed, 0, simulationId);
      }
    }, 300);
  };

  const runNextStep = (data: FlowStep[], index: number, simulationId: number, baseTime?: Date) => {
    if (simulationId !== simulationIdRef.current) return;
    if (index >= data.length) {
      activeSimulatorRunningRef.current = false;
      return;
    }

    const step = { ...data[index] };
    
    // Check for uploaded image for this step
    if (step.type === 'image' && step.id && uploadedImages[step.id]) {
      step.imageUrl = uploadedImages[step.id];
    }

    // Advance simulated time by 10 minutes if this is a delay trigger (survey, flow, or introductory survey message)
    let nextBaseTime = baseTime || new Date();
    
    const isSurveyIntro = step.type === 'bot' && !!step.text && (step.text.includes('Me gustaría saber si logré resolver tu consulta') || step.text.includes('Te invitamos a responder nuestra breve'));
    const isSurveyButton = step.type === 'survey';
    const isFlowButton = step.type === 'flow' || step.type === 'preform' || step.type === 'preform_error';
    
    let shouldAdd10Min = false;
    if (isSurveyIntro) {
      shouldAdd10Min = true;
    } else if (isSurveyButton) {
      const prevStep = index > 0 ? data[index - 1] : null;
      const prevWasIntro = prevStep && prevStep.type === 'bot' && !!prevStep.text && (prevStep.text.includes('Me gustaría saber si logré resolver tu consulta') || prevStep.text.includes('Te invitamos a responder nuestra breve'));
      if (!prevWasIntro) {
        shouldAdd10Min = true;
      }
    } else if (isFlowButton) {
      shouldAdd10Min = true;
    }

    if (shouldAdd10Min) {
      nextBaseTime = new Date(nextBaseTime.getTime() + 10 * 60 * 1000); // 10 minutes delay
    }
    
    step.time = nextBaseTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    
    if (step.type === 'preform' || step.type === 'preform_error') {
      setIsTyping(true);
      setTimeout(() => {
        if (simulationId !== simulationIdRef.current) return;
        setIsTyping(false);
        setDisplayedMessages(prev => [...prev, step]);
        setCurrentStepIndex(index + 1);
        currentStepIndexRef.current = index + 1;
        activeSimulatorRunningRef.current = false;
      }, 800);
    } else if (step.type === 'bot' || step.type === 'list' || step.type === 'flow' || step.type === 'survey' || step.type === 'web_card') {
      setIsTyping(true);
      setTimeout(() => {
        if (simulationId !== simulationIdRef.current) return;
        setIsTyping(false);
        setDisplayedMessages(prev => [...prev, step]);
        setCurrentStepIndex(index + 1);
        currentStepIndexRef.current = index + 1;
        setTimeout(() => runNextStep(data, index + 1, simulationId, nextBaseTime), 1000);
      }, 800);
    } else if (step.type === 'user' || step.type === 'image') {
      setTimeout(() => {
        if (simulationId !== simulationIdRef.current) return;
        setDisplayedMessages(prev => [...prev, step]);
        setCurrentStepIndex(index + 1);
        currentStepIndexRef.current = index + 1;
        setTimeout(() => runNextStep(data, index + 1, simulationId, nextBaseTime), 1000);
      }, 600);
    } else if (step.type === 'options') {
      setDisplayedMessages(prev => [...prev, step]);
      setCurrentStepIndex(index + 1);
      currentStepIndexRef.current = index + 1;
      setTimeout(() => runNextStep(data, index + 1, simulationId, nextBaseTime), 1000);
    }
  };

  const handleUserMessage = (text: string) => {
    if (!text.trim()) return;
    
    const lastMsgTime = displayedMessages.length > 0 ? displayedMessages[displayedMessages.length - 1].time : undefined;
    let fallbackTimeStr = lastMsgTime;
    let fallbackDate = new Date();
    if (lastMsgTime) {
      const parts = lastMsgTime.split(':').map(Number);
      if (parts.length >= 2) {
        fallbackDate.setHours(parts[0], parts[1], 0, 0);
      }
    } else {
      fallbackTimeStr = fallbackDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    }

    const newMessage: FlowStep = { 
      type: 'user', 
      text,
      time: fallbackTimeStr
    };
    setDisplayedMessages(prev => [...prev, newMessage]);
    setUserInputValue('');

    const currIdx = currentStepIndexRef.current;
    const currData = flowDataRef.current;

    // Check if this matches the next expected user step - only if active simulator has paused or finished
    if (!activeSimulatorRunningRef.current && currIdx < currData.length) {
      const nextStep = currData[currIdx];
      if (nextStep.type === 'user' && nextStep.text?.toLowerCase() === text.toLowerCase()) {
        setCurrentStepIndex(currIdx + 1);
        currentStepIndexRef.current = currIdx + 1;
        setTimeout(() => runNextStep(currData, currIdx + 1, simulationIdRef.current, fallbackDate), 800);
      } else {
        // Just continue if it doesn't match exactly, or wait for next manual step
        setTimeout(() => runNextStep(currData, currIdx, simulationIdRef.current, fallbackDate), 800);
      }
    }
  };

  const handleFlowFinish = () => {
    const nextIdx = currentStepIndexRef.current;
    const currData = flowDataRef.current;
    const lastMsgTime = displayedMessages.length > 0 ? displayedMessages[displayedMessages.length - 1].time : undefined;
    let fallbackDate = new Date();
    if (lastMsgTime) {
      const parts = lastMsgTime.split(':').map(Number);
      if (parts.length >= 2) {
        fallbackDate.setHours(parts[0], parts[1], 0, 0);
      }
    }

    if (nextIdx < currData.length) {
      activeSimulatorRunningRef.current = true;
      setTimeout(() => {
        runNextStep(currData, nextIdx, simulationIdRef.current, fallbackDate);
      }, 500);
    } else {
      // Natural bot response after verification if no further steps were explicitly scripted
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const successStep: FlowStep = {
          type: 'bot',
          text: '¡Validación exitosa! Tu identidad y línea han sido verificadas correctamente. ✅\n\n¿En qué podemos ayudarte el día de hoy?',
          time: fallbackDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
        };
        setDisplayedMessages(prev => [...prev, successStep]);
      }, 800);
    }
  };

  const handleCopyAll = () => {
    setIsCopyingText(true);
    const text = flowData.map(step => {
      if (step.type === 'bot') return `Bot: ${step.text}`;
      if (step.type === 'user') return `Cliente: ${step.text}`;
      if (step.type === 'list') return `Lista: ${step.buttonText} | ${step.options?.join(', ')}`;
      if (step.type === 'flow' || step.type === 'preform' || step.type === 'preform_error') {
        const header = `${step.type === 'flow' ? 'Flow' : 'Preform'}: ${step.title} | ${step.buttonText}`;
        if (!step.pages || step.pages.length === 0) return header;
        const pagesStr = step.pages
          .map((p, idx) => `  [Pantalla ${idx + 1}]\n${p.map(l => `    ${l}`).join('\n')}`)
          .join('\n');
        return `${header}\n${pagesStr}`;
      }
      if (step.type === 'web_card') {
        const items = (step.pages?.[0] || []).join('\n  ');
        return `Formulario Web:\n  ${items}`;
      }
      if (step.type === 'options') return `Botones: ${step.texts?.join(', ')}`;
      return '';
    }).filter(Boolean).join('\n\n');
    
    navigator.clipboard.writeText(text);
    setTimeout(() => setIsCopyingText(false), 2000);
  };

  const handleCopyFlowSpec = () => {
    setIsCopyingSpec(true);
    const specText = generateFlowSpecText(visualFlow, flowData);
    navigator.clipboard.writeText(specText);
    showToast('Especificación copiada al portapapeles');
    setTimeout(() => setIsCopyingSpec(false), 2000);
  };

  const handleExportFlowTxt = () => {
    exportWhatsAppFlowToTxtFile(visualFlow);
    showToast('Código Flow JSON descargado en .txt');
  };

  const handleInsertVisualFlowToChat = () => {
    const script = visualFlowToScript(visualFlow);
    const nextText = inputText.trim() ? `${inputText.trim()}\n${script}` : script;
    setInputText(nextText);
    setActiveTab('chat');
    setTimeout(() => handleUpdate(nextText, true), 50);
    showToast('Flow insertado en el Chat');
  };

  const handleImportFlowFromChat = () => {
    const firstFlow = flowData.find(s => s.type === 'flow' || s.type === 'preform' || s.type === 'preform_error');
    if (!firstFlow) return;
    const imported = pagesToVisualFlow(
      firstFlow.title || 'WhatsApp Flow',
      firstFlow.buttonText || 'Abrir Flow',
      firstFlow.pages || [[]],
      visualFlow.footerText
    );
    setVisualFlow(imported);
    setFlowScreenIndex(0);
    showToast(`Flow "${imported.title}" importado al constructor`);
  };

  const handleExportVisualFlowPPTX = async () => {
    setIsExporting(true);
    const prevTab = activeTab;
    const prevScreen = flowScreenIndex;
    try {
      setActiveTab('flow');
      await exportFlowSpecToPPTX('capture-wrapper', visualFlow, async (idx) => {
        setFlowScreenIndex(idx);
      });
      showToast('PPTX multipantalla generado para Desarrollo');
    } catch (e) {
      alert('Error al exportar PPTX del Flow. Por favor intenta de nuevo.');
    } finally {
      setFlowScreenIndex(prevScreen);
      setActiveTab(prevTab);
      setIsExporting(false);
    }
  };

  const handleExportVisualFlowPDF = async () => {
    setIsExporting(true);
    const prevTab = activeTab;
    const prevScreen = flowScreenIndex;
    try {
      setActiveTab('flow');
      await exportFlowSpecToPDF('capture-wrapper', visualFlow, async (idx) => {
        setFlowScreenIndex(idx);
      });
      showToast('PDF multipantalla generado para Desarrollo');
    } catch (e) {
      alert('Error al exportar PDF del Flow. Por favor intenta de nuevo.');
    } finally {
      setFlowScreenIndex(prevScreen);
      setActiveTab(prevTab);
      setIsExporting(false);
    }
  };

  const handleSaveProject = () => {
    const name = projectNameInput.trim() || visualFlow.title || `Mockup ${new Date().toLocaleDateString()}`;
    const project: SavedProject = {
      id: createId('proj'),
      name,
      updatedAt: new Date().toLocaleString(),
      inputText,
      chatMode,
      visualFlow,
      surveyConfig,
      binarySurveyConfig,
    };
    const updated = saveProjectToLibrary(project);
    setSavedProjects(updated);
    setProjectNameInput('');
    showToast(`Proyecto "${name}" guardado`);
  };

  const handleLoadProject = (proj: SavedProject) => {
    setInputText(proj.inputText);
    setChatMode(proj.chatMode);
    if (proj.visualFlow) setVisualFlow(proj.visualFlow);
    if (proj.surveyConfig) setSurveyConfig(proj.surveyConfig);
    if (proj.binarySurveyConfig) setBinarySurveyConfig(proj.binarySurveyConfig);
    setFlowScreenIndex(0);
    setShowProjectsDrawer(false);
    setTimeout(() => handleUpdate(proj.inputText, true), 50);
    showToast(`Proyecto "${proj.name}" cargado`);
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}')) as SavedProject;
        if (!parsed.inputText && !parsed.visualFlow) throw new Error('Archivo inválido');
        handleLoadProject(parsed);
      } catch {
        alert('El archivo JSON no tiene el formato de un proyecto válido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleInsertQuickSnippet = (snippet: string, replaceAll = false) => {
    const nextText = replaceAll ? snippet : (inputText.trim() ? `${inputText.trim()}\n${snippet}` : snippet);
    setInputText(nextText);
    setActiveTab('chat');
    setTimeout(() => handleUpdate(nextText, true), 50);
    showToast(replaceAll ? 'Plantilla cargada en el editor' : 'Bloque insertado en el editor');
  };

  const hasFlowInChat = flowData.some(s => s.type === 'flow' || s.type === 'preform' || s.type === 'preform_error');
  const liveVisualFlowData: ActiveFlow = {
    title: visualFlow.title || 'WhatsApp Flow',
    buttonText: visualFlow.screens[flowScreenIndex]?.buttonText || visualFlow.triggerButtonText || 'Enviar',
    pages: visualFlowToPages(visualFlow),
    currentPage: flowScreenIndex,
    footerText: visualFlow.footerText,
  };

  return (
    <div className="min-h-screen bg-[#2c2f3d] text-[#e9edef] font-sans selection:bg-[#DA291C]/30 flex flex-col items-center p-4 md:p-8">
      
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Left Panel: Editor & Controls */}
        <div className="flex flex-col space-y-5">
          {/* Header + Projects Bar */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="bg-[#DA291C] p-2 rounded-xl text-white shadow-md">
                <MessageSquare size={22} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight leading-tight">Simulador de Mockups</h1>
                <span className="text-[10px] text-emerald-400/90 font-semibold">Autoguardado activo</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowProjectsDrawer(v => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  showProjectsDrawer
                    ? 'bg-[#DA291C] text-white border-[#DA291C]'
                    : 'bg-[#1c1c21] hover:bg-[#232328] text-[#e9edef] border-white/10'
                }`}
              >
                <FolderOpen size={14} />
                Proyectos ({savedProjects.length})
              </button>
            </div>
          </div>

          {/* Toast Feedback */}
          {toastMessage && (
            <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
              <Check size={14} />
              {toastMessage}
            </div>
          )}

          {/* Projects Drawer */}
          {showProjectsDrawer && (
            <div className="bg-[#1c1c21] border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#e9edef]">
                  Guardar o Cargar Mockup
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      exportProjectToJsonFile({
                        id: createId('proj'),
                        name: projectNameInput.trim() || visualFlow.title || 'Mockup',
                        updatedAt: new Date().toLocaleString(),
                        inputText,
                        chatMode,
                        visualFlow,
                        surveyConfig,
                        binarySurveyConfig,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-bold text-[#d1d7db] flex items-center gap-1 cursor-pointer border border-white/10"
                  >
                    <Download size={11} />
                    Exportar JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => jsonFileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-bold text-[#53bdeb] flex items-center gap-1 cursor-pointer border border-white/10"
                  >
                    <Upload size={11} />
                    Importar JSON
                  </button>
                  <input
                    ref={jsonFileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={handleImportJsonFile}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={projectNameInput}
                  onChange={e => setProjectNameInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSaveProject()}
                  placeholder={`Nombre (ej: ${visualFlow.title || 'Flow Factura v1'})`}
                  className="flex-1 bg-[#131317] text-white px-3 py-2 rounded-xl border border-white/10 focus:border-[#DA291C] outline-none text-xs"
                />
                <button
                  type="button"
                  onClick={handleSaveProject}
                  className="px-3.5 py-2 bg-[#DA291C] hover:bg-[#b81d13] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Save size={13} />
                  Guardar
                </button>
              </div>

              {savedProjects.length === 0 ? (
                <p className="text-[11px] text-[#8696a0] text-center py-2">
                  Aún no tienes proyectos guardados. Guarda tu mockup actual para reutilizarlo cuando te pidan cambios.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-[180px] overflow-y-auto no-scrollbar">
                  {savedProjects.map(proj => (
                    <div
                      key={proj.id}
                      className="flex items-center justify-between gap-2 bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 rounded-xl px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadProject(proj)}
                        className="text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="text-xs font-bold text-white truncate">{proj.name}</div>
                        <div className="text-[10px] text-[#8696a0]">
                          {proj.updatedAt} • {proj.visualFlow?.screens?.length || 0} pantallas Flow
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSavedProjects(deleteProjectFromLibrary(proj.id))}
                        title="Eliminar proyecto"
                        className="p-1.5 text-[#8696a0] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex bg-[#1c1c21]/60 p-1 rounded-xl gap-1 border border-white/5 shadow-inner flex-wrap lg:flex-nowrap">
            <button
              onClick={() => setActiveTab('chat')}
              type="button"
              className={`flex-1 py-2 rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[90px] ${
                activeTab === 'chat'
                  ? 'bg-[#DA291C] text-white shadow-xs'
                  : 'text-[#8696a0] hover:text-white hover:bg-white/5'
              }`}
            >
              <MessageSquare size={12} />
              Bot Chats
            </button>
            <button
              onClick={() => setActiveTab('flow')}
              type="button"
              className={`flex-1 py-2 rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[125px] ${
                activeTab === 'flow'
                  ? 'bg-[#DA291C] text-white shadow-xs'
                  : 'text-[#8696a0] hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers size={12} />
              WhatsApp Flow
            </button>
            <button
              onClick={() => setActiveTab('survey')}
              type="button"
              className={`flex-1 py-2 rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[120px] ${
                activeTab === 'survey'
                  ? 'bg-[#DA291C] text-white shadow-xs'
                  : 'text-[#8696a0] hover:text-white hover:bg-white/5'
              }`}
            >
              <List size={12} />
              Encuesta tNPS
            </button>
            <button
              onClick={() => setActiveTab('binary_survey')}
              type="button"
              className={`flex-1 py-2 rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[120px] ${
                activeTab === 'binary_survey'
                  ? 'bg-[#DA291C] text-white shadow-xs'
                  : 'text-[#8696a0] hover:text-white hover:bg-white/5'
              }`}
            >
              <List size={12} />
              Encuesta Binaria
            </button>
          </div>

          <div className="bg-[#1c1c21] border border-white/5 rounded-2xl overflow-hidden shadow-xl flex flex-col h-[560px]">
            {activeTab === 'chat' && (
              <div className="flex flex-col h-full">
                <div className="p-3.5 border-b border-white/5 flex flex-wrap justify-between items-center gap-2 bg-white/[0.02]">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-[#8696a0]">Editor de Flujo</h2>
                    <div className="flex items-center gap-1 border-l border-white/10 pl-3">
                      <button 
                        onClick={undo}
                        disabled={historyIndex === 0}
                        title="Deshacer (Ctrl+Z)"
                        className="p-1.5 text-[#8696a0] hover:text-white hover:bg-white/5 rounded-md transition-all disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                      >
                        <Undo2 size={15} />
                      </button>
                      <button 
                        onClick={redo}
                        disabled={historyIndex === history.length - 1}
                        title="Rehacer (Ctrl+Y)"
                        className="p-1.5 text-[#8696a0] hover:text-white hover:bg-white/5 rounded-md transition-all disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                      >
                        <Redo2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInputText(DEFAULT_TEXT);
                          handleUpdate(DEFAULT_TEXT, true);
                          showToast('Chat reiniciado al texto inicial');
                        }}
                        title="Reiniciar al texto inicial"
                        className="p-1.5 text-[#8696a0] hover:text-white hover:bg-white/5 rounded-md transition-all cursor-pointer"
                      >
                        <RefreshCw size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setInstantMode(v => !v)}
                      title="Activa o desactiva la vista previa instantánea sin esperas"
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                        instantMode
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-white/5 text-[#8696a0] border-white/10'
                      }`}
                    >
                      <Zap size={12} />
                      {instantMode ? 'Instantáneo' : 'Animado'}
                    </button>
                    <button 
                      onClick={() => handleUpdate(inputText, false)}
                      title="Reproducir animación paso a paso"
                      className="bg-[#DA291C] hover:bg-[#b81d13] text-white font-bold px-3 py-1.5 rounded-lg transition-all active:scale-95 flex items-center gap-1.5 text-xs cursor-pointer"
                    >
                      <Play size={12} />
                      Simular
                    </button>
                  </div>
                </div>

                {/* Quick Insert Bar (todas las opciones siempre visibles) */}
                <div className="px-3.5 py-2.5 bg-[#15151a] border-b border-white/5 flex flex-wrap items-center gap-1.5 shrink-0">
                  <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#8696a0] mr-0.5">Insertar:</span>
                  {[
                    { label: 'Bot', snippet: 'Bot: ' },
                    { label: 'Cliente', snippet: 'Cliente: ' },
                    { label: 'Botones', snippet: 'Botones: Opción 1, Opción 2' },
                    { label: 'Lista', snippet: 'Lista: Ver menú | Opción 1, Opción 2, Opción 3' },
                    { label: 'Login Web', snippet: 'Correo: Correo\nPassword: Contraseña\nBoton: Enviar' },
                    { label: 'Desplegable', snippet: 'Select: Tipo de servicio | Móvil Prepago | Móvil Pospago | Claro Hogar\nBoton: Enviar' },
                    { label: 'Radio', snippet: 'Radio: Opción 1 | Opción 2 | Opción 3\nBoton: Continuar' },
                    { label: 'Check', snippet: 'Check: Acepto los términos y condiciones' },
                    { label: 'Preform', snippet: 'Preform: Autenticación Claro' },
                    { label: 'Img Bot', snippet: 'Imagen Bot: ' },
                    { label: 'Img Bot Horiz.', snippet: 'Imagen Bot Horizontal: ' },
                    { label: 'Img Cliente', snippet: 'Imagen Cliente: ' },
                    { label: 'Img Cliente Horiz.', snippet: 'Imagen Cliente Horizontal: ' },
                  ].map(btn => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => handleInsertQuickSnippet(btn.snippet)}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 text-[#d1d7db] border border-white/10 text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <Plus size={10} className="text-[#DA291C]" />
                      {btn.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setActiveTab('flow')}
                    className="px-2.5 py-1 rounded-lg bg-[#DA291C]/15 hover:bg-[#DA291C]/30 text-[#ff7a70] border border-[#DA291C]/30 text-[10.5px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Layers size={10} />
                    Crear Flow Visual
                  </button>
                </div>

                <textarea 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 bg-transparent text-[#e9edef] p-4 outline-none resize-none text-sm font-mono leading-relaxed" 
                  placeholder="Escribe tu flujo aquí..."
                />
              </div>
            )}

            {activeTab === 'flow' && (
              <FlowBuilder
                config={visualFlow}
                activeScreenIndex={flowScreenIndex}
                onChange={setVisualFlow}
                onSelectScreen={setFlowScreenIndex}
                onInsertToChat={handleInsertVisualFlowToChat}
                onImportFromChat={handleImportFlowFromChat}
                hasFlowInChat={hasFlowInChat}
                onExportSpecPPTX={handleExportVisualFlowPPTX}
                onCopySpecText={handleCopyFlowSpec}
                onExportFlowTxt={handleExportFlowTxt}
                isExporting={isExporting}
                isSpecCopied={isCopyingSpec}
              />
            )}

            {activeTab === 'survey' && (
              <div className="flex flex-col h-full overflow-hidden">
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02] shrink-0">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-[#8696a0]">Diseñar tNPS Qualtrics</h2>
                  <span className="text-[9.5px] bg-[#DA291C]/15 text-[#DA291C] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">Mapeada</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs no-scrollbar">
                  
                  {/* General Config */}
                  <div className="grid grid-cols-2 gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-[#8696a0] uppercase tracking-wider">Título de Encuesta</label>
                      <input 
                        type="text" 
                        value={surveyConfig.title} 
                        onChange={(e) => setSurveyConfig(prev => ({ ...prev, title: e.target.value }))}
                        className="bg-[#131317] text-white px-3 py-2 rounded-lg outline-none border border-white/5 focus:border-[#DA291C] text-xs" 
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-[#8696a0] uppercase tracking-wider">Administrado Por</label>
                      <input 
                        type="text" 
                        value={surveyConfig.administeredBy} 
                        onChange={(e) => setSurveyConfig(prev => ({ ...prev, administeredBy: e.target.value }))}
                        className="bg-[#131317] text-white px-3 py-2 rounded-lg outline-none border border-white/5 focus:border-[#DA291C] text-xs" 
                      />
                    </div>
                  </div>

                  {/* Custom Questions list */}
                  <div className="space-y-3">
                    <h3 className="font-extrabold uppercase tracking-widest text-[#8696a0] text-[9px] border-b border-white/5 pb-1">Preguntas de la Encuesta</h3>
                    
                    {surveyConfig.questions.map((q, idx) => (
                      <div key={q.id} className="p-3 bg-white/[0.01]/80 rounded-xl border border-white/5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#DA291C] text-[10px] uppercase tracking-wider">Pregunta {idx + 1} • {q.type.toUpperCase()}</span>
                          <span className="text-[8px] bg-neutral-600/30 text-neutral-400 px-1.5 py-0.5 rounded font-black uppercase">Obligatorio</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <textarea 
                            rows={2}
                            value={q.question} 
                            onChange={(e) => {
                               const updatedQuestions = [...surveyConfig.questions];
                               updatedQuestions[idx] = { ...q, question: e.target.value };
                               setSurveyConfig(prev => ({ ...prev, questions: updatedQuestions }));
                            }}
                            className="bg-[#131317] text-white px-3 py-2 rounded-lg outline-none border border-white/5 focus:border-[#DA291C] text-xs w-full resize-none leading-normal" 
                          />
                        </div>
                        {(q.minLabel || q.maxLabel) && (
                          <div className="grid grid-cols-2 gap-2 text-[9px]">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[#8696a0] font-bold">Etiqueta Mínima</span>
                              <input 
                                type="text" 
                                value={q.minLabel} 
                                onChange={(e) => {
                                  const updatedQuestions = [...surveyConfig.questions];
                                  updatedQuestions[idx] = { ...q, minLabel: e.target.value };
                                  setSurveyConfig(prev => ({ ...prev, questions: updatedQuestions }));
                                }}
                                className="bg-[#131317] text-white px-2 py-1 rounded-md outline-none border border-white/5 focus:border-[#DA291C] text-[10px]" 
                              />
                            </div>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[#8696a0] font-bold">Etiqueta Máxima</span>
                              <input 
                                type="text" 
                                value={q.maxLabel} 
                                onChange={(e) => {
                                  const updatedQuestions = [...surveyConfig.questions];
                                  updatedQuestions[idx] = { ...q, maxLabel: e.target.value };
                                  setSurveyConfig(prev => ({ ...prev, questions: updatedQuestions }));
                                }}
                                className="bg-[#131317] text-white px-2 py-1 rounded-md outline-none border border-white/5 focus:border-[#DA291C] text-[10px]" 
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Inserting Action */}
                  <div className="pt-2">
                    <button
                      onClick={() => {
                    let addText = `\nEncuesta: ✨ ¡Tu opinión nos ayuda a mejorar! ✨\nPresiona el botón y cuéntanos cómo fue tu experiencia con ClaroBot 🤖 | Evaluar ahora`;
                        setInputText(prev => prev.trim() + addText);
                        setActiveTab('chat');
                        setTimeout(() => {
                          handleUpdate();
                        }, 50);
                      }}
                      className="w-full bg-[#DA291C] hover:bg-[#b81d13] text-white font-bold py-2.5 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 text-xs cursor-pointer shadow-md"
                    >
                      <Send size={13} />
                      Insertar Enlace de Encuesta
                    </button>
                    <p className="text-[10px] text-center text-neutral-500 mt-2">
                       Esto insertará el enlace de la encuesta dentro de tus mensajes de WhatsApp. ¡Hazle clic en el previo para abrirla!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'binary_survey' && (
              <div className="flex flex-col h-full overflow-hidden">
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02] shrink-0">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-[#8696a0]">Diseñar Encuesta Binaria</h2>
                  <span className="text-[9.5px] bg-[#DA291C]/15 text-[#DA291C] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">Mapeada</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs no-scrollbar">
                  
                  {/* General Config */}
                  <div className="grid grid-cols-2 gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-[#8696a0] uppercase tracking-wider">Título de Encuesta</label>
                      <input 
                        type="text" 
                        value={binarySurveyConfig.title} 
                        onChange={(e) => setBinarySurveyConfig(prev => ({ ...prev, title: e.target.value }))}
                        className="bg-[#131317] text-white px-3 py-2 rounded-lg outline-none border border-white/5 focus:border-[#DA291C] text-xs" 
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] font-bold text-[#8696a0] uppercase tracking-wider">Administrado Por</label>
                      <input 
                        type="text" 
                        value={binarySurveyConfig.administeredBy} 
                        onChange={(e) => setBinarySurveyConfig(prev => ({ ...prev, administeredBy: e.target.value }))}
                        className="bg-[#131317] text-white px-3 py-2 rounded-lg outline-none border border-white/5 focus:border-[#DA291C] text-xs" 
                      />
                    </div>
                  </div>

                  {/* Questions list */}
                  <div className="space-y-3">
                    <h3 className="font-extrabold uppercase tracking-widest text-[#8696a0] text-[9px] border-b border-white/5 pb-1">Preguntas de la Encuesta</h3>
                    
                    {binarySurveyConfig.questions.map((q, idx) => (
                      <div key={q.id} className="p-3 bg-white/[0.01]/80 rounded-xl border border-white/5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#DA291C] text-[10px] uppercase tracking-wider">Pregunta {idx + 1} • {q.type.toUpperCase()}</span>
                          <span className="text-[8px] bg-neutral-600/30 text-neutral-400 px-1.5 py-0.5 rounded font-black uppercase">
                            {q.required ? 'Obligatorio' : 'Opcional'}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <textarea 
                            rows={2}
                            value={q.question} 
                            onChange={(e) => {
                               const updatedQuestions = [...binarySurveyConfig.questions];
                               updatedQuestions[idx] = { ...q, question: e.target.value };
                               setBinarySurveyConfig(prev => ({ ...prev, questions: updatedQuestions }));
                            }}
                            className="bg-[#131317] text-white px-3 py-2 rounded-lg outline-none border border-white/5 focus:border-[#DA291C] text-xs w-full resize-none leading-normal" 
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Inserting Action */}
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        let addText = `\nEncuesta: ✨ Me gustaria saber si logre resolver tu consulta. 🤖\nSolo presiona el siguiente botón: 👇 | ★ Califícame aquí`;
                        setInputText(prev => prev.trim() + addText);
                        setActiveTab('chat');
                        setTimeout(() => {
                          handleUpdate();
                        }, 50);
                      }}
                      className="w-full bg-[#DA291C] hover:bg-[#b81d13] text-white font-bold py-2.5 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 text-xs cursor-pointer shadow-md"
                    >
                      <Send size={13} />
                      Insertar Enlace de Encuesta
                    </button>
                    <p className="text-[10px] text-center text-neutral-500 mt-2">
                      Esto insertará el enlace de la encuesta binaria dentro de tus mensajes de WhatsApp. ¡Hazle clic para probarla en el previo!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button 
              onClick={async () => {
                setIsExporting(true);
                try {
                  await exportToImage('capture-wrapper');
                } catch (e) {
                  alert('Error al exportar imagen. Por favor intenta de nuevo.');
                } finally {
                  setIsExporting(false);
                }
              }}
              disabled={isExporting}
              className="px-3.5 py-2 bg-[#1c1c21] hover:bg-[#232328] disabled:opacity-50 border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              {isExporting ? <RefreshCw size={15} className="animate-spin" /> : <FileImage size={15} className="text-emerald-500" />}
              Exportar PNG
            </button>
            <button 
              onClick={async () => {
                if (activeTab === 'flow') {
                  await handleExportVisualFlowPPTX();
                  return;
                }
                setIsExporting(true);
                try {
                  await exportToPPT('capture-wrapper', flowData, chatMode);
                } catch (e) {
                  alert('Error al exportar PPTX. Por favor intenta de nuevo.');
                } finally {
                  setIsExporting(false);
                }
              }}
              disabled={isExporting}
              className="px-3.5 py-2 bg-[#1c1c21] hover:bg-[#232328] disabled:opacity-50 border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              {isExporting ? <RefreshCw size={15} className="animate-spin" /> : <ImageIcon size={15} className="text-orange-500" />}
              {activeTab === 'flow' ? 'PPTX Multipantalla (Dev)' : 'Exportar PPTX'}
            </button>
            <button 
              onClick={async () => {
                if (activeTab === 'flow') {
                  await handleExportVisualFlowPDF();
                  return;
                }
                setIsExporting(true);
                try {
                  await exportToPDF('capture-wrapper', flowData);
                } catch (e) {
                  alert('Error al exportar PDF. Por favor intenta de nuevo.');
                } finally {
                  setIsExporting(false);
                }
              }}
              disabled={isExporting}
              className="px-3.5 py-2 bg-[#1c1c21] hover:bg-[#232328] disabled:opacity-50 border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 group cursor-pointer"
              title="Incluye capturas y textos copiables"
            >
              {isExporting ? <RefreshCw size={15} className="animate-spin" /> : <FileText size={15} className="text-red-500" />}
              {activeTab === 'flow' ? 'PDF Multipantalla (Dev)' : 'Exportar PDF (Copiable)'}
            </button>
            <button 
              onClick={async () => {
                setIsCopyingImage(true);
                try {
                  await copyImageToClipboard('capture-wrapper');
                } catch (e) {
                  alert('Error al copiar imagen. Por favor intenta de nuevo.');
                } finally {
                  setTimeout(() => setIsCopyingImage(false), 2000);
                }
              }}
              disabled={isCopyingImage}
              className="px-3.5 py-2 bg-[#1c1c21] hover:bg-[#232328] disabled:opacity-50 border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              {isCopyingImage ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} className="text-[#53bdeb]" />}
              {isCopyingImage ? '¡Imagen Copiada!' : 'Copiar Imagen'}
            </button>
            <button 
              onClick={async () => {
                setIsExporting(true);
                try {
                  await exportToTransparentImage('capture-wrapper');
                } catch (e) {
                  alert('Error al exportar el marco. Por favor intenta de nuevo.');
                } finally {
                  setIsExporting(false);
                }
              }}
              disabled={isExporting}
              className="px-3.5 py-2 bg-[#1c1c21] hover:bg-[#232328] disabled:opacity-50 border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              {isExporting ? <RefreshCw size={15} className="animate-spin" /> : <Download size={15} className="text-[#DA291C]" />}
              Marco Transparente
            </button>
            <button 
              onClick={activeTab === 'flow' ? handleCopyFlowSpec : handleCopyAll}
              className="px-3.5 py-2 bg-[#1c1c21] hover:bg-[#232328] border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              {(activeTab === 'flow' ? isCopyingSpec : isCopyingText) ? (
                <Check size={15} className="text-emerald-400" />
              ) : (
                <Copy size={15} className="text-[#53bdeb]" />
              )}
              {(activeTab === 'flow' ? isCopyingSpec : isCopyingText)
                ? '¡Copiado!'
                : activeTab === 'flow'
                ? 'Copiar Spec'
                : 'Copiar Texto'}
            </button>
          </div>

          <FormatGuide
            onInsertSnippet={handleInsertQuickSnippet}
            onOpenVisualFlow={() => setActiveTab('flow')}
          />
        </div>

        {/* Right Panel: iPhone Simulator */}
        <div className="flex flex-col items-center">
          {/* Viewport Switcher */}
          <div className="flex justify-center mb-5 w-full max-w-[500px]">
            <div className="bg-[#1c1c21] p-1 rounded-2xl md:rounded-full flex flex-wrap md:flex-nowrap gap-1 border border-white/5 shadow-inner justify-center w-full">
              <button
                onClick={() => setChatMode('whatsapp')}
                type="button"
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                  chatMode === 'whatsapp'
                    ? 'bg-[#DA291C] text-white shadow-xs'
                    : 'text-[#8696a0] hover:text-white'
                }`}
              >
                WhatsApp
              </button>
              <button
                onClick={() => setChatMode('web')}
                type="button"
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                  chatMode === 'web'
                    ? 'bg-[#DA291C] text-white shadow-xs'
                    : 'text-[#8696a0] hover:text-white'
                }`}
              >
                Web Chat
              </button>
              <button
                onClick={() => setChatMode('messenger')}
                type="button"
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                  chatMode === 'messenger'
                    ? 'bg-[#0084FF] text-white shadow-xs'
                    : 'text-[#8696a0] hover:text-white'
                }`}
              >
                Messenger
              </button>
              <button
                onClick={() => setChatMode('instagram')}
                type="button"
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                  chatMode === 'instagram'
                    ? 'bg-gradient-to-r from-[#8a3ab9] via-[#e95950] to-[#fccc63] text-white shadow-xs'
                    : 'text-[#8696a0] hover:text-white'
                }`}
              >
                Instagram DM
              </button>
            </div>
          </div>

          <div id="capture-wrapper" className="relative p-10 bg-transparent flex justify-center items-center">
            {/* Realistic Hardware Frame Decorations - Only shown in mobile app modes */}
            {chatMode !== 'web' && (
              <>
                <div className="absolute right-[33px] top-[180px] w-[4px] h-[80px] bg-[#1a1a1a] rounded-r-md z-0 shadow-[2px_0_5px_rgba(0,0,0,0.3)] border-r border-white/10"></div> {/* Power Button */}
                <div className="absolute left-[33px] top-[140px] w-[4px] h-[30px] bg-[#1a1a1a] rounded-l-md z-0 shadow-[-2px_0_5px_rgba(0,0,0,0.3)] border-l border-white/10"></div> {/* Mute Switch */}
                <div className="absolute left-[33px] top-[195px] w-[4px] h-[60px] bg-[#1a1a1a] rounded-l-md z-0 shadow-[-2px_0_5px_rgba(0,0,0,0.3)] border-l border-white/10"></div> {/* Vol Up */}
                <div className="absolute left-[33px] top-[270px] w-[4px] h-[60px] bg-[#1a1a1a] rounded-l-md z-0 shadow-[-2px_0_5px_rgba(0,0,0,0.3)] border-l border-white/10"></div> {/* Vol Down */}
              </>
            )}

            <div className={`simulator-frame relative w-[330px] h-[715px] overflow-hidden transition-all duration-300 ${
              chatMode === 'web'
                ? 'bg-white rounded-[32px] border border-gray-200 shadow-[0_20px_50px_rgba(0,0,0,0.15)]'
                : 'rounded-[55px] border-[11px] border-[#1d1d1f] shadow-[0_0_0_2px_rgba(255,255,255,0.18),0_25px_50px_-12px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-white/10 ' +
                  (chatMode === 'whatsapp' ? 'bg-[#0b141a]' : chatMode === 'messenger' ? 'bg-white' : 'bg-black')
            }`}>
              {/* Bezel Highlight - Only in mobile modes */}
              {chatMode !== 'web' && (
                <div className="absolute inset-0 rounded-[44px] border-[1px] border-white/5 pointer-events-none z-50"></div>
              )}
              
              <div className={`relative h-full w-full flex flex-col z-10 ${
                chatMode === 'web' || chatMode === 'messenger' ? 'bg-white' : 'bg-[#0b141a]'
              }`}>
                
                {/* Dynamic Island / Notch - Only in mobile modes */}
                {chatMode !== 'web' && (
                  <div className="absolute top-2 inset-x-0 h-6 bg-black z-50 rounded-full mx-auto w-24 border border-white/5 shadow-inner"></div>
                )}
                
                {/* Status Bar - Only in mobile modes */}
                {chatMode !== 'web' && (
                  <div className={`status-bar h-11 w-full flex justify-between items-end px-7 text-[10px] font-medium z-30 pb-3 transition-colors ${
                    chatMode === 'messenger' ? 'bg-white text-black' : 'bg-transparent text-[rgba(255,255,255,0.9)]'
                  }`}>
                    <span>{time}</span>
                    <div className="flex space-x-1.5 items-center">
                      <Wifi size={13} />
                      <Battery size={15} />
                    </div>
                  </div>
                )}

                {/* Header */}
                {chatMode === 'web' ? (
                  <div className="webchat-header bg-[#DA291C] h-[54px] px-4 flex items-center justify-between z-20 shadow-xs text-white shrink-0">
                     <div className="flex items-center">
                      <div className="w-[30px] h-[30px] rounded-full bg-white border border-white flex items-center justify-center overflow-hidden mr-2.5 shadow-xs select-none">
                        <img src="./616x618ClaroBotHola.png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-extrabold text-white text-[15px] leading-tight antialiased tracking-wide">ClaroBot</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3.5 pr-1 select-none font-bold opacity-90 text-[13px]">
                      <span className="cursor-pointer hover:opacity-100 transition-opacity" title="Minimizar">—</span>
                      <span className="cursor-pointer hover:opacity-100 transition-opacity text-[11px]" title="Maximizar">▢</span>
                      <span className="cursor-pointer hover:opacity-100 transition-opacity text-[13px]" title="Cerrar">✕</span>
                    </div>
                  </div>
                ) : chatMode === 'messenger' ? (
                  <div className="messenger-header bg-white border-b border-neutral-100 px-3 py-2 flex items-center justify-between z-20 shadow-xs text-black shrink-0">
                    <div className="flex items-center">
                      <button className="text-[#0084FF] mr-0.5" onClick={() => { setDisplayedMessages([]); setCurrentStepIndex(0); handleUpdate(); }}>
                        <ChevronLeft size={24} strokeWidth={2.5} />
                      </button>
                      <div className="flex items-center">
                        <div className="relative w-8 h-8 mr-2.5 select-none">
                          <div className="w-full h-full rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-xs">
                            <img src="./pngwing.com (1).png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#31a24c] rounded-full border border-white"></div>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-extrabold text-[#050505] text-[13px] leading-tight tracking-tight antialiased">Claro Honduras</span>
                          <span className="text-[9px] text-[#65676B] leading-none mt-0.5 antialiased">Activo(a) ahora</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-3 text-[#0084FF] pr-1 items-center">
                      <Phone size={17} strokeWidth={2.5} />
                      <Video size={18} strokeWidth={2.5} />
                      <Info size={17} strokeWidth={2.5} />
                    </div>
                  </div>
                ) : chatMode === 'instagram' ? (
                  <div className="instagram-header bg-black border-b border-neutral-900 px-3 py-2 flex items-center justify-between z-20 text-white shrink-0">
                    <div className="flex items-center">
                      <button className="text-white mr-0.5" onClick={() => { setDisplayedMessages([]); setCurrentStepIndex(0); handleUpdate(); }}>
                        <ChevronLeft size={24} strokeWidth={2.5} />
                      </button>
                      <div className="flex items-center">
                        <div className="p-[1.5px] rounded-full bg-gradient-to-tr from-[#fccc63] via-[#f75274] to-[#962fbf] mr-2.5 shadow-xs select-none">
                          <div className="w-[28px] h-[28px] rounded-full bg-white border border-black flex items-center justify-center overflow-hidden">
                            <img src="./pngwing.com (1).png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-extrabold text-white text-[13px] leading-tight tracking-tight antialiased">Claro Honduras</span>
                          <span className="text-[9px] text-[#a8a8a8] leading-none mt-0.5 antialiased">Activo(a) ahora</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-3.5 text-white pr-1 items-center">
                      <Phone size={17} strokeWidth={2.3} />
                      <Video size={18} strokeWidth={2.3} />
                      <Info size={17} strokeWidth={2.3} />
                    </div>
                  </div>
                ) : (
                  <div className="whatsapp-header bg-[#202c33] border-b border-[rgba(255,255,255,0.05)] px-3 py-2.5 flex items-center justify-between z-20 shadow-sm pt-1">
                    <div className="flex items-center">
                      <button className="text-[#53bdeb] mr-0.5" onClick={() => { setDisplayedMessages([]); setCurrentStepIndex(0); handleUpdate(); }}>
                        <ChevronLeft size={24} strokeWidth={2.5} />
                      </button>
                      <div className="flex items-center">
                        <div className="relative w-8 h-8 mr-2.5">
                          <div className="w-full h-full rounded-full bg-white border border-[rgba(255,255,255,0.1)] shadow-lg flex items-center justify-center overflow-hidden">
                            <img src="./pngwing.com (1).png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="absolute bottom-0 right-0 bg-[#00a884] rounded-full p-[1px] border border-[#202c33]">
                            <CheckCheck size={6} className="text-white" />
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-[#e9edef] text-[13.5px] leading-tight antialiased">Claro Honduras</span>
                          <span className="text-[9px] text-[#00a884] font-semibold leading-none mt-0.5 antialiased">en línea</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-3 text-[#53bdeb] pr-1">
                      <Phone size={18} strokeWidth={2.2} />
                      <MoreVertical size={18} strokeWidth={2.2} />
                    </div>
                  </div>
                )}

                {/* Chat Area */}
                <div 
                  ref={chatContainerRef}
                  className={`flex-1 overflow-y-auto overflow-x-hidden p-3.5 pt-2 space-y-4 relative no-scrollbar scrollable-content transition-all ${
                    chatMode === 'web' ? 'bg-white' : 
                    chatMode === 'whatsapp' ? 'chat-bg' :
                    chatMode === 'messenger' ? 'bg-white' :
                    'bg-black'
                  }`}
                >
                  <div className="flex flex-col space-y-4">
                    {activeTab === 'flow' && chatMode === 'web' ? (
                      <div className="flex w-full items-start gap-2 justify-start pt-1">
                        <div className="w-[30px] h-[30px] rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-xs shrink-0 self-start mt-0.5 select-none">
                          <img src="./616x618ClaroBotHola.png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <WebInlineFlow
                          step={{
                            type: 'flow',
                            title: visualFlow.title,
                            buttonText: visualFlow.screens[flowScreenIndex]?.buttonText || visualFlow.triggerButtonText,
                            pages: visualFlowToPages(visualFlow),
                          }}
                          time={time}
                          controlledPage={flowScreenIndex}
                        />
                      </div>
                    ) : displayedMessages.map((msg, idx) => (
                      <ChatBubble 
                        key={idx} 
                        step={msg} 
                        chatMode={chatMode}
                        onOptionClick={handleUserMessage}
                        onFlowFinish={handleFlowFinish}
                        onListClick={(title, options) => setListOverlay({ isOpen: true, title, options })}
                        onFlowClick={(title, buttonText, pages) => setFlowOverlay({ isOpen: true, flow: { title, buttonText, pages, currentPage: 0 } })}
                        onSurveyClick={(title, buttonText) => {
                          const isBinary = 
                            title.toLowerCase().includes('binari') || 
                            title.toLowerCase().includes('resolver tu consulta') || 
                            title.toLowerCase().includes('logre resolver') || 
                            buttonText.toLowerCase().includes('califica') || 
                            buttonText.toLowerCase().includes('califíca');
                          setSurveyOverlay({ isOpen: true, title, buttonText, surveyType: isBinary ? 'binary' : 'tnps' });
                        }}
                        onImageUpload={(url) => {
                          if (msg.id) {
                            setUploadedImages(prev => ({ ...prev, [msg.id!]: url }));
                            setDisplayedMessages(prev => {
                              const next = [...prev];
                              next[idx] = { ...next[idx], imageUrl: url };
                              return next;
                            });
                          }
                        }}
                        onImageDelete={() => {
                          if (msg.id) {
                            setUploadedImages(prev => {
                              const next = { ...prev };
                              delete next[msg.id!];
                              return next;
                            });
                            setDisplayedMessages(prev => {
                              const next = [...prev];
                              const updatedMsg = { ...next[idx] };
                              delete updatedMsg.imageUrl;
                              next[idx] = updatedMsg;
                              return next;
                            });
                          }
                        }}
                      />
                    ))}
                    {isTyping && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex w-full justify-start"
                      >
                        {chatMode === 'web' ? (
                          <div className="flex w-full justify-start items-start gap-2">
                            <div className="w-[30px] h-[30px] rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-xs shrink-0 self-start mt-0.5 select-none">
                              <img src="./616x618ClaroBotHola.png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                            <div className="bg-[#fcedec] border border-[#fbebeb] px-3.5 py-3 rounded-[18px] rounded-tl-[4px] flex space-x-1.5 items-center">
                              <div className="w-1.5 h-1.5 bg-[#DA291C] rounded-full typing-dot" style={{ animationDelay: '-0.32s' }} />
                              <div className="w-1.5 h-1.5 bg-[#DA291C] rounded-full typing-dot" style={{ animationDelay: '-0.16s' }} />
                              <div className="w-1.5 h-1.5 bg-[#DA291C] rounded-full typing-dot" />
                            </div>
                          </div>
                        ) : chatMode === 'messenger' ? (
                          <div className="flex w-full justify-start items-start gap-2">
                            <div className="w-[30px] h-[30px] rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-xs shrink-0 self-start mt-0.5 select-none">
                              <img src="./pngwing.com (1).png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                            <div className="bg-[#f0f2f5] px-3.5 py-3 rounded-[20px] rounded-tl-[5px] flex space-x-1.5 items-center">
                              <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full typing-dot" style={{ animationDelay: '-0.32s' }} />
                              <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full typing-dot" style={{ animationDelay: '-0.16s' }} />
                              <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full typing-dot" />
                            </div>
                          </div>
                        ) : chatMode === 'instagram' ? (
                          <div className="flex w-full justify-start items-start gap-2">
                            <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#fccc63] via-[#f75274] to-[#962fbf] shrink-0 self-start mt-0.5 shadow-xs select-none">
                              <div className="w-[26px] h-[26px] rounded-full bg-white border border-black flex items-center justify-center overflow-hidden">
                                <img src="./pngwing.com (1).png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                            </div>
                            <div className="bg-[#262626] border border-neutral-800/40 px-3.5 py-3 rounded-[22px] rounded-tl-[6px] flex space-x-1.5 items-center">
                              <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full typing-dot" style={{ animationDelay: '-0.32s' }} />
                              <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full typing-dot" style={{ animationDelay: '-0.16s' }} />
                              <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full typing-dot" />
                            </div>
                          </div>
                        ) : (
                          <div className="bg-[#202c33] px-3.5 py-3 rounded-xl rounded-tl-none flex space-x-1.5 items-center">
                            <div className="w-1.5 h-1.5 bg-[#8696a0] rounded-full typing-dot" style={{ animationDelay: '-0.32s' }} />
                            <div className="w-1.5 h-1.5 bg-[#8696a0] rounded-full typing-dot" style={{ animationDelay: '-0.16s' }} />
                            <div className="w-1.5 h-1.5 bg-[#8696a0] rounded-full typing-dot" />
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Footer Input */}
                {chatMode === 'web' ? (
                  <div className="bg-white border-t border-gray-100 px-3 py-3 flex items-center space-x-2.5 z-20 h-[64px] shrink-0">
                    <div className="flex-1 bg-[#f5f6f7] border border-gray-200 rounded-[22px] flex items-center px-4 h-[42px] shadow-inner">
                      <input 
                        type="text" 
                        value={userInputValue}
                        onChange={(e) => setUserInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleUserMessage(userInputValue)}
                        placeholder="Escribe aquí tu consulta" 
                        className="w-full bg-transparent border-none outline-none text-neutral-800 text-[14px] placeholder-gray-400 font-normal leading-normal antialiased" 
                      />
                      <span className="text-[17px] cursor-pointer select-none pl-1" title="Emojis">😊</span>
                    </div>
                    <button 
                      onClick={() => handleUserMessage(userInputValue)}
                      className="bg-[#DA291C] hover:bg-[#b32217] text-white w-10 h-10 rounded-full flex items-center justify-center active:scale-90 transition-all shadow-md shrink-0"
                    >
                      <Send size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                ) : chatMode === 'messenger' ? (
                  <div className="bg-white border-t border-neutral-100 px-3 py-3 flex items-center space-x-2.5 z-20 h-[64px] shrink-0">
                    <div className="flex-1 bg-[#f0f2f5] rounded-[22px] flex items-center px-4 h-[42px]">
                      <input 
                        type="text" 
                        value={userInputValue}
                        onChange={(e) => setUserInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleUserMessage(userInputValue)}
                        placeholder="Escribe un mensaje..." 
                        className="w-full bg-transparent border-none outline-none text-[#050505] text-[14px] placeholder-gray-500 font-normal leading-normal antialiased" 
                      />
                      <span className="text-[17px] cursor-pointer select-none pl-1" title="Emojis">😊</span>
                    </div>
                    <button 
                      onClick={() => handleUserMessage(userInputValue)}
                      className="text-[#0084FF] hover:text-[#0066cc] w-10 h-10 flex items-center justify-center active:scale-90 transition-all shrink-0"
                    >
                      <Send size={20} strokeWidth={2.5} />
                    </button>
                  </div>
                ) : chatMode === 'instagram' ? (
                  <div className="bg-black border-t border-neutral-800/60 px-3 py-3 flex items-center space-x-2.5 z-20 h-[64px] shrink-0">
                    <div className="flex-1 bg-black border border-neutral-800 rounded-[22px] flex items-center px-4 h-[42px]">
                      <input 
                        type="text" 
                        value={userInputValue}
                        onChange={(e) => setUserInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleUserMessage(userInputValue)}
                        placeholder="Escribe un mensaje..." 
                        className="w-full bg-transparent border-none outline-none text-white text-[14px] placeholder-neutral-500 font-normal leading-normal antialiased" 
                      />
                      <span className="text-[17px] cursor-pointer select-none pl-1" title="Emojis">😊</span>
                    </div>
                    <button 
                      onClick={() => handleUserMessage(userInputValue)}
                      className="text-[#3797f0] hover:text-[#0084ff] w-10 h-10 flex items-center justify-center active:scale-90 transition-all shrink-0 font-bold text-[14px]"
                    >
                      Enviar
                    </button>
                  </div>
                ) : (
                  <div className="whatsapp-footer bg-[rgba(32,44,51,0.98)] backdrop-blur-xl px-3 py-3 flex items-end space-x-2 z-20">
                    <div className="whatsapp-input-container flex-1 bg-[#2a3942] rounded-[22px] flex items-center pt-2 pb-2.5 px-4 shadow-inner border border-[rgba(255,255,255,0.05)] h-[42px]">
                      <input 
                        type="text" 
                        value={userInputValue}
                        onChange={(e) => setUserInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleUserMessage(userInputValue)}
                        placeholder="Escribe un mensaje..." 
                        className="w-full bg-transparent border-none outline-none text-[#e9edef] text-[15.5px] h-6 leading-normal antialiased" 
                      />
                    </div>
                    <button 
                      onClick={() => handleUserMessage(userInputValue)}
                      className="whatsapp-send-button bg-[#00a884] text-white w-10 h-10 rounded-full flex items-center justify-center active:scale-90 transition-all shadow-lg shrink-0"
                    >
                      <Send size={18} strokeWidth={3} />
                    </button>
                  </div>
                )}

                {/* Overlays */}
                <ListOverlay 
                  isOpen={listOverlay.isOpen}
                  title={listOverlay.title}
                  options={listOverlay.options}
                  onClose={() => setListOverlay(prev => ({ ...prev, isOpen: false }))}
                  onSelect={(opt) => {
                    setListOverlay(prev => ({ ...prev, isOpen: false }));
                    handleUserMessage(opt);
                  }}
                />

                <FlowOverlay 
                  isOpen={(activeTab === 'flow' && chatMode !== 'web') || flowOverlay.isOpen}
                  flow={activeTab === 'flow' ? liveVisualFlowData : flowOverlay.flow}
                  controlledPage={activeTab === 'flow' ? flowScreenIndex : undefined}
                  onPageChange={activeTab === 'flow' ? setFlowScreenIndex : undefined}
                  instant={activeTab === 'flow'}
                  onClose={() => {
                    if (activeTab === 'flow') {
                      setActiveTab('chat');
                    } else {
                      setFlowOverlay(prev => ({ ...prev, isOpen: false }));
                    }
                  }}
                  onFinish={(text) => {
                    if (activeTab === 'flow') {
                      setFlowScreenIndex(0);
                    } else {
                      setFlowOverlay(prev => ({ ...prev, isOpen: false }));
                      handleUserMessage(text);
                    }
                  }}
                />

                <SurveyOverlay 
                  isOpen={surveyOverlay.isOpen}
                  surveyType={surveyOverlay.surveyType}
                  surveyConfig={surveyOverlay.surveyType === 'binary' ? binarySurveyConfig : surveyConfig}
                  onClose={() => setSurveyOverlay(prev => ({ ...prev, isOpen: false }))}
                  onFinish={(summaryText) => {
                    setSurveyOverlay(prev => ({ ...prev, isOpen: false }));
                    handleUserMessage(summaryText);
                  }}
                />

                {chatMode !== 'web' && (
                  <div className={`iphone-home-indicator absolute bottom-2 left-1/2 -translate-x-1/2 w-28 h-1 rounded-full ${
                    chatMode === 'messenger' ? 'bg-black/25' : 'bg-[rgba(255,255,255,0.15)]'
                  }`}></div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
