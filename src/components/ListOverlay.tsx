import React from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ListOverlayProps {
  isOpen: boolean;
  title: string;
  options: string[];
  onClose: () => void;
  onSelect: (option: string) => void;
}

export const ListOverlay: React.FC<ListOverlayProps> = ({
  isOpen,
  title,
  options,
  onClose,
  onSelect,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[rgba(0,0,0,0.4)]"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="bg-[#1c1c21] rounded-t-[20px] shadow-2xl z-10 w-full overflow-hidden flex flex-col max-h-[95%]"
          >
            <div className="px-5 py-4 flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] shrink-0">
              <h3 className="text-white font-bold text-base tracking-tight antialiased">{title}</h3>
              <button onClick={onClose} className="text-[#8696a0] p-1">
                <X size={24} />
              </button>
            </div>
            <div className="py-1 no-scrollbar overflow-y-auto overflow-x-hidden scrollable-content">
              {options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => onSelect(opt)}
                  className="w-full text-left px-5 py-4 text-white text-[15px] border-b border-[rgba(255,255,255,0.05)] active:bg-[rgba(255,255,255,0.1)] transition-colors flex items-center justify-between group outline-none antialiased"
                >
                  <span className="group-active:text-[#DA291C] transition-colors">{opt}</span>
                  <div className="w-5 h-5 rounded-full border border-[#8696a0] group-active:border-[#DA291C] group-active:bg-[rgba(218,41,28,0.2)] transition-all flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#DA291C] opacity-0 group-active:opacity-100 transition-opacity"></div>
                  </div>
                </button>
              ))}
            </div>
            <div className="px-5 py-4 bg-[#0d0d0f] text-center border-t border-[rgba(255,255,255,0.05)] shrink-0">
              <span className="text-[12px] text-[#8696a0] font-medium antialiased">
                Toca para seleccionar un elemento
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
