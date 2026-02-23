/**
 * Mock Data Service
 * Service pour fournir des données de test en l'absence de backend
 * À remplacer par des appels API réels en production
 */
import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Vehicle, VehicleStatus, VehicleCategory } from '../models/vehicle.model';
import { Reservation, ReservationStatus } from '../models/reservation.model';
import { AuthResponse, User } from '../models/auth.model';
import { RevenueAnalytics, EvaluationRatios } from '../models/analytics.model';
import { PaginatedResponse } from './vehicle.service';

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  // Mock vehicles data
  private mockVehicles: Vehicle[] = [
    {
      id: '1',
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
      id: '2',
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
      id: '3',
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
  ];

  // Mock reservations data
  private mockReservations: Reservation[] = [
    {
      id: '1',
      vehicleId: '1',
      vehicleModel: 'Suzuki Dzire',
      customerName: 'Jean Dupont',
      contact1: '+226 70 12 34 56',
      email: 'jean.dupont@example.com',
      startDate: new Date('2025-02-01'),
      endDate: new Date('2025-02-05'),
      withDriver: true,
      status: 'pending',
      totalCost: 175000,
      score: 85,
      createdAt: new Date('2025-01-20'),
      updatedAt: new Date('2025-01-20'),
      history: [],
    },
  ];

  /**
   * Mock login
   */
  mockLogin(email: string, password: string): Observable<AuthResponse> {
    if (email === 'admin@soutarahgroup.com' && password === 'admin123') {
      const user: User = {
        id: '1',
        email: 'admin@soutarahgroup.com',
        name: 'Administrateur',
        role: 'admin',
        permissions: [
          'vehicles.read',
          'vehicles.write',
          'reservations.read',
          'reservations.write',
          'reservations.approve',
          'analytics.read',
        ],
      };

      return of({
        accessToken: 'mock-access-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
        expiresIn: 3600,
        user,
      }).pipe(delay(500));
    }

    throw new Error('Identifiants invalides');
  }

  /**
   * Mock get vehicles
   */
  mockGetVehicles(): Observable<PaginatedResponse<Vehicle>> {
    return of({
      data: this.mockVehicles,
      total: this.mockVehicles.length,
      page: 1,
      limit: 10,
      totalPages: 1,
    }).pipe(delay(300));
  }

  /**
   * Mock get reservations
   */
  mockGetReservations(): Observable<PaginatedResponse<Reservation>> {
    return of({
      data: this.mockReservations,
      total: this.mockReservations.length,
      page: 1,
      limit: 10,
      totalPages: 1,
    }).pipe(delay(300));
  }

  /**
   * Mock revenue analytics
   */
  mockGetRevenueAnalytics(): Observable<RevenueAnalytics> {
    return of({
      totalRevenue: 5000000,
      periodRevenue: 1200000,
      previousPeriodRevenue: 1000000,
      trend: 'up',
      trendPercentage: 20,
      vehicleRevenues: [],
      monthlyEvolution: [],
      topVehicles: [],
      occupancyRates: [],
    }).pipe(delay(300));
  }

  /**
   * Mock evaluation ratios
   */
  mockGetEvaluationRatios(): Observable<EvaluationRatios> {
    return of({
      approvalRate: 75,
      rejectionRate: 15,
      conversionRate: 60,
      averageProcessingTime: 2.5,
      approvalRateByService: [
        {
          serviceType: 'with_driver',
          approvalRate: 80,
          rejectionRate: 20,
          totalRequests: 50,
        },
        {
          serviceType: 'without_driver',
          approvalRate: 70,
          rejectionRate: 30,
          totalRequests: 30,
        },
      ],
      conversionByService: [
        {
          serviceType: 'with_driver',
          conversionRate: 65,
          totalRequests: 50,
          approvedRequests: 40,
        },
        {
          serviceType: 'without_driver',
          conversionRate: 55,
          totalRequests: 30,
          approvedRequests: 21,
        },
      ],
    }).pipe(delay(300));
  }
}
