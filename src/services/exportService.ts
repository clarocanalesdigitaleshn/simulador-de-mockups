import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import pptxgen from 'pptxgenjs';

import { FlowStep, VisualFlowConfig } from '../types';
import { getBlockMeta } from './flowBuilderService';

const formatStepForCopyableText = (step: FlowStep): string => {
  if (step.type === 'bot') return `Bot: ${step.text || ''}`;
  if (step.type === 'user') return `Cliente: ${step.text || ''}`;
  if (step.type === 'list') return `Lista (${step.buttonText || 'Menú'}): ${step.options?.join(', ') || ''}`;
  if (step.type === 'options') return `Botones: ${step.texts?.join(' | ') || ''}`;
  if (step.type === 'flow' || step.type === 'preform' || step.type === 'preform_error') {
    const header = `${step.type === 'flow' ? 'Flow' : 'Preform'}: ${step.title || ''} | Botón: ${step.buttonText || ''}`;
    if (!step.pages || step.pages.length === 0) return header;
    const pagesText = step.pages
      .map((page, pIdx) => `  [Pantalla ${pIdx + 1}]\n${page.map(l => `    - ${l}`).join('\n')}`)
      .join('\n');
    return `${header}\n${pagesText}`;
  }
  if (step.type === 'web_card') {
    const items = (step.pages?.[0] || []).map(l => `  - ${l}`).join('\n');
    return `Formulario Web:\n${items}`;
  }
  if (step.type === 'survey') return `Encuesta: ${step.title || ''} | Botón: ${step.buttonText || ''}`;
  return step.text || '';
};

const getExportCanvas = async (element: HTMLElement, ratio: number = 4) => {
  // 1. Handle scrollable elements to preserve their scroll position in the capture
  // We use a transform trick because capture libraries often fail to respect scrollTop
  const scrollableElements = element.querySelectorAll('.scrollable-content');
  const scrollStates: { el: HTMLElement; scrollTop: number; firstChild: HTMLElement; originalTransform: string }[] = [];
  
  scrollableElements.forEach(el => {
    const htmlEl = el as HTMLElement;
    if (htmlEl.scrollTop > 0) {
      const firstChild = htmlEl.firstElementChild as HTMLElement;
      if (firstChild) {
        scrollStates.push({
          el: htmlEl,
          scrollTop: htmlEl.scrollTop,
          firstChild: firstChild,
          originalTransform: firstChild.style.transform
        });
        
        // Apply transform to simulate scroll position in the capture
        const currentTransform = firstChild.style.transform;
        firstChild.style.transform = `translateY(-${htmlEl.scrollTop}px) ${currentTransform}`;
      }
    }
  });

  try {
    // Temporarily set scrollTop to 0 for the capture library to work correctly with our transform trick
    scrollStates.forEach(state => {
      state.el.scrollTop = 0;
    });

    // Wait to ensure layout is stable
    await new Promise(resolve => setTimeout(resolve, 200));

    const canvas = await htmlToImage.toCanvas(element, {
      pixelRatio: ratio,
      skipFonts: false,
      style: {
        fontSmooth: 'always',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        textRendering: 'optimizeLegibility',
      } as any,
      filter: (node) => {
        const el = node as HTMLElement;
        return !el.hasAttribute?.('data-no-export');
      }
    });
    
    return canvas;
  } finally {
    // 3. Revert all temporary changes
    scrollStates.forEach(state => {
      state.el.scrollTop = state.scrollTop;
      state.firstChild.style.transform = state.originalTransform;
    });
  }
};

export const exportToImage = async (elementId: string) => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Element not found');

  try {
    // Increased to 4 for ultra-high definition sharp PNG without blurriness!
    const canvas = await getExportCanvas(element, 4);
    const dataUrl = canvas.toDataURL('image/png');
    
    const link = document.createElement('a');
    link.download = `Mockup_WhatsApp_${new Date().getTime()}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (error) {
    console.error('Error exporting to image:', error);
    throw error;
  }
};

export const copyImageToClipboard = async (elementId: string) => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Element not found');

  try {
    // Increased to 4 for incredibly sharp copies in WhatsApp or presentations!
    const canvas = await getExportCanvas(element, 4);
    
    return new Promise<void>((resolve, reject) => {
      canvas.toBlob(async (blob) => {
        try {
          if (!blob) throw new Error('Blob creation failed');
          
          const data = [new ClipboardItem({ [blob.type]: blob })];
          await navigator.clipboard.write(data);
          resolve();
        } catch (err) {
          reject(err);
        }
      }, 'image/png');
    });
  } catch (error) {
    console.error('Error copying to clipboard:', error);
    throw error;
  }
};

export const exportToPDF = async (elementId: string, flowData: FlowStep[]) => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Element not found');

  try {
    // Increased to 3 for sharp PDF layout without lagging file generation times
    const canvas = await getExportCanvas(element, 3);
    
    // Calculate dimensions in mm for PDF based on ratio of 3
    const imgWidth = (canvas.width / 3) * 0.264583;
    const imgHeight = (canvas.height / 3) * 0.264583;

    const pdf = new jsPDF({
      orientation: imgWidth > imgHeight ? 'landscape' : 'portrait',
      unit: 'mm',
      format: [imgWidth, imgHeight],
    });

    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight);
    
    // Add a second page with the text content for easy copying
    pdf.addPage('a4', 'portrait');
    pdf.setFontSize(20);
    pdf.setTextColor(218, 41, 28); // Claro Red (#DA291C)
    pdf.text("Contenido del Mockup (Copiable)", 20, 25);
    
    pdf.setFontSize(11);
    pdf.setTextColor(80, 80, 80);
    pdf.text("Copia y pega los textos de los mensajes a continuación:", 20, 35);

    let yPos = 50;
    const margin = 20;

    flowData.forEach((step, index) => {
      if (yPos > 270) {
        pdf.addPage();
        yPos = 30;
      }

      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(218, 41, 28); // Claro Red (#DA291C)
      const label = step.type === 'bot' ? 'BOT' : 'USUARIO';
      pdf.text(`[${index + 1}] ${label}:`, margin, yPos);
      
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(50, 50, 50);
      
      const content = formatStepForCopyableText(step) || step.text || step.buttonText || 'Elemento interactivo';
      const lines = pdf.splitTextToSize(content, 170);
      lines.forEach((line: string) => {
        if (yPos > 275) {
          pdf.addPage();
          yPos = 25;
        }
        pdf.text(line, margin + 5, yPos + 7);
        yPos += 6;
      });
      
      yPos += 10;
    });

    pdf.save(`Mockup_WhatsApp_Interactivo_${new Date().getTime()}.pdf`);
    return true;
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    throw error;
  }
};

export const exportToTransparentImage = async (elementId: string) => {
  const rootElement = document.getElementById(elementId);
  if (!rootElement) throw new Error('Element not found');

  // Capture the root element (capture-wrapper) to include hardware buttons
  const elementToCapture = rootElement;
  const simulatorFrame = rootElement.querySelector('.simulator-frame') as HTMLElement;

  // Helper to temporarily change styles
  const originalStyles = new Map<HTMLElement, { bg: string; bgImage: string; border: string; opacity: string; borderRadius: string; display: string; backdropFilter: string }>();
  
  const saveStyle = (el: HTMLElement) => {
    originalStyles.set(el, {
      bg: el.style.backgroundColor,
      bgImage: el.style.backgroundImage,
      border: el.style.borderColor,
      opacity: el.style.opacity,
      borderRadius: el.style.borderRadius,
      display: el.style.display,
      backdropFilter: el.style.backdropFilter
    });
  };

  // UI elements to preserve
  const innerContent = simulatorFrame?.querySelector('div[class*="bg-[#0b141a]"]') as HTMLElement;
  const chatArea = rootElement.querySelector('.chat-bg') as HTMLElement;
  const statusBar = rootElement.querySelector('.status-bar') as HTMLElement;
  const header = rootElement.querySelector('.whatsapp-header') as HTMLElement;
  const notch = simulatorFrame?.querySelector('div[class*="rounded-full"]') as HTMLElement;

  try {
    // 0. Ensure root is transparent
    saveStyle(rootElement);
    rootElement.style.backgroundColor = 'transparent';

    // 1. Make main backgrounds transparent
    if (chatArea) {
      saveStyle(chatArea);
      chatArea.style.backgroundColor = 'transparent';
      chatArea.style.backgroundImage = 'none';
    }
    
    if (innerContent) {
      saveStyle(innerContent);
      innerContent.style.backgroundColor = 'transparent';
      innerContent.style.backgroundImage = 'none';
    }

    if (simulatorFrame) {
      saveStyle(simulatorFrame);
      simulatorFrame.style.backgroundColor = '#0b141a'; // Keep the screen background
      simulatorFrame.style.boxShadow = 'none';
      simulatorFrame.style.borderColor = '#1a1a1a'; // Preserve the hardware border color
    }

    // 2. Fix UI elements backgrounds
    if (statusBar) {
      saveStyle(statusBar);
      statusBar.style.backgroundColor = '#0b141a'; 
    }

    if (header) {
      saveStyle(header);
      header.style.backgroundColor = '#202c33'; 
      header.style.backdropFilter = 'none';
    }

    if (notch) {
      saveStyle(notch);
      notch.style.backgroundColor = 'black';
    }

    // We use a slightly higher ratio for the larger element
    const canvas = await getExportCanvas(elementToCapture, 4);
    const dataUrl = canvas.toDataURL('image/png');
    
    const link = document.createElement('a');
    link.download = `Frame_WhatsApp_Transparent_${new Date().getTime()}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return true;
  } catch (error) {
    console.error('Error exporting transparent frame:', error);
    throw error;
  } finally {
    // Restore everything
    originalStyles.forEach((style, el) => {
      el.style.backgroundColor = style.bg;
      el.style.backgroundImage = style.bgImage;
      el.style.borderColor = style.border;
      el.style.opacity = style.opacity;
      el.style.borderRadius = style.borderRadius;
      el.style.display = style.display;
      el.style.backdropFilter = style.backdropFilter;
    });
  }
};

export const exportToPPT = async (elementId: string, flowData: FlowStep[]) => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Element not found');

  try {
    // Increased to 3 for ultra-sharp PPTX background image
    const canvas = await getExportCanvas(element, 3);
    
    const pres = new pptxgen();
    
    // 96px = 1 inch
    // Since pixelRatio is 3, we divide by 3 to get original size
    const widthInches = (canvas.width / 3) / 96;
    const heightInches = (canvas.height / 3) / 96;

    pres.defineLayout({
      name: 'MOCKUP_LAYOUT',
      width: widthInches,
      height: heightInches,
    });
    pres.layout = 'MOCKUP_LAYOUT';

    const slide = pres.addSlide();
    
    // Add image
    slide.addImage({
      data: canvas.toDataURL('image/png'),
      x: 0,
      y: 0,
      w: widthInches,
      h: heightInches,
    });

    // Add text to notes for copyability (including full Flow screens)
    const notesText = flowData.map(formatStepForCopyableText).filter(Boolean).join('\n\n');

    slide.addNotes(notesText);

    // Add a second slide with the text content for easier copying
    const textSlide = pres.addSlide();
    textSlide.addText("Contenido del Flujo (Texto Copiable)", { 
      x: 0.5, y: 0.5, w: '90%', h: 0.5, 
      fontSize: 18, bold: true, color: 'DA291C' // Claro Red (#DA291C)
    });
    
    textSlide.addText(notesText, { 
      x: 0.5, y: 1.2, w: '90%', h: '80%', 
      fontSize: 11, 
      color: '333333',
      valign: 'top',
      breakLine: true
    });

    await pres.writeFile({ fileName: `Mockup_WhatsApp_${new Date().getTime()}.pptx` });
    return true;
  } catch (error) {
    console.error('Error exporting to PPT:', error);
    throw error;
  }
};

/**
 * Exports a complete multi-screen WhatsApp Flow specification to an editable 16:9 PowerPoint (.pptx).
 * Slide 1: Cover / Summary + General Dev Notes.
 * Slides 2..N: Left = sharp phone screenshot of each screen, Right = editable & copyable texts, options, button & dev notes.
 */
export const exportFlowSpecToPPTX = async (
  elementId: string,
  config: VisualFlowConfig,
  onSwitchScreen: (screenIndex: number) => Promise<void> | void
) => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Element not found');

  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 inches
  pres.title = `Especificación Flow - ${config.title}`;

  // --- SLIDE 1: PORTADA / RESUMEN ---
  const cover = pres.addSlide();
  cover.background = { color: 'F8F9FA' };

  // Top Claro Red Banner
  cover.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.22, fill: { color: 'DA291C' } });

  // Badge: Nuevo vs Modificación
  const isMod = config.changeType === 'modificacion';
  cover.addText(isMod ? 'MODIFICACIÓN DE WHATSAPP FLOW' : 'NUEVO WHATSAPP FLOW', {
    x: 0.7,
    y: 0.75,
    w: 4.5,
    h: 0.4,
    fontSize: 11,
    bold: true,
    color: isMod ? '92400E' : 'FFFFFF',
    fill: { color: isMod ? 'FDE68A' : 'DA291C' },
    align: 'center',
    valign: 'middle',
  });

  cover.addText(config.title || 'WhatsApp Flow', {
    x: 0.7,
    y: 1.35,
    w: 11.8,
    h: 0.9,
    fontSize: 32,
    bold: true,
    color: '111827',
  });

  cover.addText(
    `Botón disparador en chat: "${config.triggerButtonText}"   •   Total de pantallas: ${config.screens.length}   •   Fecha: ${new Date().toLocaleDateString()}`,
    {
      x: 0.7,
      y: 2.25,
      w: 11.8,
      h: 0.4,
      fontSize: 12,
      color: '4B5563',
    }
  );

  // Screens Index Card
  cover.addShape(pres.ShapeType.roundRect, {
    x: 0.7,
    y: 2.9,
    w: 5.8,
    h: 3.9,
    fill: { color: 'FFFFFF' },
    line: { color: 'E5E7EB', width: 1 },
  });
  cover.addText('ÍNDICE DE PANTALLAS', {
    x: 0.95,
    y: 3.1,
    w: 5.3,
    h: 0.35,
    fontSize: 11,
    bold: true,
    color: 'DA291C',
  });
  const indexLines = config.screens
    .map((s, idx) => {
      const hasFooter = s.showFooter !== false && !!s.buttonText?.trim();
      return `${idx + 1}. ${s.name}  (${hasFooter ? `Footer: "${s.buttonText.trim()}"` : 'Sin Footer'})`;
    })
    .join('\n');
  cover.addText(indexLines, {
    x: 0.95,
    y: 3.55,
    w: 5.3,
    h: 3.0,
    fontSize: 12,
    color: '1F2937',
    valign: 'top',
    breakLine: true,
  });

  // General Notes Card
  cover.addShape(pres.ShapeType.roundRect, {
    x: 6.8,
    y: 2.9,
    w: 5.8,
    h: 3.9,
    fill: { color: 'FFFFFF' },
    line: { color: 'E5E7EB', width: 1 },
  });
  cover.addText('NOTAS GENERALES PARA DESARROLLO', {
    x: 7.05,
    y: 3.1,
    w: 5.3,
    h: 0.35,
    fontSize: 11,
    bold: true,
    color: 'DA291C',
  });
  cover.addText(
    config.generalNotes?.trim()
      ? config.generalNotes.trim()
      : `Footer del Flow: ${config.footerText}\n\nTodos los textos de las siguientes diapositivas son editables y copiables directamente desde los cuadros de la derecha.`,
    {
      x: 7.05,
      y: 3.55,
      w: 5.3,
      h: 3.0,
      fontSize: 12,
      color: '374151',
      valign: 'top',
      breakLine: true,
    }
  );

  // --- SLIDES 2..N: 1 SLIDE PER SCREEN ---
  for (let i = 0; i < config.screens.length; i++) {
    const screen = config.screens[i];
    await onSwitchScreen(i);
    // Wait for React render + layout settle
    await new Promise(resolve => setTimeout(resolve, 300));

    const canvas = await getExportCanvas(element, 2.5);
    const imgData = canvas.toDataURL('image/png');
    const aspect = canvas.width / Math.max(1, canvas.height);

    const slide = pres.addSlide();
    slide.background = { color: 'F8F9FA' };

    // Top bar
    slide.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.7, fill: { color: '18181B' } });
    slide.addShape(pres.ShapeType.rect, { x: 0, y: 0.68, w: '100%', h: 0.05, fill: { color: 'DA291C' } });

    slide.addText(`PANTALLA ${i + 1} DE ${config.screens.length}: ${screen.name}`, {
      x: 0.5,
      y: 0.12,
      w: 9.0,
      h: 0.45,
      fontSize: 16,
      bold: true,
      color: 'FFFFFF',
      valign: 'middle',
    });

    slide.addText(config.title, {
      x: 9.5,
      y: 0.12,
      w: 3.3,
      h: 0.45,
      fontSize: 11,
      color: 'D1D5DB',
      align: 'right',
      valign: 'middle',
    });

    // Left: Phone Screenshot preserving aspect ratio
    const maxH = 6.25;
    const maxW = 3.5;
    let imgH = maxH;
    let imgW = imgH * aspect;
    if (imgW > maxW) {
      imgW = maxW;
      imgH = imgW / aspect;
    }
    const imgX = 0.45 + (maxW - imgW) / 2;
    const imgY = 0.95 + (maxH - imgH) / 2;

    slide.addImage({
      data: imgData,
      x: imgX,
      y: imgY,
      w: imgW,
      h: imgH,
    });

    // Right: Editable Copyable Spec Panel
    const rightX = 4.2;
    const rightW = 8.65;

    slide.addText('TEXTOS Y COMPONENTES (COPIABLES)', {
      x: rightX,
      y: 0.92,
      w: rightW,
      h: 0.3,
      fontSize: 10,
      bold: true,
      color: 'DA291C',
    });

    // Build structured rich text array for easy copy/paste (with official Meta Flow JSON component names)
    const textRuns: pptxgen.TextProps[] = [];
    screen.blocks.forEach((block, bIdx) => {
      const meta = getBlockMeta(block.type);
      textRuns.push({
        text: `${bIdx + 1}. [${meta.metaComponent}]  `,
        options: { bold: true, color: 'DA291C', fontSize: 10.5 },
      });

      if (block.type === 'select' || block.type === 'multicheck') {
        textRuns.push({
          text: `${block.label}\n`,
          options: { bold: true, color: '111827', fontSize: 11 },
        });
        const optsStr = (block.options || []).filter(Boolean).map(o => `    • ${o}`).join('\n');
        if (optsStr) {
          textRuns.push({
            text: `${optsStr}\n`,
            options: { color: '374151', fontSize: 10.5 },
          });
        }
      } else if (block.type === 'radio') {
        textRuns.push({
          text: `Opciones:\n`,
          options: { bold: true, color: '111827', fontSize: 11 },
        });
        const optsStr = (block.options || []).filter(Boolean).map(o => `    ○ ${o}`).join('\n');
        if (optsStr) {
          textRuns.push({
            text: `${optsStr}\n`,
            options: { color: '374151', fontSize: 10.5 },
          });
        }
      } else if (block.type === 'card') {
        textRuns.push({
          text: `${block.label}${block.price ? `  (${block.price})` : ''}\n`,
          options: { bold: true, color: '111827', fontSize: 11 },
        });
        if (block.subtitle) {
          textRuns.push({
            text: `    ${block.subtitle}\n`,
            options: { color: '4B5563', fontSize: 10.5 },
          });
        }
      } else {
        textRuns.push({
          text: `${block.label || '(Elemento visual)'}\n`,
          options: { color: '111827', fontSize: 11 },
        });
      }
    });

    const hasNotes = !!screen.devNotes?.trim();
    const contentBoxH = hasNotes ? 4.15 : 5.25;

    slide.addShape(pres.ShapeType.roundRect, {
      x: rightX,
      y: 1.25,
      w: rightW,
      h: contentBoxH,
      fill: { color: 'FFFFFF' },
      line: { color: 'E5E7EB', width: 1 },
    });

    slide.addText(textRuns.length > 0 ? textRuns : [{ text: '(Sin bloques en esta pantalla)', options: { color: '6B7280', fontSize: 11 } }], {
      x: rightX + 0.2,
      y: 1.4,
      w: rightW - 0.4,
      h: contentBoxH - 0.25,
      valign: 'top',
      paraSpaceAfter: 4,
    });

    // Footer Button Box
    const hasFooter = screen.showFooter !== false && !!screen.buttonText?.trim();
    const btnY = 1.25 + contentBoxH + 0.15;
    slide.addShape(pres.ShapeType.roundRect, {
      x: rightX,
      y: btnY,
      w: rightW,
      h: 0.55,
      fill: { color: hasFooter ? 'FEF2F2' : 'F3F4F6' },
      line: { color: hasFooter ? 'FCA5A5' : 'D1D5DB', width: 1 },
    });
    slide.addText(
      hasFooter
        ? [
            { text: 'FOOTER (BOTÓN PRINCIPAL):  ', options: { bold: true, color: 'DA291C', fontSize: 10.5 } },
            { text: screen.buttonText.trim(), options: { bold: true, color: '111827', fontSize: 11.5 } },
          ]
        : [
            { text: 'FOOTER:  ', options: { bold: true, color: '6B7280', fontSize: 10.5 } },
            { text: 'Sin Footer en esta pantalla', options: { italic: true, color: '6B7280', fontSize: 11 } },
          ],
      {
        x: rightX + 0.2,
        y: btnY + 0.05,
        w: rightW - 0.4,
        h: 0.45,
        valign: 'middle',
      }
    );

    // Dev Notes Box if present
    if (hasNotes) {
      const notesY = btnY + 0.68;
      slide.addShape(pres.ShapeType.roundRect, {
        x: rightX,
        y: notesY,
        w: rightW,
        h: 0.95,
        fill: { color: 'FFFBEB' },
        line: { color: 'FCD34D', width: 1 },
      });
      slide.addText([
        { text: 'NOTAS / CAMBIOS PARA DEV:\n', options: { bold: true, color: 'B45309', fontSize: 9.5 } },
        { text: screen.devNotes!.trim(), options: { color: '78350F', fontSize: 10.5 } },
      ], {
        x: rightX + 0.2,
        y: notesY + 0.08,
        w: rightW - 0.4,
        h: 0.8,
        valign: 'top',
      });
    }

    // Speaker notes (clean copyable text only)
    const plainNotes = screen.blocks
      .map(b => `[${getBlockMeta(b.type).metaComponent}] ${b.label}${b.options?.length ? ' -> ' + b.options.join(', ') : ''}`)
      .join('\n');
    slide.addNotes(
      `Pantalla ${i + 1}: ${screen.name}\n${plainNotes}\nFooter: ${hasFooter ? screen.buttonText : 'Sin Footer'}${
        screen.devNotes ? '\nNotas Dev: ' + screen.devNotes : ''
      }`
    );
  }

  const safeTitle = (config.title || 'WhatsApp_Flow').replace(/[^a-zA-Z0-9_-]+/g, '_');
  await pres.writeFile({ fileName: `Spec_Flow_${safeTitle}_${new Date().getTime()}.pptx` });
  return true;
};

/**
 * Exports a complete multi-screen WhatsApp Flow specification to a landscape A4 PDF (Visual + Copyable text).
 */
export const exportFlowSpecToPDF = async (
  elementId: string,
  config: VisualFlowConfig,
  onSwitchScreen: (screenIndex: number) => Promise<void> | void
) => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Element not found');

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4', // 297 x 210 mm
  });

  for (let i = 0; i < config.screens.length; i++) {
    const screen = config.screens[i];
    await onSwitchScreen(i);
    await new Promise(resolve => setTimeout(resolve, 300));

    const canvas = await getExportCanvas(element, 2.5);
    const imgData = canvas.toDataURL('image/png');
    const aspect = canvas.width / Math.max(1, canvas.height);

    if (i > 0) pdf.addPage('a4', 'landscape');

    // Header
    pdf.setFillColor(24, 24, 27);
    pdf.rect(0, 0, 297, 18, 'F');
    pdf.setFillColor(218, 41, 28);
    pdf.rect(0, 17, 297, 1.5, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.setTextColor(255, 255, 255);
    pdf.text(`PANTALLA ${i + 1} DE ${config.screens.length}: ${screen.name}`, 12, 11.5);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(210, 210, 215);
    pdf.text(`${config.title} (${config.changeType === 'modificacion' ? 'Modificación' : 'Nuevo Flow'})`, 285, 11.5, { align: 'right' });

    // Left screenshot
    const maxH = 175;
    const maxW = 88;
    let imgH = maxH;
    let imgW = imgH * aspect;
    if (imgW > maxW) {
      imgW = maxW;
      imgH = imgW / aspect;
    }
    pdf.addImage(imgData, 'PNG', 12 + (maxW - imgW) / 2, 24 + (maxH - imgH) / 2, imgW, imgH);

    // Right copyable text
    const rightX = 108;
    const rightW = 177;
    let y = 30;

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(218, 41, 28);
    pdf.text('TEXTOS Y COMPONENTES (SELECCIONABLES / COPIABLES)', rightX, y);
    y += 8;

    screen.blocks.forEach((block, bIdx) => {
      if (y > 180) return;
      const meta = getBlockMeta(block.type);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(218, 41, 28);
      pdf.text(`${bIdx + 1}. [${meta.metaComponent}]`, rightX, y);

      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(30, 30, 35);
      const body =
        block.type === 'select' || block.type === 'multicheck'
          ? `${block.label} -> ${(block.options || []).filter(Boolean).join(' | ')}`
          : block.type === 'radio'
          ? (block.options || []).filter(Boolean).join(' | ')
          : block.type === 'card'
          ? `${block.label}${block.price ? ` (${block.price})` : ''}${block.subtitle ? ` - ${block.subtitle}` : ''}`
          : block.label || '(Elemento visual)';

      const wrapped = pdf.splitTextToSize(body, rightW - 48);
      pdf.text(wrapped, rightX + 48, y);
      y += Math.max(6.5, wrapped.length * 5 + 2.5);
    });

    y = Math.min(y + 4, 178);
    const hasFooterPdf = screen.showFooter !== false && !!screen.buttonText?.trim();
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(hasFooterPdf ? 218 : 110, hasFooterPdf ? 41 : 115, hasFooterPdf ? 28 : 125);
    pdf.text(
      hasFooterPdf ? `FOOTER (BOTÓN PRINCIPAL): ${screen.buttonText.trim()}` : 'FOOTER: Sin Footer en esta pantalla',
      rightX,
      y
    );

    if (screen.devNotes?.trim()) {
      y += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(180, 83, 9);
      pdf.text('NOTAS PARA DESARROLLO:', rightX, y);
      y += 5;
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(80, 50, 10);
      const noteLines = pdf.splitTextToSize(screen.devNotes.trim(), rightW);
      pdf.text(noteLines, rightX, y);
    }
  }

  const safeTitle = (config.title || 'WhatsApp_Flow').replace(/[^a-zA-Z0-9_-]+/g, '_');
  pdf.save(`Spec_Flow_${safeTitle}_${new Date().getTime()}.pdf`);
  return true;
};
