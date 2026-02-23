/**
 * Local Reservation Service
 * Persistance des réservations et statuts véhicules dans localStorage
 */
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Reservation } from '../models/reservation.model';
import { VehicleStatus } from '../models/vehicle.model';

const STORAGE_KEY_RESERVATIONS = 'soutarah_reservations';
const STORAGE_KEY_VEHICLE_STATUS = 'soutarah_vehicle_status';

export interface StoredReservation {
  id: string;
  vehiculeId: string;
  modeleVehicule: string;
  nomPrenoms: string;
  contact1: string;
  contact2?: string;
  email: string;
  dateDebut: string;
  dateFin: string;
  avecChauffeur: boolean;
  dateReservation: string;
}

@Injectable({
  providedIn: 'root',
})
export class LocalReservationService {
  private readonly reservationsSubject = new BehaviorSubject<StoredReservation[]>(this.loadReservations());
  readonly reservations$ = this.reservationsSubject.asObservable();

  /**
   * Charge les réservations depuis localStorage
   */
  private loadReservations(): StoredReservation[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_RESERVATIONS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Charge les statuts véhicules depuis localStorage
   */
  private loadVehicleStatuses(): Record<string, VehicleStatus> {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_VEHICLE_STATUS);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  }

  /**
   * Sauvegarde les réservations
   */
  private saveReservations(reservations: StoredReservation[]): void {
    localStorage.setItem(STORAGE_KEY_RESERVATIONS, JSON.stringify(reservations));
    this.reservationsSubject.next(reservations);
  }

  /**
   * Récupère toutes les réservations
   */
  getReservations(): StoredReservation[] {
    return this.loadReservations();
  }

  /**
   * Récupère une réservation par ID
   */
  getReservationById(id: string): StoredReservation | undefined {
    return this.loadReservations().find((r) => r.id === id);
  }

  /**
   * Récupère la réservation active pour un véhicule
   */
  getReservationForVehicle(vehicleId: string): StoredReservation | undefined {
    const now = new Date().toISOString();
    return this.loadReservations().find(
      (r) => r.vehiculeId === vehicleId && r.dateFin >= now && r.dateDebut <= now
    );
  }

  /**
   * Récupère la dernière réservation pour un véhicule (pour afficher les infos)
   */
  getLatestReservationForVehicle(vehicleId: string): StoredReservation | undefined {
    const vehicleReservations = this.loadReservations()
      .filter((r) => r.vehiculeId === vehicleId)
      .sort((a, b) => new Date(b.dateReservation).getTime() - new Date(a.dateReservation).getTime());
    return vehicleReservations[0];
  }

  /**
   * Crée une nouvelle réservation et met à jour le statut du véhicule
   */
  createReservation(reservation: Omit<StoredReservation, 'id' | 'dateReservation'>): StoredReservation {
    const newReservation: StoredReservation = {
      ...reservation,
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      dateReservation: new Date().toISOString(),
    };

    const reservations = this.loadReservations();
    reservations.push(newReservation);
    this.saveReservations(reservations);

    this.updateVehicleStatus(reservation.vehiculeId, 'reserved');
    return newReservation;
  }

  /**
   * Met à jour le statut d'un véhicule
   */
  updateVehicleStatus(vehicleId: string, status: VehicleStatus): void {
    const statuses = this.loadVehicleStatuses();
    statuses[vehicleId] = status;
    localStorage.setItem(STORAGE_KEY_VEHICLE_STATUS, JSON.stringify(statuses));
  }

  /**
   * Récupère le statut d'un véhicule (override depuis localStorage)
   */
  getVehicleStatus(vehicleId: string): VehicleStatus | null {
    const statuses = this.loadVehicleStatuses();
    return statuses[vehicleId] ?? null;
  }

  /**
   * Récupère tous les statuts véhicules
   */
  getAllVehicleStatuses(): Record<string, VehicleStatus> {
    return this.loadVehicleStatuses();
  }
}
