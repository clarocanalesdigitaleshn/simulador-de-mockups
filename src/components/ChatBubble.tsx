import React, { useRef, useState } from 'react';
import { CheckCheck, Calendar, List, ChevronRight, ChevronLeft, Upload, Image as ImageIcon, X, Copy, Check, ExternalLink, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { FlowStep } from '../types';
import { normalizeFlowPages, classifyFlowLine } from '../services/parserService';

interface ChatBubbleProps {
  step: FlowStep;
  chatMode?: 'whatsapp' | 'web' | 'messenger' | 'instagram';
  onOptionClick?: (option: string) => void;
  onListClick?: (title: string, options: string[]) => void;
  onFlowClick?: (title: string, buttonText: string, pages: string[][]) => void;
  onSurveyClick?: (title: string, buttonText: string) => void;
  onImageUpload?: (imageUrl: string) => void;
  onImageDelete?: () => void;
  onFlowFinish?: () => void;
}

const ClaroAvatar = ({ chatMode }: { chatMode?: string }) => {
  if (chatMode === 'instagram') {
    return (
      <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#fccc63] via-[#f75274] to-[#962fbf] shrink-0 self-start mt-0.5 shadow-xs select-none">
        <div className="w-[26px] h-[26px] rounded-full bg-white border border-black flex items-center justify-center overflow-hidden">
          <img src="./pngwing.com (1).png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
      </div>
    );
  }

  if (chatMode === 'messenger') {
    return (
      <div className="w-[30px] h-[30px] rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-xs shrink-0 self-start mt-0.5 select-none">
        <img src="./pngwing.com (1).png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      </div>
    );
  }

  if (chatMode === 'web') {
    return (
      <div className="w-[30px] h-[30px] rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-xs shrink-0 self-start mt-0.5 select-none">
        <img src="./616x618ClaroBotHola.png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      </div>
    );
  }

  return (
    <div className="w-[30px] h-[30px] rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-xs shrink-0 self-start mt-0.5 select-none">
      <img src="./pngwing.com (1).png" alt="Claro" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
    </div>
  );
};

export const WebInlineFlow: React.FC<{
  step: FlowStep;
  time: string;
  chatMode?: 'whatsapp' | 'web' | 'messenger' | 'instagram';
  onOptionClick?: (option: string) => void;
  onFlowFinish?: () => void;
  controlledPage?: number;
}> = ({ step, time, chatMode = 'web', onOptionClick, onFlowFinish, controlledPage }) => {
  const isInlineCard = step.type === 'web_card';
  const isDarkChannel = chatMode === 'whatsapp' || chatMode === 'instagram';
  const accentBtnClass =
    chatMode === 'messenger'
      ? 'bg-[#0084FF] hover:bg-[#006fe0]'
      : chatMode === 'instagram'
      ? 'bg-[#3797f0] hover:bg-[#1f83e0]'
      : chatMode === 'whatsapp'
      ? 'bg-[#00a884] hover:bg-[#008f70]'
      : 'bg-[#DA291C] hover:bg-[#b32217]';
  const cardSurfaceClass = isDarkChannel
    ? 'bg-[#202c33] border border-white/10 text-[#e9edef]'
    : 'bg-white border border-gray-200 text-gray-800';
  const primaryTextClass = isDarkChannel ? 'text-[#e9edef]' : 'text-gray-800';
  const mutedTextClass = isDarkChannel ? 'text-[#8696a0]' : 'text-gray-500';
  const dividerBorderClass = isDarkChannel ? 'border-white/15' : 'border-gray-300';
  const pages = isInlineCard
    ? (step.pages || [[]])
    : normalizeFlowPages(step.pages, step.buttonText || 'Enviar', step.type, step.preformErrorType);
  const [visibleStepCount, setVisibleStepCount] = useState(1);
  const [submittedSteps, setSubmittedSteps] = useState<Record<number, boolean>>({});
  const [sendingStep, setSendingStep] = useState<number | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});

  const isWebSelectionOrInput = (f: string) => {
    const t = f.trim();
    return (
      classifyFlowLine(t).type === 'input' ||
      /^(?:Check|OptIn|Select|Dropdown|Radio|RadioButtonsGroup|MultiCheck|CheckboxGroup|TextArea|Fecha|DatePicker)\s*:/i.test(t)
    );
  };

  const handleInputChange = (key: string, val: string) => {
    setFormValues(prev => ({ ...prev, [key]: val }));
  };

  const toggleShowPassword = (key: string) => {
    setShowPasswordMap(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleButtonClick = (actionLabel: string, stepIdx: number) => {
    const isRestartFlow = /consultar\s+otro|intentar\s+otro|otro\s+n[uú]mero|volver\s+a\s+intentar|reintentar|reiniciar/i.test(actionLabel);
    if (isRestartFlow && stepIdx > 0) {
      // Allow user to re-enter number from step 0
      setSubmittedSteps({});
      setSendingStep(null);
      setVisibleStepCount(1);
      setFormValues({});
      return;
    }

    handleSubmitStep(stepIdx);
  };

  const handleSubmitStep = (stepIdx: number, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (submittedSteps[stepIdx] || sendingStep !== null) return;

    const currentFields = pages[stepIdx] || [];
    const inputFields = currentFields.filter(f => classifyFlowLine(f).type === 'input');

    // Auto-fill inputs if blank
    let primaryVal = '';
    inputFields.forEach((f, idx) => {
      const fieldKey = `field_${stepIdx}_${idx}`;
      if (!formValues[fieldKey]) {
        let autoVal = '849201';
        if (/numero|número|telefono|teléfono|celular|móvil|movil/i.test(f)) {
          autoVal = '95315197';
        } else if (/correo|email/i.test(f)) {
          autoVal = 'cliente@claro.com.pe';
        } else if (/pass|contraseñ/i.test(f)) {
          autoVal = '••••••••';
        }
        setFormValues(prev => ({ ...prev, [fieldKey]: autoVal }));
        if (!primaryVal) primaryVal = autoVal;
      } else if (!primaryVal) {
        primaryVal = formValues[fieldKey];
      }
    });

    setSendingStep(stepIdx);
    setTimeout(() => {
      setSendingStep(null);
      setSubmittedSteps(prev => ({ ...prev, [stepIdx]: true }));

      if (stepIdx < pages.length - 1) {
        setVisibleStepCount(prev => Math.max(prev, stepIdx + 2));
      } else {
        onFlowFinish?.();
      }
    }, 500);
  };

  const pagesToRender =
    controlledPage !== undefined
      ? [{ pageFields: pages[Math.min(controlledPage, Math.max(0, pages.length - 1))] || [], stepIdx: Math.min(controlledPage, Math.max(0, pages.length - 1)) }]
      : pages.slice(0, visibleStepCount).map((pageFields, stepIdx) => ({ pageFields, stepIdx }));

  return (
    <div className="w-[90%] max-w-[325px] my-1 space-y-3.5 antialiased">
      {pagesToRender.map(({ pageFields, stepIdx }) => {
        const isSubmitted = !!submittedSteps[stepIdx];
        const isSending = sendingStep === stepIdx;
        const hasExplicitButton = pageFields.some(f => /^(?:Boton|Button|Footer)\s*:/i.test(f.trim()));
        const hideFooter =
          pageFields.some(f => /^(?:SinFooter|NoFooter)\s*:/i.test(f.trim())) ||
          (isInlineCard && !hasExplicitButton && !step.buttonText);

        // Extract structured blocks in sequential order
        const contentBlocks: Array<
          | { type: 'prompts'; items: string[] }
          | { type: 'inputs'; items: string[]; captions: string[] }
          | { type: 'error'; text: string }
        > = [];

        let currentPrompts: string[] = [];
        let currentInputs: string[] = [];
        let currentCaptions: string[] = [];
        const buttonActions: string[] = [];

        const flushPrompts = () => {
          if (currentPrompts.length > 0) {
            contentBlocks.push({ type: 'prompts', items: [...currentPrompts] });
            currentPrompts = [];
          }
        };

        const flushInputs = () => {
          if (currentInputs.length > 0) {
            contentBlocks.push({ type: 'inputs', items: [...currentInputs], captions: [...currentCaptions] });
            currentInputs = [];
            currentCaptions = [];
          }
        };

        pageFields.forEach(f => {
          const trimmedF = f.trim();
          if (/^(?:SinFooter|NoFooter)\s*:/i.test(trimmedF)) return;
          const classified = classifyFlowLine(f);
          if (classified.type === 'button' || classified.type === 'link') {
            buttonActions.push(f);
          } else if (classified.type === 'error') {
            flushPrompts();
            flushInputs();
            contentBlocks.push({ type: 'error', text: classified.label });
          } else if (isWebSelectionOrInput(f)) {
            flushPrompts();
            currentInputs.push(f);
          } else if (classified.type === 'caption') {
            if (currentInputs.length > 0) {
              currentCaptions.push(f);
            } else {
              currentPrompts.push(f);
            }
          } else {
            // heading, subheading, texto, logo
            flushInputs();
            currentPrompts.push(f);
          }
        });

        flushPrompts();
        flushInputs();

        const promptTitle = (stepIdx === 0 && step.title && !/^(?:Flow|Formulario|Autenticación)$/i.test(step.title.trim()))
          ? step.title.trim()
          : null;

        const defaultButtonText = (stepIdx === 0 && (step.type === 'preform' || step.type === 'preform_error'))
          ? 'Enviar SMS'
          : (stepIdx < pages.length - 1
              ? 'Enviar SMS'
              : (step.buttonText || 'Enviar'));

        return (
          <motion.div
            key={stepIdx}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="space-y-2.5"
          >
            <form onSubmit={(e) => handleSubmitStep(stepIdx, e)} className="space-y-2.5">
              {/* Sequential Content Blocks */}
              {contentBlocks.map((block, bIdx) => {
                if (block.type === 'error') {
                  return (
                    <div 
                      key={`err_${bIdx}`}
                      className="bg-[#FFF2F0] border border-[#FFCCC7] rounded-xl p-3 flex items-start gap-2.5 text-[#D9363E] text-[12px] font-medium shadow-2xs antialiased"
                    >
                      <span className="text-[#D9363E] font-bold text-sm leading-none mt-0.5 shrink-0">❗</span>
                      <span 
                        className="leading-snug"
                        dangerouslySetInnerHTML={{
                          __html: block.text
                            .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                            .replace(/\n/g, '<br />')
                        }}
                      />
                    </div>
                  );
                }

                if (block.type === 'prompts') {
                  const titleAlreadyInPrompts = promptTitle ? block.items.some(p => {
                    const cl = classifyFlowLine(p);
                    return cl.label && cl.label.trim().toLowerCase() === promptTitle.toLowerCase();
                  }) : false;
                  const showTitleHere = promptTitle && !titleAlreadyInPrompts && bIdx === 0;

                  return (
                    <div 
                      key={`p_${bIdx}`} 
                      className="bg-[#FDF0EE] border border-[#F8D0CB] rounded-[20px] rounded-tl-[4px] p-3.5 shadow-2xs space-y-1"
                    >
                      {/* Logo first */}
                      {block.items.filter(p => classifyFlowLine(p).type === 'logo').map((p, idx) => (
                        <div key={`logo_${idx}`} className="font-black text-[15px] text-[#DA291C] tracking-wide mb-1">
                          {classifyFlowLine(p).label || 'Claro'}
                        </div>
                      ))}

                      {showTitleHere && (
                        <p 
                          className="text-[12.5px] text-gray-700 leading-relaxed font-normal"
                          dangerouslySetInnerHTML={{
                            __html: promptTitle
                              .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                              .replace(/\n/g, '<br />')
                          }}
                        />
                      )}

                      {block.items.filter(p => classifyFlowLine(p).type !== 'logo').map((p, idx) => {
                        const classified = classifyFlowLine(p);
                        if (classified.type === 'heading') {
                          return (
                            <h4 key={idx} className="font-bold text-[14px] text-gray-900 leading-snug">
                              {classified.label}
                            </h4>
                          );
                        }
                        if (classified.type === 'subheading') {
                          return (
                            <h5 key={idx} className="font-semibold text-[13px] text-[#DA291C] leading-snug">
                              {classified.label}
                            </h5>
                          );
                        }
                        return (
                          <p 
                            key={idx} 
                            className="text-[12.5px] text-gray-800 leading-relaxed"
                            dangerouslySetInnerHTML={{
                              __html: classified.label
                                .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                                .replace(/__(.*?)__/g, '<span class="underline cursor-pointer">$1</span>')
                                .replace(/\n/g, '<br />')
                            }}
                          />
                        );
                      })}
                    </div>
                  );
                }

                if (block.type === 'inputs') {
                  return (
                    <div key={`inp_${bIdx}`} className={`${cardSurfaceClass} rounded-xl px-4 py-3 shadow-2xs space-y-3 overflow-hidden`}>
                      {block.items.map((field, inputIdx) => {
                        const trimmed = field.trim();
                        const classified = classifyFlowLine(field);
                        const rawLabel = classified.label;
                        const fieldKey = `field_${stepIdx}_${bIdx}_${inputIdx}`;

                        // 1. Select / Dropdown
                        if (/^(?:Select|Dropdown)\s*:/i.test(trimmed)) {
                          const parts = trimmed.slice(trimmed.indexOf(':') + 1).trim().split('|').map(p => p.trim()).filter(Boolean);
                          const label = parts[0] || 'Selecciona una opción';
                          const options = parts.slice(1);
                          return (
                            <div key={inputIdx} className="space-y-1">
                              <label className={`block text-[11px] font-semibold ${mutedTextClass}`}>{label}</label>
                              <div className="relative">
                                <select
                                  value={formValues[fieldKey] || ''}
                                  onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                                  disabled={isSubmitted || isSending}
                                  className={`w-full bg-transparent border-b ${dividerBorderClass} focus:border-[#DA291C] py-2 pr-7 text-[13px] ${primaryTextClass} outline-none appearance-none cursor-pointer transition-colors disabled:opacity-70`}
                                >
                                  <option value="" disabled className="text-black">Selecciona una opción</option>
                                  {options.map((opt, oIdx) => (
                                    <option key={oIdx} value={opt} className="text-black">{opt}</option>
                                  ))}
                                </select>
                                <ChevronRight size={14} className={`rotate-90 absolute right-1 top-1/2 -translate-y-1/2 ${mutedTextClass} pointer-events-none`} />
                              </div>
                            </div>
                          );
                        }

                        // 2. Radio / RadioButtonsGroup
                        if (/^(?:Radio|RadioButtonsGroup)\s*:/i.test(trimmed)) {
                          const content = trimmed.slice(trimmed.indexOf(':') + 1).trim();
                          const options = (content.includes('|') ? content.split('|') : content.split(',')).map(o => o.trim()).filter(Boolean);
                          return (
                            <div key={inputIdx} className="space-y-2 py-0.5">
                              {options.map((opt, oIdx) => {
                                const selected = formValues[fieldKey] === opt;
                                return (
                                  <label key={oIdx} className="flex items-center gap-2.5 cursor-pointer group">
                                    <input
                                      type="radio"
                                      name={`web_radio_${fieldKey}`}
                                      checked={selected}
                                      disabled={isSubmitted || isSending}
                                      onChange={() => handleInputChange(fieldKey, opt)}
                                      className="accent-[#DA291C] w-4 h-4 cursor-pointer"
                                    />
                                    <span className={`text-[13px] ${primaryTextClass}`}>{opt}</span>
                                  </label>
                                );
                              })}
                            </div>
                          );
                        }

                        // 3. MultiCheck / CheckboxGroup
                        if (/^(?:MultiCheck|CheckboxGroup)\s*:/i.test(trimmed)) {
                          const parts = trimmed.slice(trimmed.indexOf(':') + 1).trim().split('|').map(p => p.trim()).filter(Boolean);
                          const label = parts[0] || 'Opciones';
                          const options = parts.slice(1);
                          const selectedList = formValues[fieldKey] ? formValues[fieldKey].split('||') : [];
                          const toggleOpt = (opt: string) => {
                            const next = selectedList.includes(opt)
                              ? selectedList.filter(v => v !== opt)
                              : [...selectedList, opt];
                            handleInputChange(fieldKey, next.join('||'));
                          };
                          return (
                            <div key={inputIdx} className="space-y-1.5 py-0.5">
                              <span className={`block text-[11px] font-semibold ${mutedTextClass}`}>{label}</span>
                              {options.map((opt, oIdx) => (
                                <label key={oIdx} className="flex items-center gap-2.5 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={selectedList.includes(opt)}
                                    disabled={isSubmitted || isSending}
                                    onChange={() => toggleOpt(opt)}
                                    className="accent-[#DA291C] w-4 h-4 rounded cursor-pointer"
                                  />
                                  <span className={`text-[13px] ${primaryTextClass}`}>{opt}</span>
                                </label>
                              ))}
                            </div>
                          );
                        }

                        // 4. Single Check / OptIn
                        if (/^(?:Check|OptIn)\s*:/i.test(trimmed)) {
                          const txt = trimmed.slice(trimmed.indexOf(':') + 1).trim().replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
                          return (
                            <label key={inputIdx} className="flex items-start gap-2.5 cursor-pointer py-0.5">
                              <input
                                type="checkbox"
                                checked={formValues[fieldKey] === 'true'}
                                disabled={isSubmitted || isSending}
                                onChange={(e) => handleInputChange(fieldKey, e.target.checked ? 'true' : 'false')}
                                className="accent-[#DA291C] w-4 h-4 mt-0.5 rounded cursor-pointer shrink-0"
                              />
                              <span className={`text-[12.5px] ${primaryTextClass} leading-snug`} dangerouslySetInnerHTML={{ __html: txt }} />
                            </label>
                          );
                        }

                        // 5. TextArea
                        if (/^TextArea\s*:/i.test(trimmed)) {
                          return (
                            <div key={inputIdx} className="space-y-1">
                              <label className="block text-[11px] font-semibold text-gray-500">{rawLabel}</label>
                              <textarea
                                rows={2}
                                value={formValues[fieldKey] || ''}
                                onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                                placeholder={rawLabel}
                                disabled={isSubmitted || isSending}
                                className="w-full bg-gray-50/70 border border-gray-200 focus:border-[#DA291C] rounded-lg px-3 py-2 text-[13px] text-gray-800 placeholder-gray-400 outline-none resize-none transition-colors"
                              />
                            </div>
                          );
                        }

                        // 6. DatePicker / Fecha
                        if (/^(?:Fecha|DatePicker)\s*:/i.test(trimmed)) {
                          return (
                            <div key={inputIdx} className="space-y-1">
                              <label className="block text-[11px] font-semibold text-gray-500">{rawLabel}</label>
                              <input
                                type="date"
                                value={formValues[fieldKey] || ''}
                                onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                                disabled={isSubmitted || isSending}
                                className="w-full bg-transparent border-b border-gray-300 focus:border-[#DA291C] py-1.5 text-[13px] text-gray-800 outline-none transition-colors"
                              />
                            </div>
                          );
                        }

                        // 7. Standard Inputs (Aivo ClaroBot underline style: Correo, Contraseña con ojo, Teléfono, OTP, Texto)
                        const isOtp = /otp|código|codigo|code|pin|verificaci[oó]n/i.test(field);
                        const isPassword = /contraseñ|password|pass/i.test(field);
                        const isPhone = /numero|número|telefono|teléfono|móvil|movil|celular/i.test(rawLabel);
                        const isEmail = /correo|email/i.test(rawLabel);
                        const currentVal = formValues[fieldKey] !== undefined ? formValues[fieldKey] : '';

                        return (
                          <div key={inputIdx} className="relative">
                            {isPassword ? (
                              <div className="relative flex items-center border-b border-gray-300 focus-within:border-[#DA291C] transition-colors">
                                <input 
                                  type={showPasswordMap[fieldKey] ? "text" : "password"}
                                  value={currentVal}
                                  onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                                  placeholder={rawLabel || 'Contraseña'}
                                  disabled={isSubmitted || isSending}
                                  className="w-full bg-transparent py-2 pr-9 text-[13.5px] text-gray-800 placeholder-gray-500 focus:outline-none disabled:opacity-75"
                                />
                                <button
                                  type="button"
                                  onClick={() => toggleShowPassword(fieldKey)}
                                  className="absolute right-1 text-gray-600 hover:text-gray-900 transition-colors p-1 cursor-pointer"
                                  tabIndex={-1}
                                >
                                  {showPasswordMap[fieldKey] ? <Eye size={17} /> : <EyeOff size={17} />}
                                </button>
                              </div>
                            ) : (
                              <div className="border-b border-gray-300 focus-within:border-[#DA291C] transition-colors">
                                <input 
                                  type={isEmail ? "email" : isPhone ? "tel" : "text"}
                                  inputMode={isOtp || isPhone ? "numeric" : isEmail ? "email" : "text"}
                                  maxLength={isOtp ? 6 : isPhone ? 8 : undefined}
                                  value={currentVal}
                                  onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                                  placeholder={rawLabel || (isOtp ? 'Código (6 dígitos)' : 'Escribe aquí')}
                                  disabled={isSubmitted || isSending}
                                  className="w-full bg-transparent py-2 text-[13.5px] text-gray-800 placeholder-gray-500 focus:outline-none disabled:opacity-75"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {block.captions.map((c, idx) => (
                        <p key={idx} className="text-[11px] text-gray-400 italic leading-normal pt-0.5">
                          {classifyFlowLine(c).label}
                        </p>
                      ))}
                    </div>
                  );
                }

                return null;
              })}

              {/* Action Buttons (opcional si SinFooter) */}
              {!hideFooter && (
              <div className="space-y-2 pt-0.5">
                {buttonActions.length > 0 ? (
                  buttonActions.map((b, idx) => {
                    const label = classifyFlowLine(b).label;
                    const isRestartBtn = /consultar\s+otro|intentar\s+otro|otro\s+n[uú]mero|volver\s+a\s+intentar|reintentar|reiniciar/i.test(label);
                    return (
                      <button
                        key={`btn_${idx}`}
                        type="button"
                        onClick={() => handleButtonClick(label, stepIdx)}
                        disabled={isSending || (isSubmitted && !isRestartBtn)}
                        className={`w-full ${accentBtnClass} active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-[14px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed`}
                      >
                        {isSending && idx === 0 ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            <span>Procesando...</span>
                          </>
                        ) : isSubmitted && !isRestartBtn && idx === 0 ? (
                          <>
                            <Check size={16} />
                            <span>{label === 'Enviar SMS' ? 'Código Enviado' : 'Confirmado'}</span>
                          </>
                        ) : (
                          <span>{label}</span>
                        )}
                      </button>
                    );
                  })
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitted || isSending}
                    className={`w-full ${accentBtnClass} active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-[14px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed`}
                  >
                    {isSending ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Procesando...</span>
                      </>
                    ) : isSubmitted ? (
                      <>
                        <Check size={16} />
                        <span>Confirmado</span>
                      </>
                    ) : (
                      <span>{defaultButtonText}</span>
                    )}
                  </button>
                )}
              </div>
              )}
            </form>
          </motion.div>
        );
      })}

      <div className="flex justify-end items-center px-1 pt-0.5 opacity-35 text-gray-500">
        <span className="text-[9px] font-bold tracking-tighter">{time}</span>
      </div>
    </div>
  );
};

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  step,
  chatMode = 'web',
  onOptionClick,
  onListClick,
  onFlowClick,
  onSurveyClick,
  onImageUpload,
  onImageDelete,
  onFlowFinish,
}) => {
  const [copied, setCopied] = useState(false);
  const time = step.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isMio = step.type === 'user' || step.esMio;
  
  // Flag indicators
  const isWeb = chatMode === 'web';
  const isWhatsapp = chatMode === 'whatsapp';
  const isMessenger = chatMode === 'messenger';
  const isInstagram = chatMode === 'instagram';

  const showAvatar = !isMio && !isWhatsapp;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = step.text || step.title || step.buttonText || '';
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageUpload?.(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (['bot', 'user', 'heading', 'subheading', 'texto', 'caption'].includes(step.type)) {
    // Dynamic link colors based on who sent and which platform
    let linkColorClass = 'text-[#53bdeb] hover:text-[#45a1cc]';
    if (isWeb) {
      linkColorClass = 'text-[#DA291C] hover:text-[#b32217]';
    } else if (isMessenger) {
      linkColorClass = isMio ? 'text-white font-bold underline' : 'text-[#0084FF] hover:text-[#0066cc]';
    } else if (isInstagram) {
      linkColorClass = isMio ? 'text-white font-bold underline' : 'text-[#3797f0] hover:text-[#0084ff]';
    }
    
    const formattedText = (step.text || '')
      .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
      .replace(/__(.*?)__/g, '<span class="underline cursor-pointer">$1</span>')
      .replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+)/g, (url) => {
        let cleanUrl = url;
        // First check for HTML tags typo
        const malformedTagMatch = cleanUrl.match(/\/?>(.*)/);
        if (malformedTagMatch) {
          cleanUrl = cleanUrl.substring(0, malformedTagMatch.index);
        }
        
        // Then trim punctuation
        let match;
        while ((match = cleanUrl.match(/[.,;)"\]!¡?*+]+$/))) {
          cleanUrl = cleanUrl.slice(0, -match[0].length);
        }
        
        const trailing = url.slice(cleanUrl.length);
        const href = cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`;
        return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="${linkColorClass} underline transition-colors break-all">${cleanUrl}</a>${trailing}`;
      })
      .replace(/\n/g, '<br />');

    // Text Style Typography settings per mode
    let contentStyle = '';
    if (isWeb) {
      contentStyle = "text-[14px] font-normal leading-relaxed text-[#212121]";
      if (step.type === 'heading') contentStyle = "text-[15.5px] font-bold leading-tight mb-1 text-black";
      if (step.type === 'subheading') contentStyle = "text-[14.5px] font-semibold leading-tight mb-1 text-[#212121]";
      if (step.type === 'texto') contentStyle = "text-[13.5px] leading-relaxed text-[#4a4a4a]";
      if (step.type === 'caption') contentStyle = "text-[11.5px] text-gray-400 leading-tight";
    } else if (isWhatsapp) {
      contentStyle = "text-[14.5px] font-medium leading-snug text-[#e9edef]";
      if (step.type === 'heading') contentStyle = "text-[16px] font-bold leading-tight mb-1 text-[#e9edef]";
      if (step.type === 'subheading') contentStyle = "text-[15px] font-semibold leading-tight mb-1 text-[#e9edef]";
      if (step.type === 'texto') contentStyle = "text-[14px] leading-relaxed opacity-90 text-[#e9edef]";
      if (step.type === 'caption') contentStyle = "text-[12px] text-[#8696a0] leading-tight";
    } else if (isMessenger) {
      contentStyle = isMio ? "text-[14px] leading-relaxed text-white" : "text-[14px] leading-relaxed text-[#050505]";
      if (step.type === 'heading') contentStyle = `text-[15px] font-bold leading-tight mb-1 ${isMio ? 'text-white' : 'text-black'}`;
      if (step.type === 'subheading') contentStyle = `text-[14.5px] font-semibold leading-tight mb-1 ${isMio ? 'text-white' : 'text-neutral-800'}`;
      if (step.type === 'texto') contentStyle = `text-[13.5px] leading-relaxed ${isMio ? 'text-white/95' : 'text-neutral-700'}`;
      if (step.type === 'caption') contentStyle = "text-[11px] text-gray-400 leading-tight";
    } else { // Instagram
      contentStyle = "text-[14px] leading-relaxed text-white";
      if (step.type === 'heading') contentStyle = "text-[15px] font-bold leading-tight mb-1 text-white";
      if (step.type === 'subheading') contentStyle = "text-[14.5px] font-semibold leading-tight mb-1 text-white";
      if (step.type === 'texto') contentStyle = "text-[13.5px] leading-relaxed text-white/90";
      if (step.type === 'caption') contentStyle = "text-[11px] text-neutral-500 leading-tight";
    }

    // Bubble Colors & Border configurations
    let bubbleBgColor = '';
    let bubbleTextColor = '';
    if (isWeb) {
      bubbleBgColor = isMio ? 'bg-[#e3ebf3]' : 'bg-[#fcedec] border border-[#fbebeb]';
      bubbleTextColor = 'text-[#212121]';
    } else if (isWhatsapp) {
      bubbleBgColor = isMio ? 'bg-[#005c4b] border border-[rgba(255,255,255,0.02)]' : 'bg-[#202c33] border border-[rgba(255,255,255,0.05)]';
      bubbleTextColor = 'text-[#e9edef]';
    } else if (isMessenger) {
      bubbleBgColor = isMio ? 'bg-[#0084FF]' : 'bg-[#f0f2f5]';
      bubbleTextColor = isMio ? 'text-white' : 'text-[#050505]';
    } else { // Instagram
      bubbleBgColor = isMio ? 'bg-gradient-to-tr from-[#8a3ab9] via-[#e95950] to-[#fccc63]' : 'bg-[#262626] border border-neutral-800/40';
      bubbleTextColor = 'text-white';
    }

    // Dynamic Rounded Corners
    let roundedClass = 'rounded-xl';
    if (isWeb) {
      roundedClass = isMio ? 'rounded-[18px] rounded-tr-[4px]' : 'rounded-[18px] rounded-tl-[4px]';
    } else if (isWhatsapp) {
      roundedClass = isMio ? 'rounded-xl rounded-tr-none' : 'rounded-xl rounded-tl-none';
    } else if (isMessenger) {
      roundedClass = isMio ? 'rounded-[20px] rounded-tr-[5px]' : 'rounded-[20px] rounded-tl-[5px]';
    } else { // Instagram
      roundedClass = isMio ? 'rounded-[22px] rounded-tr-[6px]' : 'rounded-[22px] rounded-tl-[6px]';
    }

    // Copy Button Style per Mode
    let copyBtnBg = '';
    if (isWeb || isMessenger) {
      copyBtnBg = 'bg-white border-gray-200 text-gray-500 hover:text-black hover:bg-gray-50';
    } else if (isWhatsapp) {
      copyBtnBg = 'bg-[#202c33] border-white/10 text-[#8696a0] hover:text-white';
    } else { // Instagram
      copyBtnBg = 'bg-[#262626] border-neutral-800 text-neutral-400 hover:text-white';
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className={`flex w-full items-start gap-2 ${isMio ? 'justify-end' : 'justify-start'}`}
      >
        {showAvatar && <ClaroAvatar chatMode={chatMode} />}
        
        <div
          className={`${bubbleBgColor} ${bubbleTextColor} max-w-[82%] px-3.5 py-2.5 shadow-xs ${roundedClass} relative antialiased group/bubble`}
        >
          <button 
            data-no-export="true"
            onClick={handleCopy}
            className={`absolute ${isMio ? '-left-8' : '-right-8'} top-1/2 -translate-y-1/2 p-1.5 ${copyBtnBg} border rounded-lg opacity-0 group-hover/bubble:opacity-100 transition-all shadow-md active:scale-90`}
            title="Copiar texto"
          >
            {copied ? <Check size={12} className="text-[#00a884]" /> : <Copy size={12} />}
          </button>
          
          <p className={`${contentStyle} whitespace-pre-wrap`} dangerouslySetInnerHTML={{ __html: formattedText }} />
          
          <div className={`flex justify-end items-center mt-1 space-x-1 ${
            isWeb || isMessenger ? 'opacity-35 text-gray-500' : 'opacity-45 text-white/70'
          }`}>
            <span className="text-[9px] font-bold tracking-tighter">{time}</span>
            {isMio && (
              <CheckCheck 
                size={10} 
                className={
                  isWeb ? 'text-blue-500' :
                  isWhatsapp ? 'text-[#53bdeb]' :
                  isMessenger ? 'text-[#0084FF]' :
                  'text-white'
                } 
              />
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  if (step.type === 'image') {
    const isHorizontal = step.imageType === 'horizontal';
    
    let bubbleBgColor = '';
    if (isWeb) {
      bubbleBgColor = isMio ? 'bg-[#e3ebf3]' : 'bg-[#fcedec] border border-[#fbebeb]';
    } else if (isWhatsapp) {
      bubbleBgColor = isMio ? 'bg-[#005c4b] border border-[rgba(255,255,255,0.02)]' : 'bg-[#202c33] border border-[rgba(255,255,255,0.05)]';
    } else if (isMessenger) {
      bubbleBgColor = isMio ? 'bg-[#0084FF]' : 'bg-[#f0f2f5]';
    } else { // Instagram
      bubbleBgColor = isMio ? 'bg-[#262626] border border-neutral-800' : 'bg-[#262626] border border-neutral-800';
    }

    let roundedClass = 'rounded-xl';
    if (isWeb) {
      roundedClass = isMio ? 'rounded-[18px] rounded-tr-[4px]' : 'rounded-[18px] rounded-tl-[4px]';
    } else if (isWhatsapp) {
      roundedClass = isMio ? 'rounded-xl rounded-tr-none' : 'rounded-xl rounded-tl-none';
    } else if (isMessenger) {
      roundedClass = isMio ? 'rounded-[20px] rounded-tr-[5px]' : 'rounded-[20px] rounded-tl-[5px]';
    } else { // Instagram
      roundedClass = isMio ? 'rounded-[22px] rounded-tr-[6px]' : 'rounded-[22px] rounded-tl-[6px]';
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className={`flex w-full items-start gap-2 ${isMio ? 'justify-end' : 'justify-start'}`}
      >
        {showAvatar && <ClaroAvatar chatMode={chatMode} />}
        
        <div
          className={`${bubbleBgColor} ${isHorizontal ? 'w-[85%] max-w-[280px]' : 'w-[55%] max-w-[180px]'} p-1.5 shadow-xs ${roundedClass} group relative`}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`${isHorizontal ? 'aspect-video' : 'aspect-square'} bg-[rgba(0,0,0,0.03)] rounded-lg border ${
              isWeb || isMessenger ? 'border-gray-200' : 'border-[rgba(255,255,255,0.05)]'
            } mb-1.5 flex items-center justify-center overflow-hidden cursor-pointer hover:bg-[rgba(0,0,0,0.06)] transition-all relative`}
          >
            {step.imageUrl ? (
              <img 
                src={step.imageUrl} 
                alt="Uploaded" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer" 
              />
            ) : (
              <div className={`flex flex-col items-center gap-2 ${
                isWeb || isMessenger ? 'text-gray-400' : 'text-[#8696a0]'
              }`}>
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Área de Imagen</span>
              </div>
            )}
            
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Upload size={20} className="text-white" />
            </div>
          </div>
          
          {step.imageUrl && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onImageDelete?.();
              }}
              className="absolute -top-2 -right-2 bg-[#DA291C] text-white p-1 rounded-full shadow-lg hover:bg-[#b32217] transition-all z-30 opacity-0 group-hover:opacity-100"
            >
              <X size={12} strokeWidth={3} />
            </button>
          )}

          <div className={`flex justify-end items-center px-1 ${
            isWeb || isMessenger ? 'opacity-35 text-gray-500' : 'opacity-45 text-white/70'
          }`}>
            <span className="text-[9px] font-bold tracking-tighter">{time}</span>
            {isMio && (
              <CheckCheck 
                size={10} 
                className={
                  isWeb ? 'text-blue-500' :
                  isWhatsapp ? 'text-[#53bdeb] ml-1' :
                  isMessenger ? 'text-[#0084FF] ml-1' :
                  'text-white ml-1'
                } 
              />
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  if (step.type === 'options') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className={`flex flex-col w-full ${showAvatar ? 'pl-[38px]' : ''} items-start gap-2.5 mb-2`}
      >
        {step.texts?.map((op, i) => {
          let btnClass = '';
          if (isWeb) {
            btnClass = 'bg-[#DA291C] hover:bg-[#b32217] text-white font-bold rounded-xl active:scale-[0.98] justify-center text-center shadow-md';
          } else if (isWhatsapp) {
            btnClass = 'bg-[#202c33] hover:bg-[#2a3942] text-[#53bdeb] border border-[rgba(255,255,255,0.05)] rounded-xl active:scale-[0.98] justify-start text-left';
          } else if (isMessenger) {
            btnClass = 'bg-white hover:bg-[#f2f2f2] text-[#0084FF] border border-[#e4e6eb] shadow-xs active:bg-gray-100 rounded-[20px] justify-start text-left';
          } else { // Instagram
            btnClass = 'bg-neutral-900 hover:bg-neutral-800 text-[#3797f0] border border-neutral-800 active:scale-[0.98] rounded-[22px] justify-start text-left';
          }

          return (
            <button
              key={i}
              onClick={() => onOptionClick?.(op)}
              className={`${btnClass} font-semibold h-[46px] px-5 text-[14px] w-[92%] flex items-center transition-all shadow-xs antialiased cursor-pointer`}
            >
              <span className="leading-normal">{op}</span>
            </button>
          );
        })}
      </motion.div>
    );
  }

  if (step.type === 'list') {
    let listBg = '';
    let listText = '';
    let listBtnText = '';
    let roundedClass = 'rounded-xl';
    let copyBtnBg = '';

    if (isWeb) {
      listBg = 'bg-[#fcedec] border border-[#fbebeb]';
      listText = 'text-[#212121]';
      listBtnText = 'text-[#DA291C]';
      roundedClass = 'rounded-[18px] rounded-tl-[4px]';
      copyBtnBg = 'bg-white border-gray-200 text-gray-500 hover:text-black hover:bg-gray-50';
    } else if (isWhatsapp) {
      listBg = 'bg-[#202c33] border border-[rgba(255,255,255,0.05)]';
      listText = 'text-[#e9edef]';
      listBtnText = 'text-[#53bdeb]';
      roundedClass = 'rounded-xl rounded-tl-none';
      copyBtnBg = 'bg-[#202c33] border-white/10 text-[#8696a0] hover:text-white';
    } else if (isMessenger) {
      listBg = 'bg-[#f0f2f5] border border-gray-100';
      listText = 'text-[#050505]';
      listBtnText = 'text-[#0084FF]';
      roundedClass = 'rounded-[20px] rounded-tl-[5px]';
      copyBtnBg = 'bg-white border-gray-200 text-gray-500 hover:text-black hover:bg-gray-50';
    } else { // Instagram
      listBg = 'bg-[#262626] border border-neutral-800/50';
      listText = 'text-white';
      listBtnText = 'text-[#3797f0]';
      roundedClass = 'rounded-[22px] rounded-tl-[6px]';
      copyBtnBg = 'bg-[#262626] border-neutral-800 text-neutral-400 hover:text-white';
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="flex w-full items-start gap-2 justify-start"
      >
        {showAvatar && <ClaroAvatar chatMode={chatMode} />}
        
        <div
          onClick={() => onListClick?.(step.buttonText || '', step.options || [])}
          className={`${listBg} ${listText} w-[82%] ${roundedClass} shadow-xs overflow-hidden cursor-pointer active:brightness-95 transition-all antialiased group/bubble relative`}
        >
          <button 
            data-no-export="true"
            onClick={handleCopy}
            className={`absolute -right-8 top-1/2 -translate-y-1/2 p-1.5 ${copyBtnBg} border rounded-lg opacity-0 group-hover/bubble:opacity-100 transition-all shadow-md active:scale-90`}
            title="Copiar texto"
          >
            {copied ? <Check size={12} className="text-[#00a884]" /> : <Copy size={12} />}
          </button>
          <div className={`px-3.5 py-3 border-b ${
            isWeb ? 'border-red-100/40' : 
            isWhatsapp ? 'border-[rgba(255,255,255,0.05)]' :
            isMessenger ? 'border-neutral-200' :
            'border-neutral-800'
          } flex items-center justify-between`}>
            <div className="flex items-center gap-2">
              <List size={16} className={isWeb ? 'text-[#DA291C]' : isWhatsapp ? 'text-[#53bdeb]' : isMessenger ? 'text-[#0084FF]' : 'text-[#3797f0]'} />
              <span className={`text-[13px] font-bold ${listBtnText} tracking-tight antialiased`}>
                {step.buttonText}
              </span>
            </div>
          </div>
          <div className={`flex justify-end items-center px-3.5 py-1.5 ${
            isWeb || isMessenger ? 'opacity-35 text-gray-500' : 'opacity-30 text-white/70'
          }`}>
            <span className="text-[9px] font-bold tracking-tighter">{time}</span>
          </div>
        </div>
      </motion.div>
    );
  }

  if (step.type === 'web_card') {
    if (!isWeb) return null;
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="flex w-full items-start gap-2 justify-start pl-[38px]"
      >
        <WebInlineFlow step={step} time={time} chatMode={chatMode} onFlowFinish={onFlowFinish} />
      </motion.div>
    );
  }

  if (step.type === 'preform' || step.type === 'preform_error' || step.type === 'flow') {
    if (isWeb) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="flex w-full items-start gap-2 justify-start"
        >
          {showAvatar && <ClaroAvatar chatMode={chatMode} />}
          <WebInlineFlow step={step} time={time} onFlowFinish={onFlowFinish} />
        </motion.div>
      );
    }
  }

  if (step.type === 'flow' || step.type === 'preform' || step.type === 'preform_error') {
    let flowBg = '';
    let flowTitleColor = '';
    let flowBtnText = '';
    let roundedClass = '';
    let copyBtnBg = '';

    if (isWeb) {
      flowBg = 'bg-[#fcedec] border border-[#fbebeb]';
      flowTitleColor = 'text-[#212121]';
      flowBtnText = 'text-[#DA291C]';
      roundedClass = 'rounded-[18px] rounded-tl-[4px]';
      copyBtnBg = 'bg-white border-gray-200 text-gray-500 hover:text-black hover:bg-gray-50';
    } else if (isWhatsapp) {
      flowBg = 'bg-[#202c33] border border-[rgba(255,255,255,0.05)]';
      flowTitleColor = 'text-[#e9edef]';
      flowBtnText = 'text-[#53bdeb]';
      roundedClass = 'rounded-xl rounded-tl-none';
      copyBtnBg = 'bg-[#202c33] border-white/10 text-[#8696a0] hover:text-white';
    } else if (isMessenger) {
      flowBg = 'bg-[#f0f2f5] border border-gray-100';
      flowTitleColor = 'text-[#050505]';
      flowBtnText = 'text-[#0084FF]';
      roundedClass = 'rounded-[20px] rounded-tl-[5px]';
      copyBtnBg = 'bg-white border-gray-200 text-gray-500 hover:text-black hover:bg-gray-50';
    } else { // Instagram
      flowBg = 'bg-[#262626] border border-neutral-800/50';
      flowTitleColor = 'text-white';
      flowBtnText = 'text-[#3797f0]';
      roundedClass = 'rounded-[22px] rounded-tl-[6px]';
      copyBtnBg = 'bg-[#262626] border-neutral-800 text-neutral-400 hover:text-white';
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="flex w-full items-start gap-2 justify-start"
      >
        {showAvatar && <ClaroAvatar chatMode={chatMode} />}
        
        <div className={`${flowBg} w-[82%] ${roundedClass} shadow-xs overflow-hidden antialiased group/bubble relative`}>
          <button 
            data-no-export="true"
            onClick={handleCopy}
            className={`absolute -right-8 top-1/2 -translate-y-1/2 p-1.5 ${copyBtnBg} border rounded-lg opacity-0 group-hover/bubble:opacity-100 transition-all shadow-md active:scale-90`}
            title="Copiar texto"
          >
            {copied ? <Check size={12} className="text-[#00a884]" /> : <Copy size={12} />}
          </button>
          <div className="px-3.5 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className={`${
                  isWeb ? 'bg-red-100/60' : 
                  isWhatsapp ? 'bg-[rgba(255,255,255,0.1)]' : 
                  isMessenger ? 'bg-blue-100' :
                  'bg-[#262626] border border-neutral-700'
                } p-1.5 rounded-full flex items-center justify-center`}>
                  <Calendar size={14} className={
                    isWeb ? 'text-[#DA291C]' : 
                    isMessenger ? 'text-[#0084FF]' : 
                    isInstagram ? 'text-[#3797f0]' :
                    'text-[#e9edef]'
                  } />
                </div>
                <span className={`text-[13.5px] font-bold ${flowTitleColor} tracking-tight leading-tight`}>
                  {step.title}
                </span>
              </div>
            </div>
          </div>
          <div
            onClick={() => onFlowClick?.(step.title || '', step.buttonText || 'Abrir Flow', step.pages || [])}
            className={`border-t ${
              isWeb ? 'border-red-100/40 hover:bg-red-50/40' : 
              isWhatsapp ? 'border-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.05)]' :
              isMessenger ? 'border-neutral-200 hover:bg-neutral-100' :
              'border-neutral-800 hover:bg-neutral-800'
            } px-3.5 py-2.5 flex justify-center items-center cursor-pointer transition-all`}
          >
            <span className={`text-[13.5px] font-bold ${flowBtnText} tracking-tight antialiased`}>
              {step.buttonText}
            </span>
          </div>
          <div className={`flex justify-end items-center px-3.5 py-1.5 ${
            isWeb || isMessenger ? 'opacity-35 text-gray-500' : 'opacity-30 text-white/70'
          } -mt-1`}>
            <span className="text-[9px] font-bold tracking-tighter">{time}</span>
          </div>
        </div>
      </motion.div>
    );
  }

  if (step.type === 'survey') {
    let surveyBg = '';
    let surveyTitleColor = '';
    let surveyBtnColor = '';
    let dividerColor = '';
    let roundedClass = '';
    let copyBtnBg = '';

    if (isWeb) {
      surveyBg = 'bg-[#fcedec] border border-[#fbebeb]';
      surveyTitleColor = 'text-[#212121]';
      surveyBtnColor = 'text-[#DA291C]';
      dividerColor = 'border-red-100/60';
      roundedClass = 'rounded-[18px] rounded-tl-[4px]';
      copyBtnBg = 'bg-white border-gray-200 text-gray-500 hover:text-black hover:bg-gray-50';
    } else if (isWhatsapp) {
      surveyBg = 'bg-[#202c33] border border-[rgba(255,255,255,0.05)]';
      surveyTitleColor = 'text-[#e9edef]';
      surveyBtnColor = 'text-[#53bdeb]';
      dividerColor = 'border-white/[0.08]';
      roundedClass = 'rounded-xl rounded-tl-none';
      copyBtnBg = 'bg-[#202c33] border-white/10 text-[#8696a0] hover:text-white';
    } else if (isMessenger) {
      surveyBg = 'bg-[#f0f2f5] border border-gray-100';
      surveyTitleColor = 'text-[#050505]';
      surveyBtnColor = 'text-[#0084FF]';
      dividerColor = 'border-neutral-200';
      roundedClass = 'rounded-[20px] rounded-tl-[5px]';
      copyBtnBg = 'bg-white border-gray-200 text-gray-500 hover:text-black hover:bg-gray-50';
    } else { // Instagram
      surveyBg = 'bg-[#262626] border border-neutral-800/50';
      surveyTitleColor = 'text-white';
      surveyBtnColor = 'text-[#3797f0]';
      dividerColor = 'border-neutral-800';
      roundedClass = 'rounded-[22px] rounded-tl-[6px]';
      copyBtnBg = 'bg-[#262626] border-neutral-800 text-neutral-400 hover:text-white';
    }

    const starSymbol = step.buttonText?.includes('Califícame') ? '★' : '⭐';

    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="flex w-full items-start gap-2 justify-start"
      >
        {showAvatar && <ClaroAvatar chatMode={chatMode} />}
        
        <div className={`${surveyBg} ${surveyTitleColor} w-[82%] min-w-[200px] px-3.5 pt-2.5 pb-0 shadow-xs ${roundedClass} relative antialiased group/bubble`}>
          <button 
            data-no-export="true"
            onClick={handleCopy}
            className={`absolute -right-8 top-1/2 -translate-y-1/2 p-1.5 ${copyBtnBg} border rounded-lg opacity-0 group-hover/bubble:opacity-100 transition-all shadow-md active:scale-90`}
            title="Copiar texto"
          >
            {copied ? <Check size={12} className="text-[#00a884]" /> : <Copy size={12} />}
          </button>
          
          <div 
            className="text-[14px] leading-relaxed tracking-normal opacity-90 whitespace-pre-wrap break-words"
            dangerouslySetInnerHTML={{ __html: (step.title || '')
              .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
              .replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+)/g, (url) => {
                let cleanUrl = url;
                const malformedTagMatch = cleanUrl.match(/\/?>(.*)/);
                if (malformedTagMatch) {
                  cleanUrl = cleanUrl.substring(0, malformedTagMatch.index);
                }
                let match;
                while ((match = cleanUrl.match(/[.,;)"\]!¡?*+]+$/))) {
                  cleanUrl = cleanUrl.slice(0, -match[0].length);
                }
                const trailing = url.slice(cleanUrl.length);
                const href = cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`;
                return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="${surveyBtnColor} underline hover:brightness-95 transition-colors break-all">${cleanUrl}</a>${trailing}`;
              })
            }}
          />
          
          <div className={`flex justify-end items-center mt-1 space-x-1 ${
            isWeb || isMessenger ? 'opacity-35 text-gray-500' : 'opacity-45 text-white/70'
          } pb-2`}>
            <span className="text-[9px] font-bold tracking-tighter">{time}</span>
          </div>

          <div 
            onClick={() => onSurveyClick?.(step.title || 'Encuesta ClaroBot', step.buttonText || 'Evaluar ahora')}
            className={`border-t ${dividerColor} -mx-3.5 flex items-center justify-center py-2.5 cursor-pointer ${
              isWeb ? 'hover:bg-red-500/[0.04]' : 
              isWhatsapp ? 'hover:bg-white/5' : 
              isMessenger ? 'hover:bg-neutral-100' :
              'hover:bg-neutral-800'
            } transition-colors rounded-b-xl`}
          >
            <span className={`${surveyBtnColor} font-bold text-[14.5px] flex items-center justify-center gap-1.5`}>
              {step.buttonText?.includes('Califícame') ? (
                 <>
                   <ExternalLink size={17} className={isWeb ? 'text-[#DA291C]' : isWhatsapp ? 'text-[#53bdeb]' : isMessenger ? 'text-[#0084FF]' : 'text-[#3797f0]'} />
                   {step.buttonText}
                 </>
              ) : (
                <>{starSymbol} {step.buttonText || 'Evaluar ahora'}</>
              )}
            </span>
          </div>
        </div>
      </motion.div>
    );
  }

  return null;
};
