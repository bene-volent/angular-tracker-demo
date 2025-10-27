import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-job-application',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="app-container">
      <header class="head">
        <h2>Apply — Frontend Developer</h2>
        <p class="muted">Short form for quick applications. Full details can be added later.</p>
      </header>

      <section class="job-summary">
        <div class="role">Role: Frontend Developer</div>
        <div class="location">Location: Remote • Full-time</div>
        <p class="note">Estimated time to complete: ~3 minutes</p>
        <p class="small">Need help? <a href="#" (click)="openHelp($event)">Chat with us</a></p>
      </section>

      <form [formGroup]="applicationForm" (ngSubmit)="onSubmit()" id="job-application-form" class="simple-form">
        <label for="firstName">First name</label>
        <input id="firstName" formControlName="firstName" type="text" placeholder="Jane" />

        <label for="lastName">Last name</label>
        <input id="lastName" formControlName="lastName" type="text" placeholder="Doe" />

        <label for="email">Email</label>
        <input id="email" formControlName="email" type="email" placeholder="you@example.com" />

        <label for="position">Position</label>
        <select id="position" formControlName="position">
          <option value="">Select position</option>
          <option value="frontend">Frontend</option>
          <option value="backend">Backend</option>
          <option value="fullstack">Full stack</option>
        </select>

        <label for="coverLetter">Short pitch (200 chars)</label>
        <textarea id="coverLetter" formControlName="coverLetter" rows="4" maxlength="200"
          placeholder="Briefly tell us why you're a fit"></textarea>

        <div class="actions">
          <button type="submit" [disabled]="!applicationForm.valid" class="primary">Submit</button>
          <button type="button" class="secondary" (click)="saveDraft()">Save Draft</button>
          <button type="button" class="ghost" (click)="reset()">Reset</button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .app-container { max-width:700px; margin:24px auto; padding:16px; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial; color:#222; }
    .head h2 { margin:0 0 6px 0; font-size:20px; }
    .muted { margin:0 0 12px 0; color:#666; }
    .job-summary { background:#f9f9fb; padding:12px; border-radius:6px; border:1px solid #eee; margin-bottom:12px; }
    .role, .location { font-weight:600; }
    .note { margin:6px 0 0 0; color:#444; font-size:13px; }
    .small { font-size:13px; color:#666; }
    .simple-form { display:flex; flex-direction:column; gap:10px; background:#fff; padding:14px; border:1px solid #eee; border-radius:6px; }
    label { font-size:13px; color:#444; }
    input, select, textarea { padding:8px 10px; border:1px solid #ddd; border-radius:4px; font-size:14px; width:100%; box-sizing:border-box; }
    textarea { resize:vertical; }
    .actions { display:flex; gap:8px; margin-top:8px; }
    .primary { background:#1976d2; color:#fff; border:none; padding:10px 14px; border-radius:6px; cursor:pointer; flex:1; }
    .secondary { background:#f5f5f5; border:1px solid #ddd; padding:10px 14px; border-radius:6px; cursor:pointer; }
    .ghost { background:transparent; border:1px solid #eee; padding:10px 12px; border-radius:6px; cursor:pointer; }
    .info { margin-top:12px; background:#fff8e1; padding:10px; border-left:4px solid #FFC107; border-radius:4px; }
  `]
})
export class JobApplicationComponent implements OnInit {
  applicationForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.applicationForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      position: ['', Validators.required],
      coverLetter: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(200)]]
    });
  }

  onSubmit(): void {
    if (!this.applicationForm.valid) return;
    console.log('Application submitted:', this.applicationForm.value);
    alert('Application submitted — check console for tracking data.');
    this.applicationForm.reset();
  }

  saveDraft(): void {
    console.log('Draft saved:', this.applicationForm.value);
    alert('Draft saved (console).');
  }

  reset(): void {
    this.applicationForm.reset();
  }

  openHelp(event: Event): void {
    event.preventDefault();
    console.log('Help clicked');
    alert('Open support chat (mock).');
  }
}