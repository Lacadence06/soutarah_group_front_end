/**
 * Evaluation Ratios Component
 * Dashboard analytique avec ratios et métriques d'évaluation
 */
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EvaluationRatios } from '../../../../../core/models/analytics.model';
import { AnalyticsService } from '../../../../../core/services/analytics.service';

@Component({
  selector: 'app-evaluation-ratios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './evaluation-ratios.component.html',
  styleUrls: ['./evaluation-ratios.component.css'],
})
export class EvaluationRatiosComponent implements OnInit {
  private readonly analyticsService = inject(AnalyticsService);

  ratios = signal<EvaluationRatios | null>(null);
  isLoading = signal(false);

  // Period selection
  startDate = signal<Date | null>(null);
  endDate = signal<Date | null>(null);

  ngOnInit(): void {
    this.initializeDates();
    this.loadRatios();
  }

  /**
   * Initialise les dates (dernier mois par défaut)
   */
  private initializeDates(): void {
    const today = new Date();
    const end = new Date(today);
    const start = new Date(today);
    start.setMonth(today.getMonth() - 1);

    this.startDate.set(start);
    this.endDate.set(end);
  }

  /**
   * Charge les ratios d'évaluation
   */
  loadRatios(): void {
    this.isLoading.set(true);

    const start = this.startDate();
    const end = this.endDate();

    this.analyticsService.getEvaluationRatios(start || undefined, end || undefined).subscribe({
      next: (data) => {
        this.ratios.set(data);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading ratios:', error);
        this.isLoading.set(false);
      },
    });
  }
}
