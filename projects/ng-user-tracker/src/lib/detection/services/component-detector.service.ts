import { Injectable } from '@angular/core';
import { ComponentContext } from '../../core/models/tracking.models';

@Injectable({
  providedIn: 'root'
})
export class ComponentDetectorService {

  findParentComponent(element: Element): ComponentContext | null {
    let current = element.parentElement;

    while (current) {
      if (this.isAngularComponent(current)) {
        return this.extractComponentContext(current);
      }
      current = current.parentElement;
    }

    return null;
  }

  isAngularComponent(element: Element): boolean {
    const tagName = element.tagName.toLowerCase();
    
    // Angular components typically have hyphens in tag name
    if (tagName.includes('-')) {
      return true;
    }

    // Check for Angular-specific attributes
    const attributes = element.attributes;
    for (let i = 0; i < attributes.length; i++) {
      const attrName = attributes[i].name;
      if (attrName.startsWith('_nghost-') || attrName.startsWith('_ngcontent-')) {
        return true;
      }
    }

    return false;
  }

  extractComponentContext(element: Element): ComponentContext {
    const selector = element.tagName.toLowerCase();
    const name = this.getComponentName(selector);
    const hierarchy = this.getComponentHierarchy(element);

    return {
      selector,
      name,
      hierarchy
    };
  }

  getComponentName(selector: string): string {
    // Convert selector to readable name
    // app-user-registration -> UserRegistration
    // app-checkout-form -> CheckoutForm
    
    return selector
      .split('-')
      .filter(part => part !== 'app')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
  }

  getComponentHierarchy(element: Element): string[] {
    const hierarchy: string[] = [];
    let current = element.parentElement;

    while (current) {
      if (this.isAngularComponent(current)) {
        hierarchy.unshift(current.tagName.toLowerCase());
      }
      current = current.parentElement;
    }

    hierarchy.push(element.tagName.toLowerCase());
    return hierarchy;
  }

  getComponentSelector(element: Element): string | null {
    if (this.isAngularComponent(element)) {
      return element.tagName.toLowerCase();
    }
    return null;
  }
}