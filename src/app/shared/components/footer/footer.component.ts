import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

/**
 * Footer Component
 * Pied de page avec accès à l'administration
 */
@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  services = [
    { name: 'Car Rental', route: '/services/car-rental' },
    { name: 'Négoce', route: '/services/negoce' },
    { name: 'Technique', route: '/services/technique' },
    { name: 'Immobilier', route: '/services/immobilier' },
    { name: 'Énergies Renouvelables', route: '/services/energies-renouvelables' },
    { name: 'Agropastorale', route: '/services/agropastorale' },
  ];

  /**
   * Ouvre la modal d'authentification ou redirige vers le dashboard si déjà connecté
   */
  openAdminPanel(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/admin/login']);
    }
  }
}
