/**
 * Car Rental Admin Component
 * Composant principal pour la gestion de la location de véhicules
 */
import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VehicleListComponent } from './components/vehicle-list/vehicle-list.component';
import { RevenueAnalyticsComponent } from './components/revenue-analytics/revenue-analytics.component';
import { ReservationManagementComponent } from './components/reservation-management/reservation-management.component';
import { EvaluationRatiosComponent } from './components/evaluation-ratios/evaluation-ratios.component';

type AdminSection = 'vehicles' | 'revenue' | 'reservations' | 'ratios';

@Component({
  selector: 'app-car-rental-admin',
  standalone: true,
  imports: [
    CommonModule,
    VehicleListComponent,
    RevenueAnalyticsComponent,
    ReservationManagementComponent,
    EvaluationRatiosComponent,
  ],
  templateUrl: './car-rental-admin.component.html',
  styleUrls: ['./car-rental-admin.component.css'],
})
export class CarRentalAdminComponent implements OnInit {
  activeSection = signal<AdminSection>('vehicles');

  ngOnInit(): void {
    // Initialisation
  }

  /**
   * Change la section active
   */
  setActiveSection(section: AdminSection): void {
    this.activeSection.set(section);
  }
}
