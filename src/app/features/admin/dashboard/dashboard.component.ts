/**
 * Dashboard Component
 * Tableau de bord principal de l'administration
 */
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CarRentalAdminComponent } from '../car-rental/car-rental-admin.component';
import { VehicleManagementComponent } from './components/vehicle-management/vehicle-management.component';
import { UserManagementComponent } from './components/user-management/user-management.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CarRentalAdminComponent, VehicleManagementComponent, UserManagementComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  currentUser = signal(this.authService.currentUser());
  activeTab = signal<'car-rental' | 'settings'>('car-rental');
  settingsSubTab = signal<'vehicles' | 'users'>('vehicles');


  ngOnInit(): void {
    // Vérification de l'authentification
    if (!this.authService.checkAuth()) {
      this.router.navigate(['/admin/login']);
      return;
    }

    // Mise à jour de l'utilisateur actuel
    this.authService.getAuthState().subscribe((user) => {
      this.currentUser.set(user);
    });
  }

  /**
   * Change l'onglet actif
   */
  setActiveTab(tab: 'car-rental' | 'settings'): void {
    this.activeTab.set(tab);
  }

  /**
   * Change le sous-onglet de Paramètres
   */
  setSettingsSubTab(subTab: 'vehicles' | 'users'): void {
    this.settingsSubTab.set(subTab);
  }

  /**
   * Déconnexion
   */
  logout(): void {
    this.authService.logout();
  }
}
