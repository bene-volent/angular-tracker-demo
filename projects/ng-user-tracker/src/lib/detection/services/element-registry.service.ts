import { Injectable } from '@angular/core';
import { RegisteredElement } from '../../core/models/tracking.models';

@Injectable({
  providedIn: 'root'
})
export class ElementRegistryService {
  private registry = new WeakMap<Element, RegisteredElement>();
  private elementList: RegisteredElement[] = [];

  register(element: Element, data: RegisteredElement): void {
    this.registry.set(element, data);
    this.elementList.push(data);
  }

  lookup(element: Element): RegisteredElement | null {
    return this.registry.get(element) || null;
  }

  unregister(element: Element): void {
    const registered = this.registry.get(element);
    if (registered) {
      const index = this.elementList.indexOf(registered);
      if (index > -1) {
        this.elementList.splice(index, 1);
      }
    }
    this.registry.delete(element);
  }

  has(element: Element): boolean {
    return this.registry.has(element);
  }

  getAllElements(): RegisteredElement[] {
    return this.elementList;
  }

  clear(): void {
    this.elementList = [];
  }

  size(): number {
    return this.elementList.length;
  }
}