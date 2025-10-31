import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forgot-password-component.html',
  styleUrls: ['./forgot-password-component.css']
})
export class ForgotPasswordComponent {
  email = '';
  isSubmitting = false;
  message = '';
  messageType: 'success' | 'error' = 'success';
  errors: any = {};

  backendUrl = 'http://localhost:8080';

  constructor(private http: HttpClient, private router: Router) {}

  onSubmit(): void {
    if (!this.validateEmail()) {
      return;
    }

    this.isSubmitting = true;
    this.message = '';

    this.http.post(`${this.backendUrl}/api/auth/forgot-password`, { email: this.email })
      .subscribe({
        next: (response: any) => {
          this.message = response.message;
          this.messageType = 'success';
          this.email = '';
          this.isSubmitting = false;
        },
        error: (error) => {
          console.error('Error:', error);
          this.message = 'An error occurred. Please try again.';
          this.messageType = 'error';
          this.isSubmitting = false;
        }
      });
  }

  validateEmail(): boolean {
    this.errors = {};
    
    if (!this.email) {
      this.errors.email = 'Email is required';
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.errors.email = 'Invalid email format';
      return false;
    }

    return true;
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
