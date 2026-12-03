import { FlowStep } from '../types';

export type FlowLineType = 'heading' | 'subheading' | 'texto' | 'caption' | 'input' | 'button' | 'logo' | 'error' | 'link';

export interface ClassifiedFlowLine {
  type: FlowLineType;
  label: string;
  original: string;
}

export const classifyFlowLine = (line: string): ClassifiedFlowLine => {
  const trimmed = line.trim();
  if (!trimmed) return { type: 'texto', label: '', original: line };

  if (/^TextoLogo\s*:/i.test(trimmed)) {
    return { type: 'logo', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }
  if (/^(?:Heading|TextHeading)\s*:/i.test(trimmed)) {
    return { type: 'heading', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }
  if (/^(?:Subheading|TextSubheading)\s*:/i.test(trimmed)) {
    return { type: 'subheading', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }
  if (/^(?:Texto|TextBody)\s*:/i.test(trimmed)) {
    return { type: 'texto', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }
  if (/^(?:Caption|TextCaption)\s*:/i.test(trimmed)) {
    return { type: 'caption', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }
  if (/^(?:Error|ErrorMsg|MensajeError|error-message)\s*:/i.test(trimmed)) {
    return { type: 'error', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }
  if (/^(?:Enlace|Link|Url|EmbeddedLink)\s*:/i.test(trimmed)) {
    return { type: 'link', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }
  if (/^(?:Boton|Button|Footer)\s*:/i.test(trimmed)) {
    return { type: 'button', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }
  if (/^(?:Input|TextInput|Numero|Número|Number|TextArea|Fecha|DatePicker|Select|Dropdown|Radio|RadioButtonsGroup|MultiCheck|CheckboxGroup|Nombre|Adjuntar|DocumentPicker|Camara|PhotoPicker|Otp|Password|Telefono|Teléfono|Correo|Phone|Email|Celular)\s*:/i.test(trimmed)) {
    return { type: 'input', label: trimmed.slice(trimmed.indexOf(':') + 1).trim(), original: line };
  }

  // Lines WITHOUT prefix: decide if display text or input field
  const promptKeywords = /ingres|escrib|seleccion|digita|número|numero|telefono|teléfono|celular|correo|email|código|codigo|otp|pass|contraseñ|dni|identid|cedula|nombre|apellido|fecha/i;

  if (!trimmed.includes(':')) {
    if (/^[¡!#]/.test(trimmed) || /^Paso\s+\d/i.test(trimmed)) {
      return { type: 'subheading', label: trimmed, original: line };
    }
    // Long explanatory texts or sentences
    if (trimmed.length > 40 || /^Se\s+enviar/i.test(trimmed) || /^Para\s+/i.test(trimmed) || /^Por\s+favor/i.test(trimmed)) {
      return { type: 'texto', label: trimmed, original: line };
    }
    // Titles or headers without field prompt words
    if (!promptKeywords.test(trimmed)) {
      return { type: 'heading', label: trimmed, original: line };
    }
  }

  return { type: 'input', label: trimmed.replace(/^(?:Input|Numero|Número)\s*:/i, '').trim(), original: line };
};

export const isInputField = (item: string): boolean => {
  return classifyFlowLine(item).type === 'input';
};

export const normalizeFlowPages = (rawPages: string[][] | undefined, defaultButtonText: string = 'Enviar', flowType?: string, preformErrorType?: string): string[][] => {
  const validPages = (rawPages || []).filter(p => p.some(i => i.trim().length > 0));
  
  if (validPages.length === 0) {
    if (flowType === 'preform_error') {
      if (preformErrorType === 'no_claro') {
        return [
          [
            'Heading: Autenticación Claro',
            'Texto: Para ayudarte, primero validaré el número que quieres consultar.',
            'Numero: Número Celular (8 dígitos)',
            'Caption: Se enviará un código de 6 dígitos a su número por SMS',
            'Boton: Enviar SMS'
          ],
          [
            'Error: Tu número no pertenece a Claro',
            'Texto: Pero un asesor podrá ayudarte a continuar tu consulta',
            'Boton: Ir con un asesor',
            'Boton: Consultar otro numero'
          ]
        ];
      }

      if (preformErrorType === 'expired') {
        return [
          [
            'Heading: Autenticación Claro',
            'Texto: Para ayudarte, primero validaré el número que quieres consultar.',
            'Numero: Número Celular (8 dígitos)',
            'Caption: Se enviará un código de 6 dígitos a su número por SMS',
            'Boton: Enviar SMS'
          ],
          [
            'Heading: ¡Verifica tu número!',
            'Texto: Ahora ingresa el **código** que llegó a tu número por SMS. Toma en cuenta que es válido por 15 minutos 👇',
            'Otp: Código',
            'Error: La contraseña expiró . Vuelve a intentar tu consulta ',
            'Boton: Reintentar'
          ]
        ];
      }

      return [
        [
          'Heading: Autenticación Claro',
          'Texto: Para ayudarte, primero validaré el número que quieres consultar.',
          'Numero: Número Celular (8 dígitos)',
          'Caption: Se enviará un código de 6 dígitos a su número por SMS',
          'Boton: Enviar SMS'
        ],
        [
          'Heading: ¡Verifica tu número!',
          'Texto: Ahora ingresa el **código** que llegó a tu número por SMS. Toma en cuenta que es válido por 15 minutos 👇',
          'Otp: Código',
          'Error: El código ingresado es incorrecto, por favor, vuelve a intentarlo.',
          'Boton: Volver a intentar'
        ],
        [
          'Heading: ¡Lo siento!',
          'Error: Has excedido el límite de intentos. Un asesor podrá ayudarte.',
          'Boton: Ir con un asesor',
          'Boton: Volver al chat'
        ]
      ];
    }

    return [
      [
        'Heading: Autenticación Claro',
        'Texto: Para ayudarte, primero validaré el número que quieres consultar.',
        'Numero: Número Celular (8 dígitos)',
        'Caption: Se enviará un código de 6 dígitos a su número por SMS',
        'Boton: Enviar SMS'
      ],
      [
        'Heading: ¡Verifica tu número!',
        'Texto: Ahora ingresa el **código** que llegó a tu número por SMS. Toma en cuenta que es válido por 15 minutos 👇',
        'Otp: Código',
        'Boton: Confirmar'
      ],
      [
        'Heading: ¡Verifica tu número!',
        'Texto: Ahora ingresa el **código** que llegó a tu número por SMS. Toma en cuenta que es válido por 15 minutos 👇',
        'Otp: Código',
        'Error: La contraseña expiró . Vuelve a intentar tu consulta ',
        'Boton: Reintentar'
      ]
    ];
  }

  const finalPages: string[][] = [];
  const shouldAutoSplitInputs = flowType === 'preform' || flowType === 'preform_error';

  validPages.forEach((page) => {
    if (!shouldAutoSplitInputs) {
      finalPages.push(page);
      return;
    }

    // Find all input items in this page (Preform Web Chat splits 1 input per step)
    const inputIndices: number[] = [];
    page.forEach((item, idx) => {
      if (isInputField(item)) {
        inputIndices.push(idx);
      }
    });

    // If 1 or 0 input fields, keep page as is
    if (inputIndices.length <= 1) {
      finalPages.push(page);
    } else {
      // Split page into sequential sub-pages for each input field
      inputIndices.forEach((inputIdx, stepI) => {
        const subPage: string[] = [];
        
        // Include preceding display elements
        const startIdx = stepI === 0 ? 0 : inputIndices[stepI - 1] + 1;
        for (let i = startIdx; i < inputIdx; i++) {
          const item = page[i];
          if (!isInputField(item) && !/^(?:Boton|Button)\s*:/i.test(item.trim())) {
            subPage.push(item);
          }
        }

        // Add the input field
        subPage.push(page[inputIdx]);

        // Include any immediate caption/text right after input if it's not a button or input
        if (inputIdx + 1 < page.length && !isInputField(page[inputIdx + 1]) && !/^(?:Boton|Button)\s*:/i.test(page[inputIdx + 1].trim())) {
          subPage.push(page[inputIdx + 1]);
        }

        // Add button: if not last step, "Boton: Enviar SMS" for phone else "Boton: Continuar", else preserve existing button or default
        const isLastStep = stepI === inputIndices.length - 1;
        const existingButton = page.find(item => /^(?:Boton|Button)\s*:/i.test(item.trim()));
        if (!isLastStep) {
          const inputLabel = page[inputIdx];
          const isPhone = /numero|número|telefono|teléfono|móvil|movil|celular/i.test(inputLabel);
          subPage.push(isPhone ? 'Boton: Enviar SMS' : 'Boton: Continuar');
        } else if (existingButton) {
          subPage.push(existingButton);
        } else {
          subPage.push(`Boton: ${defaultButtonText || 'Enviar'}`);
        }

        finalPages.push(subPage);
      });
    }
  });

  return finalPages;
};

export const parseNaturalFlow = (text: string): FlowStep[] => {
  // Normalize line endings to \n
  const normalizedText = text.replace(/\r\n|\r|\u2028|\u2029/g, '\n');
  const lines = normalizedText.split('\n');
  const steps: FlowStep[] = [];
  let lastTextStep: FlowStep | null = null;
  let currentFlow: FlowStep | null = null;
  let currentInlineCard: FlowStep | null = null;

  lines.forEach((line) => {
    const trimmedLine = line.trim();
    if (!trimmedLine && !currentFlow) {
      currentInlineCard = null;
      return;
    }

    const botMatch = trimmedLine.match(/^(?:Bot|🤖|Sistema):\s*(.*)/i);
    const userMatch = trimmedLine.match(/^(?:Cliente|Usuario|Yo):\s*(.*)/i);
    const optionMatch = trimmedLine.match(/^(?:Botones|Opciones|Elegir):\s*(.*)/i);
    const listMatch = trimmedLine.match(/^(?:Lista|Menu|Menú):\s*(.*)/i);
    const preformErrorMatch = trimmedLine.match(/^(?:Preform\s*error|PreForm\s*error|Preformulario\s*error|PreformError|Preform_error)(?:\s+(?:no\s*claro|no\s*es\s*claro|numero|número|no\s*pertenece|no_claro|asesor|expirad[ao]|expir[oó]|vencid[ao]|venci[oó]|tiempo|vigencia|contraseñ[aa]\s*expirad[ao]))?:\s*(.*)/i);
    const preformMatch = trimmedLine.match(/^(?:Preform|PreForm|Preformulario):\s*(.*)/i);
    const flowMatch = trimmedLine.match(/^(?:Flow|Formulario):\s*(.*)/i);
    const surveyMatch = trimmedLine.match(/^(?:Encuesta):\s*(.*)/i);
    const imageBotMatch = trimmedLine.match(/^(?:Imagen Bot)(?:\s+Horizontal)?:\s*(.*)/i);
    const imageClienteMatch = trimmedLine.match(/^(?:Imagen Cliente)(?:\s+Horizontal)?:\s*(.*)/i);
    // Generic 'Imagen:' in chat will be treated as Cliente for now, but user wants them separated.
    const imageGenericMatch = trimmedLine.match(/^(?:Imagen|Foto|Img)(?:\s+Horizontal)?:\s*(.*)/i);
    const headingMatch = trimmedLine.match(/^Heading:\s*(.*)/i);
    const subheadingMatch = trimmedLine.match(/^Subheading:\s*(.*)/i);
    const textoMatch = trimmedLine.match(/^Texto:\s*(.*)/i);
    const captionMatch = trimmedLine.match(/^Caption:\s*(.*)/i);
    const botonMatch = trimmedLine.match(/^(?:Boton|Button|Footer):\s*(.*)/i);
    const inlineFieldMatch = trimmedLine.match(/^(?:Input|TextInput|Correo|Email|Password|Numero|Número|Number|Telefono|Teléfono|Celular|Otp|TextArea|Fecha|DatePicker|Select|Dropdown|Radio|RadioButtonsGroup|Check|OptIn|MultiCheck|CheckboxGroup)\s*:\s*(.*)/i);
    const cajaMatch = trimmedLine.match(/^(?:Caja|FormWeb)\s*:\s*(.*)/i);

    // If we hit a new command that is NOT a flow element, close the current flow
    const isFlowElement = /^(?:TextoLogo|Heading|TextHeading|Subheading|TextSubheading|Texto|TextBody|Caption|TextCaption|Imagen|Image|Imagen Horizontal|Enlace|Link|Url|EmbeddedLink|Check|MultiCheck|CheckboxGroup|OptIn|Select|Dropdown|Radio|RadioButtonsGroup|Botones|Card|Numero|Número|Number|TextArea|Fecha|DatePicker|Boton|Button|Footer|SinFooter|NoFooter|Nombre|Adjuntar|DocumentPicker|Camara|PhotoPicker|Otp|Input|TextInput|Password|Correo|Email|Telefono|Teléfono|Celular|Error|ErrorMsg|MensajeError|error-message)\s*:/i.test(trimmedLine);
    const isFlowBreaker = botMatch || userMatch || preformErrorMatch || preformMatch || flowMatch || imageBotMatch || imageClienteMatch || listMatch || surveyMatch || cajaMatch;
    
    if (isFlowBreaker || (optionMatch && !isFlowElement)) {
      currentFlow = null;
    }

    // Close inline web card when hitting a non-field chat message
    if (!currentFlow && !inlineFieldMatch && !botonMatch && !cajaMatch) {
      currentInlineCard = null;
    }

    if (botMatch) {
      lastTextStep = { type: 'bot', text: botMatch[1].trim() };
      steps.push(lastTextStep);
    } else if (userMatch) {
      lastTextStep = { type: 'user', text: userMatch[1].trim() };
      steps.push(lastTextStep);
    } else if (imageBotMatch) {
      lastTextStep = null;
      const isHorizontal = trimmedLine.toLowerCase().includes('horizontal');
      steps.push({ type: 'image', esMio: false, imageType: isHorizontal ? 'horizontal' : 'square' });
    } else if (imageClienteMatch) {
      lastTextStep = null;
      const isHorizontal = trimmedLine.toLowerCase().includes('horizontal');
      steps.push({ type: 'image', esMio: true, imageType: isHorizontal ? 'horizontal' : 'square' });
    } else if (preformErrorMatch) {
      lastTextStep = null;
      const isNoClaro = /no\s*claro|no\s*pertenece|no\s*es\s*claro|no_claro|número\s*no|numero\s*no/i.test(trimmedLine);
      const isExpired = /expirad[ao]|expir[oó]|vencid[ao]|venci[oó]|tiempo|vigencia|contraseñ[aa]\s*expirad[ao]|15\s*min/i.test(trimmedLine);
      const parts = preformErrorMatch[1].split(/[|│｜]/);
      const title = parts[0] && parts[0].trim() ? parts[0].trim() : 'Autenticación Claro';
      const buttonText = parts[1] && parts[1].trim() 
        ? parts[1].trim() 
        : (isNoClaro ? 'Ir con un asesor' : isExpired ? 'Reintentar' : 'Volver a intentar');
      const errorMessage = parts[2] && parts[2].trim() 
        ? parts[2].trim() 
        : (isNoClaro ? 'Tu número no pertenece a Claro' : isExpired ? 'La contraseña expiró . Vuelve a intentar tu consulta ' : 'El código ingresado es incorrecto, por favor, vuelve a intentarlo.');
      currentFlow = { 
        type: 'preform_error', 
        isPreform: true, 
        isPreformError: true, 
        preformErrorType: isNoClaro ? 'no_claro' : isExpired ? 'expired' : 'otp_limit',
        title, 
        buttonText, 
        errorMessage, 
        pages: [[]] 
      };
      steps.push(currentFlow);
    } else if (preformMatch) {
      lastTextStep = null;
      const parts = preformMatch[1].split(/[|│｜]/);
      const title = parts[0] && parts[0].trim() ? parts[0].trim() : 'Autenticación Claro';
      const buttonText = parts[1] && parts[1].trim() ? parts[1].trim() : 'Enviar SMS';
      currentFlow = { type: 'preform', isPreform: true, title, buttonText, pages: [[]] };
      steps.push(currentFlow);
    } else if (flowMatch) {
      lastTextStep = null;
      const parts = flowMatch[1].split(/[|│｜]/);
      const title = parts[0] && parts[0].trim() ? parts[0].trim() : 'Consultar saldo';
      const buttonText = parts[1] && parts[1].trim() ? parts[1].trim() : 'Consultar saldo';
      currentFlow = { type: 'flow', isPreform: false, title, buttonText, pages: [[]] };
      steps.push(currentFlow);
    } else if (surveyMatch) {
      const parts = surveyMatch[1].split(/[|│｜]/);
      const title = parts[0].trim();
      const buttonText = parts[1] ? parts[1].trim() : 'Responder Encuesta';
      lastTextStep = { type: 'survey', title, buttonText };
      steps.push(lastTextStep);
    } else if (listMatch) {
      lastTextStep = null;
      const parts = listMatch[1].split(/[|│｜]/);
      const buttonText = parts[0].trim();
      const optsPart = parts[1] || '';
      let opts: string[] = [];
      const quoteMatches = optsPart.match(/"([^"]+)"/g);
      if (quoteMatches) {
        opts = quoteMatches.map((m) => m.replace(/"/g, ''));
      } else {
        opts = optsPart
          .split(/[,|│｜]/)
          .map((s) => s.trim())
          .filter((s) => s !== '');
      }
      steps.push({ type: 'list', buttonText, options: opts });
    } else if (currentFlow && currentFlow.pages) {
      if (trimmedLine === '---') {
        currentFlow.pages.push([]);
      } else {
        const lastPage = currentFlow.pages[currentFlow.pages.length - 1];
        const hasPrefix = isFlowElement;
        
        if (lastPage.length > 0 && !hasPrefix) {
          // It's a continuation (even if empty)
          lastPage[lastPage.length - 1] += '\n' + line;
        } else if (trimmedLine) {
          // It's a new item with prefix or first item
          lastPage.push(trimmedLine);
        }
      }
    } else if (cajaMatch) {
      lastTextStep = null;
      currentInlineCard = {
        type: 'web_card',
        title: cajaMatch[1].trim(),
        pages: [[]],
      };
      steps.push(currentInlineCard);
    } else if (!currentFlow && inlineFieldMatch) {
      lastTextStep = null;
      if (!currentInlineCard) {
        currentInlineCard = {
          type: 'web_card',
          title: '',
          pages: [[]],
        };
        steps.push(currentInlineCard);
      }
      currentInlineCard.pages![0].push(trimmedLine);
    } else if (!currentFlow && botonMatch && currentInlineCard) {
      currentInlineCard.pages![0].push(trimmedLine);
      currentInlineCard.buttonText = botonMatch[1].trim();
      currentInlineCard = null;
    } else if (optionMatch) {
      lastTextStep = null;
      let opts: string[] = [];
      const quoteMatches = optionMatch[1].match(/"([^"]+)"/g);
      if (quoteMatches) {
        opts = quoteMatches.map((m) => m.replace(/"/g, ''));
      } else {
        opts = optionMatch[1].split(/[,|│｜]/).map((s) => s.trim());
      }
      steps.push({ type: 'options', texts: opts });
    } else if (headingMatch) {
      lastTextStep = { type: 'heading', text: headingMatch[1].trim() };
      steps.push(lastTextStep);
    } else if (subheadingMatch) {
      lastTextStep = { type: 'subheading', text: subheadingMatch[1].trim() };
      steps.push(lastTextStep);
    } else if (textoMatch) {
      lastTextStep = { type: 'texto', text: textoMatch[1].trim() };
      steps.push(lastTextStep);
    } else if (captionMatch) {
      lastTextStep = { type: 'caption', text: captionMatch[1].trim() };
      steps.push(lastTextStep);
    } else if (imageGenericMatch && !imageBotMatch && !imageClienteMatch) {
      lastTextStep = null;
      const isHorizontal = trimmedLine.toLowerCase().includes('horizontal');
      steps.push({ type: 'image', esMio: false, imageType: isHorizontal ? 'horizontal' : 'square' });
    } else if (lastTextStep && ['bot', 'user', 'heading', 'subheading', 'texto', 'caption'].includes(lastTextStep.type)) {
      lastTextStep.text += '\n' + line;
    } else if (lastTextStep && lastTextStep.type === 'survey') {
      const parts = line.split(/[|│｜]/);
      if (parts.length > 1) {
        lastTextStep.title += '\n' + parts[0].trim();
        lastTextStep.buttonText = parts[parts.length - 1].trim();
      } else {
        lastTextStep.title += '\n' + line;
      }
    }
  });

  // Final trim for each step text, normalize flow pages, and assign unique IDs
  steps.forEach((s, idx) => {
    if (s.text) s.text = s.text.trim();
    if (s.type === 'flow' || s.type === 'preform' || s.type === 'preform_error') {
      s.pages = normalizeFlowPages(
        s.pages, 
        s.buttonText || (s.type === 'preform_error' ? (s.preformErrorType === 'no_claro' ? 'Ir con un asesor' : 'Volver a intentar') : s.type === 'preform' ? 'Enviar SMS' : 'Enviar'), 
        s.type,
        s.preformErrorType
      );
    }
    s.id = `${s.type}-${idx}`;
  });

  return steps;
};
