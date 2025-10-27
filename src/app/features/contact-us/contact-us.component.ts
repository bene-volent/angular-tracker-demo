import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="contact-container">
      <header>
        <h2>Contact Us</h2>
        <p class="subtitle">Quick message — we'll get back within one business day.</p>
      </header>

      <div class="top-notes">
        <p class="small">Need immediate help? <a href="#" (click)="onHelpClick($event)">Open chat</a></p>
      </div>

      <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="contact-form" id="contact-form">
        <label for="contactName">Name</label>
        <input id="contactName" type="text" formControlName="name" placeholder="Jane Doe" />

        <label for="contactEmail">Email</label>
        <input id="contactEmail" type="email" formControlName="email" placeholder="you@example.com" />

        <label for="contactMessage">Message</label>
        <textarea id="contactMessage" formControlName="message" rows="5" placeholder="How can we help?"></textarea>

        <div class="form-actions">
          <button type="submit" class="btn-primary" [disabled]="!contactForm.valid">Send</button>
          <button type="button" class="btn-secondary" (click)="onClear()">Clear</button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .contact-container {
      max-width: 640px;
      margin: 24px auto;
      padding: 16px;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial;
      color: #222;
    }

    header h2 { margin: 0 0 6px 0; font-size: 20px; }
    .subtitle { margin: 0 0 14px 0; color: #666; }

    .top-notes { margin-bottom: 12px; }
    .small { font-size: 13px; color: #666; }

    .contact-form {
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #fff;
      padding: 14px;
      border: 1px solid #eee;
      border-radius: 6px;
    }

    label { font-size: 13px; color: #444; }
    input, textarea {
      padding: 8px 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      width: 100%;
      box-sizing: border-box;
      font-family: inherit;
    }

    textarea { resize: vertical; }

    .form-actions {
      display: flex;
      gap: 8px;
      margin-top: 6px;
    }

    .btn-primary {
      background: #1976d2;
      color: #fff;
      border: none;
      padding: 10px 14px;
      border-radius: 6px;
      cursor: pointer;
      flex: 1;
    }

    .btn-primary:disabled { background: #9fb9df; cursor: not-allowed; }

    .btn-secondary {
      background: #f5f5f5;
      border: 1px solid #ddd;
      padding: 10px 14px;
      border-radius: 6px;
      cursor: pointer;
    }

    .info-box {
      margin-top: 16px;
      padding: 12px;
      background: #fff3e0;
      border-left: 4px solid #FF9800;
      border-radius: 4px;
    }
  `]
})
export class ContactUsComponent implements OnInit {
  contactForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  onSubmit(): void {
    if (!this.contactForm.valid) return;
    console.log('Contact submitted', this.contactForm.value);
    alert('Message sent — check console for tracking data.');
    this.contactForm.reset();
  }

  onClear(): void {
    this.contactForm.reset();
  }

  onHelpClick(event: Event): void {
    event.preventDefault();
    console.log('Help clicked');
    alert('Open support chat (mock).');
  }
}