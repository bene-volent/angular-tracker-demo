import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="mix-container">
      <header class="header">
        <h1>Checkout</h1>
        <p class="muted">Review items, apply promo codes, and choose delivery.</p>
      </header>

      <section class="product">
        <div class="product-card">
          <div class="thumb">🛍️</div>
          <div class="product-info">
            <div class="title">Starter Pack</div>
            <div class="price">$29.99</div>
            <div class="meta">Ships in 2–3 days • Free returns</div>
          </div>
        </div>

        <div class="non-form-notes">
          <p><strong>Note:</strong> Orders placed before 2pm ship same day.</p>
          <p class="small">Support: <a href="#" (click)="onHelpClick($event)">chat with us</a></p>
        </div>
      </section>

      <section class="actions-row">
        <button class="ghost" type="button" (click)="toggleSummary()">Toggle Summary</button>
        <button class="ghost" type="button" (click)="onSaveForLater()">Save for later</button>
      </section>

      <section class="summary" *ngIf="showSummary">
        <h3>Order summary</h3>
        <ul>
          <li>Item: Starter Pack — $29.99</li>
          <li>Shipping: Standard — $4.99</li>
          <li class="total">Total: <strong>$34.98</strong></li>
        </ul>
      </section>

      <form [formGroup]="checkoutForm" (ngSubmit)="onSubmit()" id="checkout-form" class="mixed-form">
        <h3>Contact & Shipping</h3>

        <label for="name">Full name</label>
        <input id="name" type="text" formControlName="name" placeholder="Jane Doe" />

        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" placeholder="you@example.com" />

        <label for="address">Address</label>
        <input id="address" type="text" formControlName="address" placeholder="123 Main St" />

        <div class="row">
          <div>
            <label>Shipping</label>
            <select formControlName="shipping">
              <option value="standard">Standard (2-4 days)</option>
              <option value="express">Express (1-2 days)</option>
            </select>
          </div>

          <div>
            <label>Gift wrap</label>
            <input id="gift" type="checkbox" formControlName="gift" />
            <label for="gift" class="inline">Add gift wrap</label>
          </div>
        </div>

        <div class="promo">
          <label for="promo">Promo code</label>
          <div class="promo-row">
            <input id="promo" type="text" formControlName="promo" placeholder="SUMMER10" />
            <button type="button" class="apply" (click)="onApplyPromo()">Apply</button>
          </div>
          <p class="promo-result" *ngIf="promoResult">{{ promoResult }}</p>
        </div>

        <div class="misc">
          <p class="small">Subscribe to updates</p>
          <label class="radio">
            <input type="radio" name="subscribe" [checked]="subscribe === 'yes'" (click)="setSubscribe('yes')" /> Yes
          </label>
          <label class="radio">
            <input type="radio" name="subscribe" [checked]="subscribe === 'no'" (click)="setSubscribe('no')" /> No
          </label>
        </div>

        <div class="form-actions">
          <button type="submit" [disabled]="!checkoutForm.valid">Proceed to payment</button>
          <button type="button" class="secondary" (click)="onCancel()">Reset</button>
        </div>
      </form>

      <footer class="footer">
        <p class="small">By completing you agree to our <a href="#" (click)="onTosClick($event)">Terms</a>.</p>
      </footer>
    </div>
  `,
  styles: [`
    .mix-container {
      max-width: 720px;
      margin: 28px auto;
      padding: 16px;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
      color: #222;
    }

    .header h1 { margin: 0 0 4px 0; font-size: 22px; }
    .muted { margin: 0 0 12px 0; color: #666; }

    .product { display: flex; gap: 16px; align-items: center; margin-bottom: 12px; }
    .product-card { display:flex; gap:12px; align-items:center; background:#fff; padding:10px; border-radius:6px; border:1px solid #eee; }
    .thumb { font-size: 28px; }
    .product-info .title { font-weight:600; }
    .product-info .price { color:#1976d2; margin-top:4px; }

    .non-form-notes { margin-left: 8px; color:#444; }

    .actions-row { display:flex; gap:8px; margin: 12px 0; }
    .ghost { background: transparent; border:1px solid #ddd; padding:6px 10px; border-radius:6px; cursor:pointer; }

    .summary { background:#fafafa; padding:10px; border-radius:6px; border:1px dashed #e0e0e0; margin-bottom:12px; }

    .mixed-form { display:flex; flex-direction:column; gap:10px; background:#fff; padding:16px; border:1px solid #eee; border-radius:6px; }
    label { font-size:13px; color:#444; }
    input[type="text"], input[type="email"], select { padding:8px; border:1px solid #ddd; border-radius:4px; font-size:14px; width:100%; box-sizing:border-box; }
    .row { display:flex; gap:12px; }
    .promo-row { display:flex; gap:8px; }
    .apply { padding:8px 10px; border:none; background:#1976d2; color:white; border-radius:4px; cursor:pointer; }
    .apply:disabled { opacity:0.6; }
    .form-actions { display:flex; gap:8px; margin-top:8px; }
    button[type="submit"] { background:#1976d2; color:white; border:none; padding:10px 14px; border-radius:6px; cursor:pointer; }
    .secondary { background:#f5f5f5; border:1px solid #ddd; padding:10px 14px; border-radius:6px; cursor:pointer; }
    .small { font-size:12px; color:#666; }
    .inline { display:inline-block; margin-left:6px; font-size:13px; }
    .radio { margin-right:8px; font-size:13px; }
    .footer { margin-top:14px; color:#666; }
  `]
})
export class CheckoutComponent implements OnInit {
  checkoutForm!: FormGroup;
  showSummary = true;
  promoResult: string | null = null;
  subscribe: 'yes' | 'no' = 'no';

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.checkoutForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      address: ['', Validators.required],
      shipping: ['standard'],
      gift: [false],
      promo: ['']
    });
  }

  onSubmit(): void {
    if (!this.checkoutForm.valid) return;
    console.log('Checkout submit', this.checkoutForm.value, { subscribe: this.subscribe });
    alert('Proceeding to payment — check console for data.');
  }

  onApplyPromo(): void {
    const code = this.checkoutForm.get('promo')?.value?.trim();
    if (!code) {
      this.promoResult = 'Enter a promo code.';
      return;
    }
    // simple fake validation
    if (code.toLowerCase() === 'save10') {
      this.promoResult = 'Promo applied: 10% off';
    } else {
      this.promoResult = 'Invalid code';
    }
    console.log('Promo applied', code);
  }

  onCancel(): void {
    this.checkoutForm.reset({ shipping: 'standard', gift: false, promo: '' });
    this.promoResult = null;
    console.log('Form reset');
  }

  toggleSummary(): void {
    this.showSummary = !this.showSummary;
  }

  onSaveForLater(): void {
    console.log('Saved for later:', this.checkoutForm.value);
    alert('Saved for later (console).');
  }

  onHelpClick(event: Event): void {
    event.preventDefault();
    console.log('Help clicked');
    alert('Open support chat (mock).');
  }

  onTosClick(event: Event): void {
    event.preventDefault();
    console.log('TOS clicked');
    alert('Terms (mock).');
  }

  setSubscribe(val: 'yes' | 'no') {
    this.subscribe = val;
    console.log('Subscribe set to', val);
  }
}