import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="registration-container">
      <h2>User Registration</h2>
      <p class="subtitle">Create your account</p>

      <div class="top-note">
        <p class="small">Need help? <a href="#" (click)="onHelpClick($event)">Open chat</a></p>
      </div>

      <form [formGroup]="registrationForm" (ngSubmit)="onSubmit()" class="registration-form" name="user-registration" id="user-registration-form">
        <div class="form-row">
          <label for="firstName">First Name</label>
          <input id="firstName" type="text" formControlName="firstName" placeholder="First name" required>
        </div>

        <div class="form-row">
          <label for="lastName">Last Name</label>
          <input id="lastName" type="text" formControlName="lastName" placeholder="Last name" required>
        </div>

        <div class="form-row">
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" placeholder="you@example.com" required>
        </div>

        <div class="form-row">
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password" placeholder="Min 8 characters" required>
        </div>

        <div class="form-row">
          <label for="country">Country</label>
          <select id="country" formControlName="country" required>
            <option value="">Select a country</option>
            <option value="us">United States</option>
            <option value="uk">United Kingdom</option>
            <option value="ca">Canada</option>
            <option value="au">Australia</option>
            <option value="in">India</option>
          </select>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-primary" [disabled]="!registrationForm.valid">Register</button>
          <button type="button" class="btn-secondary" (click)="onReset()">Reset</button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .registration-container {
      max-width: 600px;
      margin: 24px auto;
      padding: 18px;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial;
      color: #222;
    }

    h2 { margin: 0 0 8px 0; }
    .subtitle { color: #666; margin: 0 0 16px 0; }

    .top-note { margin-bottom: 12px; }
    .small { font-size: 13px; color: #666; }

    .registration-form {
      background: #fff;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #eee;
      display: grid;
      gap: 12px;
    }

    .form-row { display:flex; flex-direction:column; gap:6px; }
    label { font-size: 13px; color: #333; }
    input, select {
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
      width: 100%;
      box-sizing: border-box;
    }

    .form-actions { display:flex; gap:8px; margin-top:6px; }
    .btn-primary, .btn-secondary {
      padding: 10px 14px;
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
      border: none;
    }
    .btn-primary { background: #4CAF50; color: #fff; flex: 1; }
    .btn-primary:disabled { background: #c6e3c6; cursor: not-allowed; }
    .btn-secondary { background: #f5f5f5; color: #333; }
  `]
})
export class UserRegistrationComponent implements OnInit {
  registrationForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.registrationForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      dateOfBirth: [''],
      country: ['', Validators.required],
      newsletter: [false],
      terms: [false, Validators.requiredTrue]
    });
  }

  onSubmit(): void {
    if (this.registrationForm.valid) {
      console.log('Form Submitted:', this.registrationForm.value);
      alert('Registration successful! Check console for tracking data.');
    }
  }

  onReset(): void {
    this.registrationForm.reset();
  }

  onHelpClick(event: Event): void {
    event.preventDefault();
    console.log('Help clicked');
    alert('Open support chat (mock).');
  }
}