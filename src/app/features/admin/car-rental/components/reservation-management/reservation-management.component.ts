/**
 * Reservation Management Component
 * Gestion des demandes de réservation avec filtres et actions
 */
import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Reservation, ReservationStatus } from '../../../../../core/models/reservation.model';
import { ReservationService, ReservationFilters } from '../../../../../core/services/reservation.service';

@Component({
  selector: 'app-reservation-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reservation-management.component.html',
  styleUrls: ['./reservation-management.component.css'],
})
export class ReservationManagementComponent implements OnInit {
  private readonly reservationService = inject(ReservationService);

  // State
  reservations = signal<Reservation[]>([]);
  isLoading = signal(false);
  totalItems = signal(0);
  currentPage = signal(1);
  itemsPerPage = signal(10);
  totalPages = computed(() => Math.ceil(this.totalItems() / this.itemsPerPage()));

  // Filters
  selectedStatus = signal<ReservationStatus | ''>('');
  searchTerm = signal('');

  // Selected reservation for details
  selectedReservation = signal<Reservation | null>(null);
  showDetailsModal = signal(false);

  ngOnInit(): void {
    this.loadReservations();
  }

  /**
   * Charge la liste des réservations
   */
  loadReservations(): void {
    this.isLoading.set(true);

    const filters: ReservationFilters = {
      status: this.selectedStatus() || undefined,
      search: this.searchTerm() || undefined,
    };

    const pagination = {
      page: this.currentPage(),
      limit: this.itemsPerPage(),
    };

    this.reservationService.getReservations(filters, pagination).subscribe({
      next: (response) => {
        this.reservations.set(response.data);
        this.totalItems.set(response.total);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading reservations:', error);
        this.isLoading.set(false);
      },
    });
  }

  /**
   * Change le filtre de statut
   */
  onStatusFilterChange(status: ReservationStatus | ''): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
    this.loadReservations();
  }

  /**
   * Recherche
   */
  onSearchChange(): void {
    this.currentPage.set(1);
    this.loadReservations();
  }

  /**
   * Change la page
   */
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadReservations();
    }
  }

  /**
   * Approuve une réservation
   */
  approveReservation(id: string): void {
    if (!confirm('Êtes-vous sûr de vouloir approuver cette réservation ?')) return;

    this.reservationService.approveReservation(id).subscribe({
      next: () => {
        this.loadReservations();
      },
      error: (error) => {
        console.error('Error approving reservation:', error);
        alert('Erreur lors de l\'approbation de la réservation.');
      },
    });
  }

  /**
   * Refuse une réservation
   */
  rejectReservation(id: string): void {
    const reason = prompt('Raison du refus :');
    if (!reason) return;

    this.reservationService.rejectReservation(id, reason).subscribe({
      next: () => {
        this.loadReservations();
      },
      error: (error) => {
        console.error('Error rejecting reservation:', error);
        alert('Erreur lors du refus de la réservation.');
      },
    });
  }

  /**
   * Annule une réservation
   */
  cancelReservation(id: string): void {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) return;

    this.reservationService.cancelReservation(id).subscribe({
      next: () => {
        this.loadReservations();
      },
      error: (error) => {
        console.error('Error cancelling reservation:', error);
        alert('Erreur lors de l\'annulation de la réservation.');
      },
    });
  }

  /**
   * Ouvre les détails d'une réservation
   */
  openDetails(reservation: Reservation): void {
    this.selectedReservation.set(reservation);
    this.showDetailsModal.set(true);
  }

  /**
   * Ferme la modal de détails
   */
  closeDetails(): void {
    this.showDetailsModal.set(false);
    this.selectedReservation.set(null);
  }

  /**
   * Obtient le badge de statut
   */
  getStatusBadgeClass(status: ReservationStatus): string {
    switch (status) {
      case 'pending':
        return 'badge-warning';
      case 'approved':
        return 'badge-success';
      case 'rejected':
        return 'badge-error';
      case 'cancelled':
        return 'badge-info';
      default:
        return 'badge-info';
    }
  }

  /**
   * Obtient le texte du statut
   */
  getStatusText(status: ReservationStatus): string {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'approved':
        return 'Approuvée';
      case 'rejected':
        return 'Refusée';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  }
}
