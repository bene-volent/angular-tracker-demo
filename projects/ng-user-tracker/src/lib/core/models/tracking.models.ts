// ==========================================
// CORE MODELS
// ==========================================

export interface TrackerConfig {
  projectId: string;
  apiEndpoint: string;
  enabled?: boolean;

  modules?: {
    navigation?: boolean;
    forms?: boolean;
    clicks?: boolean;
    api?: boolean;
  };

  performance?: {
    debounceTime?: number;
    batchSize?: number;
    sendInterval?: number;
  };

  privacy?: {
    maskFields?: string[];
    excludedRoutes?: string[];
  };
}

export interface RouteEventData {
  from?: string;
  to: string;
  status: 'start' | 'end' | 'cancel' | 'error';
  durationMs?: number;
  error?: any;
}

export interface ApiEventData {
  method: string;
  url: string;
  status?: number;
  durationMs?: number;
  success?: boolean;
  requestBody?: any;
  responseBody?: any;
  errorMessage?: string;
}

export interface TrackingEvent {
  eventId: string;
  eventType: EventType;
  timestamp: number;
  sessionId: string;
  userId?: string;

  // Context
  page?: PageContext;
  component?: ComponentContext;

  // Specific event data
  form?: FormEventData;
  field?: FieldEventData;
  api?: ApiEventData;
  route?: RouteEventData;

  // Raw data
  data?: any;
}



export interface PageContext {
  url: string;
  path: string;
  title: string;
  referrer?: string;
}

export interface ComponentContext {
  selector: string;
  name?: string;
  hierarchy?: string[];
}

export interface FormEventData {
  formId: string;
  formName?: string;
  formSelector: string;
  component: string;
  action?: string;
  method?: string;
  totalFields?: number;
  filledFields?: number;
}

export interface ButtonEventData {
  buttonId?: string;
  buttonName?: string;
  buttonType?: string;
  buttonText?: string;
  formId?: string;
  formName?: string;
  component?: string;
  domPath?: string;
}

export interface FieldEventData {
  fieldId: string;
  fieldName: string;
  fieldType: string;
  fieldLabel?: string;
  placeholder?: string;
  required?: boolean;

  // Form context
  formId: string;
  formName?: string;
  formComponent: string;

  // Interaction details
  interactionType?: 'focus' | 'blur' | 'input' | 'change';
  timeSpent?: number;
  hasError?: boolean;
  errorMessage?: string;

  // Current value of the field
  fieldValue?: string;
}

export interface RegisteredElement {
  type: ElementType;
  id: string;
  element: WeakRef<Element>;
  metadata: ElementMetadata;

  component?: ComponentContext;
  registeredAt: number;
}

export interface ElementMetadata {
  // Common
  selector?: string;
  domPath?: string;

  // Form specific
  formId?: string;
  formName?: string;
  action?: string;
  fields?: FieldMetadata[];

  // Field specific
  fieldName?: string;
  fieldType?: string;
  formComponent?: string;
  label?: string;
  placeholder?: string;
  required?: boolean;

  // current value (for fields)
  value?: string;
}

export interface FieldMetadata {
  id: string;
  name: string;
  type: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  element: WeakRef<HTMLElement>;
  value?: string;

}

export enum ElementType {
  FORM = 'form',
  INPUT = 'input',
  BUTTON = 'button',
  SELECT = 'select',
  TEXTAREA = 'textarea',
  CHECKBOX = 'checkbox',
  RADIO = 'radio',
}

export enum EventType {
  // Forms
  FORM_VIEW = 'form_view',
  FORM_SUBMIT = 'form_submit',
  FORM_ABANDON = 'form_abandon',

  // Fields
  FIELD_FOCUS = 'field_focus',
  FIELD_BLUR = 'field_blur',
  FIELD_INPUT = 'field_input',
  FIELD_CHANGE = 'field_change',

  // Buttons
  BUTTON_CLICK = 'button_click',

  // Navigation / Routing
  PAGE_VIEW = 'page_view',
  ROUTE_CHANGE = 'route_change',

  // API
  API_CALL = 'api_call',

  // Session
  SESSION_START = 'session_start',
  CUSTOM = "CUSTOM",
}

export interface EventBatch {
  batchId: string;
  events: TrackingEvent[];
  createdAt: number;
}