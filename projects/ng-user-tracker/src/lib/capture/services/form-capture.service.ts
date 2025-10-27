import { Injectable } from '@angular/core';
import { ElementRegistryService } from '../../detection/services/element-registry.service';
import { EventType, FieldEventData, FormEventData, ElementType } from '../../core/models/tracking.models';

@Injectable({
  providedIn: 'root'
})
export class FormCaptureService {
  private fieldFocusTime = new Map<string, number>();
  private fieldInteractionSequence = new Map<string, string[]>();

  // debounce timers per field id
  private inputDebounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly textInputDebounceMs = 500;

  constructor(private registry: ElementRegistryService) { }

  attachListeners(): void {
    // kept for compatibility: attach both groups
    this.attachFormListeners();
    this.attachClickListeners();

    console.log('[Tracker] Form capture listeners attached');
  }

  attachFormListeners(): void {
    // Field focus
    document.addEventListener('focus', (e) => this.handleFocus(e), true);

    // Field blur
    document.addEventListener('blur', (e) => this.handleBlur(e), true);

    // Field input (debounced in the handler)
    document.addEventListener('input', (e) => this.handleInput(e), true);

    // Field change
    document.addEventListener('change', (e) => this.handleChange(e), true);

    // Form submit
    document.addEventListener('submit', (e) => this.handleSubmit(e), true);

    console.log('[Tracker] Form listeners attached');
  }

  attachClickListeners(): void {
    // Capture button clicks globally (buttons can be outside forms)
    document.addEventListener('click', (e) => this.handleClick(e), true);
    console.log('[Tracker] Click listeners attached');
  }

  private handleFocus(event: Event): void {
    const element = event.target as HTMLElement;

    if (!this.isFormField(element)) return;

    const registered = this.registry.lookup(element);
    if (!registered) {
      console.warn('[Tracker] Field focused but not registered:', element);
      return;
    }

    // Track focus time
    const fieldId = registered.id;
    this.fieldFocusTime.set(fieldId, Date.now());

    // Track interaction sequence
    const formId = registered.metadata.formId;
    if (formId) {
      const sequence = this.fieldInteractionSequence.get(formId) || [];
      sequence.push(registered.metadata.fieldName || fieldId);
      this.fieldInteractionSequence.set(formId, sequence);
    }

    // Update and store current value
    const currentValue = this.getElementValue(element);
    if (currentValue !== undefined) {
      registered.metadata.value = currentValue;
      // also update corresponding form field metadata if available
      this.updateFormFieldValue(registered.metadata.formId, registered.id, currentValue);
    }

    const fieldData: FieldEventData = {
      fieldId: registered.id,
      fieldName: registered.metadata.fieldName || registered.id,
      fieldType: registered.metadata.fieldType || registered.type,
      fieldLabel: registered.metadata.label,
      placeholder: registered.metadata.placeholder,
      required: registered.metadata.required,
      formId: registered.metadata.formId || '',
      formName: registered.metadata.formName,
      formComponent: registered.metadata.formComponent || registered.component?.selector || '',
      interactionType: 'focus',
      fieldValue: currentValue
    };

    console.log('[Tracker] Field Focus:', fieldData);

    // TODO: Send to tracker service
    this.trackEvent(EventType.FIELD_FOCUS, { field: fieldData }, registered);
  }

  private handleBlur(event: Event): void {
    const element = event.target as HTMLElement;

    if (!this.isFormField(element)) return;

    const registered = this.registry.lookup(element);
    if (!registered) return;

    const fieldId = registered.id;
    const focusTime = this.fieldFocusTime.get(fieldId);
    const timeSpent = focusTime ? Date.now() - focusTime : 0;
    this.fieldFocusTime.delete(fieldId);

    // clear any pending input debounce and flush a final input event
    const pending = this.inputDebounceTimers.get(registered.id);
    if (pending) {
      clearTimeout(pending);
      this.inputDebounceTimers.delete(registered.id);

      // send a final input event with latest value
      const currentValue = this.getElementValue(element) || '';
      registered.metadata.value = currentValue;
      this.updateFormFieldValue(registered.metadata.formId, registered.id, currentValue);

      const flushFieldData: FieldEventData = {
        fieldId: registered.id,
        fieldName: registered.metadata.fieldName || registered.id,
        fieldType: registered.metadata.fieldType || registered.type,
        fieldLabel: registered.metadata.label,
        formId: registered.metadata.formId || '',
        formName: registered.metadata.formName,
        formComponent: registered.metadata.formComponent || registered.component?.selector || '',
        interactionType: 'input',
        fieldValue: currentValue
      };
      this.trackEvent(EventType.FIELD_INPUT, { field: flushFieldData }, registered);
    }

    const currentValue = this.getElementValue(element);
    if (currentValue !== undefined) {
      registered.metadata.value = currentValue;
      this.updateFormFieldValue(registered.metadata.formId, registered.id, currentValue);
    }

    const fieldData: FieldEventData = {
      fieldId: registered.id,
      fieldName: registered.metadata.fieldName || registered.id,
      fieldType: registered.metadata.fieldType || registered.type,
      fieldLabel: registered.metadata.label,
      placeholder: registered.metadata.placeholder,
      required: registered.metadata.required,
      formId: registered.metadata.formId || '',
      formName: registered.metadata.formName,
      formComponent: registered.metadata.formComponent || registered.component?.selector || '',
      interactionType: 'blur',
      timeSpent: Math.round(timeSpent / 1000), // seconds
      fieldValue: currentValue
    };

    console.log('[Tracker] Field Blur:', fieldData);

    this.trackEvent(EventType.FIELD_BLUR, { field: fieldData }, registered);
  }

  private handleInput(event: Event): void {
    const element = event.target as HTMLElement;

    if (!this.isFormField(element)) return;

    const registered = this.registry.lookup(element);
    if (!registered) return;

    const currentValue = this.getElementValue(element) || '';
    // update registry and form metadata immediately
    registered.metadata.value = currentValue;
    this.updateFormFieldValue(registered.metadata.formId, registered.id, currentValue);

    const fieldData: FieldEventData = {
      fieldId: registered.id,
      fieldName: registered.metadata.fieldName || registered.id,
      fieldType: registered.metadata.fieldType || registered.type,
      fieldLabel: registered.metadata.label,
      formId: registered.metadata.formId || '',
      formName: registered.metadata.formName,
      formComponent: registered.metadata.formComponent || registered.component?.selector || '',
      interactionType: 'input',
      fieldValue: currentValue
    };

    // For text-like inputs debounce events
    const inputType = (element as HTMLInputElement).type?.toLowerCase() || '';
    const isTextLike = ['text', 'search', 'email', 'password', 'tel', 'url'].includes(inputType) || element.tagName.toLowerCase() === 'textarea';
    if (isTextLike) {
      // reset debounce timer
      const existing = this.inputDebounceTimers.get(registered.id);
      if (existing) {
        clearTimeout(existing);
      }
      const timer = setTimeout(() => {
        console.log('[Tracker] Field Input (queued):', fieldData);
        this.trackEvent(EventType.FIELD_INPUT, { field: fieldData }, registered);
        this.inputDebounceTimers.delete(registered.id);
      }, this.textInputDebounceMs);
      this.inputDebounceTimers.set(registered.id, timer);
    } else {
      // fire immediately for non-text inputs
      this.trackEvent(EventType.FIELD_INPUT, { field: fieldData }, registered);
    }

  }

  private handleChange(event: Event): void {
    const element = event.target as HTMLElement;

    if (!this.isFormField(element)) return;

    const registered = this.registry.lookup(element);
    if (!registered) return;

    // clear any pending input debounce for this field and fire change immediately
    const pending = this.inputDebounceTimers.get(registered.id);
    if (pending) {
      clearTimeout(pending);
      this.inputDebounceTimers.delete(registered.id);
    }

    const currentValue = this.getElementValue(element) || '';
    registered.metadata.value = currentValue;
    this.updateFormFieldValue(registered.metadata.formId, registered.id, currentValue);

    const fieldData: FieldEventData = {
      fieldId: registered.id,
      fieldName: registered.metadata.fieldName || registered.id,
      fieldType: registered.metadata.fieldType || registered.type,
      fieldLabel: registered.metadata.label,
      formId: registered.metadata.formId || '',
      formName: registered.metadata.formName,
      formComponent: registered.metadata.formComponent || registered.component?.selector || '',
      interactionType: 'change',
      fieldValue: currentValue
    };

    console.log('[Tracker] Field Change:', fieldData);

    this.trackEvent(EventType.FIELD_CHANGE, { field: fieldData }, registered);
  }

  private handleClick(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const tag = target.tagName?.toLowerCase();
    let isButton = false;

    if (tag === 'button') {
      isButton = true;
    } else if (tag === 'input') {
      const t = (target as HTMLInputElement).type?.toLowerCase();
      if (['button', 'submit', 'reset'].includes(t)) isButton = true;
    }

    if (!isButton) return;

    const buttonEl = target as HTMLElement;
    const registered = this.registry.lookup(buttonEl);

    // build payload
    const id = buttonEl.id || buttonEl.getAttribute('name') || undefined;
    const name = buttonEl.getAttribute('name') || undefined;
    const text = (buttonEl.textContent && buttonEl.textContent.trim()) || (buttonEl as HTMLInputElement).value || undefined;
    const formEl = (buttonEl as HTMLButtonElement).closest ? (buttonEl as HTMLButtonElement).closest('form') as HTMLFormElement : null;
    const formId = formEl?.id || formEl?.getAttribute('name') || undefined;

    // update registry metadata value if present
    if (registered && registered.metadata) {
      if (text !== undefined) {
        registered.metadata.value = text;
      }
      if (formId) {
        registered.metadata.formId = formId;
      }
    }

    const payload = {
      buttonId: id,
      buttonName: name,
      buttonType: tag === 'input' ? ((buttonEl as HTMLInputElement).type || 'input') : 'button',
      buttonText: text,
      formId,
      formName: formEl?.getAttribute('name') || undefined,
      component: registered?.component?.selector,
      domPath: registered?.metadata?.domPath
    };

    console.log('[Tracker] Button Click:', payload);

    // Emit dedicated BUTTON_CLICK event
    this.trackEvent(EventType.BUTTON_CLICK, { button: payload }, registered || { component: undefined });
  }

  private handleSubmit(event: Event): void {
    const form = event.target as HTMLFormElement;

    const registered = this.registry.lookup(form);
    if (!registered) {
      console.warn('[Tracker] Form submitted but not registered:', form);
      return;
    }

    const sequence = this.fieldInteractionSequence.get(registered.id) || [];
    const totalFields = registered.metadata.fields?.length || 0;
    const filledFields = this.countFilledFields(form);

    const formData: FormEventData = {
      formId: registered.id,
      formName: registered.metadata.formName,
      formSelector: registered.metadata.selector || '',
      component: registered.component?.selector || '',
      action: registered.metadata.action,
      method: form.method || 'GET',
      totalFields,
      filledFields
    };

    console.log('[Tracker] Form Submit:', {
      ...formData,
      interactionSequence: sequence
    });

    this.trackEvent(EventType.FORM_SUBMIT, {
      form: formData,
      interactionSequence: sequence
    }, registered);

    // Clear sequence after submit
    this.fieldInteractionSequence.delete(registered.id);
  }

  private isFormField(element: HTMLElement): boolean {
    const tagName = element.tagName.toLowerCase();

    if (tagName === 'input') {
      const type = (element as HTMLInputElement).type;
      return !['submit', 'button', 'reset', 'hidden', 'image'].includes(type);
    }

    return ['select', 'textarea'].includes(tagName);
  }


  private getElementValue(element: HTMLElement): string | undefined {
    const tag = element.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      try {
        return (element as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
      } catch {
        return undefined;
      }
    }
    return undefined;
  }

  private updateFormFieldValue(formId?: string, fieldId?: string, value?: string): void {
    if (!formId || !fieldId) return;

    const all = this.registry.getAllElements();
    const formRegistered = all.find(r => r.type === ElementType.FORM && r.id === formId);
    if (!formRegistered || !formRegistered.metadata.fields) return;

    const fieldMeta = formRegistered.metadata.fields.find(f => f.id === fieldId);
    if (fieldMeta) {
      fieldMeta.value = value;
    }
  }

  private countFilledFields(form: HTMLFormElement): number {
    let count = 0;
    const elements = form.elements;

    for (let i = 0; i < elements.length; i++) {
      const element = elements[i] as HTMLInputElement;

      if (this.isFormField(element)) {
        if (element.value && element.value.trim() !== '') {
          count++;
        }
      }
    }

    return count;
  }

  private trackEvent(eventType: EventType, data: any, registered: any): void {
    // This will be connected to the main tracker service
    // For now, just log
    const event = {
      eventType,
      timestamp: Date.now(),
      component: registered.component,
      ...data
    };

    // Will dispatch to TrackerService
    console.log('[Tracker] Event:', event);
  }

  detachListeners(): void {

    console.log('[Tracker] Form capture listeners detached');
  }
}