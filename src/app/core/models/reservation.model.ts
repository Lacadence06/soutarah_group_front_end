/**
 * Reservation Model
 * Représente une demande de réservation
 */
export interface Reservation {
  id: string;
  vehicleId: string;
  vehicleModel: string;
  customerName: string;
  contact1: string;
  contact2?: string;
  email: string;
  startDate: Date;
  endDate: Date;
  withDriver: boolean;
  status: ReservationStatus;
  totalCost: number;
  score?: number; // Score d'évaluation de la demande
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
  approvedAt?: Date;
  rejectedAt?: Date;
  history: ReservationHistory[];
}

export type ReservationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

/**
 * Historique des modifications d'une réservation
 */
export interface ReservationHistory {
  id: string;
  reservationId: string;
  action: ReservationAction;
  performedBy: string;
  timestamp: Date;
  notes?: string;
}

export type ReservationAction =
  | 'created'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'modified';

/**
 * Formulaire de réservation
 */
export interface ReservationForm {
  nomPrenoms: string;
  contact1: string;
  contact2?: string;
  email: string;
  modeleVehicule: string;
  dateDebut: Date;
  dateFin: Date;
  avecChauffeur: boolean;
}

/**
 * Critères de scoring pour l'évaluation des demandes
 */
export interface ReservationScoreCriteria {
  customerHistory?: number; // 0-30 points si client existant
  rentalDuration: number; // 0-25 points selon durée
  serviceType: number; // 0-20 points (avec chauffeur = +10)
  advanceNotice: number; // 0-25 points selon délai
  totalScore: number; // 0-100
}
