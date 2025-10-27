import { Injectable } from '@angular/core';
import { ElementRegistryService } from './element-registry.service';
import { FormDetectorService } from './form-detector.service';
import { ComponentDetectorService } from './component-detector.service';
import { ElementType, RegisteredElement } from '../../core/models/tracking.models';

@Injectable({
  providedIn: 'root'
})
export class DetectionService {
  private observer: MutationObserver | null = null;
  private isWatching = false;

  constructor(
    private registry: ElementRegistryService,
    private formDetector: FormDetectorService,
    private componentDetector: ComponentDetectorService
  ) { }

  initialize(): void {
    console.log('[Tracker] Detection service initializing...');
    this.startWatching();
  }

  scanDOM(): void {
    console.log('[Tracker] Scanning DOM for forms...');

    const forms = document.querySelectorAll('form');
    console.log(`[Tracker] Found ${forms.length} forms`);

    forms.forEach(form => {
      this.registerForm(form as HTMLFormElement);
    });
  }

  startWatching(): void {
    if (this.isWatching) return;

    this.observer = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        // Handle added nodes
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            this.scanElement(element);
          }
        });

        // Handle removed nodes
        mutation.removedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            this.unregisterElement(element);
          }
        });
      });
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    this.isWatching = true;
    console.log('[Tracker] MutationObserver started');
  }

  stopWatching(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
      this.isWatching = false;
      console.log('[Tracker] MutationObserver stopped');
    }
  }

  scanElement(element: Element): void {
    // Check if element itself is a form
    if (element.tagName === 'FORM') {
      this.registerForm(element as HTMLFormElement);
    }

    // Also if it's a button outside forms register it
    if (element.tagName === 'BUTTON' || (element.tagName === 'INPUT' && ['button', 'submit', 'reset'].includes((element as HTMLInputElement).type))) {
      // find parent form if any
      const parentForm = element.closest('form') as HTMLFormElement | null;
      const formMetadata = parentForm ? this.formDetector.detectForm(parentForm) : undefined;
      const component = this.componentDetector.findParentComponent(element);
      this.registerButton(element as HTMLElement, parentForm || undefined, formMetadata, component);
    }

    // Check for forms inside this element
    const forms = element.querySelectorAll('form');
    forms.forEach(form => {
      this.registerForm(form as HTMLFormElement);
    });
  }

  registerForm(form: HTMLFormElement): void {
    // Skip if already registered
    if (this.registry.has(form)) {
      return;
    }

    console.log('[Tracker] Registering form:', form);

    const metadata = this.formDetector.detectForm(form);
    const component = this.componentDetector.findParentComponent(form);

    const registered: RegisteredElement = {
      type: ElementType.FORM,
      id: metadata.formId!,
      element: new WeakRef(form),
      metadata,
      component: component || undefined,
      registeredAt: Date.now()
    };

    this.registry.register(form, registered);

    console.log('[Tracker] Form registered:', {
      id: registered.id,
      name: metadata.formName,
      component: component?.selector,
      fieldsCount: metadata.fields?.length || 0
    });

    // Also register individual fields for quick lookup
    if (metadata.fields) {
      metadata.fields.forEach(field => {
        const fieldElement = field.element.deref();
        if (fieldElement) {
          this.registerField(fieldElement, form, metadata, component);
        }
      });
    }

    // Register buttons inside the form (submit/button/reset and input buttons)
    const buttons = form.querySelectorAll('button, input[type="button"], input[type="submit"], input[type="reset"]');
    buttons.forEach(btn => {
      const btnEl = btn as HTMLElement;
      if (!this.registry.has(btnEl)) {
        this.registerButton(btnEl, form, metadata, component);
      }
    });
  } registerButton(
    buttonElement: HTMLElement,
    form?: HTMLFormElement,
    formMetadata?: any,
    component?: any
  ): void {
    if (this.registry.has(buttonElement)) {
      return;
    }

    const btnMeta = this.formDetector.extractButtonMetadata(buttonElement);
    if (!btnMeta) return;

    const registered: RegisteredElement = {
      type: ElementType.BUTTON,
      id: btnMeta.id,
      element: new WeakRef(buttonElement),
      metadata: {
        ...btnMeta,
        formId: formMetadata?.formId,
        formName: formMetadata?.formName,
        formComponent: component?.selector
      },
      component: component || undefined,
      registeredAt: Date.now()
    };

    this.registry.register(buttonElement, registered);
  }

  registerField(
    fieldElement: HTMLElement,
    form: HTMLFormElement,
    formMetadata: any,
    component: any
  ): void {
    if (this.registry.has(fieldElement)) {
      return;
    }

    const fieldMeta = this.formDetector.extractFieldMetadata(fieldElement);
    if (!fieldMeta) return;

    const registered: RegisteredElement = {
      type: this.getFieldType(fieldElement),
      id: fieldMeta.id,
      element: new WeakRef(fieldElement),
      metadata: {
        ...fieldMeta,
        formId: formMetadata.formId,
        formName: formMetadata.formName,
        formComponent: component?.selector
      },
      component: component || undefined,
      registeredAt: Date.now()
    };

    // ensure metadata.value contains current element value
    try {
      const tag = fieldElement.tagName.toLowerCase();
      if (tag === 'select') {
        registered.metadata.value = (fieldElement as HTMLSelectElement).value;
      } else if (tag === 'textarea') {
        registered.metadata.value = (fieldElement as HTMLTextAreaElement).value;
      } else {
        registered.metadata.value = (fieldElement as HTMLInputElement).value;
      }
    } catch {
      // ignore
    }

    this.registry.register(fieldElement, registered);

  }

  unregisterElement(element: Element): void {
    this.registry.unregister(element);

    // If it's a form, also unregister all its fields and buttons
    if (element.tagName === 'FORM') {
      const form = element as HTMLFormElement;
      const fields = form.querySelectorAll('input, select, textarea, button');
      fields.forEach(field => {
        this.registry.unregister(field);
      });
    }
  }

  getFieldType(element: HTMLElement): ElementType {
    const tagName = element.tagName.toLowerCase();

    switch (tagName) {
      case 'input':
        const type = (element as HTMLInputElement).type;
        if (type === 'checkbox') return ElementType.CHECKBOX;
        if (type === 'radio') return ElementType.RADIO;
        return ElementType.INPUT;
      case 'select':
        return ElementType.SELECT;
      case 'textarea':
        return ElementType.TEXTAREA;
      default:
        return ElementType.INPUT;
    }
  }

  getRegistry(): ElementRegistryService {
    return this.registry;
  }
}