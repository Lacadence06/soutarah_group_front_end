/**
 * Vehicle Service
 * Gestion des véhicules et de leurs statistiques
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Vehicle, VehicleRevenue, VehicleStatus } from '../models/vehicle.model';
import { environment } from '../../../environments/environment';
import { LocalReservationService } from './local-reservation.service';

export interface VehicleFilters {
  status?: Vehicle['status'];
  category?: Vehicle['category'];
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class VehicleService {
  private readonly http = inject(HttpClient);
  private readonly localReservation = inject(LocalReservationService);
  private readonly baseUrl = `${environment.apiUrl}/vehicles`;

  /**
   * Récupère la liste paginée des véhicules avec filtres
   * Fusionne les statuts depuis localStorage (réservations)
   */
  getVehicles(
    filters?: VehicleFilters,
    pagination?: PaginationParams
  ): Observable<PaginatedResponse<Vehicle>> {
    // TODO: Remplacer par l'appel API réel en production
    // Mock data pour le développement
    const mockVehicles: Vehicle[] = [
      {
        id: 'citadines-suzuki-dzire',
        model: 'Suzuki Dzire',
        licensePlate: 'BF-1234-AB',
        category: 'citadines',
        status: 'available',
        capacity: 5,
        fuelType: 'essence',
        transmission: 'automatique',
        dailyRate: 25000,
        driverRate: 10000,
        images: [],
        insured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'suv-renault-kadjar',
        model: 'Renault Kadjar',
        licensePlate: 'BF-5678-CD',
        category: 'suv',
        status: 'rented',
        capacity: 5,
        fuelType: 'essence',
        transmission: 'automatique',
        dailyRate: 35000,
        driverRate: 12000,
        images: [],
        insured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'luxe-toyota-land-cruiser-300',
        model: 'Toyota Land Cruiser 300',
        licensePlate: 'BF-9012-EF',
        category: 'luxe',
        status: 'available',
        capacity: 7,
        fuelType: 'essence',
        transmission: 'automatique',
        dailyRate: 80000,
        driverRate: 20000,
        images: [],
        insured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '4x4-mitsubishi-pajero',
        model: 'Mitsubishi Pajero',
        licensePlate: 'BF-3456-GH',
        category: '4x4',
        status: 'available',
        capacity: 7,
        fuelType: 'essence',
        transmission: 'automatique',
        dailyRate: 50000,
        driverRate: 15000,
        images: [],
        insured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'pickup-isuzu-d-max',
        model: 'Isuzu D Max',
        licensePlate: 'BF-7890-IJ',
        category: 'pickup',
        status: 'available',
        capacity: 5,
        fuelType: 'gazoil',
        transmission: 'manuelle',
        dailyRate: 40000,
        driverRate: 12000,
        images: [],
        insured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    let filtered = [...mockVehicles];

    if (filters) {
      if (filters.status) {
        filtered = filtered.filter((v) => v.status === filters.status);
      }
      if (filters.category) {
        filtered = filtered.filter((v) => v.category === filters.category);
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(
          (v) =>
            v.model.toLowerCase().includes(searchLower) ||
            v.licensePlate.toLowerCase().includes(searchLower)
        );
      }
    }

    const page = pagination?.page || 1;
    const limit = pagination?.limit || 10;
    const start = (page - 1) * limit;
    const end = start + limit;

    return new Observable((observer) => {
      setTimeout(() => {
        const statusOverrides = this.localReservation.getAllVehicleStatuses();
        const data = filtered.slice(start, end).map((v) => ({
          ...v,
          status: (statusOverrides[v.id] ?? v.status) as VehicleStatus,
        }));
        observer.next({
          data,
          total: filtered.length,
          page,
          limit,
          totalPages: Math.ceil(filtered.length / limit),
        });
        observer.complete();
      }, 300);
    });

    // Code original pour l'API réelle (commenté)
    /*
    let params = new HttpParams();
    if (filters) {
      if (filters.status) params = params.set('status', filters.status);
      if (filters.category) params = params.set('category', filters.category);
      if (filters.minPrice) params = params.set('minPrice', filters.minPrice.toString());
      if (filters.maxPrice) params = params.set('maxPrice', filters.maxPrice.toString());
      if (filters.search) params = params.set('search', filters.search);
    }
    if (pagination) {
      params = params.set('page', pagination.page.toString());
      params = params.set('limit', pagination.limit.toString());
    }
    return this.http.get<PaginatedResponse<Vehicle>>(this.baseUrl, { params });
    */
  }

  /**
   * Récupère un véhicule par son ID
   */
  getVehicleById(id: string): Observable<Vehicle> {
    return this.http.get<Vehicle>(`${this.baseUrl}/${id}`);
  }

  /**
   * Crée un nouveau véhicule
   */
  createVehicle(vehicle: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>): Observable<Vehicle> {
    return this.http.post<Vehicle>(this.baseUrl, vehicle);
  }

  /**
   * Met à jour un véhicule
   */
  updateVehicle(id: string, vehicle: Partial<Vehicle>): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${this.baseUrl}/${id}`, vehicle);
  }

  /**
   * Supprime un véhicule
   */
  deleteVehicle(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /**
   * Vérifie la disponibilité d'un véhicule sur une période
   * Utilise localStorage pour les réservations
   */
  checkAvailability(
    vehicleId: string,
    startDate: Date,
    endDate: Date
  ): Observable<{ available: boolean; reason?: string }> {
    const reservations = this.localReservation.getReservations();
    const hasConflict = reservations.some((r) => {
      if (r.vehiculeId !== vehicleId) return false;
      const rStart = new Date(r.dateDebut).getTime();
      const rEnd = new Date(r.dateFin).getTime();
      const start = startDate.getTime();
      const end = endDate.getTime();
      return (start >= rStart && start < rEnd) || (end > rStart && end <= rEnd) || (start <= rStart && end >= rEnd);
    });
    return of({ available: !hasConflict, reason: hasConflict ? 'Véhicule déjà réservé sur cette période' : undefined });
  }

  /**
   * Récupère les statistiques de revenus pour un véhicule
   */
  getVehicleRevenue(
    vehicleId: string,
    startDate?: Date,
    endDate?: Date
  ): Observable<VehicleRevenue> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());

    return this.http.get<VehicleRevenue>(`${this.baseUrl}/${vehicleId}/revenue`, { params });
  }

  /**
   * Récupère les statistiques de revenus pour tous les véhicules
   */
  getAllVehiclesRevenue(startDate?: Date, endDate?: Date): Observable<VehicleRevenue[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());

    return this.http.get<VehicleRevenue[]>(`${this.baseUrl}/revenue/all`, { params });
  }

  /**
   * Exporte la liste des véhicules en CSV
   */
  exportToCSV(filters?: VehicleFilters): Observable<Blob> {
    let params = new HttpParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get(`${this.baseUrl}/export/csv`, {
      params,
      responseType: 'blob',
    });
  }

  /**
   * Exporte la liste des véhicules en Excel
   */
  exportToExcel(filters?: VehicleFilters): Observable<Blob> {
    let params = new HttpParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get(`${this.baseUrl}/export/excel`, {
      params,
      responseType: 'blob',
    });
  }
}
