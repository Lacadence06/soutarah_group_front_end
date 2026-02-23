/**
 * Analytics Service
 * Gestion des statistiques et analyses
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  RevenueAnalytics,
  EvaluationRatios,
} from '../models/analytics.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/analytics`;

  /**
   * Récupère les statistiques de revenus globales
   */
  getRevenueAnalytics(startDate?: Date, endDate?: Date): Observable<RevenueAnalytics> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());

    return this.http.get<RevenueAnalytics>(`${this.baseUrl}/revenue`, { params });
  }

  /**
   * Récupère les ratios et métriques d'évaluation
   */
  getEvaluationRatios(startDate?: Date, endDate?: Date): Observable<EvaluationRatios> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());

    return this.http.get<EvaluationRatios>(`${this.baseUrl}/evaluation-ratios`, { params });
  }
}
