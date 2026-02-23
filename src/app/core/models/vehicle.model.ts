/**
 * Vehicle Model
 * Représente un véhicule dans le système de location
 */
export interface Vehicle {
  id: string;
  model: string;
  licensePlate: string;
  category: VehicleCategory;
  status: VehicleStatus;
  capacity: number;
  fuelType: FuelType;
  transmission: TransmissionType;
  dailyRate: number;
  driverRate?: number; // Tarif supplémentaire avec chauffeur
  images: string[];
  insured: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type VehicleCategory =
  | 'citadines'
  | 'suv'
  | '4x4'
  | 'pickup'
  | 'luxe'
  | 'fourgon'
  | 'minibus';

export type VehicleStatus = 'available' | 'reserved' | 'rented' | 'maintenance' | 'unavailable';

export type FuelType = 'essence' | 'gazoil' | 'hybrid' | 'electric';

export type TransmissionType = 'manuelle' | 'automatique';

/**
 * Statistiques de revenus pour un véhicule
 */
export interface VehicleRevenue {
  vehicleId: string;
  vehicleModel: string;
  totalRevenue: number;
  periodRevenue: number; // Revenus de la période sélectionnée
  previousPeriodRevenue: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  occupancyRate: number; // Taux d'occupation en %
  rentalCount: number;
  averageRentalDuration: number; // En jours
}
