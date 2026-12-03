import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, MoreVertical, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SurveyConfig } from '../types';

interface SurveyOverlayProps {
  isOpen: boolean;
  surveyType?: 'tnps' | 'binary';
  surveyConfig: SurveyConfig;
  onClose: () => void;
  onFinish: (summaryText: string) => void;
}

export const SurveyOverlay: React.FC<SurveyOverlayProps> = ({
  isOpen,
  surveyType = 'tnps',
  surveyConfig,
  onClose,
  onFinish,
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(0); // 1 = forward, -1 = back
  const [isLoading, setIsLoading] = useState(true);

  // Form states
  const [npsScore, setNpsScore] = useState<number | null>(null);
  const [npsReason, setNpsReason] = useState('');
  const [csatScore, setCsatScore] = useState<number | null>(null);
  const [resolved, setResolved] = useState<string | null>(null); // 'Si' or 'No'
  const [cesScore, setCesScore] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCurrentPage(0);
      setDirection(0);
      setIsLoading(true);
      setNpsScore(null);
      setNpsReason('');
      setCsatScore(null);
      setResolved(null);
      setCesScore(null);
      
      const timer = setTimeout(() => setIsLoading(false), 800);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleNext = () => {
    if (surveyType === 'binary') {
      if (currentPage === 0) {
        if (!resolved) return;
        setDirection(1);
        setCurrentPage(1);
      } else {
        const summary = `Encuesta respondida:\n• ¿Logré ayudarte?: ${resolved}\n• Comentarios: ${npsReason || 'Sin comentarios'}`;
        onFinish(summary);
      }
    } else {
      if (currentPage === 0) {
        // Validate page 1: at least NPS selected
        if (npsScore === null) return;
        setDirection(1);
        setCurrentPage(1);
      } else if (currentPage === 1) {
        // Validate page 2: all required selected
        if (csatScore === null || !resolved || cesScore === null) return;
        setDirection(1);
        setCurrentPage(2);
      } else {
        // Finish summary string for the chat
        const summary = `Encuesta respondida:\n• Recomienda: ${npsScore}/10\n• Razón: ${npsReason || 'N/A'}\n• CSAT: ${csatScore}/5\n• Resuelto: ${resolved}\n• Facilidad: ${cesScore}/5`;
        onFinish(summary);
      }
    }
  };

  const handleBack = () => {
    if (currentPage > 0) {
      setDirection(-1);
      setCurrentPage((prev) => prev - 1);
    }
  };

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 300 : dir < 0 ? -300 : 0,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 300 : dir > 0 ? -300 : 0,
      opacity: 0,
    }),
  };

  const isPageValid = () => {
    if (surveyType === 'binary') {
      if (currentPage === 0) {
        return resolved !== null;
      }
      return true;
    } else {
      if (currentPage === 0) {
        return npsScore !== null;
      }
      if (currentPage === 1) {
        return csatScore !== null && resolved !== null && cesScore !== null;
      }
      return true; // thanks page is always valid
    }
  };

  // The Qualtrics look: desktop browser window over the app
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-[60] flex flex-col bg-[#f0f0f0]">
          {/* Fake Mobile Browser Toolbar */}
          <motion.div
            initial={{ y: -50 }}
            animate={{ y: 0 }}
            className="bg-white border-b border-gray-200 flex flex-col shrink-0 px-2 pt-2 pb-2 safe-top z-40 shadow-sm"
          >
            <div className="flex items-center justify-between mb-1 px-1">
              <button onClick={onClose} className="text-[#007AFF] text-[15px] font-medium">Hecho</button>
              <div className="flex-1 flex flex-col items-center">
                <span className="text-[12px] text-gray-800 font-medium tracking-tight">co1.qualtrics.com</span>
              </div>
              <button className="text-[#007AFF] p-1 opacity-50 cursor-default"><ExternalLink size={16} /></button>
            </div>
          </motion.div>

          <div className="flex-1 relative overflow-hidden bg-[#fafafa]">
            {/* Header: Claro Banner */}
            <div className="bg-[#DA291C] h-14 flex items-center justify-center shrink-0 w-full z-30 shadow flex-none relative">
              <svg width="75" height="22" viewBox="0 0 1050 300" fill="none" xmlns="http://www.w3.org/2000/svg" className="relative z-10">
                <path d="M228.6,197c-17,19.3-41.5,30.3-69.1,30.3c-50.9,0-89-36.5-89-92.4c0-55.9,37.7-92.4,89-92.4c26.7,0,51.3,10.2,67.8,28.8l30.5-33.5C235.4,18.7,196.3,4.6,159.5,4.6C68.6,4.6,7.7,59.3,7.7,142c0,82.7,60.6,137,137.9,137c37.7,0,74.6-14.8,100.1-41.6L228.6,197z" fill="white"/>
                <path d="M258.7,11h47.5v267.6h-47.5V11z" fill="white"/>
                <path d="M439.7,285.3c-40.7,0-68.7-25-68.7-64.1c0-42.4,32.2-61.9,78.5-61.9c16.5,0,31.4,3,44.1,8.1v-10.6c0-24.2-15.7-38.2-44.5-38.2c-20.4,0-39,7.2-51.8,18.2l-22.1-35.2c20-17,48.4-26.3,78.1-26.3c57.7,0,88.2,29.3,88.2,82.7v120.9h-45.4v-22.5h-1.7C482.5,275.6,463.4,285.3,439.7,285.3z M451.1,247.6c22.9,0,39-11.9,44.1-29.3v-23.8c-10.2-4.2-22.9-6.4-37.3-6.4c-24.2,0-39,8.9-39,28C418.9,234.5,432,247.6,451.1,247.6z" fill="white"/>
                <path d="M579.3,81.1h45.4v30.5h1.7c10.2-21.2,31.4-36.1,57.3-36.1c5.5,0,10.2,0.8,14.8,2.1v45c-5.9-1.7-12.3-2.5-19.1-2.5c-30.5,0-52.6,20.4-52.6,53.4v105.2h-47.5V81.1z" fill="white"/>
                <path d="M793,285.3c-57.3,0-96.7-40.3-96.7-102.2c0-61.9,39.4-102.6,96.7-102.6c57.3,0,96.7,40.7,96.7,102.6C889.7,245,850.3,285.3,793,285.3z M793,123.1c-29.7,0-48.8,24.2-48.8,60.2c0,35.6,19.1,59.8,48.8,59.8c29.7,0,48.8-24.2,48.8-59.8C841.8,147.2,822.7,123.1,793,123.1z" fill="white"/>
                <rect x="856.5" y="6" width="34" height="97.5" fill="white"/>
                <polygon points="908.6,93.4 956.8,45.2 980.8,69.2 932.6,117.4" fill="white"/>
                <rect x="944" y="141.6" width="97.5" height="34" fill="white"/>
              </svg>
            </div>

            <AnimatePresence initial={false} custom={direction}>
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-14 bottom-0 inset-x-0 flex flex-col items-center justify-center gap-3 bg-[#fafafa]"
                >
                  <div className="w-8 h-8 border-2 border-gray-200 border-t-[#DA291C] rounded-full animate-spin" />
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
                    x: { type: 'spring', stiffness: 280, damping: 28 },
                    opacity: { duration: 0.15 },
                  }}
                  className="absolute top-14 bottom-0 inset-x-0 overflow-y-auto w-full no-scrollbar px-2 sm:px-3 bg-[#fafafa]"
                >
                  <div className="w-full max-w-[600px] mx-auto pb-8 flex flex-col min-h-full">
                    {/* Content specific to Page */}
                    {surveyType === 'binary' && currentPage === 0 && (
                      <div className="space-y-4 flex-1">
                        {/* Q1 */}
                        <div className="bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                          <p className="text-gray-800 text-[14.5px] leading-relaxed">
                            {surveyConfig.questions[0]?.question || '¿Logré ayudarte a resolver lo que necesitabas? 🤖'}
                          </p>
                          <div className="space-y-3">
                            {['Si', 'No'].map((opt) => (
                              <div key={opt} onClick={() => setResolved(opt)} className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${resolved === opt ? 'border-[#DA291C] bg-[#DA291C]' : 'border-gray-300 bg-white group-hover:border-[#DA291C]'}`}>
                                  {resolved === opt && <div className="w-2 h-2 rounded-full bg-white" />}
                                </div>
                                <span className="text-gray-700 text-sm">{opt}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Q2 */}
                        <div className="bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                          <p className="text-gray-800 text-[14.5px] leading-relaxed">
                            {surveyConfig.questions[1]?.question || 'Según tu evaluación anterior, te invito a dejarme un comentario sobre tu experiencia con ClaroBot.'}
                          </p>
                          <textarea
                            rows={4}
                            value={npsReason}
                            onChange={(e) => setNpsReason(e.target.value)}
                            className="w-full border border-gray-300 rounded p-3 text-sm text-gray-800 focus:outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C] transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {surveyType === 'tnps' && currentPage === 0 && (
                      <div className="space-y-4 flex-1">
                        {/* Q1 NPS */}
                        <div className="bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                          <p className="text-gray-800 text-[14.5px] leading-relaxed">
                            {surveyConfig.questions[0]?.question || '¿Qué tan probable es que recomiendes nuestro asistente virtual ClaroBot a un familiar o amigo?'}
                          </p>
                          <div className="flex flex-col gap-2 pt-2">
                            <div className="flex justify-between text-xs text-gray-500 font-medium">
                              <span>0 - {surveyConfig.questions[0]?.minLabel || 'Nada probable'}</span>
                              <span>10 - {surveyConfig.questions[0]?.maxLabel || 'Muy probable'}</span>
                            </div>
                            <div className="flex flex-nowrap gap-0.5 pt-2 justify-between w-full">
                              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                                <button
                                  key={score}
                                  onClick={() => setNpsScore(score)}
                                  className={`flex-1 min-w-0 max-w-[32px] h-9 border flex items-center justify-center text-[11px] font-medium transition-all focus:outline-none ${
                                    npsScore === score
                                      ? 'bg-gray-800 text-white border-gray-800 shadow-md transform scale-105'
                                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                  }`}
                                >
                                  {score}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Q2 */}
                        <div className="bg-white p-4 shadow-sm border border-gray-100 space-y-3">
                          <p className="text-gray-800 text-[14.5px] leading-relaxed">
                            {surveyConfig.questions[1]?.question || '¿Cuál es la razón de tu respuesta?'}
                          </p>
                          <textarea
                            rows={3}
                            value={npsReason}
                            onChange={(e) => setNpsReason(e.target.value)}
                            className="w-full border border-gray-300 rounded p-3 text-sm text-gray-800 focus:outline-none focus:border-[#DA291C] focus:ring-1 focus:ring-[#DA291C] transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {surveyType === 'tnps' && currentPage === 1 && (
                      <div className="space-y-3 flex-1">
                        {/* Q3 CSAT */}
                        <div className="bg-white p-3.5 shadow-sm border border-gray-100 space-y-2">
                          <p className="text-gray-800 text-[13px] leading-snug">
                            {surveyConfig.questions[2]?.question || '¿Cómo calificas tu experiencia con la atención y opciones brindadas por nuestro asistente virtual ClaroBot?'}
                          </p>
                          <div className="flex flex-col gap-1.5 pt-1">
                            <div className="flex justify-between text-[11px] text-gray-500 font-medium">
                              <span>1 - {surveyConfig.questions[2]?.minLabel || 'Nada satisfecho'}</span>
                              <span>5 - {surveyConfig.questions[2]?.maxLabel || 'Muy satisfecho'}</span>
                            </div>
                            <div className="flex flex-nowrap gap-1 pt-1 justify-between w-full">
                              {[1, 2, 3, 4, 5].map((score) => (
                                <button
                                  key={score}
                                  onClick={() => setCsatScore(score)}
                                  className={`flex-1 min-w-0 h-8 border flex items-center justify-center text-[12px] font-medium transition-all focus:outline-none ${
                                    csatScore === score
                                      ? 'bg-gray-800 text-white border-gray-800 shadow-md transform scale-105'
                                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                  }`}
                                >
                                  {score}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Q4 Resolve */}
                        <div className="bg-white p-3.5 shadow-sm border border-gray-100 space-y-2">
                          <p className="text-gray-800 text-[13px] leading-snug">
                            {surveyConfig.questions[3]?.question || '¿Pudiste resolver tu requerimiento / consulta a través de ClaroBot?'}
                          </p>
                          <div className="space-y-2">
                            {['Si', 'No'].map((opt) => (
                              <div key={opt} onClick={() => setResolved(opt)} className="flex items-center gap-2.5 cursor-pointer group">
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${resolved === opt ? 'border-[#DA291C] bg-[#DA291C]' : 'border-gray-300 bg-white group-hover:border-[#DA291C]'}`}>
                                  {resolved === opt && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                </div>
                                <span className="text-gray-700 text-[13px]">{opt}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Q5 CES */}
                        <div className="bg-white p-3.5 shadow-sm border border-gray-100 space-y-2">
                          <p className="text-gray-800 text-[13px] leading-snug">
                            {surveyConfig.questions[4]?.question || '¿Cómo calificar la facilidad para realizar tu gestión en ClaroBot?'}
                          </p>
                          <div className="flex flex-col gap-1.5 pt-1">
                            <div className="flex justify-between text-[11px] text-gray-500 font-medium">
                              <span>1 - {surveyConfig.questions[4]?.minLabel || 'Muy difícil'}</span>
                              <span>5 - {surveyConfig.questions[4]?.maxLabel || 'Muy fácil'}</span>
                            </div>
                            <div className="flex flex-nowrap gap-1 pt-1 justify-between w-full">
                              {[1, 2, 3, 4, 5].map((score) => (
                                <button
                                  key={score}
                                  onClick={() => setCesScore(score)}
                                  className={`flex-1 min-w-0 h-8 border flex items-center justify-center text-[12px] font-medium transition-all focus:outline-none ${
                                    cesScore === score
                                      ? 'bg-gray-800 text-white border-gray-800 shadow-md transform scale-105'
                                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                  }`}
                                >
                                  {score}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Thank You Page */}
                    {((surveyType === 'binary' && currentPage === 1) || (surveyType === 'tnps' && currentPage === 2)) && (
                      <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
                        <h4 className="text-gray-800 font-medium text-xl max-w-[280px]">
                          {surveyConfig.thankYouMessage || 'Agradecemos tu respuesta'}
                        </h4>
                        <p className="text-gray-500 text-sm mt-3 max-w-[240px]">
                          {surveyConfig.thankYouSubtitle || 'Nos ayuda a mejorar nuestro servicio.'}
                        </p>
                      </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-200">
                      {/* Back button, hidden on first page and thank you page */}
                      {currentPage > 0 && !((surveyType === 'binary' && currentPage === 1) || (surveyType === 'tnps' && currentPage === 2)) ? (
                        <button
                          onClick={handleBack}
                          className="w-10 h-10 bg-white text-gray-500 rounded flex items-center justify-center border border-gray-300 shadow-sm hover:bg-gray-50 transition-colors"
                        >
                          <ChevronLeft size={20} />
                        </button>
                      ) : <div className="w-10" />}

                      <button
                        onClick={handleNext}
                        disabled={!isPageValid()}
                        className={`px-5 h-9 flex items-center justify-center text-[11px] font-bold uppercase transition-all shadow-sm ${
                          isPageValid()
                            ? 'bg-[#DA291C] text-white hover:bg-[#b01e12] cursor-pointer rounded'
                            : 'bg-gray-200 text-gray-400 cursor-default rounded'
                        }`}
                      >
                        {surveyType === 'binary'
                          ? (currentPage < 1 ? 'Siguiente' : 'Cerrar ventana')
                          : (currentPage < 2 ? 'Siguiente' : 'Cerrar ventana')}
                      </button>
                    </div>

                    <div className="mt-6 mb-2 flex flex-col items-center justify-center gap-1 opacity-60">
                      <p className="text-[11px] text-gray-500 font-medium uppercase tracking-widest">Powered By</p>
                      <p className="text-xl font-black text-gray-400 tracking-tight flex items-center gap-1">
                        <span className="w-3.5 h-3.5 bg-gray-400 rounded-full inline-block mr-1" />
                        qualtrics
                      </p>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

