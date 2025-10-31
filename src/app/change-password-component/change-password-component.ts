// src/app/employee/change-password/change-password-component.ts
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ChangePasswordRequest, ChangePasswordService, ApiResponseDTO } from '../Services/change-password-service';
import { finalize } from 'rxjs/operators';

// Cross-field: new == confirm
function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const np = group.get('newPassword')?.value;
  const cp = group.get('confirmNewPassword')?.value;
  return np && cp && np !== cp ? { passwordsMismatch: true } : null;
}

// Cross-field: new != current
function notEqualToCurrentValidator(group: AbstractControl): ValidationErrors | null {
  const cur = group.get('currentPassword')?.value;
  const np = group.get('newPassword')?.value;
  return cur && np && cur === np ? { sameAsCurrent: true } : null;
}

// Single-field: strong password rules
function strongPasswordValidator(ctrl: AbstractControl): ValidationErrors | null {
  const v: string = ctrl.value ?? '';
  if (!v) return null;
  const tooShort = v.length < 8;
  const noUpper = !/[A-Z]/.test(v);
  const noLower = !/[a-z]/.test(v);
  const noDigit = !/[0-9]/.test(v);
  const noSpecial = !/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\;/`~]/.test(v);
  return (tooShort || noUpper || noLower || noDigit || noSpecial)
    ? { weakPassword: true }
    : null;
}

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="change-password-card">
      <div class="card-header">
        <span class="icon">🔒</span>
        <h2>Change Password</h2>
        <p class="subtitle">Update your account password securely</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-field">
          <label>Current Password</label>
          <input type="password" formControlName="currentPassword" autocomplete="current-password" 
                 placeholder="Enter your current password" />
          <div class="err" *ngIf="form.get('currentPassword')?.touched && form.get('currentPassword')?.invalid">
            <span class="err-icon">⚠</span>
            {{ controlError('currentPassword') }}
          </div>
        </div>

        <div class="form-field">
          <label>New Password</label>
          <input type="password" formControlName="newPassword" autocomplete="new-password" 
                 placeholder="Enter your new password" />
          <div class="hint">
            <span class="hint-icon">ℹ️</span>
            Must be 8+ characters with uppercase, lowercase, digit, and special character
          </div>
          <div class="err" *ngIf="form.get('newPassword')?.touched && form.get('newPassword')?.invalid">
            <span class="err-icon">⚠</span>
            {{ controlError('newPassword') }}
          </div>
        </div>

        <div class="form-field">
          <label>Confirm New Password</label>
          <input type="password" formControlName="confirmNewPassword" autocomplete="new-password" 
                 placeholder="Re-enter your new password" />
          <div class="err" *ngIf="form.errors?.['passwordsMismatch'] && form.get('confirmNewPassword')?.touched">
            <span class="err-icon">⚠</span>
            New password and confirmation do not match
          </div>
        </div>

        <div class="err form-level-err" *ngIf="form.errors?.['sameAsCurrent']">
          <span class="err-icon">⚠</span>
          New password must be different from current password
        </div>

        <div class="err form-level-err" *ngIf="formError">
          <span class="err-icon">⚠</span>
          {{ formError }}
        </div>
        
        <div class="ok" *ngIf="successMsg">
          <span class="ok-icon">✓</span>
          {{ successMsg }}
        </div>

        <button type="submit" [disabled]="busy || form.invalid" class="submit-btn">
          <span *ngIf="!busy">🔑 Update Password</span>
          <span *ngIf="busy" class="loading">
            <span class="spinner"></span> Updating...
          </span>
        </button>
      </form>
    </div>
  `,
  styles: [`
    .change-password-card {
      background: white;
      padding: 0;
      border-radius: 12px;
      max-width: 550px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.08);
      overflow: hidden;
    }
    
    .card-header {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
      padding: 2rem;
      text-align: center;
    }
    
    .card-header .icon {
      font-size: 3rem;
      display: block;
      margin-bottom: 1rem;
    }
    
    .card-header h2 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 600;
    }
    
    .subtitle {
      margin: 0.5rem 0 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }
    
    form {
      padding: 2rem;
    }
    
    .form-field {
      margin-bottom: 1.5rem;
      display: flex;
      flex-direction: column;
    }
    
    .form-field label {
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #1a1a1a;
      font-size: 0.95rem;
    }
    
    .form-field input {
      padding: 0.875rem;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      font-size: 1rem;
      transition: all 0.3s;
      background: #f9fafb;
    }
    
    .form-field input:focus {
      outline: none;
      border-color: #4f46e5;
      background: white;
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
    }
    
    .err {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #dc2626;
      font-size: 0.875rem;
      margin-top: 0.5rem;
      padding: 0.5rem 0.75rem;
      background: #fef2f2;
      border-left: 3px solid #dc2626;
      border-radius: 4px;
    }
    
    .err-icon {
      font-size: 1rem;
    }
    
    .form-level-err {
      margin-bottom: 1rem;
    }
    
    .ok {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #059669;
      font-size: 0.875rem;
      margin-bottom: 1rem;
      padding: 0.75rem 1rem;
      background: #f0fdf4;
      border-left: 3px solid #059669;
      border-radius: 4px;
      font-weight: 500;
    }
    
    .ok-icon {
      font-size: 1.2rem;
      background: #059669;
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .hint {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: #6b7280;
      margin-top: 0.5rem;
      padding: 0.5rem 0.75rem;
      background: #f9fafb;
      border-left: 3px solid #9ca3af;
      border-radius: 4px;
      line-height: 1.5;
    }
    
    .hint-icon {
      flex-shrink: 0;
      margin-top: 2px;
    }
    
    .submit-btn {
      width: 100%;
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
      padding: 1rem 2rem;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
      margin-top: 0.5rem;
    }
    
    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(79, 70, 229, 0.4);
    }
    
    .submit-btn:disabled {
      background: #9ca3af;
      cursor: not-allowed;
      box-shadow: none;
      transform: none;
    }
    
    .loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    
    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class ChangePasswordComponent {
  @Input() orgId!: number;
  @Input() employeeId!: number;
  @Input() logoutAfterSuccess = false;
  @Output() changed = new EventEmitter<void>();

  busy = false;
  formError = '';
  successMsg = '';

  private fb = inject(FormBuilder);
  private svc = inject(ChangePasswordService);

  form: FormGroup = this.fb.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8), strongPasswordValidator]],
    confirmNewPassword: ['', [Validators.required]]
  }, { validators: [passwordsMatchValidator, notEqualToCurrentValidator] });

  controlError(ctrl: string): string {
    const c = this.form.get(ctrl)!;
    if (c.errors?.['server']) return c.errors['server'];
    if (c.errors?.['required']) return 'This field is required';
    if (c.errors?.['minlength']) return `Minimum ${c.errors['minlength'].requiredLength} characters required`;
    if (c.errors?.['weakPassword']) return 'Password must include uppercase, lowercase, digit, and special character';
    return 'Invalid value';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.formError = '';
    this.successMsg = '';
    this.busy = true;

    const payload = this.form.getRawValue() as ChangePasswordRequest;

    this.svc.changePassword(this.orgId, this.employeeId, payload)
      .pipe(finalize(() => this.busy = false))
      .subscribe({
        next: (res: ApiResponseDTO | string) => {
          const message = typeof res === 'string'
            ? res
            : (res?.message ?? 'Password updated successfully!');
          this.successMsg = message;
          this.changed.emit();
          if (this.logoutAfterSuccess) {
            localStorage.removeItem('jwtToken');
            window.location.href = '/login';
          } else {
            this.form.reset();
          }
        },
        error: (err) => {
          const msg: string =
            err?.error?.message ||
            err?.error?.error ||
            err?.message ||
            'Failed to update password';

          const lower = msg.toLowerCase();
          if (lower.includes('current password')) {
            this.form.get('currentPassword')?.setErrors({ server: msg });
          } else if (lower.includes('match')) {
            this.form.get('confirmNewPassword')?.setErrors({ server: msg });
            this.form.setErrors({ passwordsMismatch: true });
          } else if (lower.includes('password') || lower.includes('policy')) {
            this.form.get('newPassword')?.setErrors({ server: msg });
          } else {
            this.formError = msg;
          }
        }
      });
  }
}
