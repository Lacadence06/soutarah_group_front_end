/**
 * Reservation Service
 * Gestion des réservations et demandes
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Reservation,
  ReservationForm,
  ReservationStatus,
  ReservationScoreCriteria,
} from '../models/reservation.model';
import { environment } from '../../../environments/environment';
import { PaginatedResponse } from './vehicle.service';

export interface ReservationFilters {
  status?: ReservationStatus;
  vehicleId?: string;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/reservations`;

  /**
   * Récupère la liste paginée des réservations avec filtres
   */
  getReservations(
    filters?: ReservationFilters,
    pagination?: { page: number; limit: number }
  ): Observable<PaginatedResponse<Reservation>> {
    let params = new HttpParams();

    if (filters) {
      if (filters.status) params = params.set('status', filters.status);
      if (filters.vehicleId) params = params.set('vehicleId', filters.vehicleId);
      if (filters.startDate) params = params.set('startDate', filters.startDate.toISOString());
      if (filters.endDate) params = params.set('endDate', filters.endDate.toISOString());
      if (filters.search) params = params.set('search', filters.search);
    }

    if (pagination) {
      params = params.set('page', pagination.page.toString());
      params = params.set('limit', pagination.limit.toString());
    }

    return this.http.get<PaginatedResponse<Reservation>>(this.baseUrl, { params });
  }

  /**
   * Récupère une réservation par son ID
   */
  getReservationById(id: string): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.baseUrl}/${id}`);
  }

  /**
   * Crée une nouvelle demande de réservation
   */
  createReservation(form: ReservationForm, vehicleId: string): Observable<Reservation> {
    return this.http.post<Reservation>(this.baseUrl, {
      ...form,
      vehicleId,
    });
  }

  /**
   * Approuve une réservation
   */
  approveReservation(id: string, notes?: string): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.baseUrl}/${id}/approve`, { notes });
  }

  /**
   * Refuse une réservation
   */
  rejectReservation(id: string, reason: string): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.baseUrl}/${id}/reject`, { reason });
  }

  /**
   * Annule une réservation
   */
  cancelReservation(id: string, reason?: string): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.baseUrl}/${id}/cancel`, { reason });
  }

  /**
   * Calcule le score d'évaluation d'une demande
   */
  calculateReservationScore(form: ReservationForm): Observable<ReservationScoreCriteria> {
    return this.http.post<ReservationScoreCriteria>(`${this.baseUrl}/calculate-score`, form);
  }

  /**
   * Vérifie la disponibilité d'un véhicule pour une période
   */
  checkVehicleAvailability(
    vehicleId: string,
    startDate: Date,
    endDate: Date
  ): Observable<{ available: boolean; conflictingReservations?: Reservation[] }> {
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());

    return this.http.get<{ available: boolean; conflictingReservations?: Reservation[] }>(
      `${this.baseUrl}/check-availability/${vehicleId}`,
      { params }
    );
  }
}
