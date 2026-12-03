import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Layers,
  Send,
  FileSpreadsheet,
  ClipboardCopy,
  Check,
  Sparkles,
  DownloadCloud,
  StickyNote,
  Settings2,
  Image as ImageIcon,
  Upload,
  X,
  Code2,
} from 'lucide-react';
import { FlowBlock, FlowBlockType, FlowScreen, VisualFlowConfig } from '../types';
import {
  BLOCK_TYPE_CATALOG,
  FLOW_TEMPLATES,
  createBlock,
  createEmptyScreen,
  createId,
  getBlockMeta,
} from '../services/flowBuilderService';

interface FlowBuilderProps {
  config: VisualFlowConfig;
  activeScreenIndex: number;
  onChange: (next: VisualFlowConfig) => void;
  onSelectScreen: (index: number) => void;
  onInsertToChat: () => void;
  onImportFromChat: () => void;
  hasFlowInChat: boolean;
  onExportSpecPPTX: () => void;
  onCopySpecText: () => void;
  onExportFlowTxt: () => void;
  isExporting: boolean;
  isSpecCopied: boolean;
}

const CATEGORY_LABELS: Record<'texto' | 'campos' | 'seleccion' | 'especiales', string> = {
  texto: 'Textos',
  campos: 'Campos',
  seleccion: 'Selección',
  especiales: 'Especiales',
};

export const FlowBuilder: React.FC<FlowBuilderProps> = ({
  config,
  activeScreenIndex,
  onChange,
  onSelectScreen,
  onInsertToChat,
  onImportFromChat,
  hasFlowInChat,
  onExportSpecPPTX,
  onCopySpecText,
  onExportFlowTxt,
  isExporting,
  isSpecCopied,
}) => {
  const [paletteCategory, setPaletteCategory] = useState<'texto' | 'campos' | 'seleccion' | 'especiales'>('campos');
  const [showSettings, setShowSettings] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  const safeIndex = Math.min(Math.max(0, activeScreenIndex), Math.max(0, config.screens.length - 1));
  const currentScreen = config.screens[safeIndex];

  const updateScreen = (updater: (scr: FlowScreen) => FlowScreen) => {
    const nextScreens = config.screens.map((s, idx) => (idx === safeIndex ? updater(s) : s));
    onChange({ ...config, screens: nextScreens });
  };

  const addScreen = () => {
    const newScreen = createEmptyScreen(config.screens.length);
    const nextScreens = [...config.screens, newScreen];
    onChange({ ...config, screens: nextScreens });
    onSelectScreen(nextScreens.length - 1);
  };

  const duplicateScreen = () => {
    if (!currentScreen) return;
    const cloned: FlowScreen = {
      ...currentScreen,
      id: createId('scr'),
      name: `${currentScreen.name} (Copia)`,
      blocks: currentScreen.blocks.map(b => ({
        ...b,
        id: createId('blk'),
        options: b.options ? [...b.options] : undefined,
      })),
    };
    const nextScreens = [
      ...config.screens.slice(0, safeIndex + 1),
      cloned,
      ...config.screens.slice(safeIndex + 1),
    ];
    onChange({ ...config, screens: nextScreens });
    onSelectScreen(safeIndex + 1);
  };

  const deleteScreen = () => {
    if (config.screens.length <= 1) return;
    const nextScreens = config.screens.filter((_, idx) => idx !== safeIndex);
    onChange({ ...config, screens: nextScreens });
    onSelectScreen(Math.max(0, safeIndex - 1));
  };

  const addBlock = (type: FlowBlockType) => {
    const block = createBlock(type);
    updateScreen(scr => ({ ...scr, blocks: [...scr.blocks, block] }));
  };

  const updateBlock = (blockId: string, patch: Partial<FlowBlock>) => {
    updateScreen(scr => ({
      ...scr,
      blocks: scr.blocks.map(b => (b.id === blockId ? { ...b, ...patch } : b)),
    }));
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    updateScreen(scr => {
      const target = idx + dir;
      if (target < 0 || target >= scr.blocks.length) return scr;
      const next = [...scr.blocks];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...scr, blocks: next };
    });
  };

  const duplicateBlock = (idx: number) => {
    updateScreen(scr => {
      const orig = scr.blocks[idx];
      const copy: FlowBlock = {
        ...orig,
        id: createId('blk'),
        options: orig.options ? [...orig.options] : undefined,
      };
      const next = [...scr.blocks.slice(0, idx + 1), copy, ...scr.blocks.slice(idx + 1)];
      return { ...scr, blocks: next };
    });
  };

  const removeBlock = (blockId: string) => {
    updateScreen(scr => ({
      ...scr,
      blocks: scr.blocks.filter(b => b.id !== blockId),
    }));
  };

  const applyTemplate = (tplConfig: VisualFlowConfig) => {
    // Deep clone with fresh IDs
    const cloned: VisualFlowConfig = {
      ...tplConfig,
      screens: tplConfig.screens.map(s => ({
        ...s,
        id: createId('scr'),
        blocks: s.blocks.map(b => ({
          ...b,
          id: createId('blk'),
          options: b.options ? [...b.options] : undefined,
        })),
      })),
    };
    onChange(cloned);
    onSelectScreen(0);
    setShowTemplates(false);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-white/5 flex flex-wrap justify-between items-center gap-2 bg-white/[0.02] shrink-0">
        <div className="flex items-center gap-2">
          <Layers size={15} className="text-[#DA291C]" />
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#e9edef]">
            Constructor Visual de Flow
          </h2>
          <span className="text-[9px] bg-emerald-500/15 text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase">
            En vivo
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowTemplates(v => !v)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer border ${
              showTemplates
                ? 'bg-[#DA291C] text-white border-[#DA291C]'
                : 'bg-white/5 hover:bg-white/10 text-[#e9edef] border-white/10'
            }`}
          >
            <Sparkles size={11} />
            Plantillas
          </button>

          {hasFlowInChat && (
            <button
              type="button"
              onClick={onImportFromChat}
              title="Cargar el Flow que ya tienes escrito en el editor de Chat"
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-[#53bdeb] border border-white/10 transition-all flex items-center gap-1 cursor-pointer"
            >
              <DownloadCloud size={11} />
              Importar del Chat
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowSettings(v => !v)}
            title="Configuración general y notas para Desarrollo"
            className={`p-1.5 rounded-lg transition-all cursor-pointer border ${
              showSettings
                ? 'bg-[#DA291C]/20 text-[#DA291C] border-[#DA291C]/40'
                : 'bg-white/5 hover:bg-white/10 text-[#8696a0] hover:text-white border-white/10'
            }`}
          >
            <Settings2 size={13} />
          </button>
        </div>
      </div>

      {/* Templates Drawer */}
      {showTemplates && (
        <div className="p-3 bg-[#15151a] border-b border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
          {FLOW_TEMPLATES.map(tpl => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl.config)}
              className="text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-[#DA291C]/15 border border-white/5 hover:border-[#DA291C]/40 transition-all cursor-pointer group"
            >
              <div className="text-[11px] font-bold text-white group-hover:text-[#ff7a70]">{tpl.name}</div>
              <div className="text-[10px] text-[#8696a0] mt-0.5 leading-snug">{tpl.description}</div>
            </button>
          ))}
        </div>
      )}

      {/* General Settings Drawer */}
      {showSettings && (
        <div className="p-3 bg-[#15151a] border-b border-white/10 space-y-2.5 shrink-0 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[9px] font-bold text-[#8696a0] uppercase">Título de la ventana</label>
              <input
                type="text"
                value={config.title}
                onChange={e => onChange({ ...config, title: e.target.value })}
                className="w-full mt-1 bg-[#1c1c21] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs"
              />
            </div>
            <div>
              <label className="text-[9px] font-bold text-[#8696a0] uppercase">Botón en el Chat</label>
              <input
                type="text"
                value={config.triggerButtonText}
                onChange={e => onChange({ ...config, triggerButtonText: e.target.value })}
                className="w-full mt-1 bg-[#1c1c21] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[9px] font-bold text-[#8696a0] uppercase">Tipo de Solicitud (para Dev)</label>
              <div className="flex gap-1 mt-1">
                <button
                  type="button"
                  onClick={() => onChange({ ...config, changeType: 'nuevo' })}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer border ${
                    config.changeType === 'nuevo'
                      ? 'bg-[#DA291C] text-white border-[#DA291C]'
                      : 'bg-[#1c1c21] text-[#8696a0] border-white/10'
                  }`}
                >
                  Crear de 0
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...config, changeType: 'modificacion' })}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer border ${
                    config.changeType === 'modificacion'
                      ? 'bg-amber-500 text-black border-amber-500'
                      : 'bg-[#1c1c21] text-[#8696a0] border-white/10'
                  }`}
                >
                  Modificación
                </button>
              </div>
            </div>
            <div>
              <label className="text-[9px] font-bold text-[#8696a0] uppercase">Footer del Flow</label>
              <input
                type="text"
                value={config.footerText}
                onChange={e => onChange({ ...config, footerText: e.target.value })}
                className="w-full mt-1 bg-[#1c1c21] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs"
              />
            </div>
          </div>
          <div>
            <label className="text-[9px] font-bold text-[#8696a0] uppercase">Notas generales para Desarrollo (se incluyen en PPTX y Spec)</label>
            <textarea
              rows={2}
              value={config.generalNotes || ''}
              onChange={e => onChange({ ...config, generalNotes: e.target.value })}
              placeholder="Ej: Este Flow reemplaza el flujo actual de consulta de saldo..."
              className="w-full mt-1 bg-[#1c1c21] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs resize-none"
            />
          </div>
        </div>
      )}

      {/* Screens Tabs Bar */}
      <div className="px-3 py-2 bg-[#16161b] border-b border-white/5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
        {config.screens.map((scr, idx) => (
          <button
            key={scr.id}
            type="button"
            onClick={() => onSelectScreen(idx)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              idx === safeIndex
                ? 'bg-[#DA291C] text-white shadow-sm'
                : 'bg-white/5 text-[#8696a0] hover:text-white hover:bg-white/10'
            }`}
          >
            <span className="opacity-70 text-[9px]">P{idx + 1}</span>
            <span className="max-w-[100px] truncate">{scr.name}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={addScreen}
          className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20 transition-all flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Plus size={12} />
          Pantalla
        </button>

        <div className="flex-1" />

        <button
          type="button"
          onClick={duplicateScreen}
          title="Duplicar pantalla actual"
          className="p-1.5 rounded-lg text-[#8696a0] hover:text-white hover:bg-white/10 transition-all cursor-pointer shrink-0"
        >
          <Copy size={13} />
        </button>
        <button
          type="button"
          onClick={deleteScreen}
          disabled={config.screens.length <= 1}
          title="Eliminar pantalla actual"
          className="p-1.5 rounded-lg text-[#8696a0] hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer disabled:opacity-25 shrink-0"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Main Scrollable Screen Editor */}
      {currentScreen && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 no-scrollbar">
          {/* Quick Title + Screen Name + Footer Button */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white/[0.02] p-2.5 rounded-xl border border-white/5">
            <div>
              <label className="text-[9px] font-bold text-[#8696a0] uppercase">Título del Flow</label>
              <input
                type="text"
                value={config.title}
                onChange={e => onChange({ ...config, title: e.target.value })}
                className="w-full mt-0.5 bg-[#131317] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs"
              />
            </div>
            <div>
              <label className="text-[9px] font-bold text-[#8696a0] uppercase">Nombre Pantalla {safeIndex + 1}</label>
              <input
                type="text"
                value={currentScreen.name}
                onChange={e => updateScreen(s => ({ ...s, name: e.target.value }))}
                className="w-full mt-0.5 bg-[#131317] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs"
              />
            </div>
            <div>
              <div className="flex items-center justify-between gap-1">
                <label className="text-[9px] font-bold text-[#8696a0] uppercase">Footer (Opcional)</label>
                <label className="flex items-center gap-1 text-[9px] font-bold text-[#d1d7db] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={currentScreen.showFooter !== false}
                    onChange={e =>
                      updateScreen(s => ({
                        ...s,
                        showFooter: e.target.checked,
                        buttonText: e.target.checked && !s.buttonText?.trim() ? 'Continuar' : s.buttonText,
                      }))
                    }
                    className="accent-[#DA291C] w-3 h-3 cursor-pointer"
                  />
                  Mostrar
                </label>
              </div>
              <input
                type="text"
                disabled={currentScreen.showFooter === false}
                value={currentScreen.showFooter === false ? '' : currentScreen.buttonText}
                onChange={e => updateScreen(s => ({ ...s, buttonText: e.target.value }))}
                placeholder={currentScreen.showFooter === false ? 'Sin Footer en esta pantalla' : 'Siguiente / Enviar'}
                className="w-full mt-0.5 bg-[#131317] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs disabled:opacity-40 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Add Block Palette */}
          <div className="bg-[#15151a] p-2.5 rounded-xl border border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8696a0]">
                + Agregar componente
              </span>
              <div className="flex gap-1">
                {(['texto', 'campos', 'seleccion', 'especiales'] as const).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPaletteCategory(cat)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                      paletteCategory === cat
                        ? 'bg-[#DA291C] text-white'
                        : 'bg-white/5 text-[#8696a0] hover:text-white'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BLOCK_TYPE_CATALOG.filter(b => b.category === paletteCategory).map(item => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => addBlock(item.type)}
                  title={item.hint}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-[#DA291C]/20 hover:text-white text-[#d1d7db] border border-white/10 hover:border-[#DA291C]/40 text-[11px] font-semibold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <Plus size={11} className="text-[#DA291C]" />
                  {item.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Blocks List */}
          <div className="space-y-2">
            {currentScreen.blocks.length === 0 && (
              <div className="text-center py-6 bg-white/[0.02] rounded-xl border border-dashed border-white/10 text-xs text-[#8696a0]">
                Esta pantalla está vacía. Usa los botones de arriba para agregar bloques.
              </div>
            )}

            {currentScreen.blocks.map((block, bIdx) => {
              const meta = getBlockMeta(block.type);
              const hasOptions = block.type === 'select' || block.type === 'radio' || block.type === 'multicheck';
              const isCard = block.type === 'card';
              const isMultiline = block.type === 'texto' || block.type === 'error' || block.type === 'caption';

              return (
                <div
                  key={block.id}
                  className="bg-white/[0.03] border border-white/8 hover:border-white/15 rounded-xl p-2.5 space-y-2 transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[9.5px] font-black tracking-wide px-2 py-0.5 rounded-md bg-[#DA291C]/15 text-[#ff7a70] font-mono">
                        {meta.metaComponent}
                      </span>
                      <span className="text-[10px] text-[#8696a0] hidden sm:inline">{meta.label}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveBlock(bIdx, -1)}
                        disabled={bIdx === 0}
                        title="Subir"
                        className="p-1 text-[#8696a0] hover:text-white disabled:opacity-25 cursor-pointer"
                      >
                        <ChevronUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(bIdx, 1)}
                        disabled={bIdx === currentScreen.blocks.length - 1}
                        title="Bajar"
                        className="p-1 text-[#8696a0] hover:text-white disabled:opacity-25 cursor-pointer"
                      >
                        <ChevronDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateBlock(bIdx)}
                        title="Duplicar bloque"
                        className="p-1 text-[#8696a0] hover:text-white cursor-pointer"
                      >
                        <Copy size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBlock(block.id)}
                        title="Eliminar bloque"
                        className="p-1 text-[#8696a0] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Main Value Editor */}
                  {block.type !== 'radio' && (
                    isMultiline ? (
                      <textarea
                        rows={2}
                        value={block.label}
                        onChange={e => updateBlock(block.id, { label: e.target.value })}
                        placeholder={meta.hint}
                        className="w-full bg-[#131317] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs resize-none leading-snug"
                      />
                    ) : (
                      <input
                        type="text"
                        value={block.label}
                        onChange={e => updateBlock(block.id, { label: e.target.value })}
                        placeholder={
                          block.type === 'textoLogo'
                            ? 'Texto sobre/debajo del banner (opcional si tu imagen ya trae texto)'
                            : block.type === 'imagen' || block.type === 'imagenHorizontal'
                            ? 'URL de imagen (o súbela abajo)'
                            : meta.hint
                        }
                        className="w-full bg-[#131317] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs"
                      />
                    )
                  )}

                  {/* Custom Image Uploader for Banner (textoLogo) & Image blocks */}
                  {(block.type === 'textoLogo' || block.type === 'imagen' || block.type === 'imagenHorizontal') && (
                    <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                      <label className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10.5px] font-bold text-[#e9edef] flex items-center gap-1.5 cursor-pointer transition-all">
                        <Upload size={11} className="text-[#53bdeb]" />
                        {block.type === 'textoLogo'
                          ? (block.imageUrl ? 'Cambiar imagen del banner' : 'Subir imagen personalizada')
                          : (block.label ? 'Cambiar imagen' : 'Subir imagen')}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = ev => {
                              const dataUrl = String(ev.target?.result || '');
                              if (block.type === 'textoLogo') {
                                updateBlock(block.id, { imageUrl: dataUrl });
                              } else {
                                updateBlock(block.id, { label: dataUrl });
                              }
                            };
                            reader.readAsDataURL(file);
                            e.target.value = '';
                          }}
                        />
                      </label>

                      {block.type === 'textoLogo' && (
                        <>
                          <input
                            type="text"
                            value={block.imageUrl?.startsWith('data:') ? '' : (block.imageUrl || '')}
                            onChange={e => updateBlock(block.id, { imageUrl: e.target.value })}
                            placeholder="o pega URL de imagen..."
                            className="flex-1 min-w-[130px] bg-[#131317] text-[#d1d7db] px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-[10.5px]"
                          />
                          {block.imageUrl && (
                            <div className="flex items-center gap-1.5">
                              <img
                                src={block.imageUrl}
                                alt="Banner preview"
                                className="h-7 w-12 object-cover rounded border border-white/15"
                              />
                              <button
                                type="button"
                                onClick={() => updateBlock(block.id, { imageUrl: '' })}
                                title="Quitar imagen y volver al banner por defecto"
                                className="p-1 rounded-md bg-red-500/15 hover:bg-red-500/30 text-red-400 cursor-pointer"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      {(block.type === 'imagen' || block.type === 'imagenHorizontal') && block.label && (
                        <div className="flex items-center gap-1.5">
                          <ImageIcon size={12} className="text-emerald-400" />
                          <span className="text-[10px] text-emerald-400 font-semibold">Imagen cargada</span>
                          <button
                            type="button"
                            onClick={() => updateBlock(block.id, { label: '' })}
                            title="Quitar imagen"
                            className="p-1 rounded-md bg-red-500/15 hover:bg-red-500/30 text-red-400 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Options Editor for Select / Radio / MultiCheck */}
                  {hasOptions && (
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-[#8696a0] uppercase">
                        Opciones (una por línea o separadas por |)
                      </label>
                      <textarea
                        rows={2}
                        value={(block.options || []).join('\n')}
                        onChange={e => {
                          const raw = e.target.value;
                          const parsed = raw.includes('|')
                            ? raw.split('|').map(s => s.trim())
                            : raw.split('\n');
                          updateBlock(block.id, { options: parsed });
                        }}
                        placeholder="Opción 1&#10;Opción 2&#10;Opción 3"
                        className="w-full bg-[#131317] text-[#e9edef] px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs font-mono leading-snug"
                      />
                    </div>
                  )}

                  {/* Card Extra Fields */}
                  {isCard && (
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={block.subtitle || ''}
                        onChange={e => updateBlock(block.id, { subtitle: e.target.value })}
                        placeholder="Descripción / beneficios"
                        className="col-span-2 bg-[#131317] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs"
                      />
                      <input
                        type="text"
                        value={block.price || ''}
                        onChange={e => updateBlock(block.id, { price: e.target.value })}
                        placeholder="Precio (ej. L. 120)"
                        className="bg-[#131317] text-emerald-400 font-bold px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-[#DA291C] outline-none text-xs"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Screen Dev Notes */}
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-2.5 space-y-1">
            <label className="text-[10px] font-bold text-amber-400 flex items-center gap-1.5">
              <StickyNote size={12} />
              Notas / Cambios para Desarrollo (Pantalla {safeIndex + 1})
            </label>
            <textarea
              rows={2}
              value={currentScreen.devNotes || ''}
              onChange={e => updateScreen(s => ({ ...s, devNotes: e.target.value }))}
              placeholder="Ej: Validar que el número tenga 8 dígitos. Si falla, mostrar error rojo..."
              className="w-full bg-[#131317] text-white px-2.5 py-1.5 rounded-lg border border-white/10 focus:border-amber-500 outline-none text-xs resize-none"
            />
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="p-3 bg-[#15151a] border-t border-white/10 flex flex-wrap gap-2 shrink-0">
        <button
          type="button"
          onClick={onExportSpecPPTX}
          disabled={isExporting}
          className="flex-1 min-w-[160px] bg-[#DA291C] hover:bg-[#b81d13] disabled:opacity-50 text-white font-bold py-2 px-3 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-1.5 text-xs cursor-pointer shadow-md"
        >
          <FileSpreadsheet size={14} />
          {isExporting ? 'Generando PPTX...' : `PPTX para Dev (${config.screens.length} pant.)`}
        </button>

        <button
          type="button"
          onClick={onExportFlowTxt}
          className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-[#e9edef] font-bold rounded-xl transition-all flex items-center gap-1.5 text-xs cursor-pointer"
          title="Descargar código oficial WhatsApp Flow JSON (Meta v6.0) en archivo .txt aparte"
        >
          <Code2 size={14} className="text-amber-400" />
          Código (.txt)
        </button>

        <button
          type="button"
          onClick={onCopySpecText}
          className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-[#e9edef] font-bold rounded-xl transition-all flex items-center gap-1.5 text-xs cursor-pointer"
          title="Copiar todas las pantallas y textos en formato limpio para Jira/Teams"
        >
          {isSpecCopied ? <Check size={14} className="text-emerald-400" /> : <ClipboardCopy size={14} className="text-[#53bdeb]" />}
          {isSpecCopied ? '¡Spec Copiada!' : 'Copiar Spec'}
        </button>

        <button
          type="button"
          onClick={onInsertToChat}
          className="px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-bold rounded-xl transition-all flex items-center gap-1.5 text-xs cursor-pointer"
          title="Inserta este Flow en el editor de Chat"
        >
          <Send size={13} />
          Enviar al Chat
        </button>
      </div>
    </div>
  );
};
