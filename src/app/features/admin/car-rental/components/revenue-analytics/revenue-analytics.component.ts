/**
 * Revenue Analytics Component
 * Affichage des chiffres d'affaires par véhicule avec graphiques
 */
import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleRevenue } from '../../../../../core/models/vehicle.model';
import { RevenueAnalytics } from '../../../../../core/models/analytics.model';
import { VehicleService } from '../../../../../core/services/vehicle.service';
import { AnalyticsService } from '../../../../../core/services/analytics.service';

@Component({
  selector: 'app-revenue-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './revenue-analytics.component.html',
  styleUrls: ['./revenue-analytics.component.css'],
})
export class RevenueAnalyticsComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly analyticsService = inject(AnalyticsService);

  // State
  vehicleRevenues = signal<VehicleRevenue[]>([]);
  analytics = signal<RevenueAnalytics | null>(null);
  isLoading = signal(false);

  // Period selection
  selectedPeriod = signal<'week' | 'month' | 'quarter' | 'year'>('month');
  startDate = signal<Date | null>(null);
  endDate = signal<Date | null>(null);

  ngOnInit(): void {
    this.initializeDates();
    this.loadAnalytics();
  }

  /**
   * Initialise les dates selon la période sélectionnée
   */
  private initializeDates(): void {
    const today = new Date();
    const end = new Date(today);
    let start: Date;

    switch (this.selectedPeriod()) {
      case 'week':
        start = new Date(today);
        start.setDate(today.getDate() - 7);
        break;
      case 'month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'quarter':
        const quarter = Math.floor(today.getMonth() / 3);
        start = new Date(today.getFullYear(), quarter * 3, 1);
        break;
      case 'year':
        start = new Date(today.getFullYear(), 0, 1);
        break;
      default:
        start = new Date(today);
        start.setMonth(today.getMonth() - 1);
    }

    this.startDate.set(start);
    this.endDate.set(end);
  }

  /**
   * Charge les statistiques de revenus
   */
  loadAnalytics(): void {
    this.isLoading.set(true);

    const start = this.startDate();
    const end = this.endDate();

    this.analyticsService.getRevenueAnalytics(start || undefined, end || undefined).subscribe({
      next: (data) => {
        this.analytics.set(data);
        this.vehicleRevenues.set(data.vehicleRevenues);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading analytics:', error);
        this.isLoading.set(false);
      },
    });
  }

  /**
   * Change la période sélectionnée
   */
  onPeriodChange(period: 'week' | 'month' | 'quarter' | 'year'): void {
    this.selectedPeriod.set(period);
    this.initializeDates();
    this.loadAnalytics();
  }

  /**
   * Obtient la classe du badge de tendance
   */
  getTrendClass(trend: 'up' | 'down' | 'stable'): string {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  }

  /**
   * Obtient l'icône de tendance
   */
  getTrendIcon(trend: 'up' | 'down' | 'stable'): string {
    switch (trend) {
      case 'up':
        return '↗';
      case 'down':
        return '↘';
      default:
        return '→';
    }
  }
}
