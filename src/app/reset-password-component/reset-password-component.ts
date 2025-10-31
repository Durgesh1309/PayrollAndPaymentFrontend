import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reset-password-component.html',
  styleUrls: ['./reset-password-component.css']
})
export class ResetPasswordComponent implements OnInit {
  token = '';
  newPassword = '';
  confirmPassword = '';
  
  isValidatingToken = true;
  isSubmitting = false;
  tokenValid = false;
  
  message = '';
  messageType: 'success' | 'error' = 'success';
  errors: any = {};

  passwordStrength = 0;
  passwordStrengthLabel = '';
  
  showPassword = false;
  showConfirmPassword = false;

  backendUrl = 'http://localhost:8080';

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      if (this.token) {
        this.validateToken();
      } else {
        this.message = 'Invalid reset link';
        this.messageType = 'error';
        this.isValidatingToken = false;
      }
    });
  }

  // ✅ ADD THESE HELPER METHODS FOR REGEX CHECKS
  hasLowercase(): boolean {
    return /[a-z]/.test(this.newPassword);
  }

  hasUppercase(): boolean {
    return /[A-Z]/.test(this.newPassword);
  }

  hasNumber(): boolean {
    return /[0-9]/.test(this.newPassword);
  }

  hasMinLength(): boolean {
    return this.newPassword.length >= 8;
  }

  validateToken(): void {
    this.http.get(`${this.backendUrl}/api/auth/validate-reset-token?token=${this.token}`)
      .subscribe({
        next: () => {
          this.tokenValid = true;
          this.isValidatingToken = false;
        },
        error: (error) => {
          console.error('Token validation failed:', error);
          this.message = error.error?.message || 'Reset link has expired or is invalid';
          this.messageType = 'error';
          this.tokenValid = false;
          this.isValidatingToken = false;
        }
      });
  }

  onPasswordInput(): void {
    this.calculatePasswordStrength();
  }

  calculatePasswordStrength(): void {
    const password = this.newPassword;
    let strength = 0;

    if (!password) {
      this.passwordStrength = 0;
      this.passwordStrengthLabel = '';
      return;
    }

    if (password.length >= 8) strength += 25;
    if (password.length >= 12) strength += 15;
    if (/[a-z]/.test(password)) strength += 15;
    if (/[A-Z]/.test(password)) strength += 15;
    if (/[0-9]/.test(password)) strength += 15;
    if (/[^a-zA-Z0-9]/.test(password)) strength += 15;

    this.passwordStrength = strength;

    if (strength < 40) {
      this.passwordStrengthLabel = 'Weak';
    } else if (strength < 70) {
      this.passwordStrengthLabel = 'Medium';
    } else {
      this.passwordStrengthLabel = 'Strong';
    }
  }

  togglePasswordVisibility(field: 'password' | 'confirm'): void {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  validateForm(): boolean {
    this.errors = {};
    let isValid = true;

    if (!this.newPassword) {
      this.errors.password = 'Password is required';
      isValid = false;
    } else if (this.newPassword.length < 8) {
      this.errors.password = 'Password must be at least 8 characters';
      isValid = false;
    } else if (!this.hasLowercase()) {
      this.errors.password = 'Password must contain at least one lowercase letter';
      isValid = false;
    } else if (!this.hasUppercase()) {
      this.errors.password = 'Password must contain at least one uppercase letter';
      isValid = false;
    } else if (!this.hasNumber()) {
      this.errors.password = 'Password must contain at least one number';
      isValid = false;
    }

    if (!this.confirmPassword) {
      this.errors.confirmPassword = 'Please confirm your password';
      isValid = false;
    } else if (this.newPassword !== this.confirmPassword) {
      this.errors.confirmPassword = 'Passwords do not match';
      isValid = false;
    }

    return isValid;
  }

  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isSubmitting = true;
    this.message = '';

    const payload = {
      token: this.token,
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword
    };

    this.http.post(`${this.backendUrl}/api/auth/reset-password`, payload)
      .subscribe({
        next: (response: any) => {
          this.message = response.message;
          this.messageType = 'success';
          this.isSubmitting = false;
          
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 3000);
        },
        error: (error) => {
          console.error('Password reset failed:', error);
          this.message = error.error?.message || 'Failed to reset password. Please try again.';
          this.messageType = 'error';
          this.isSubmitting = false;
        }
      });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
