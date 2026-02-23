/**
 * Analytics Models
 * Modèles pour les statistiques et analyses
 */
import { VehicleRevenue } from './vehicle.model';

export interface RevenueAnalytics {
  totalRevenue: number;
  periodRevenue: number;
  previousPeriodRevenue: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  vehicleRevenues: VehicleRevenue[];
  monthlyEvolution: MonthlyRevenue[];
  topVehicles: TopVehicle[];
  occupancyRates: OccupancyRate[];
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  vehicleId: string;
  vehicleModel: string;
}

export interface TopVehicle {
  vehicleId: string;
  vehicleModel: string;
  revenue: number;
  rentalCount: number;
}

export interface OccupancyRate {
  vehicleId: string;
  vehicleModel: string;
  rate: number; // 0-100
  totalDays: number;
  rentedDays: number;
}

/**
 * Ratios et métriques d'évaluation
 */
export interface EvaluationRatios {
  approvalRate: number; // % demandes approuvées
  rejectionRate: number; // % demandes refusées
  conversionRate: number; // Taux de conversion global
  averageProcessingTime: number; // Temps moyen de traitement en heures
  approvalRateByService: ServiceApprovalRate[];
  conversionByService: ServiceConversionRate[];
}

export interface ServiceApprovalRate {
  serviceType: 'with_driver' | 'without_driver';
  approvalRate: number;
  rejectionRate: number;
  totalRequests: number;
}

export interface ServiceConversionRate {
  serviceType: 'with_driver' | 'without_driver';
  conversionRate: number;
  totalRequests: number;
  approvedRequests: number;
}