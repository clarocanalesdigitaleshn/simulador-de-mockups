import React, { useState } from 'react';
import {
  MessageSquare,
  Layout,
  Zap,
  ChevronDown,
  ChevronUp,
  Search,
  Copy,
  Check,
  PlusCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

interface FormatGuideProps {
  onInsertSnippet?: (snippet: string, replaceAll?: boolean) => void;
  onOpenVisualFlow?: () => void;
}

interface GuideItem {
  id: string;
  syntax: string;
  title: string;
  description: string;
  example: string;
  badge?: string;
}

const CHAT_ITEMS: GuideItem[] = [
  {
    id: 'bot',
    syntax: 'Bot: [mensaje]',
    title: 'Mensaje del Bot',
    description: 'Burbuja izquierda (ClaroBot). Soporta **negrita** y enlaces automáticos (www.claro.com.hn).',
    example: 'Bot: ¡Hola! Soy **ClaroBot**, ¿en qué te ayudo hoy?',
  },
  {
    id: 'cliente',
    syntax: 'Cliente: [mensaje]',
    title: 'Mensaje del Cliente',
    description: 'Burbuja derecha (usuario).',
    example: 'Cliente: Quiero consultar mi factura',
  },
  {
    id: 'botones',
    syntax: 'Botones: Op1, Op2, Op3',
    title: 'Botones rápidos',
    description: 'Hasta 3 botones clicables debajo del mensaje. Separa con comas o barras (|).',
    example: 'Botones: Consultar factura, Comprar paquete, Hablar con asesor',
  },
  {
    id: 'lista',
    syntax: 'Lista: Título | Op1, Op2, Op3',
    title: 'Menú desplegable (Lista)',
    description: 'Abre una ventana inferior con varias opciones seleccionables.',
    example: 'Lista: Ver opciones | Móvil Prepago, Móvil Pospago, Claro Hogar, Soporte',
  },
  {
    id: 'img_bot',
    syntax: 'Imagen Bot: [url opcional]',
    title: 'Imagen del Bot',
    description: 'Envía imagen cuadrada (o usa "Imagen Bot Horizontal:"). Haz clic en el cuadro para subir foto.',
    example: 'Imagen Bot Horizontal: ',
  },
  {
    id: 'img_cli',
    syntax: 'Imagen Cliente: [url opcional]',
    title: 'Imagen del Cliente',
    description: 'Envía imagen desde el lado del cliente (o "Imagen Cliente Horizontal:").',
    example: 'Imagen Cliente: ',
  },
  {
    id: 'web_inline_card',
    syntax: 'Correo: / Password: / Input: / Select: / Radio: / Check: / Boton:',
    title: 'Cajas de Texto y Selección en Web Chat (Conversación continua)',
    description: 'Escribe los campos directo en el chat (sin Flow ni páginas) y se agrupan automáticamente en una tarjeta blanca estilo ClaroBot Web. Usa __texto__ para enlaces subrayados.',
    example: `Bot: ¡Genial! 😀 Ingresa tu **Correo** y **contraseña**, o haz clic en __recuperar contraseña__
Correo: Correo
Password: Contraseña
Select: Tipo de servicio | Móvil | Hogar
Boton: Enviar`,
  },
  {
    id: 'encuesta',
    syntax: 'Encuesta: [Texto] | [Botón]',
    title: 'Enlace de Encuesta Qualtrics',
    description: 'Inserta el botón para abrir la encuesta tNPS o Binaria configurada arriba.',
    example: 'Encuesta: ✨ ¡Tu opinión nos ayuda a mejorar! | Evaluar ahora',
  },
];

const FLOW_ITEMS: GuideItem[] = [
  {
    id: 'flow_start',
    syntax: 'Flow: [Título] | [Botón en chat]',
    title: 'Iniciar un WhatsApp Flow',
    description: 'Crea la tarjeta en el chat que abre la ventana del Flow. Usa "---" en una línea sola para agregar otra pantalla.',
    example: `Flow: Consulta de Factura | Consultar ahora
TextoLogo: Facturación Claro
Heading: Ingresa tus datos
Numero: Número Celular (8 dígitos)
Boton: Continuar
---
Heading: ¡Verifica tu número!
Otp: Código SMS
Boton: Consultar`,
    badge: 'Estructura',
  },
  {
    id: 'flow_logo',
    syntax: 'TextoLogo: [texto opcional] | [url imagen opcional]',
    title: 'Banner / Encabezado (Image)',
    description: 'Componente Meta: Image (scale-type: cover). Sube cualquier imagen en el Constructor Visual, haz clic directo en el banner del teléfono o pega una URL tras "|".',
    example: 'TextoLogo: Gestiona tu servicio en segundos',
    badge: 'Image',
  },
  {
    id: 'flow_texts',
    syntax: 'Heading: / Subheading: / Texto: / Caption:',
    title: 'TextHeading, TextSubheading, TextBody, TextCaption',
    description: 'Mapeo oficial de Meta: Heading → TextHeading, Subheading → TextSubheading, Texto → TextBody, Caption → TextCaption. Soportan **negrita**.',
    example: `Heading: Datos personales
Subheading: Paso 1 de 2
Texto: Completa la información para **validar tu cuenta**.
Caption: Tus datos están protegidos.`,
    badge: 'Text*',
  },
  {
    id: 'flow_inputs',
    syntax: 'Input: / Numero: / Correo: / Otp: / Password: / TextArea: / Fecha:',
    title: 'TextInput, TextArea y DatePicker',
    description: 'Mapeo oficial: Input → TextInput (text), Numero → TextInput (phone), Correo → TextInput (email), Otp → TextInput (passcode), Password → TextInput (password), TextArea → TextArea, Fecha → DatePicker.',
    example: `Input: Nombre completo
Numero: Número Celular (8 dígitos)
Correo: Correo electrónico
Fecha: Fecha de visita
TextArea: Comentarios adicionales`,
    badge: 'TextInput / DatePicker',
  },
  {
    id: 'flow_select',
    syntax: 'Select: Etiqueta | Op1 | Op2 | Op3',
    title: 'Dropdown (Lista desplegable)',
    description: 'Componente Meta: Dropdown. El primer texto es la etiqueta; los siguientes separados por "|" son las opciones.',
    example: 'Select: Tipo de servicio | Móvil Prepago | Móvil Pospago | Claro Hogar',
    badge: 'Dropdown',
  },
  {
    id: 'flow_radio',
    syntax: 'Radio: Op1 | Op2 | Op3',
    title: 'RadioButtonsGroup (Selección única)',
    description: 'Componente Meta: RadioButtonsGroup. Lista visible de opciones para elegir solo una.',
    example: 'Radio: Sin Internet | Internet lento | Sin señal TV',
    badge: 'RadioButtonsGroup',
  },
  {
    id: 'flow_checks',
    syntax: 'Check: / MultiCheck: / OptIn:',
    title: 'CheckboxGroup y OptIn',
    description: 'Mapeo oficial: MultiCheck → CheckboxGroup (selección múltiple), Check / OptIn → OptIn (casilla individual de aceptación o marketing).',
    example: `MultiCheck: Servicios | Internet | TV Digital | Telefonía
Check: Acepto los **Términos y Condiciones**
OptIn: Deseo recibir promociones por WhatsApp`,
    badge: 'CheckboxGroup / OptIn',
  },
  {
    id: 'flow_card',
    syntax: 'Card: Título | Descripción | Precio',
    title: 'Tarjeta de Plan / Oferta',
    description: 'Componente visual de oferta (en Meta se implementa con RadioButtonsGroup + descripción/imagen).',
    example: 'Card: Superpack 7 Días | 10GB + Redes Ilimitadas | L. 120',
    badge: 'Card',
  },
  {
    id: 'flow_error_link',
    syntax: 'Error: / Enlace: / Boton:',
    title: 'error-message, EmbeddedLink y Footer',
    description: 'Mapeo oficial: Error → error-message, Enlace → EmbeddedLink, Boton → Footer (botón principal fijo en la parte inferior de cada pantalla).',
    example: `Error: El código ingresado es incorrecto.
Enlace: Hablar con un asesor
Boton: Volver a intentar`,
    badge: 'EmbeddedLink / Footer',
  },
  {
    id: 'flow_media',
    syntax: 'Imagen: / Imagen Horizontal: / Adjuntar: / Camara:',
    title: 'Image, DocumentPicker y PhotoPicker',
    description: 'Mapeo oficial: Imagen → Image, Adjuntar → DocumentPicker (subir PDF/archivos), Camara → PhotoPicker (tomar o subir fotos).',
    example: `Adjuntar: Adjuntar comprobante de pago
Camara: Tomar foto del módem`,
    badge: 'PhotoPicker / DocumentPicker',
  },
];

const PREFORM_ITEMS: GuideItem[] = [
  {
    id: 'preform_std',
    syntax: 'Preform: [Título]',
    title: '1. Autenticación Estándar (Web Chat)',
    description: 'Preformulario inline paso a paso (1 campo por tarjeta) con número celular + código OTP.',
    example: `Preform: Autenticación Claro
Heading: Autenticación Claro
Texto: Para ayudarte, primero validaré el número que quieres consultar.
Numero: Número Celular (8 dígitos)
Caption: Se enviará un código de 6 dígitos a su número por SMS
Boton: Enviar SMS
---
Texto: ¡Gracias! Ahora ingresa el código que llegó a tu número por SMS. Toma en cuenta que es válido por 15 minutos
Otp: Código
Boton: Confirmar`,
  },
  {
    id: 'preform_err_nocl',
    syntax: 'Preform error no claro: [Título]',
    title: '2. Error: Número no pertenece a Claro',
    description: 'Muestra alerta roja y botones para ir con asesor o consultar otro número.',
    example: `Preform error no claro: Autenticación Claro
Heading: Autenticación Claro
Texto: Para ayudarte, primero validaré el número que quieres consultar.
Numero: Número Celular (8 dígitos)
Caption: Se enviará un código de 6 dígitos a su número por SMS
Boton: Enviar SMS
---
Error: Tu número no pertenece a Claro
Texto: Pero un asesor podrá ayudarte a continuar tu consulta
Boton: Ir con un asesor
Boton: Consultar otro numero`,
  },
  {
    id: 'preform_err_otp',
    syntax: 'Preform error: [Título]',
    title: '3. Error: Código OTP inválido / Límite',
    description: 'Simula intento fallido y pantalla de límite de intentos superado.',
    example: `Preform error: Autenticación Claro
Heading: Autenticación Claro
Texto: Para ayudarte, primero validaré el número que quieres consultar.
Numero: Número Celular (8 dígitos)
Caption: Se enviará un código de 6 dígitos a su número por SMS
Boton: Enviar SMS
---
Heading: ¡Verifica tu número!
Texto: Ahora ingresa el **código** que llegó a tu número por SMS. Toma en cuenta que es válido por 15 minutos 👇
Otp: Código
Error: El código ingresado es incorrecto, por favor, vuelve a intentarlo.
Boton: Volver a intentar
---
Heading: ¡Lo siento!
Error: Has excedido el límite de intentos. Un asesor podrá ayudarte.
Boton: Ir con un asesor
Boton: Volver al chat`,
  },
  {
    id: 'preform_err_exp',
    syntax: 'Preform error contraseña expirada: [Título]',
    title: '4. Error: Contraseña expirada (15 min)',
    description: 'Muestra mensaje de vencimiento y reinicia el flujo al pulsar Reintentar.',
    example: `Preform error contraseña expirada: Autenticación Claro
Heading: Autenticación Claro
Texto: Para ayudarte, primero validaré el número que quieres consultar.
Numero: Número Celular (8 dígitos)
Caption: Se enviará un código de 6 dígitos a su número por SMS
Boton: Enviar SMS
---
Heading: ¡Verifica tu número!
Texto: Ahora ingresa el **código** que llegó a tu número por SMS. Toma en cuenta que es válido por 15 minutos 👇
Otp: Código
Error: La contraseña expiró. Vuelve a intentar tu consulta.
Boton: Reintentar`,
  },
];

const TEMPLATE_ITEMS: GuideItem[] = [
  {
    id: 'tpl_chat_factura',
    syntax: 'Chat + WhatsApp Flow completo',
    title: 'Consulta de Factura con Flow (2 pantallas)',
    description: 'Conversación completa lista para simular o exportar.',
    example: `Cliente: Hola, quiero ver mi factura
Bot: ¡Hola! Con gusto te ayudo a consultar tu factura de **Claro**.
Bot: Presiona el botón para validar tus datos de forma segura 👇
Flow: Consulta de Factura | Consultar factura
TextoLogo: Facturación Claro
Heading: Ingresa tus datos
Select: Tipo de servicio | Móvil Pospago | Claro Hogar
Numero: Número de línea (8 dígitos)
Caption: Te enviaremos un código SMS de 6 dígitos.
Boton: Enviar código
---
Heading: ¡Verifica tu número!
Texto: Ingresa el **código** recibido por SMS.
Otp: Código SMS
Boton: Ver mi factura`,
  },
  {
    id: 'tpl_chat_paquetes',
    syntax: 'Chat + Lista + Botones',
    title: 'Compra de Superpacks',
    description: 'Ejemplo rápido con menú desplegable y botones de confirmación.',
    example: `Cliente: Quiero comprar un paquete de internet
Bot: ¡Claro que sí! Selecciona el **Superpack** que prefieres:
Lista: Ver Superpacks | 1GB x 1 día (L.25), 4GB x 3 días (L.55), 10GB x 7 días (L.120)
Cliente: 10GB x 7 días (L.120)
Bot: Excelente elección. ¿Confirmas la compra de **10GB x 7 días** por **L.120**?
Botones: Sí confirmar, Elegir otro`,
  },
];

export const FormatGuide: React.FC<FormatGuideProps> = ({ onInsertSnippet, onOpenVisualFlow }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<'chat' | 'flow' | 'preform' | 'plantillas'>('flow');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const itemsMap = {
    chat: CHAT_ITEMS,
    flow: FLOW_ITEMS,
    preform: PREFORM_ITEMS,
    plantillas: TEMPLATE_ITEMS,
  };

  const allItems = [...CHAT_ITEMS, ...FLOW_ITEMS, ...PREFORM_ITEMS, ...TEMPLATE_ITEMS];
  const filteredItems = search.trim()
    ? allItems.filter(item =>
        `${item.title} ${item.syntax} ${item.description} ${item.example}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    : itemsMap[tab];

  const handleCopy = (item: GuideItem) => {
    navigator.clipboard.writeText(item.example);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="bg-[#1c1c21] border border-white/10 rounded-2xl overflow-hidden shadow-xl flex flex-col">
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setIsOpen(v => !v)}
        className="w-full px-5 py-4 bg-white/[0.02] hover:bg-white/[0.04] transition-all flex items-center justify-between cursor-pointer"
      >
        <div className="flex items-center gap-3 text-left">
          <div className="bg-[#DA291C]/20 p-2 rounded-xl text-[#DA291C]">
            <Zap size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              Guía Rápida de Formato
              <span className="text-[9px] bg-white/10 text-[#d1d7db] px-2 py-0.5 rounded-full font-semibold">
                Inserción en 1 clic
              </span>
            </h2>
            <p className="text-[11px] text-[#8696a0]">
              Todos los comandos de Chat, WhatsApp Flows y Preform explicados de forma clara
            </p>
          </div>
        </div>
        <div className="text-[#8696a0] flex items-center gap-1 text-xs font-bold">
          <span>{isOpen ? 'Ocultar' : 'Ver guía'}</span>
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-white/5 flex flex-col">
          {/* Tip Banner */}
          {onOpenVisualFlow && (
            <div className="mx-4 mt-4 p-3 rounded-xl bg-[#DA291C]/10 border border-[#DA291C]/25 flex items-center justify-between gap-3 flex-wrap">
              <p className="text-xs text-[#e9edef]">
                <strong className="text-[#ff7a70]">Tip:</strong> Ya no necesitas escribir Flows a mano. Usa el{' '}
                <strong>Constructor Visual</strong> para armar pantallas con clics y exportar el PPTX para Desarrollo.
              </p>
              <button
                type="button"
                onClick={onOpenVisualFlow}
                className="px-3 py-1.5 rounded-lg bg-[#DA291C] hover:bg-[#b81d13] text-white text-[11px] font-bold cursor-pointer shrink-0"
              >
                Abrir Constructor Visual
              </button>
            </div>
          )}

          {/* Search & Tabs */}
          <div className="p-4 pb-3 space-y-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8696a0]" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar comando (ej: select, radio, error, otp, lista, card)..."
                className="w-full bg-[#131317] text-white pl-9 pr-3 py-2 rounded-xl border border-white/10 focus:border-[#DA291C] outline-none text-xs"
              />
            </div>

            {!search.trim() && (
              <div className="flex gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setTab('flow')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    tab === 'flow' ? 'bg-[#DA291C] text-white' : 'bg-white/5 text-[#8696a0] hover:text-white'
                  }`}
                >
                  <Layout size={12} />
                  WhatsApp Flows ({FLOW_ITEMS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('chat')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    tab === 'chat' ? 'bg-[#DA291C] text-white' : 'bg-white/5 text-[#8696a0] hover:text-white'
                  }`}
                >
                  <MessageSquare size={12} />
                  Chat Básico ({CHAT_ITEMS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('preform')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    tab === 'preform' ? 'bg-[#DA291C] text-white' : 'bg-white/5 text-[#8696a0] hover:text-white'
                  }`}
                >
                  <ShieldAlert size={12} />
                  Preform Web ({PREFORM_ITEMS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('plantillas')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    tab === 'plantillas' ? 'bg-[#DA291C] text-white' : 'bg-white/5 text-[#8696a0] hover:text-white'
                  }`}
                >
                  <Sparkles size={12} />
                  Plantillas ({TEMPLATE_ITEMS.length})
                </button>
              </div>
            )}
          </div>

          {/* Items List */}
          <div className="px-4 pb-4 space-y-2.5 max-h-[520px] overflow-y-auto no-scrollbar">
            {filteredItems.length === 0 && (
              <p className="text-center text-xs text-[#8696a0] py-6">
                No se encontraron comandos para "{search}".
              </p>
            )}

            {filteredItems.map(item => (
              <div
                key={item.id}
                className="bg-white/[0.025] border border-white/8 rounded-xl p-3.5 space-y-2 hover:border-white/15 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-white">{item.title}</span>
                      {item.badge && (
                        <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#DA291C]/15 text-[#ff7a70]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <code className="text-[11px] text-[#53bdeb] font-mono block mt-0.5">{item.syntax}</code>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[#d1d7db] text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      title="Copiar ejemplo"
                    >
                      {copiedId === item.id ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                      {copiedId === item.id ? 'Copiado' : 'Copiar'}
                    </button>
                    {onInsertSnippet && (
                      <button
                        type="button"
                        onClick={() => onInsertSnippet(item.example, tab === 'plantillas')}
                        className="px-2 py-1 rounded-lg bg-[#DA291C]/20 hover:bg-[#DA291C] text-[#ff8a80] hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                        title={tab === 'plantillas' ? 'Cargar plantilla en el editor' : 'Insertar al final del editor'}
                      >
                        <PlusCircle size={11} />
                        {tab === 'plantillas' ? 'Usar' : 'Insertar'}
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-[11.5px] text-[#8696a0] leading-snug">{item.description}</p>

                <pre className="text-[10.5px] text-white/80 font-mono bg-black/35 p-2.5 rounded-lg overflow-x-auto leading-relaxed border border-white/5">
                  {item.example}
                </pre>
              </div>
            ))}
          </div>

          <div className="px-4 py-2.5 bg-white/[0.02] border-t border-white/5 flex justify-between items-center flex-wrap gap-2 text-[10px] text-[#8696a0]">
            <span>
              Nomenclatura alineada con{' '}
              <a
                href="https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#53bdeb] hover:underline font-semibold"
              >
                WhatsApp Cloud API / Flows (Meta)
              </a>
            </span>
            <span>Usa **texto** para negritas • --- para nueva pantalla</span>
          </div>
        </div>
      )}
    </div>
  );
};
