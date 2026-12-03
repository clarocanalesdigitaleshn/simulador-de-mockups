import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, MoreVertical, Upload, Image as ImageIcon, Camera, Check, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ActiveFlow } from '../types';
import { normalizeFlowPages, classifyFlowLine } from '../services/parserService';

interface FlowOverlayProps {
  isOpen: boolean;
  flow: ActiveFlow;
  onClose: () => void;
  onFinish: (text: string) => void;
  controlledPage?: number;
  onPageChange?: (page: number) => void;
  instant?: boolean;
}

export const FlowOverlay: React.FC<FlowOverlayProps> = ({
  isOpen,
  flow,
  onClose,
  onFinish,
  controlledPage,
  onPageChange,
  instant = false,
}) => {
  const [internalPage, setInternalPage] = useState(0);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});
  const [direction, setDirection] = useState(0); // 1 for forward, -1 for back
  const [isLoading, setIsLoading] = useState(!instant);
  const [isSuccess, setIsSuccess] = useState(false);

  const normalizedPages = normalizeFlowPages(flow.pages, flow.buttonText || 'Enviar', 'flow');
  const currentPage = controlledPage !== undefined
    ? Math.min(Math.max(0, controlledPage), Math.max(0, normalizedPages.length - 1))
    : Math.min(Math.max(0, internalPage), Math.max(0, normalizedPages.length - 1));

  const setCurrentPage = (updater: number | ((prev: number) => number)) => {
    const next = typeof updater === 'function' ? updater(currentPage) : updater;
    const clamped = Math.min(Math.max(0, next), Math.max(0, normalizedPages.length - 1));
    if (onPageChange) {
      onPageChange(clamped);
    } else {
      setInternalPage(clamped);
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (controlledPage === undefined) {
        setInternalPage(flow.currentPage || 0);
      }
      const initialValues: Record<string, string> = {};
      normalizedPages.flat().forEach(item => {
        if (/^Nombre\s*:/i.test(item)) {
          const value = item.slice(item.indexOf(':') + 1).trim();
          initialValues[item] = value;
        }
      });
      setFormValues(prev => (instant ? { ...initialValues, ...prev } : initialValues));
      setDirection(0);
      setIsSuccess(false);
      if (instant) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 600);
      return () => clearTimeout(timer);
    }
  }, [isOpen, instant]);

  const currentFields = normalizedPages[currentPage] || [];
  const progressPct = ((currentPage + 1) / Math.max(1, normalizedPages.length)) * 100;

  const handleInputChange = (field: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const isPageValid = () => {
    if (instant) return true;
    return currentFields.every((f, i) => {
      const item = f.trim();
      // Display-only or action fields are always "valid"
      if (
        /^(?:Texto|TextoLogo|Heading|Subheading|Caption|Enlace|Link|Boton|Imagen|Imagen Horizontal|Check|OptIn|Card|Adjuntar|Camara|Error|ErrorMsg)\s*:/i.test(item)
      ) {
        return true;
      }

      if (/^Select\s*:/i.test(item)) {
        const content = item.slice(item.indexOf(':') + 1).trim();
        const label = content.split('|')[0].trim();
        return !!formValues[label];
      }

      if (/^(?:Radio|Botones)\s*:/i.test(item)) {
        return !!formValues[`selection_${i}`];
      }

      if (/^MultiCheck\s*:/i.test(item)) {
        const content = item.slice(item.indexOf(':') + 1).trim();
        const label = content.split('|')[0].trim();
        return !!formValues[label]; // At least one selected
      }

      if (/^TextArea\s*:/i.test(item)) {
        const label = item.slice(item.indexOf(':') + 1).trim();
        return !!formValues[label]?.trim();
      }

      if (/^Fecha\s*:/i.test(item)) {
        const label = item.slice(item.indexOf(':') + 1).trim();
        return !!formValues[label];
      }

      if (/^Numero\s*:/i.test(item)) {
        const label = item.slice(item.indexOf(':') + 1).trim();
        return formValues[label] !== undefined ? true : true;
      }

      if (/^(?:Otp|Password|Input)\s*:/i.test(item)) {
        return true;
      }

      // Plain text input
      return true;
    });
  };

  const handleNext = () => {
    // Auto-fill unfilled fields to prevent blocking in mockup
    currentFields.forEach((f) => {
      const item = f.trim();
      if (/^Numero\s*:/i.test(item)) {
        const label = item.slice(item.indexOf(':') + 1).trim();
        if (!formValues[label]) setFormValues(prev => ({ ...prev, [label]: '95315197' }));
      } else if (/^Otp\s*:/i.test(item)) {
        const label = item.slice(item.indexOf(':') + 1).trim();
        if (!formValues[label]) setFormValues(prev => ({ ...prev, [label]: '849201' }));
      } else if (/^Password\s*:/i.test(item)) {
        const label = item.slice(item.indexOf(':') + 1).trim();
        if (!formValues[label]) setFormValues(prev => ({ ...prev, [label]: '••••••••' }));
      }
    });

    if (currentPage < normalizedPages.length - 1) {
      setDirection(1);
      setCurrentPage((prev) => prev + 1);
    } else {
      setIsSuccess(true);
      const lastButton = currentFields.find(f => /^Boton\s*:/i.test(f))?.slice(currentFields.find(f => /^Boton\s*:/i.test(f))!.indexOf(':') + 1).trim() || 'Enviar';
      setTimeout(() => {
        onFinish(lastButton);
      }, 1200);
    }
  };

  const handleBack = () => {
    if (currentPage > 0) {
      setDirection(-1);
      setCurrentPage((prev) => prev - 1);
    } else {
      onClose();
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : direction < 0 ? -300 : 0,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : direction > 0 ? -300 : 0,
      opacity: 0
    })
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="flow-overlay-wrapper absolute inset-0 z-50 flex flex-col justify-end overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="flow-overlay-sheet bg-[#0d0d0f] rounded-t-[24px] shadow-2xl z-10 w-full overflow-hidden flex flex-col h-[95%]"
          >
            {/* Header */}
            <div className="px-4 py-4 bg-[#1c1c21] flex items-center justify-between shrink-0 relative border-b border-white/5">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleBack}
                  disabled={isSuccess}
                  className="text-[#8696a0] hover:text-white p-1 -ml-1 active:bg-white/10 rounded-full transition-all disabled:opacity-0"
                >
                  {currentPage > 0 ? <ChevronLeft size={24} /> : <X size={24} />}
                </button>
                <div className="flex flex-col">
                  <h3 className="text-white font-bold text-[16px] leading-tight tracking-tight antialiased">
                    {flow.title}
                  </h3>
                  {!isSuccess && (
                    <span className="text-[10px] text-[#8696a0] font-bold uppercase tracking-widest">
                      PÁGINA {currentPage + 1} DE {normalizedPages.length}
                    </span>
                  )}
                </div>
              </div>
              <button className="text-[#8696a0] hover:text-white p-1">
                <MoreVertical size={20} />
              </button>
              
              {/* Progress Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: isSuccess ? '100%' : `${progressPct}%` }}
                  className="h-full bg-[#DA291C] shadow-[0_0_8px_rgba(218,41,28,0.4)]"
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 relative overflow-hidden bg-[#0d0d0f]">
              <AnimatePresence initial={false} custom={direction}>
                {isSuccess ? (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-8 text-center"
                  >
                    <div className="w-20 h-20 bg-[#DA291C] rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(218,41,28,0.3)]">
                      <motion.div
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                      >
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </motion.div>
                    </div>
                    <div>
                      <h4 className="text-white text-xl font-bold mb-2">¡Completado!</h4>
                      <p className="text-[#8696a0] text-sm leading-relaxed">
                        Tu información ha sido enviada correctamente. Volviendo al chat...
                      </p>
                    </div>
                  </motion.div>
                ) : isLoading ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-4"
                  >
                    <div className="w-10 h-10 border-3 border-[#DA291C]/20 border-t-[#DA291C] rounded-full animate-spin" />
                    <span className="text-[#8696a0] text-sm font-medium">Cargando...</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key={currentPage}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.2 }
                    }}
                    className="absolute inset-0 p-5 overflow-y-auto overflow-x-hidden no-scrollbar scrollable-content"
                  >
                    <div className="flex flex-col w-full max-w-md mx-auto">
                      {(() => {
                        const headerTextField = currentFields.find((f, index) => (index === 0 && f.trim().startsWith('Texto:')) || f.trim().startsWith('TextoLogo:'));
                        if (!headerTextField) return null;
                        const rawBody = headerTextField.replace(/^Texto(?:Logo)?\s*:/i, '').trim();
                        const pipeIdx = rawBody.indexOf('|');
                        const rawTxt = pipeIdx >= 0 ? rawBody.slice(0, pipeIdx).trim() : rawBody;
                        const inlineImgUrl = pipeIdx >= 0 ? rawBody.slice(pipeIdx + 1).trim() : '';
                        const bannerKey = `banner_page_${currentPage}`;
                        const customBannerUrl = formValues[bannerKey] || inlineImgUrl;
                        const txt = rawTxt.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');

                        return (
                          <div
                            onClick={() => {
                              const input = document.getElementById(`flow-banner-input-${currentPage}`);
                              if (input) input.click();
                            }}
                            title="Haz clic para subir o cambiar la imagen del banner"
                            className={`w-full mb-4 rounded-xl shadow-lg border border-white/10 relative overflow-hidden shrink-0 cursor-pointer group ${
                              customBannerUrl ? 'bg-[#1c1c21]' : 'bg-[#da291c] py-4 flex flex-col items-center justify-center'
                            }`}
                          >
                            {customBannerUrl ? (
                              <div className="relative w-full">
                                <img
                                  src={customBannerUrl}
                                  alt="Banner"
                                  className="w-full max-h-[145px] object-cover block"
                                  referrerPolicy="no-referrer"
                                />
                                {txt && (
                                  <div className="bg-gradient-to-t from-black/85 via-black/55 to-transparent px-4 py-2.5 absolute inset-x-0 bottom-0">
                                    <p
                                      className="text-white text-[11.5px] font-bold text-center leading-tight antialiased drop-shadow"
                                      dangerouslySetInnerHTML={{ __html: txt }}
                                    />
                                  </div>
                                )}
                              </div>
                            ) : (
                              <>
                                {/* Subtle background pattern */}
                                <div className="absolute inset-0 opacity-10 pointer-events-none">
                                  <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[size:20px_20px]" />
                                </div>
                                
                                <svg width="115" height="34" viewBox="0 0 1050 300" fill="none" xmlns="http://www.w3.org/2000/svg" className="relative z-10">
                                  <path d="M228.6,197c-17,19.3-41.5,30.3-69.1,30.3c-50.9,0-89-36.5-89-92.4c0-55.9,37.7-92.4,89-92.4c26.7,0,51.3,10.2,67.8,28.8l30.5-33.5C235.4,18.7,196.3,4.6,159.5,4.6C68.6,4.6,7.7,59.3,7.7,142c0,82.7,60.6,137,137.9,137c37.7,0,74.6-14.8,100.1-41.6L228.6,197z" fill="white"/>
                                  <path d="M258.7,11h47.5v267.6h-47.5V11z" fill="white"/>
                                  <path d="M439.7,285.3c-40.7,0-68.7-25-68.7-64.1c0-42.4,32.2-61.9,78.5-61.9c16.5,0,31.4,3,44.1,8.1v-10.6c0-24.2-15.7-38.2-44.5-38.2c-20.4,0-39,7.2-51.8,18.2l-22.1-35.2c20-17,48.4-26.3,78.1-26.3c57.7,0,88.2,29.3,88.2,82.7v120.9h-45.4v-22.5h-1.7C482.5,275.6,463.4,285.3,439.7,285.3z M451.1,247.6c22.9,0,39-11.9,44.1-29.3v-23.8c-10.2-4.2-22.9-6.4-37.3-6.4c-24.2,0-39,8.9-39,28C418.9,234.5,432,247.6,451.1,247.6z" fill="white"/>
                                  <path d="M579.3,81.1h45.4v30.5h1.7c10.2-21.2,31.4-36.1,57.3-36.1c5.5,0,10.2,0.8,14.8,2.1v45c-5.9-1.7-12.3-2.5-19.1-2.5c-30.5,0-52.6,20.4-52.6,53.4v105.2h-47.5V81.1z" fill="white"/>
                                  <path d="M793,285.3c-57.3,0-96.7-40.3-96.7-102.2c0-61.9,39.4-102.6,96.7-102.6c57.3,0,96.7,40.7,96.7,102.6C889.7,245,850.3,285.3,793,285.3z M793,123.1c-29.7,0-48.8,24.2-48.8,60.2c0,35.6,19.1,59.8,48.8,59.8c29.7,0,48.8-24.2,48.8-59.8C841.8,147.2,822.7,123.1,793,123.1z" fill="white"/>
                                  <rect x="856.5" y="6" width="34" height="97.5" fill="white"/>
                                  <polygon points="908.6,93.4 956.8,45.2 980.8,69.2 932.6,117.4" fill="white"/>
                                  <rect x="944" y="141.6" width="97.5" height="34" fill="white"/>
                                </svg>
                                {txt && (
                                  <p 
                                    className="text-white text-[11.5px] mt-3 font-bold text-center px-6 leading-tight antialiased relative z-10"
                                    dangerouslySetInnerHTML={{ __html: txt }}
                                  />
                                )}
                              </>
                            )}

                            {/* Hover overlay for uploading custom banner image */}
                            <div
                              data-no-export="true"
                              className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-[11px] font-bold z-20"
                            >
                              <Upload size={14} />
                              <span>{customBannerUrl ? 'Cambiar imagen' : 'Subir imagen propia'}</span>
                            </div>

                            <input
                              id={`flow-banner-input-${currentPage}`}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = (ev) => {
                                    if (ev.target?.result) {
                                      handleInputChange(bannerKey, ev.target.result as string);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                                e.target.value = '';
                              }}
                            />
                          </div>
                        );
                      })()}

                      <div className="space-y-3.5">
                        {currentFields.map((f, i) => {
                          const textItem = f.trim();
                          const classified = classifyFlowLine(textItem);
                          const isHeaderText = (i === 0 && textItem.startsWith('Texto:')) || textItem.startsWith('TextoLogo:');
                          if (isHeaderText) return null;

                          // Add a divider before headings (except if it's the first element after header)
                          const needsDivider = i > 1 && (classified.type === 'heading' || classified.type === 'subheading' || /^(?:Imagen|Imagen Horizontal)\s*:/i.test(textItem));

                          const renderItem = () => {
                            if (classified.type === 'heading') {
                              const txt = classified.label
                                .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                                .replace(/\n/g, '<br />');
                              return <h4 key={i} className="text-white text-[14px] font-bold leading-tight antialiased mt-2 mb-1 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: txt }} />;
                            }

                            if (classified.type === 'subheading') {
                              const txt = classified.label
                                .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                                .replace(/\n/g, '<br />');
                              return <h5 key={i} className="text-[#DA291C] text-[12.5px] font-semibold leading-tight antialiased mt-1.5 mb-0.5 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: txt }} />;
                            }

                            if (classified.type === 'caption') {
                              const txt = classified.label
                                .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                                .replace(/\n/g, '<br />');
                              return <p key={i} className="text-[#8696a0] text-[10px] leading-normal antialiased italic opacity-80 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: txt }} />;
                            }

                            if (classified.type === 'texto') {
                              const txt = classified.label
                                .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                                .replace(/\n/g, '<br />');
                              return <p key={i} className="text-[#e9edef] text-[11.5px] leading-normal antialiased opacity-90 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: txt }} />;
                            }

                            if (classified.type === 'error') {
                              const txt = classified.label
                                .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                                .replace(/\n/g, '<br />');
                              return (
                                <div key={i} className="bg-[#DA291C]/15 border border-[#DA291C]/30 rounded-xl p-3 flex items-start gap-2.5 text-[#ff6b6b] text-[12px] font-medium shadow-xs">
                                  <span className="font-bold text-sm leading-none mt-0.5 shrink-0 text-[#ff6b6b]">❗</span>
                                  <span className="leading-snug" dangerouslySetInnerHTML={{ __html: txt }} />
                                </div>
                              );
                            }
                            
                            if (/^Enlace\s*:/i.test(textItem) || /^Link\s*:/i.test(textItem) || classified.type === 'link') {
                              const txt = classified.label;
                              return (
                                <div key={i} className="flex justify-center py-1">
                                  <button 
                                    type="button"
                                    onClick={() => handleNext()}
                                    className="w-full bg-[#DA291C] hover:bg-[#b32217] active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-[14px] flex items-center justify-center gap-2 cursor-pointer"
                                  >
                                    {txt}
                                  </button>
                                </div>
                              );
                            }

                            if (/^(?:Camara|PhotoPicker)\s*:/i.test(textItem)) {
                              const label = textItem.slice(textItem.indexOf(':') + 1).trim();
                              const fieldKey = `camera_${i}`;
                              const currentPhoto = formValues[fieldKey];

                              return (
                                <div key={i} className="w-full my-2.5">
                                  <div 
                                    className="w-full aspect-video rounded-xl border-2 border-dashed border-white/20 bg-[#1f2c34]/40 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-[#1f2c34]/60 transition-all group overflow-hidden relative"
                                    onClick={() => {
                                      const input = document.getElementById(`flow-camera-input-${i}`);
                                      if (input) input.click();
                                    }}
                                  >
                                    {currentPhoto ? (
                                      <>
                                        <img 
                                          src={currentPhoto} 
                                          alt="Captured" 
                                          className="w-full h-full object-cover" 
                                          referrerPolicy="no-referrer"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                          <Camera size={26} className="text-white" />
                                        </div>
                                      </>
                                    ) : (
                                      <>
                                        <div className="w-11 h-11 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                                          <Camera size={22} className="text-[#8696a0]" />
                                        </div>
                                        <div className="text-center">
                                          <p className="text-[#e9edef] text-[12px] font-bold">
                                            {label || 'Tomar Foto'}
                                          </p>
                                          <p className="text-[#8696a0] text-[10px] mt-0.5">
                                            Haz clic para abrir la cámara
                                          </p>
                                        </div>
                                      </>
                                    )}
                                    
                                    <input 
                                      id={`flow-camera-input-${i}`}
                                      type="file" 
                                      accept="image/*"
                                      capture="environment"
                                      className="hidden" 
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          const reader = new FileReader();
                                          reader.onload = (event) => {
                                            if (event.target?.result) {
                                              handleInputChange(fieldKey, event.target.result as string);
                                            }
                                          };
                                          reader.readAsDataURL(file);
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            }

                            if (/^(?:Adjuntar|DocumentPicker)\s*:/i.test(textItem)) {
                              const label = textItem.slice(textItem.indexOf(':') + 1).trim();
                              const fieldKey = `attach_${i}`;
                              const currentFile = formValues[fieldKey];

                              return (
                                <div key={i} className="w-full my-1.5">
                                  <div 
                                    className="w-full h-12 rounded-xl border-2 border-dashed border-white/20 bg-[#1f2c34]/40 flex items-center px-4 gap-3 cursor-pointer hover:bg-[#1f2c34]/60 transition-all group"
                                    onClick={() => {
                                      const input = document.getElementById(`flow-attach-input-${i}`);
                                      if (input) input.click();
                                    }}
                                  >
                                    <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                                      <Upload size={14} className="text-[#8696a0]" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-[#e9edef] text-[11.5px] font-medium truncate">
                                        {currentFile ? currentFile : label || 'Adjuntar archivo'}
                                      </p>
                                      {currentFile && (
                                        <p className="text-[#8696a0] text-[9px] uppercase tracking-wider font-bold">Archivo seleccionado</p>
                                      )}
                                    </div>
                                    <Upload size={14} className="text-[#8696a0] opacity-0 group-hover:opacity-100 transition-opacity" />
                                    
                                    <input 
                                      id={`flow-attach-input-${i}`}
                                      type="file" 
                                      className="hidden" 
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          handleInputChange(fieldKey, file.name);
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            }

                            if (/^(?:Imagen|Image)(?:\s+Horizontal)?\s*:/i.test(textItem)) {
                              const isHorizontal = /Horizontal/i.test(textItem);
                              const url = textItem.slice(textItem.indexOf(':') + 1).trim();
                              const fieldKey = `image_${i}`;
                              const currentUrl = formValues[fieldKey] || url;

                              return (
                                <div key={i} className="w-full my-2.5 group relative">
                                  <div 
                                    className={`w-full rounded-xl overflow-hidden border border-white/10 shadow-lg relative bg-[#1c1c21]/40 flex items-center justify-center transition-all hover:bg-[#1c1c21]/60 cursor-pointer ${isHorizontal ? 'aspect-video max-h-[110px]' : 'aspect-square max-h-[150px]'}`}
                                    onClick={() => {
                                      const input = document.getElementById(`flow-image-input-${i}`);
                                      if (input) input.click();
                                    }}
                                  >
                                    {currentUrl ? (
                                      <img 
                                        src={currentUrl} 
                                        alt="Flow" 
                                        className="w-full h-full object-cover" 
                                        referrerPolicy="no-referrer" 
                                      />
                                    ) : (
                                      <div className="flex flex-col items-center gap-1.5 text-[#8696a0]">
                                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                                          <ImageIcon size={20} />
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Adjuntar Imagen</span>
                                      </div>
                                    )}
                                    
                                    {/* Hover overlay for upload */}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                      <Upload size={20} className="text-white" />
                                    </div>
                                  </div>

                                  <input 
                                    id={`flow-image-input-${i}`}
                                    type="file" 
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (event) => {
                                          const result = event.target?.result as string;
                                          handleInputChange(fieldKey, result);
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </div>
                              );
                            }

                            if (/^Check\s*:/i.test(textItem)) {
                              const txt = textItem.slice(textItem.indexOf(':') + 1).trim().replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
                              const rawTxt = textItem.slice(textItem.indexOf(':') + 1).trim();
                              return (
                                <label key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-[#1c1c21]/40 border border-white/10 cursor-pointer group hover:bg-[#1c1c21]/60 transition-all shadow-sm">
                                  <div className="relative flex items-center justify-center w-[18px] h-[18px] shrink-0 mt-[2px]">
                                    <input 
                                      type="checkbox" 
                                      checked={formValues[rawTxt] === 'true'}
                                      onChange={(e) => handleInputChange(rawTxt, e.target.checked ? 'true' : 'false')}
                                      className="peer appearance-none w-full h-full border-2 border-[#8696a0] rounded-[5px] checked:bg-[#DA291C] checked:border-[#DA291C] transition-all cursor-pointer outline-none" 
                                    />
                                    <Check className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" strokeWidth={3.5} />
                                  </div>
                                  <span className="text-[#e9edef] text-[11.5px] leading-normal select-none font-medium whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: txt }} />
                                </label>
                              );
                            }

                            if (/^(?:MultiCheck|CheckboxGroup)\s*:/i.test(textItem)) {
                              const parts = textItem.slice(textItem.indexOf(':') + 1).trim().split('|');
                              const label = parts[0].trim();
                              const options = parts.slice(1).map(o => o.trim());
                              const currentValues = formValues[label] ? formValues[label].split(',') : [];
                              
                              const toggleValue = (opt: string) => {
                                const newValues = currentValues.includes(opt) 
                                  ? currentValues.filter(v => v !== opt)
                                  : [...currentValues, opt];
                                handleInputChange(label, newValues.join(','));
                              };

                              return (
                                <div key={i} className="flex flex-col gap-2.5 bg-[#1c1c21]/30 p-4 rounded-xl border border-white/10 shadow-sm">
                                  <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">{label}</label>
                                  <div className="space-y-2">
                                    {options.map((opt, idx) => (
                                      <label key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 cursor-pointer hover:bg-white/10 transition-all">
                                        <div className="relative flex items-center justify-center w-[18px] h-[18px] shrink-0">
                                          <input 
                                            type="checkbox" 
                                            checked={currentValues.includes(opt)}
                                            onChange={() => toggleValue(opt)}
                                            className="peer appearance-none w-full h-full border-2 border-[#8696a0] rounded-[5px] checked:bg-[#DA291C] checked:border-[#DA291C] transition-all cursor-pointer outline-none" 
                                          />
                                          <Check className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" strokeWidth={3.5} />
                                        </div>
                                        <span className="text-[#e9edef] text-[11.5px] font-medium">{opt}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              );
                            }

                            if (/^OptIn\s*:/i.test(textItem)) {
                              const txt = textItem.slice(textItem.indexOf(':') + 1).trim().replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
                              const rawTxt = textItem.slice(textItem.indexOf(':') + 1).trim();
                              return (
                                <div key={i} className="p-4 rounded-xl bg-[#DA291C]/10 border border-[#DA291C]/30 space-y-3 shadow-sm">
                                  <p className="text-[#8696a0] text-[10px] leading-relaxed font-medium opacity-90">Recibe actualizaciones y promociones directamente en tu WhatsApp.</p>
                                  <label className="flex items-center gap-3 cursor-pointer">
                                    <div className="relative flex items-center justify-center w-[18px] h-[18px] shrink-0">
                                      <input 
                                        type="checkbox" 
                                        checked={formValues[rawTxt] === 'true'}
                                        onChange={(e) => handleInputChange(rawTxt, e.target.checked ? 'true' : 'false')}
                                        className="peer appearance-none w-full h-full border-2 border-[#8696a0] rounded-[5px] checked:bg-[#DA291C] checked:border-[#DA291C] transition-all cursor-pointer outline-none" 
                                      />
                                      <Check className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" strokeWidth={3.5} />
                                    </div>
                                    <span className="text-[#e9edef] text-[12px] font-bold" dangerouslySetInnerHTML={{ __html: txt }} />
                                  </label>
                                </div>
                              );
                            }

                            if (/^(?:Radio|RadioButtonsGroup|Botones)\s*:/i.test(textItem)) {
                              const content = textItem.slice(textItem.indexOf(':') + 1).trim();
                              
                              // If it contains '|', treat all parts as options. 
                              // If not, try splitting by comma.
                              let options: string[] = [];
                              if (content.includes('|')) {
                                options = content.split('|').map(o => o.trim()).filter(o => o.length > 0);
                              } else {
                                options = content.split(',').map(o => o.trim()).filter(o => o.length > 0);
                              }

                              // Use a stable key for the radio group based on its index and content hash/first option
                              const groupKey = `selection_${i}`;

                              return (
                                <div key={i} className="flex flex-col gap-1 py-1">
                                  <div className="space-y-0">
                                    {options.map((opt, idx) => (
                                      <label key={idx} className="flex items-center justify-between py-2.5 px-0.5 cursor-pointer group transition-all border-b border-white/[0.05] last:border-none active:bg-white/[0.02]">
                                        <span className="text-[#e9edef] text-[12px] font-semibold antialiased tracking-tight">{opt}</span>
                                        <div className="relative flex items-center justify-center w-[16px] h-[16px] shrink-0">
                                          <input 
                                            type="radio" 
                                            name={`radio-group-${i}`}
                                            checked={formValues[groupKey] === opt}
                                            className="peer appearance-none w-full h-full border-2 border-[#8696a0] rounded-full checked:border-[#DA291C] transition-all cursor-pointer outline-none" 
                                            onChange={() => handleInputChange(groupKey, opt)}
                                          />
                                          <div className="absolute w-[8px] h-[8px] bg-[#DA291C] rounded-full opacity-0 peer-checked:opacity-100 transition-all scale-50 peer-checked:scale-100" />
                                        </div>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              );
                            }

                            if (/^(?:Select|Dropdown)\s*:/i.test(textItem)) {
                              const parts = textItem.slice(textItem.indexOf(':') + 1).trim().split('|');
                              const label = parts[0].trim();
                              const options = parts.slice(1).map(o => o.trim());
                              return (
                                <div key={i} className="flex flex-col gap-1.5">
                                  <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">{label}</label>
                                  <div className="relative group">
                                    <select
                                      value={formValues[label] || ""}
                                      onChange={(e) => handleInputChange(label, e.target.value)}
                                      className="w-full bg-[#1c1c21] border border-white/10 text-[#e9edef] px-4 py-2.5 rounded-xl outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C]/20 transition-all text-[12px] appearance-none cursor-pointer shadow-sm"
                                    >
                                      <option value="" disabled>Selecciona una opción</option>
                                      {options.map((opt, idx) => (
                                        <option key={idx} value={opt}>{opt}</option>
                                      ))}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#8696a0] group-focus-within:text-[#DA291C] transition-colors">
                                      <ChevronLeft size={14} className="-rotate-90" />
                                    </div>
                                  </div>
                                </div>
                              );
                            }

                            if (/^TextArea\s*:/i.test(textItem)) {
                              const label = textItem.slice(textItem.indexOf(':') + 1).trim();
                              return (
                                <div key={i} className="flex flex-col gap-1.5">
                                  <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">{label}</label>
                                  <textarea
                                    placeholder={`Ingresa ${label.toLowerCase()}`}
                                    value={formValues[label] || ''}
                                    onChange={(e) => handleInputChange(label, e.target.value)}
                                    rows={3}
                                    className="w-full bg-[#1c1c21] border border-white/10 text-[#e9edef] px-4 py-2.5 rounded-xl outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C]/20 transition-all text-[12px] placeholder-[#8696a0]/30 resize-none shadow-sm"
                                  />
                                </div>
                              );
                            }

                            if (/^(?:Fecha|DatePicker)\s*:/i.test(textItem)) {
                              const label = textItem.slice(textItem.indexOf(':') + 1).trim();
                              return (
                                <div key={i} className="flex flex-col gap-1.5">
                                  <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">{label}</label>
                                  <input
                                    type="date"
                                    value={formValues[label] || ''}
                                    onChange={(e) => handleInputChange(label, e.target.value)}
                                    className="w-full bg-[#1c1c21] border border-white/10 text-[#e9edef] px-4 py-2.5 rounded-xl outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C]/20 transition-all text-[12px] [color-scheme:dark] cursor-pointer shadow-sm"
                                  />
                                </div>
                              );
                            }

                            if (/^Card\s*:/i.test(textItem)) {
                              const parts = textItem.slice(textItem.indexOf(':') + 1).trim().split('|');
                              const title = parts[0].trim();
                              const subtitle = parts[1] ? parts[1].trim() : '';
                              const price = parts[2] ? parts[2].trim() : '';
                              return (
                                <div key={i} className="bg-[#1f2c34] rounded-xl p-3.5 border border-white/10 shadow-lg flex flex-col gap-1.5 mb-1.5 hover:border-[#00a884]/40 transition-all group">
                                  <div className="flex justify-between items-start">
                                    <h4 className="text-white font-bold text-[13.5px] leading-tight group-hover:text-[#00a884] transition-colors">{title}</h4>
                                    {price && <span className="text-[#00a884] font-black text-[11px] bg-[#00a884]/10 px-2 py-0.5 rounded-md">{price}</span>}
                                  </div>
                                  {subtitle && <p className="text-[#8696a0] text-[10px] leading-snug font-medium opacity-80">{subtitle}</p>}
                                </div>
                              );
                            }

                            if (/^(?:Numero|Número|Number|Telefono|Teléfono|Celular)\s*:/i.test(textItem)) {
                              const label = textItem.slice(textItem.indexOf(':') + 1).trim();
                              return (
                                <div key={i} className="flex flex-col gap-1.5">
                                  <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">{label}</label>
                                  <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={8}
                                    pattern="[0-9]*"
                                    placeholder={`Ej: 99779922`}
                                    value={formValues[label] || ''}
                                    onChange={(e) => handleInputChange(label, e.target.value.slice(0, 8))}
                                    className="w-full bg-[#1c1c21] border border-white/10 text-[#e9edef] px-4 py-2.5 rounded-xl outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C]/20 transition-all text-[12px] placeholder-[#8696a0]/30 shadow-sm"
                                  />
                                </div>
                              );
                            }

                            if (/^Otp\s*:/i.test(textItem)) {
                              const label = textItem.slice(textItem.indexOf(':') + 1).trim() || 'Código OTP';
                              return (
                                <div key={i} className="flex flex-col gap-1.5">
                                  <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">{label}</label>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    placeholder="Ej. 112233"
                                    value={formValues[label] || ''}
                                    onChange={(e) => handleInputChange(label, e.target.value.slice(0, 6))}
                                    className="w-full bg-[#1c1c21] border border-white/10 text-[#e9edef] px-4 py-2.5 rounded-xl outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C]/20 transition-all text-[13px] tracking-[0.25em] font-mono placeholder-[#8696a0]/30 shadow-sm"
                                  />
                                </div>
                              );
                            }

                            if (/^Password\s*:/i.test(textItem)) {
                              const label = textItem.slice(textItem.indexOf(':') + 1).trim() || 'Contraseña';
                              const passKey = `pass_${i}`;
                              return (
                                <div key={i} className="flex flex-col gap-1.5">
                                  <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">{label}</label>
                                  <div className="relative">
                                    <input
                                      type={showPasswordMap[passKey] ? 'text' : 'password'}
                                      placeholder={`Ingresa ${label.toLowerCase()}`}
                                      value={formValues[label] || ''}
                                      onChange={(e) => handleInputChange(label, e.target.value)}
                                      className="w-full bg-[#1c1c21] border border-white/10 text-[#e9edef] px-4 py-2.5 pr-10 rounded-xl outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C]/20 transition-all text-[12px] placeholder-[#8696a0]/30 shadow-sm"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setShowPasswordMap(prev => ({ ...prev, [passKey]: !prev[passKey] }))}
                                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8696a0] hover:text-white"
                                    >
                                      {showPasswordMap[passKey] ? <EyeOff size={15} /> : <Eye size={15} />}
                                    </button>
                                  </div>
                                </div>
                              );
                            }

                            if (/^(?:Correo|Email)\s*:/i.test(textItem)) {
                              const label = textItem.slice(textItem.indexOf(':') + 1).trim() || 'Correo electrónico';
                              return (
                                <div key={i} className="flex flex-col gap-1.5">
                                  <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">{label}</label>
                                  <input
                                    type="email"
                                    placeholder="ejemplo@correo.com"
                                    value={formValues[label] || ''}
                                    onChange={(e) => handleInputChange(label, e.target.value)}
                                    className="w-full bg-[#1c1c21] border border-white/10 text-[#e9edef] px-4 py-2.5 rounded-xl outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C]/20 transition-all text-[12px] placeholder-[#8696a0]/30 shadow-sm"
                                  />
                                </div>
                              );
                            }

                            if (/^(?:Boton|Button|Footer|SinFooter|NoFooter)\s*:/i.test(textItem)) return null;

                            const cleanLabel = /^(?:Input|TextInput|Nombre)\s*:/i.test(textItem)
                              ? textItem.slice(textItem.indexOf(':') + 1).trim()
                              : textItem;

                            return (
                              <div key={i} className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-black text-[#8696a0] ml-1 uppercase tracking-[0.12em]">
                                  {cleanLabel || 'Campo'}
                                </label>
                                <input
                                  type="text"
                                  placeholder={`Ingresa ${(cleanLabel || 'dato').toLowerCase()}`}
                                  value={formValues[textItem] || ''}
                                  onChange={(e) => handleInputChange(textItem, e.target.value)}
                                  className="w-full bg-[#1c1c21] border border-white/10 text-[#e9edef] px-4 py-2.5 rounded-xl outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C]/20 transition-all text-[12px] placeholder-[#8696a0]/30 shadow-sm"
                                />
                              </div>
                            );
                          };

                          return (
                            <React.Fragment key={i}>
                              {needsDivider && <div className="h-[1px] w-full bg-white/10 my-4" />}
                              {renderItem()}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer (opcional por pantalla) */}
            {!isSuccess && !currentFields.some(f => /^(?:SinFooter|NoFooter)\s*:/i.test(f.trim())) && (
              <div className="px-6 py-6 bg-[#1c1c21] shrink-0 flex flex-col items-center gap-4 relative z-20 border-t border-white/5">
                <button
                  disabled={!isPageValid() || isLoading}
                  onClick={handleNext}
                  className={`w-full h-[48px] rounded-full flex items-center justify-center font-bold transition-all text-[15px] tracking-tight ${
                    isPageValid() && !isLoading
                      ? 'bg-[#DA291C] text-white cursor-pointer shadow-[0_4px_12px_rgba(218,41,28,0.3)] active:scale-[0.98] hover:brightness-110'
                      : 'bg-[#3b4a54] text-[#8696a0] cursor-default opacity-50'
                  }`}
                >
                  <span>
                    {(() => {
                      const pageBtn = currentFields.find(f => /^(?:Boton|Button|Footer)\s*:/i.test(f));
                      if (pageBtn) return pageBtn.slice(pageBtn.indexOf(':') + 1).trim();
                      return currentPage < normalizedPages.length - 1 ? 'Siguiente' : (flow.buttonText || 'Enviar');
                    })()}
                  </span>
                </button>
                <div className="flex items-center gap-2 opacity-60">
                  <p className="text-[10px] text-[#8696a0] font-medium tracking-tight">
                    {flow.footerText || 'Administrado por Clarobot Honduras.'} <span className="text-[#DA291C] font-bold cursor-pointer hover:underline">Más información</span>
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
