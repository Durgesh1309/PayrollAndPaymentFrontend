import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home-dash-board-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home-dash-board-component.html',
  styleUrls: ['./home-dash-board-component.css']
})
export class HomeDashBoardComponent {
  mobileMenuOpen = false;
  currentYear = new Date().getFullYear();

  constructor(private router: Router) {}

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  goToSignup(): void {
    this.router.navigate(['/register']);
  }

  scrollToDemo(): void {
    // Smooth scroll to top for now (you can add demo section later)
    window.scrollTo({ top: 0, behavior: 'smooth' });
    console.log('Watch Demo clicked');
  }
}
