export type MessageType = 'bot' | 'user' | 'image' | 'options' | 'list' | 'flow' | 'preform' | 'preform_error' | 'web_card' | 'heading' | 'subheading' | 'texto' | 'caption' | 'survey';

export interface FlowStep {
  id?: string;
  type: MessageType;
  text?: string;
  esMio?: boolean;
  imageType?: 'square' | 'horizontal';
  texts?: string[];
  buttonText?: string;
  options?: string[];
  title?: string;
  pages?: string[][];
  imageUrl?: string;
  time?: string;
  isPreform?: boolean;
  isPreformError?: boolean;
  preformErrorType?: 'otp_limit' | 'no_claro' | 'expired' | 'custom';
  errorMessage?: string;
}

export interface ActiveFlow {
  title: string;
  buttonText: string;
  pages: string[][];
  currentPage: number;
  footerText?: string;
}

export type FlowBlockType =
  | 'textoLogo'
  | 'heading'
  | 'subheading'
  | 'texto'
  | 'caption'
  | 'input'
  | 'numero'
  | 'correo'
  | 'otp'
  | 'password'
  | 'textarea'
  | 'fecha'
  | 'select'
  | 'radio'
  | 'check'
  | 'multicheck'
  | 'optin'
  | 'card'
  | 'error'
  | 'link'
  | 'imagen'
  | 'imagenHorizontal'
  | 'adjuntar'
  | 'camara';

export interface FlowBlock {
  id: string;
  type: FlowBlockType;
  label: string;
  options?: string[];
  subtitle?: string;
  price?: string;
  imageUrl?: string;
}

export interface FlowScreen {
  id: string;
  name: string;
  blocks: FlowBlock[];
  buttonText: string;
  showFooter?: boolean;
  devNotes?: string;
}

export interface VisualFlowConfig {
  title: string;
  triggerButtonText: string;
  footerText: string;
  changeType: 'nuevo' | 'modificacion';
  generalNotes?: string;
  screens: FlowScreen[];
}

export interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  inputText: string;
  chatMode: 'whatsapp' | 'web' | 'messenger' | 'instagram';
  visualFlow: VisualFlowConfig;
  surveyConfig: SurveyConfig;
  binarySurveyConfig: SurveyConfig;
}

export interface SurveyQuestion {
  id: string;
  type: 'tnps' | 'csat' | 'text' | 'yesno' | 'ces';
  question: string;
  required: boolean;
  minLabel?: string;
  maxLabel?: string;
}

export interface SurveyConfig {
  title: string;
  logoUrl?: string;
  administeredBy: string;
  questions: SurveyQuestion[];
  thankYouMessage: string;
  thankYouSubtitle: string;
  buttonTextNext: string;
  buttonTextClose: string;
}
