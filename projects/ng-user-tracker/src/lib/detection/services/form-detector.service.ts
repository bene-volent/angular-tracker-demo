import { Injectable } from '@angular/core';
import { ElementMetadata, FieldMetadata, ElementType } from '../../core/models/tracking.models';

@Injectable({
  providedIn: 'root'
})
export class FormDetectorService {

  detectForm(form: HTMLFormElement): ElementMetadata {
    const fields = this.extractFormFields(form);

    return {
      formId: form.id || this.generateFormId(form),
      formName: form.name || form.getAttribute('name') || undefined,
      action: form.action || undefined,
      selector: this.getFormSelector(form),
      domPath: this.getDOMPath(form),
      fields: fields
    };
  }

  extractFormFields(form: HTMLFormElement): FieldMetadata[] {
    const fields: FieldMetadata[] = [];
    const formElements = form.elements;

    for (let i = 0; i < formElements.length; i++) {
      const element = formElements[i] as HTMLElement;

      if (this.isTrackableField(element)) {
        const fieldMeta = this.extractFieldMetadata(element);
        if (fieldMeta) {
          fields.push(fieldMeta);
        }
      }
    }

    return fields;
  }

  extractFieldMetadata(element: HTMLElement): FieldMetadata | null {
    const tag = element.tagName.toLowerCase();
    const input = element as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

    // Always create an identifier (use id, name or generate one)
    const id = input.id || (input as HTMLInputElement).name || this.generateFieldId(element);
    const name = (input as HTMLInputElement).name || input.id || '';

    const label = this.findLabelForInput(input as HTMLInputElement);

    // capture current value snapshot
    let value: string | undefined;
    try {
      if (tag === 'select') {
        value = (input as HTMLSelectElement).value;
      } else if (tag === 'textarea') {
        value = (input as HTMLTextAreaElement).value;
      } else {
        value = (input as HTMLInputElement).value;
      }
    } catch {
      value = undefined;
    }

    return {
      id,
      name,
      type: this.getFieldType(element),
      label: label?.textContent?.trim() || input.getAttribute('aria-label') || undefined,
      placeholder: (input as HTMLInputElement).placeholder || undefined,
      required: (input as HTMLInputElement).required || (input as HTMLElement).hasAttribute('required'),
      element: new WeakRef(element as HTMLElement),
      value
    };
  }

  extractButtonMetadata(element: HTMLElement): FieldMetadata | null {
    const input = element as HTMLInputElement | HTMLButtonElement;
    const id = input.id || input.getAttribute('name') || (input instanceof HTMLButtonElement ? (input.textContent?.trim() || undefined) : (input as HTMLInputElement).value || undefined);
    if (!id) {
      // still generate an id so it can be referenced
      const gen = this.generateFieldId(input as HTMLElement);
      return {
        id: gen,
        name: (input as HTMLInputElement).name || '',
        type: this.getFieldType(input as HTMLElement),
        label: input instanceof HTMLButtonElement ? (input.textContent?.trim() || undefined) : ((input as HTMLInputElement).value || undefined),
        placeholder: undefined,
        required: false,
        element: new WeakRef(input as HTMLElement)
      };
    }

    return {
      id: input.id || input.getAttribute('name') || this.generateFieldId(input as HTMLElement),
      name: (input as HTMLInputElement).name || input.getAttribute('name') || '',
      type: this.getFieldType(input as HTMLElement),
      label: input instanceof HTMLButtonElement ? (input.textContent?.trim() || undefined) : ((input as HTMLInputElement).value || undefined),
      placeholder: undefined,
      required: false,
      element: new WeakRef(input as HTMLElement)
    };
  }

  findLabelForInput(input: HTMLInputElement): HTMLLabelElement | null {
    // Method 1: Label with 'for' attribute
    if (input.id) {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label) return label as HTMLLabelElement;
    }

    // Method 2: Input wrapped in label
    const parent = input.parentElement;
    if (parent?.tagName === 'LABEL') {
      return parent as HTMLLabelElement;
    }

    // Method 3: Previous sibling is label
    let prevSibling = input.previousElementSibling;
    while (prevSibling) {
      if (prevSibling.tagName === 'LABEL') {
        return prevSibling as HTMLLabelElement;
      }
      // Check if previous sibling has a label child
      const labelInPrev = prevSibling.querySelector('label');
      if (labelInPrev) return labelInPrev as HTMLLabelElement;

      prevSibling = prevSibling.previousElementSibling;
    }

    // Method 4: Look in parent container for nearby label
    const container = input.closest('.form-group, .field, .input-group, mat-form-field');
    if (container) {
      const labelInContainer = container.querySelector('label');
      if (labelInContainer) return labelInContainer as HTMLLabelElement;
    }

    return null;
  }

  isTrackableField(element: Element): boolean {
    const tagName = element.tagName.toLowerCase();

    if (tagName === 'input') {
      const type = (element as HTMLInputElement).type;
      // Skip submit, button, reset, hidden
      return !['submit', 'button', 'reset', 'hidden', 'image'].includes(type);
    }

    return ['select', 'textarea'].includes(tagName);
  }

  getFieldType(element: HTMLElement): string {
    const tagName = element.tagName.toLowerCase();

    if (tagName === 'input') {
      return (element as HTMLInputElement).type || 'text';
    }

    if (tagName === 'select') {
      return (element as HTMLSelectElement).multiple ? 'select-multiple' : 'select';
    }

    if (tagName === 'button') {
      return (element as HTMLButtonElement).type || 'button';
    }

    return tagName;
  }

  findParentForm(element: Element): HTMLFormElement | null {
    return element.closest('form');
  }

  getFormSelector(form: HTMLFormElement): string {
    if (form.id) return `#${form.id}`;
    if (form.name) return `form[name="${form.name}"]`;
    if (form.className) return `form.${form.className.split(' ')[0]}`;
    return 'form';
  }

  getDOMPath(element: Element): string {
    const path: string[] = [];
    let current: Element | null = element;

    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();

      if (current.id) {
        selector += `#${current.id}`;
        path.unshift(selector);
        break; // ID is unique, stop here
      } else if (current.className) {
        const classes = current.className.split(' ').filter(c => c);
        if (classes.length > 0) {
          selector += `.${classes[0]}`;
        }
      }

      path.unshift(selector);
      current = current.parentElement;
    }

    return path.join(' > ');
  }

  private generateFormId(form: HTMLFormElement): string {
    // Generate based on position or structure
    const forms = document.querySelectorAll('form');
    const index = Array.from(forms).indexOf(form);
    return `form-${index}`;
  }

  private generateFieldId(field: HTMLElement): string {
    return `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}