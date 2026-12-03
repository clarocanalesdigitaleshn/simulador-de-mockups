import { FlowBlock, FlowBlockType, FlowScreen, FlowStep, VisualFlowConfig } from '../types';

export interface BlockTypeMeta {
  type: FlowBlockType;
  label: string;
  shortLabel: string;
  metaComponent: string;
  category: 'texto' | 'campos' | 'seleccion' | 'especiales';
  prefix: string;
  defaultLabel: string;
  defaultOptions?: string[];
  defaultSubtitle?: string;
  defaultPrice?: string;
  hint: string;
}

export const BLOCK_TYPE_CATALOG: BlockTypeMeta[] = [
  // Texto y Estructura
  {
    type: 'textoLogo',
    label: 'Banner / Encabezado (Image)',
    shortLabel: 'Banner',
    metaComponent: 'Image (Banner)',
    category: 'texto',
    prefix: 'TextoLogo:',
    defaultLabel: 'Gestiona tu servicio de forma rápida y segura',
    hint: 'Banner superior (Image con scale-type: cover): sube cualquier imagen o usa el diseño por defecto',
  },
  {
    type: 'heading',
    label: 'Título Principal',
    shortLabel: 'TextHeading',
    metaComponent: 'TextHeading',
    category: 'texto',
    prefix: 'Heading:',
    defaultLabel: 'Título de la pantalla',
    hint: 'TextHeading: encabezado principal en negrita (soporta **negrita**)',
  },
  {
    type: 'subheading',
    label: 'Subtítulo',
    shortLabel: 'TextSubheading',
    metaComponent: 'TextSubheading',
    category: 'texto',
    prefix: 'Subheading:',
    defaultLabel: 'Subtítulo de sección',
    hint: 'TextSubheading: encabezado secundario de sección',
  },
  {
    type: 'texto',
    label: 'Párrafo / Cuerpo',
    shortLabel: 'TextBody',
    metaComponent: 'TextBody',
    category: 'texto',
    prefix: 'Texto:',
    defaultLabel: 'Completa los siguientes datos para continuar con tu solicitud.',
    hint: 'TextBody: texto descriptivo normal (soporta **negrita**)',
  },
  {
    type: 'caption',
    label: 'Nota / Aclaración',
    shortLabel: 'TextCaption',
    metaComponent: 'TextCaption',
    category: 'texto',
    prefix: 'Caption:',
    defaultLabel: 'Esta información es confidencial y solo se usa para validar tu identidad.',
    hint: 'TextCaption: texto auxiliar pequeño debajo de un campo o sección',
  },

  // Campos de Entrada
  {
    type: 'input',
    label: 'Campo de Texto',
    shortLabel: 'TextInput',
    metaComponent: 'TextInput (text)',
    category: 'campos',
    prefix: 'Input:',
    defaultLabel: 'Nombre completo',
    hint: 'TextInput (input-type: text): campo de texto de una línea',
  },
  {
    type: 'numero',
    label: 'Teléfono / Número',
    shortLabel: 'TextInput · Phone',
    metaComponent: 'TextInput (phone)',
    category: 'campos',
    prefix: 'Numero:',
    defaultLabel: 'Número Celular (8 dígitos)',
    hint: 'TextInput (input-type: phone/number): campo numérico para celular',
  },
  {
    type: 'correo',
    label: 'Correo Electrónico',
    shortLabel: 'TextInput · Email',
    metaComponent: 'TextInput (email)',
    category: 'campos',
    prefix: 'Correo:',
    defaultLabel: 'Correo electrónico',
    hint: 'TextInput (input-type: email): campo de correo electrónico',
  },
  {
    type: 'otp',
    label: 'Código OTP (6 dígitos)',
    shortLabel: 'TextInput · Passcode',
    metaComponent: 'TextInput (passcode)',
    category: 'campos',
    prefix: 'Otp:',
    defaultLabel: 'Código de verificación',
    hint: 'TextInput (input-type: passcode): código numérico de 6 dígitos',
  },
  {
    type: 'password',
    label: 'Contraseña / PIN',
    shortLabel: 'TextInput · Password',
    metaComponent: 'TextInput (password)',
    category: 'campos',
    prefix: 'Password:',
    defaultLabel: 'Contraseña',
    hint: 'TextInput (input-type: password): campo oculto con botón ver/ocultar',
  },
  {
    type: 'textarea',
    label: 'Texto Largo',
    shortLabel: 'TextArea',
    metaComponent: 'TextArea',
    category: 'campos',
    prefix: 'TextArea:',
    defaultLabel: 'Describe tu consulta o comentario',
    hint: 'TextArea: campo multilínea para comentarios largos',
  },
  {
    type: 'fecha',
    label: 'Selector de Fecha',
    shortLabel: 'DatePicker',
    metaComponent: 'DatePicker',
    category: 'campos',
    prefix: 'Fecha:',
    defaultLabel: 'Fecha preferida',
    hint: 'DatePicker: calendario nativo de WhatsApp Flows',
  },

  // Selección
  {
    type: 'select',
    label: 'Lista Desplegable',
    shortLabel: 'Dropdown',
    metaComponent: 'Dropdown',
    category: 'seleccion',
    prefix: 'Select:',
    defaultLabel: 'Tipo de servicio',
    defaultOptions: ['Móvil Prepago', 'Móvil Pospago', 'Claro Hogar'],
    hint: 'Dropdown: menú desplegable con selección única',
  },
  {
    type: 'radio',
    label: 'Opciones Únicas',
    shortLabel: 'RadioButtonsGroup',
    metaComponent: 'RadioButtonsGroup',
    category: 'seleccion',
    prefix: 'Radio:',
    defaultLabel: 'Opciones',
    defaultOptions: ['Opción 1', 'Opción 2', 'Opción 3'],
    hint: 'RadioButtonsGroup: lista visible de selección única',
  },
  {
    type: 'check',
    label: 'Casilla Única',
    shortLabel: 'OptIn (Check)',
    metaComponent: 'OptIn',
    category: 'seleccion',
    prefix: 'Check:',
    defaultLabel: 'Acepto los **Términos y Condiciones**',
    hint: 'OptIn: casilla individual de aceptación o confirmación',
  },
  {
    type: 'multicheck',
    label: 'Selección Múltiple',
    shortLabel: 'CheckboxGroup',
    metaComponent: 'CheckboxGroup',
    category: 'seleccion',
    prefix: 'MultiCheck:',
    defaultLabel: 'Servicios a incluir',
    defaultOptions: ['Internet', 'TV Digital', 'Telefonía Fija'],
    hint: 'CheckboxGroup: grupo de casillas con selección múltiple',
  },
  {
    type: 'optin',
    label: 'Opt-In Promocional',
    shortLabel: 'OptIn (Promo)',
    metaComponent: 'OptIn',
    category: 'seleccion',
    prefix: 'OptIn:',
    defaultLabel: 'Sí, deseo recibir promociones por WhatsApp',
    hint: 'OptIn: caja destacada para consentimiento de mensajes',
  },

  // Especiales
  {
    type: 'card',
    label: 'Tarjeta de Plan / Oferta',
    shortLabel: 'Card (List/Media)',
    metaComponent: 'RadioButtonsGroup / Image',
    category: 'especiales',
    prefix: 'Card:',
    defaultLabel: 'Superpack 7 Días',
    defaultSubtitle: '10GB + WhatsApp y Redes Ilimitadas',
    defaultPrice: 'L. 120',
    hint: 'Tarjeta visual con título, descripción y precio',
  },
  {
    type: 'error',
    label: 'Mensaje de Error',
    shortLabel: 'Error (error-message)',
    metaComponent: 'error-message',
    category: 'especiales',
    prefix: 'Error:',
    defaultLabel: 'El número ingresado no pertenece a Claro. Verifica e intenta de nuevo.',
    hint: 'Alerta de validación / error-message',
  },
  {
    type: 'link',
    label: 'Enlace / Acción Extra',
    shortLabel: 'EmbeddedLink',
    metaComponent: 'EmbeddedLink',
    category: 'especiales',
    prefix: 'Enlace:',
    defaultLabel: 'Hablar con un asesor',
    hint: 'EmbeddedLink: acción secundaria o enlace dentro de la pantalla',
  },
  {
    type: 'imagen',
    label: 'Imagen Cuadrada',
    shortLabel: 'Image (1:1)',
    metaComponent: 'Image (aspect-ratio 1)',
    category: 'especiales',
    prefix: 'Imagen:',
    defaultLabel: '',
    hint: 'Image: espacio para imagen cuadrada',
  },
  {
    type: 'imagenHorizontal',
    label: 'Imagen Horizontal',
    shortLabel: 'Image (16:9)',
    metaComponent: 'Image (aspect-ratio 16:9)',
    category: 'especiales',
    prefix: 'Imagen Horizontal:',
    defaultLabel: '',
    hint: 'Image: espacio para imagen horizontal / banner',
  },
  {
    type: 'adjuntar',
    label: 'Subir Documento',
    shortLabel: 'DocumentPicker',
    metaComponent: 'DocumentPicker',
    category: 'especiales',
    prefix: 'Adjuntar:',
    defaultLabel: 'Adjuntar comprobante o documento',
    hint: 'DocumentPicker: selector de archivos/PDF de WhatsApp Flows',
  },
  {
    type: 'camara',
    label: 'Subir / Tomar Foto',
    shortLabel: 'PhotoPicker',
    metaComponent: 'PhotoPicker',
    category: 'especiales',
    prefix: 'Camara:',
    defaultLabel: 'Tomar foto de tu identidad',
    hint: 'PhotoPicker: captura o carga de fotografía en WhatsApp Flows',
  },
];

export const getBlockMeta = (type: FlowBlockType): BlockTypeMeta => {
  return BLOCK_TYPE_CATALOG.find(b => b.type === type) || BLOCK_TYPE_CATALOG[3];
};

export const createId = (prefix = 'id'): string => {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
};

export const createBlock = (type: FlowBlockType): FlowBlock => {
  const meta = getBlockMeta(type);
  return {
    id: createId('blk'),
    type,
    label: meta.defaultLabel,
    options: meta.defaultOptions ? [...meta.defaultOptions] : undefined,
    subtitle: meta.defaultSubtitle,
    price: meta.defaultPrice,
  };
};

export const createEmptyScreen = (index: number): FlowScreen => ({
  id: createId('scr'),
  name: `Pantalla ${index + 1}`,
  blocks: [
    {
      id: createId('blk'),
      type: 'heading',
      label: `Paso ${index + 1}`,
    },
    {
      id: createId('blk'),
      type: 'texto',
      label: 'Escribe las instrucciones para el cliente aquí.',
    },
  ],
  buttonText: 'Continuar',
  devNotes: '',
});

export const flowBlockToLine = (block: FlowBlock): string => {
  const label = (block.label || '').trim();
  const opts = (block.options || []).map(o => o.trim()).filter(Boolean);

  switch (block.type) {
    case 'textoLogo':
      return block.imageUrl
        ? `TextoLogo: ${label} | ${block.imageUrl}`
        : `TextoLogo: ${label}`;
    case 'heading':
      return `Heading: ${label}`;
    case 'subheading':
      return `Subheading: ${label}`;
    case 'texto':
      return `Texto: ${label}`;
    case 'caption':
      return `Caption: ${label}`;
    case 'input':
      return `Input: ${label}`;
    case 'numero':
      return `Numero: ${label}`;
    case 'correo':
      return `Correo: ${label}`;
    case 'otp':
      return `Otp: ${label}`;
    case 'password':
      return `Password: ${label}`;
    case 'textarea':
      return `TextArea: ${label}`;
    case 'fecha':
      return `Fecha: ${label}`;
    case 'select':
      return `Select: ${label}${opts.length ? ' | ' + opts.join(' | ') : ''}`;
    case 'radio':
      return `Radio: ${opts.join(' | ')}`;
    case 'check':
      return `Check: ${label}`;
    case 'multicheck':
      return `MultiCheck: ${label}${opts.length ? ' | ' + opts.join(' | ') : ''}`;
    case 'optin':
      return `OptIn: ${label}`;
    case 'card':
      return `Card: ${label}${block.subtitle || block.price ? ` | ${block.subtitle || ''}` : ''}${block.price ? ` | ${block.price}` : ''}`;
    case 'error':
      return `Error: ${label}`;
    case 'link':
      return `Enlace: ${label}`;
    case 'imagen':
      return `Imagen: ${label}`;
    case 'imagenHorizontal':
      return `Imagen Horizontal: ${label}`;
    case 'adjuntar':
      return `Adjuntar: ${label}`;
    case 'camara':
      return `Camara: ${label}`;
    default:
      return `Texto: ${label}`;
  }
};

export const visualFlowToPages = (config: VisualFlowConfig): string[][] => {
  return config.screens.map((screen) => {
    const lines = screen.blocks.map(flowBlockToLine);
    const hasFooter = screen.showFooter !== false && !!screen.buttonText?.trim();
    if (hasFooter) {
      lines.push(`Boton: ${screen.buttonText.trim()}`);
    } else {
      lines.push('SinFooter: true');
    }
    return lines;
  });
};

export const visualFlowToScript = (config: VisualFlowConfig): string => {
  const header = `Flow: ${config.title.trim() || 'Mi Flow'} | ${config.triggerButtonText.trim() || 'Abrir formulario'}`;
  const screenScripts = config.screens.map((screen) => {
    const lines = screen.blocks.map(flowBlockToLine);
    const hasFooter = screen.showFooter !== false && !!screen.buttonText?.trim();
    if (hasFooter) {
      lines.push(`Boton: ${screen.buttonText.trim()}`);
    } else {
      lines.push('SinFooter: true');
    }
    return lines.join('\n');
  });
  return `${header}\n${screenScripts.join('\n---\n')}`;
};

export const lineToFlowBlock = (rawLine: string): FlowBlock | null => {
  const line = rawLine.trim();
  if (!line || /^(?:Boton|Button|Footer|SinFooter|NoFooter)\s*:/i.test(line)) return null;

  const colonIdx = line.indexOf(':');
  const val = colonIdx >= 0 ? line.slice(colonIdx + 1).trim() : line;

  if (/^TextoLogo\s*:/i.test(line)) {
    const pipeIdx = val.indexOf('|');
    if (pipeIdx >= 0) {
      return {
        id: createId('blk'),
        type: 'textoLogo',
        label: val.slice(0, pipeIdx).trim(),
        imageUrl: val.slice(pipeIdx + 1).trim(),
      };
    }
    return { id: createId('blk'), type: 'textoLogo', label: val };
  }
  if (/^Heading\s*:/i.test(line)) return { id: createId('blk'), type: 'heading', label: val };
  if (/^Subheading\s*:/i.test(line)) return { id: createId('blk'), type: 'subheading', label: val };
  if (/^Texto\s*:/i.test(line)) return { id: createId('blk'), type: 'texto', label: val };
  if (/^Caption\s*:/i.test(line)) return { id: createId('blk'), type: 'caption', label: val };
  if (/^(?:Numero|Número|Number|Telefono|Teléfono|Celular)\s*:/i.test(line)) return { id: createId('blk'), type: 'numero', label: val };
  if (/^(?:Correo|Email)\s*:/i.test(line)) return { id: createId('blk'), type: 'correo', label: val };
  if (/^Otp\s*:/i.test(line)) return { id: createId('blk'), type: 'otp', label: val };
  if (/^Password\s*:/i.test(line)) return { id: createId('blk'), type: 'password', label: val };
  if (/^TextArea\s*:/i.test(line)) return { id: createId('blk'), type: 'textarea', label: val };
  if (/^Fecha\s*:/i.test(line)) return { id: createId('blk'), type: 'fecha', label: val };
  if (/^Select\s*:/i.test(line)) {
    const parts = val.split('|').map(p => p.trim()).filter(Boolean);
    return { id: createId('blk'), type: 'select', label: parts[0] || 'Selecciona', options: parts.slice(1) };
  }
  if (/^(?:Radio|Botones)\s*:/i.test(line)) {
    const options = (val.includes('|') ? val.split('|') : val.split(',')).map(p => p.trim()).filter(Boolean);
    return { id: createId('blk'), type: 'radio', label: 'Opciones', options };
  }
  if (/^MultiCheck\s*:/i.test(line)) {
    const parts = val.split('|').map(p => p.trim()).filter(Boolean);
    return { id: createId('blk'), type: 'multicheck', label: parts[0] || 'Opciones', options: parts.slice(1) };
  }
  if (/^Check\s*:/i.test(line)) return { id: createId('blk'), type: 'check', label: val };
  if (/^OptIn\s*:/i.test(line)) return { id: createId('blk'), type: 'optin', label: val };
  if (/^Card\s*:/i.test(line)) {
    const parts = val.split('|').map(p => p.trim());
    return { id: createId('blk'), type: 'card', label: parts[0] || 'Tarjeta', subtitle: parts[1] || '', price: parts[2] || '' };
  }
  if (/^(?:Error|ErrorMsg|MensajeError)\s*:/i.test(line)) return { id: createId('blk'), type: 'error', label: val };
  if (/^(?:Enlace|Link|Url)\s*:/i.test(line)) return { id: createId('blk'), type: 'link', label: val };
  if (/^Imagen\s+Horizontal\s*:/i.test(line)) return { id: createId('blk'), type: 'imagenHorizontal', label: val };
  if (/^Imagen\s*:/i.test(line)) return { id: createId('blk'), type: 'imagen', label: val };
  if (/^Adjuntar\s*:/i.test(line)) return { id: createId('blk'), type: 'adjuntar', label: val };
  if (/^Camara\s*:/i.test(line)) return { id: createId('blk'), type: 'camara', label: val };
  if (/^(?:Input|Nombre)\s*:/i.test(line)) return { id: createId('blk'), type: 'input', label: val };

  return { id: createId('blk'), type: 'input', label: line };
};

export const pagesToVisualFlow = (
  title: string,
  triggerButtonText: string,
  pages: string[][],
  footerText = 'Administrado por Clarobot Honduras.'
): VisualFlowConfig => {
  const screens: FlowScreen[] = (pages.length ? pages : [[]]).map((page, idx) => {
    const noFooter = page.some(l => /^(?:SinFooter|NoFooter)\s*:/i.test(l.trim()));
    const btnLine = page.find(l => /^(?:Boton|Button|Footer)\s*:/i.test(l.trim()));
    const buttonText = noFooter
      ? ''
      : btnLine
      ? btnLine.slice(btnLine.indexOf(':') + 1).trim()
      : idx < pages.length - 1 ? 'Siguiente' : 'Enviar';
    const blocks = page.map(lineToFlowBlock).filter((b): b is FlowBlock => b !== null);
    return {
      id: createId('scr'),
      name: `Pantalla ${idx + 1}`,
      blocks,
      buttonText,
      showFooter: !noFooter,
      devNotes: '',
    };
  });

  return {
    title: title || 'WhatsApp Flow',
    triggerButtonText: triggerButtonText || 'Abrir Flow',
    footerText,
    changeType: 'nuevo',
    generalNotes: '',
    screens,
  };
};

export const generateFlowSpecText = (config: VisualFlowConfig, chatSteps?: FlowStep[]): string => {
  const lines: string[] = [];
  lines.push(`==================================================`);
  lines.push(`ESPECIFICACIÓN DE WHATSAPP FLOW`);
  lines.push(`==================================================`);
  lines.push(`Título del Flow: ${config.title}`);
  lines.push(`Tipo de solicitud: ${config.changeType === 'modificacion' ? 'MODIFICACIÓN DE FLOW EXISTENTE' : 'CREACIÓN DESDE CERO'}`);
  lines.push(`Botón disparador en chat: ${config.triggerButtonText}`);
  lines.push(`Pie de página (Footer): ${config.footerText}`);
  lines.push(`Total de pantallas: ${config.screens.length}`);
  if (config.generalNotes?.trim()) {
    lines.push(`\nNotas generales:\n${config.generalNotes.trim()}`);
  }

  config.screens.forEach((screen, sIdx) => {
    lines.push(`\n--------------------------------------------------`);
    lines.push(`PANTALLA ${sIdx + 1} de ${config.screens.length}: ${screen.name}`);
    lines.push(`--------------------------------------------------`);

    screen.blocks.forEach((block, bIdx) => {
      const meta = getBlockMeta(block.type);
      if (block.type === 'select' || block.type === 'multicheck') {
        lines.push(`${bIdx + 1}. [${meta.metaComponent}] ${block.label}`);
        (block.options || []).forEach((opt) => lines.push(`     • ${opt}`));
      } else if (block.type === 'radio') {
        lines.push(`${bIdx + 1}. [${meta.metaComponent}] Opciones:`);
        (block.options || []).forEach((opt) => lines.push(`     ○ ${opt}`));
      } else if (block.type === 'card') {
        lines.push(`${bIdx + 1}. [${meta.metaComponent}] ${block.label}${block.price ? ` (${block.price})` : ''}`);
        if (block.subtitle) lines.push(`     Descripción: ${block.subtitle}`);
      } else {
        lines.push(`${bIdx + 1}. [${meta.metaComponent}] ${block.label || '(Elemento visual)'}`);
      }
    });

    const hasFooter = screen.showFooter !== false && !!screen.buttonText?.trim();
    lines.push(hasFooter ? `\n[Footer / Botón principal]: ${screen.buttonText.trim()}` : `\n[Footer]: (Sin Footer en esta pantalla)`);
    if (screen.devNotes?.trim()) {
      lines.push(`[Notas / Cambios para Dev]: ${screen.devNotes.trim()}`);
    }
  });

  if (chatSteps && chatSteps.length > 0) {
    const chatLines = chatSteps
      .filter(s => ['bot', 'user', 'options', 'list'].includes(s.type))
      .map((s) => {
        if (s.type === 'bot') return `Bot: ${s.text}`;
        if (s.type === 'user') return `Cliente: ${s.text}`;
        if (s.type === 'options') return `Botones: ${s.texts?.join(' | ')}`;
        if (s.type === 'list') return `Lista (${s.buttonText}): ${s.options?.join(', ')}`;
        return '';
      })
      .filter(Boolean);

    if (chatLines.length > 0) {
      lines.push(`\n==================================================`);
      lines.push(`CONTEXTO DEL CHAT`);
      lines.push(`==================================================`);
      lines.push(...chatLines);
    }
  }

  return lines.join('\n');
};

const toSnakeCase = (text: string, fallback: string): string => {
  const cleaned = (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  return cleaned || fallback;
};

const toScreenId = (name: string, idx: number): string => {
  const cleaned = (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
  // Meta Flow JSON screen IDs only allow letters and underscores (no digits)
  const suffixLetters = ['UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ'];
  const suffix = suffixLetters[idx] || `PANTALLA_${String.fromCharCode(65 + (idx % 26))}`;
  return cleaned ? `${cleaned}_${suffix}` : `PANTALLA_${suffix}`;
};

/**
 * Generates official Meta WhatsApp Flow JSON (v6.0) with valid cross-screen payload -> data -> ${data.x} wiring.
 */
export const generateWhatsAppFlowJSON = (config: VisualFlowConfig): Record<string, unknown> => {
  const screenIds = config.screens.map((s, idx) => toScreenId(s.name, idx));

  // Track fields forwarded from previous screens with their exact Meta JSON schema type
  const forwardedFields: Array<{ name: string; schema: Record<string, unknown> }> = [];

  const screens = config.screens.map((screen, sIdx) => {
    const isLast = sIdx === config.screens.length - 1;
    const nextScreenId = !isLast ? screenIds[sIdx + 1] : null;
    const children: Record<string, unknown>[] = [];
    const usedNames = new Set<string>(forwardedFields.map(f => f.name));
    const currentScreenFields: Array<{ name: string; schema: Record<string, unknown> }> = [];

    // Declare `data` for any fields received from previous screens
    const incomingData: Record<string, Record<string, unknown>> = {};
    forwardedFields.forEach((f) => {
      incomingData[f.name] = f.schema;
    });

    const uniqueName = (
      base: string,
      fallback: string,
      schema: Record<string, unknown> = { type: 'string', __example__: 'valor_ejemplo' }
    ) => {
      let candidate = toSnakeCase(base, fallback);
      let n = 2;
      while (usedNames.has(candidate)) {
        candidate = `${toSnakeCase(base, fallback)}_${n++}`;
      }
      usedNames.add(candidate);
      currentScreenFields.push({ name: candidate, schema });
      return candidate;
    };

    screen.blocks.forEach((block, bIdx) => {
      const label = (block.label || '').trim();
      const opts = (block.options || []).map(o => o.trim()).filter(Boolean);
      const dataSource = (opts.length ? opts : ['Opción 1', 'Opción 2']).map((opt, oIdx) => ({
        id: `${toSnakeCase(opt, 'opt')}_${oIdx + 1}`,
        title: opt,
      }));

      switch (block.type) {
        case 'textoLogo':
          children.push({
            type: 'Image',
            src: '<BASE64_BANNER_IMAGE>',
            'scale-type': 'cover',
            'aspect-ratio': 2.4,
          });
          if (label) {
            children.push({ type: 'TextSubheading', text: label });
          }
          break;
        case 'heading':
          children.push({ type: 'TextHeading', text: label || 'Título' });
          break;
        case 'subheading':
          children.push({ type: 'TextSubheading', text: label || 'Subtítulo' });
          break;
        case 'texto':
          children.push({ type: 'TextBody', text: label || 'Texto informativo' });
          break;
        case 'caption':
          children.push({ type: 'TextCaption', text: label || 'Nota auxiliar' });
          break;
        case 'input':
        case 'numero':
        case 'correo':
        case 'otp':
        case 'password': {
          const inputTypeMap: Record<string, string> = {
            input: 'text',
            numero: 'phone',
            correo: 'email',
            otp: 'passcode',
            password: 'password',
          };
          const fieldName = uniqueName(label, `campo_${bIdx + 1}`);
          children.push({
            type: 'TextInput',
            name: fieldName,
            label: label || 'Campo',
            'input-type': inputTypeMap[block.type],
            required: true,
          });
          break;
        }
        case 'textarea': {
          const fieldName = uniqueName(label, `comentarios_${bIdx + 1}`);
          children.push({
            type: 'TextArea',
            name: fieldName,
            label: label || 'Comentarios',
            required: false,
          });
          break;
        }
        case 'fecha': {
          const fieldName = uniqueName(label, `fecha_${bIdx + 1}`);
          children.push({
            type: 'DatePicker',
            name: fieldName,
            label: label || 'Fecha',
            required: true,
          });
          break;
        }
        case 'select': {
          const fieldName = uniqueName(label, `dropdown_${bIdx + 1}`);
          children.push({
            type: 'Dropdown',
            name: fieldName,
            label: label || 'Selecciona una opción',
            required: true,
            'data-source': dataSource,
          });
          break;
        }
        case 'radio': {
          const fieldName = uniqueName(label || 'seleccion', `radio_${bIdx + 1}`);
          children.push({
            type: 'RadioButtonsGroup',
            name: fieldName,
            label: label || 'Selecciona una opción',
            required: true,
            'data-source': dataSource,
          });
          break;
        }
        case 'multicheck': {
          const fieldName = uniqueName(label, `checkboxes_${bIdx + 1}`, {
            type: 'array',
            items: { type: 'string' },
            __example__: [dataSource[0]?.id || 'opt_1'],
          });
          children.push({
            type: 'CheckboxGroup',
            name: fieldName,
            label: label || 'Selecciona opciones',
            required: false,
            'data-source': dataSource,
          });
          break;
        }
        case 'check':
        case 'optin': {
          const fieldName = uniqueName(label, `optin_${bIdx + 1}`, {
            type: 'boolean',
            __example__: true,
          });
          children.push({
            type: 'OptIn',
            name: fieldName,
            label: label || 'Acepto los términos',
            required: block.type === 'check',
          });
          break;
        }
        case 'card':
          children.push({
            type: 'TextSubheading',
            text: `${label || 'Oferta'}${block.price ? ` (${block.price})` : ''}`,
          });
          if (block.subtitle?.trim()) {
            children.push({ type: 'TextCaption', text: block.subtitle.trim() });
          }
          break;
        case 'error':
          children.push({
            type: 'TextCaption',
            text: `❗ ${label || 'Mensaje de error'}`,
          });
          break;
        case 'link':
          children.push({
            type: 'EmbeddedLink',
            text: label || 'Continuar',
            'on-click-action': nextScreenId
              ? { name: 'navigate', next: { type: 'screen', name: nextScreenId }, payload: {} }
              : { name: 'complete', payload: {} },
          });
          break;
        case 'imagen':
        case 'imagenHorizontal':
          children.push({
            type: 'Image',
            src: '<BASE64_IMAGE>',
            'scale-type': 'cover',
            'aspect-ratio': block.type === 'imagen' ? 1 : 1.77,
          });
          break;
        case 'adjuntar': {
          const fieldName = uniqueName(label, `documento_${bIdx + 1}`);
          children.push({
            type: 'DocumentPicker',
            name: fieldName,
            label: label || 'Adjuntar documento',
            description: 'Sube tu archivo en PDF o imagen',
          });
          break;
        }
        case 'camara': {
          const fieldName = uniqueName(label, `foto_${bIdx + 1}`);
          children.push({
            type: 'PhotoPicker',
            name: fieldName,
            label: label || 'Tomar o subir foto',
            description: 'Captura o selecciona una fotografía',
          });
          break;
        }
      }
    });

    // Build valid payload: previous screen fields use ${data.x}, current screen fields use ${form.x}
    const actionPayload: Record<string, string> = {};
    forwardedFields.forEach((f) => {
      actionPayload[f.name] = `\${data.${f.name}}`;
    });
    currentScreenFields.forEach((f) => {
      actionPayload[f.name] = `\${form.${f.name}}`;
    });

    const hasFooter = screen.showFooter !== false && !!screen.buttonText?.trim();
    if (hasFooter) {
      children.push({
        type: 'Footer',
        label: screen.buttonText.trim(),
        'on-click-action': isLast
          ? {
              name: 'complete',
              payload: actionPayload,
            }
          : {
              name: 'navigate',
              next: { type: 'screen', name: nextScreenId },
              payload: actionPayload,
            },
      });
    }

    // Forward this screen's fields to subsequent screens
    currentScreenFields.forEach((f) => forwardedFields.push(f));

    const screenObj: Record<string, unknown> = {
      id: screenIds[sIdx],
      title: screen.name || config.title || `Pantalla ${sIdx + 1}`,
      ...(Object.keys(incomingData).length > 0 ? { data: incomingData } : {}),
      layout: {
        type: 'SingleColumnLayout',
        children,
      },
    };

    if (isLast) {
      screenObj.terminal = true;
      screenObj.success = true;
    }

    return screenObj;
  });

  return {
    version: '6.0',
    screens,
  };
};

export const generateWhatsAppFlowJSONString = (config: VisualFlowConfig): string => {
  return JSON.stringify(generateWhatsAppFlowJSON(config), null, 2);
};

export const exportWhatsAppFlowToTxtFile = (config: VisualFlowConfig): void => {
  const jsonStr = generateWhatsAppFlowJSONString(config);
  const blob = new Blob([jsonStr], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeTitle = (config.title || 'WhatsApp_Flow').replace(/[^a-zA-Z0-9_-]+/g, '_');
  a.href = url;
  a.download = `Flow_JSON_${safeTitle}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const DEFAULT_VISUAL_FLOW: VisualFlowConfig = {
  title: 'Consulta de Factura',
  triggerButtonText: 'Consultar ahora',
  footerText: 'Administrado por Clarobot Honduras.',
  changeType: 'nuevo',
  generalNotes: '',
  screens: [
    {
      id: 'scr_default_1',
      name: 'Validación de Datos',
      blocks: [
        { id: 'blk_d1', type: 'textoLogo', label: 'Consulta tu factura en segundos' },
        { id: 'blk_d2', type: 'heading', label: 'Ingresa tus datos' },
        { id: 'blk_d3', type: 'texto', label: 'Valida tu número Claro para mostrarte el detalle de tu última factura.' },
        { id: 'blk_d4', type: 'select', label: 'Tipo de servicio', options: ['Móvil Pospago', 'Claro Hogar', 'Corporativo'] },
        { id: 'blk_d5', type: 'numero', label: 'Número de línea o cuenta' },
        { id: 'blk_d6', type: 'caption', label: 'Te enviaremos un código de 6 dígitos por SMS.' },
      ],
      buttonText: 'Enviar código',
      devNotes: '',
    },
    {
      id: 'scr_default_2',
      name: 'Verificación OTP',
      blocks: [
        { id: 'blk_d7', type: 'heading', label: '¡Verifica tu número!' },
        { id: 'blk_d8', type: 'texto', label: 'Ingresa el **código de 6 dígitos** que enviamos por SMS. Es válido por 15 minutos.' },
        { id: 'blk_d9', type: 'otp', label: 'Código SMS' },
        { id: 'blk_d10', type: 'check', label: 'Deseo recibir mi factura mensual por WhatsApp' },
      ],
      buttonText: 'Consultar factura',
      devNotes: '',
    },
  ],
};

export interface FlowTemplate {
  id: string;
  name: string;
  description: string;
  config: VisualFlowConfig;
}

export const FLOW_TEMPLATES: FlowTemplate[] = [
  {
    id: 'tpl_factura',
    name: 'Consulta de Factura (2 pantallas)',
    description: 'Selección de servicio, teléfono y validación OTP.',
    config: DEFAULT_VISUAL_FLOW,
  },
  {
    id: 'tpl_averia',
    name: 'Reporte de Avería / Soporte',
    description: 'Tipo de falla, dirección, comentario y foto del módem.',
    config: {
      title: 'Soporte Técnico',
      triggerButtonText: 'Reportar falla',
      footerText: 'Administrado por Clarobot Honduras.',
      changeType: 'nuevo',
      generalNotes: 'Al enviar, debe crear ticket en CRM y devolver número de gestión en el chat.',
      screens: [
        {
          id: 'tpl_av_1',
          name: 'Detalle del problema',
          blocks: [
            { id: 'av1', type: 'textoLogo', label: 'Soporte Técnico Claro Hogar' },
            { id: 'av2', type: 'heading', label: '¿Qué problema presentas?' },
            { id: 'av3', type: 'radio', label: 'Tipo de falla', options: ['Sin servicio de Internet', 'Internet lento / intermitente', 'Sin señal de TV', 'Problemas con WiFi'] },
            { id: 'av4', type: 'numero', label: 'Número de contacto' },
          ],
          buttonText: 'Siguiente',
          devNotes: '',
        },
        {
          id: 'tpl_av_2',
          name: 'Evidencia y Comentarios',
          blocks: [
            { id: 'av5', type: 'heading', label: 'Información adicional' },
            { id: 'av6', type: 'textarea', label: 'Cuéntanos brevemente qué ocurre' },
            { id: 'av7', type: 'camara', label: 'Foto de las luces del módem (opcional)' },
            { id: 'av8', type: 'fecha', label: 'Fecha disponible para visita técnica' },
          ],
          buttonText: 'Enviar reporte',
          devNotes: 'La foto debe ser opcional para no bloquear el envío.',
        },
      ],
    },
  },
  {
    id: 'tpl_paquetes',
    name: 'Compra de Superpacks',
    description: 'Tarjetas de ofertas, selección y confirmación.',
    config: {
      title: 'Superpacks Claro',
      triggerButtonText: 'Ver Superpacks',
      footerText: 'Administrado por Clarobot Honduras.',
      changeType: 'nuevo',
      generalNotes: '',
      screens: [
        {
          id: 'tpl_pk_1',
          name: 'Catálogo de Paquetes',
          blocks: [
            { id: 'pk1', type: 'textoLogo', label: 'Elige tu Superpack ideal' },
            { id: 'pk2', type: 'card', label: 'Superpack 3 Días', subtitle: '4GB + WhatsApp y Facebook ilimitado', price: 'L. 55' },
            { id: 'pk3', type: 'card', label: 'Superpack 7 Días', subtitle: '10GB + Redes Sociales ilimitadas', price: 'L. 120' },
            { id: 'pk4', type: 'radio', label: 'Selecciona tu paquete', options: ['Superpack 3 Días - L. 55', 'Superpack 7 Días - L. 120'] },
          ],
          buttonText: 'Continuar',
          devNotes: '',
        },
        {
          id: 'tpl_pk_2',
          name: 'Confirmar Compra',
          blocks: [
            { id: 'pk5', type: 'heading', label: 'Confirma tu recarga' },
            { id: 'pk6', type: 'numero', label: 'Número a recargar' },
            { id: 'pk7', type: 'select', label: 'Método de pago', options: ['Saldo principal', 'Tarjeta de crédito/débito', 'Cargo a factura'] },
            { id: 'pk8', type: 'check', label: 'Confirmo que el número ingresado es correcto' },
          ],
          buttonText: 'Comprar ahora',
          devNotes: '',
        },
      ],
    },
  },
  {
    id: 'tpl_auth_error',
    name: 'Autenticación + Pantalla de Error',
    description: 'Ideal para especificar flujos felices y mensajes de error.',
    config: {
      title: 'Autenticación Claro',
      triggerButtonText: 'Validar identidad',
      footerText: 'Administrado por Clarobot Honduras.',
      changeType: 'modificacion',
      generalNotes: 'Actualizar mensaje de error cuando el número no pertenece a Claro.',
      screens: [
        {
          id: 'tpl_ae_1',
          name: 'Ingreso de Número',
          blocks: [
            { id: 'ae1', type: 'heading', label: 'Autenticación Claro' },
            { id: 'ae2', type: 'texto', label: 'Para ayudarte, primero validaré el número que quieres consultar.' },
            { id: 'ae3', type: 'numero', label: 'Número Celular (8 dígitos)' },
            { id: 'ae4', type: 'caption', label: 'Se enviará un código de 6 dígitos por SMS.' },
          ],
          buttonText: 'Enviar SMS',
          devNotes: '',
        },
        {
          id: 'tpl_ae_2',
          name: 'Error: No es Claro',
          blocks: [
            { id: 'ae5', type: 'error', label: 'Tu número no pertenece a Claro.' },
            { id: 'ae6', type: 'texto', label: 'Pero un asesor podrá ayudarte a continuar tu consulta.' },
            { id: 'ae7', type: 'link', label: 'Ir con un asesor' },
          ],
          buttonText: 'Consultar otro número',
          devNotes: 'Texto actualizado según revisión de UX.',
        },
      ],
    },
  },
];
