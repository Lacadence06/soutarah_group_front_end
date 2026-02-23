/**
 * Vehicle List Component
 * Liste professionnelle des véhicules avec filtres, pagination et export
 */
import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleService, VehicleFilters, PaginationParams } from '../../../../../core/services/vehicle.service';
import { Vehicle, VehicleStatus, VehicleCategory } from '../../../../../core/models/vehicle.model';
import { LocalReservationService, StoredReservation } from '../../../../../core/services/local-reservation.service';
import { ReservationModalComponent } from '../reservation-modal/reservation-modal.component';

@Component({
  selector: 'app-vehicle-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReservationModalComponent],
  templateUrl: './vehicle-list.component.html',
  styleUrls: ['./vehicle-list.component.css'],
})
export class VehicleListComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly localReservation = inject(LocalReservationService);

  // State
  vehicles = signal<Vehicle[]>([]);
  isLoading = signal(false);
  totalItems = signal(0);
  currentPage = signal(1);
  itemsPerPage = signal(10);
  totalPages = computed(() => Math.ceil(this.totalItems() / this.itemsPerPage()));

  // Filters
  filters = signal<VehicleFilters>({});
  searchTerm = signal('');
  selectedStatus = signal<VehicleStatus | ''>('');
  selectedCategory = signal<VehicleCategory | ''>('');

  // Modals
  showReservationModal = signal(false);
  showVehicleInfoModal = signal(false);
  selectedVehicle = signal<Vehicle | null>(null);
  selectedReservation = signal<StoredReservation | null>(null);

  // Export
  isExporting = signal(false);

  readonly STATUS_OPTIONS: { value: VehicleStatus; label: string }[] = [
    { value: 'available', label: 'Disponible' },
    { value: 'reserved', label: 'Réservé' },
    { value: 'rented', label: 'Loué' },
    { value: 'maintenance', label: 'En Maintenance' },
    { value: 'unavailable', label: 'Indisponible' },
  ];

  ngOnInit(): void {
    this.loadVehicles();
  }

  /**
   * Charge la liste des véhicules
   */
  loadVehicles(): void {
    this.isLoading.set(true);

    const pagination: PaginationParams = {
      page: this.currentPage(),
      limit: this.itemsPerPage(),
    };

    const filters: VehicleFilters = {
      ...this.filters(),
      search: this.searchTerm() || undefined,
      status: this.selectedStatus() || undefined,
      category: this.selectedCategory() || undefined,
    };

    this.vehicleService.getVehicles(filters, pagination).subscribe({
      next: (response) => {
        this.vehicles.set(response.data);
        this.totalItems.set(response.total);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading vehicles:', error);
        this.isLoading.set(false);
      },
    });
  }

  /**
   * Recherche en temps réel avec debounce
   */
  onSearchChange(): void {
    this.currentPage.set(1);
    this.loadVehicles();
  }

  /**
   * Change le filtre de statut
   */
  onStatusFilterChange(status: VehicleStatus | ''): void {
    this.selectedStatus.set(status);
    this.currentPage.set(1);
    this.loadVehicles();
  }

  /**
   * Change le filtre de catégorie
   */
  onCategoryFilterChange(category: VehicleCategory | ''): void {
    this.selectedCategory.set(category);
    this.currentPage.set(1);
    this.loadVehicles();
  }

  /**
   * Change la page
   */
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadVehicles();
    }
  }

  /**
   * Change le nombre d'éléments par page
   */
  changeItemsPerPage(limit: number): void {
    this.itemsPerPage.set(limit);
    this.currentPage.set(1);
    this.loadVehicles();
  }

  /**
   * Ouvre la modal de réservation
   */
  openReservationModal(vehicle: Vehicle): void {
    this.selectedVehicle.set(vehicle);
    this.showReservationModal.set(true);
  }

  /**
   * Ferme la modal de réservation
   */
  closeReservationModal(): void {
    this.showReservationModal.set(false);
    this.selectedVehicle.set(null);
    this.loadVehicles();
  }

  /**
   * Vérifie si un véhicule a une réservation
   */
  hasReservation(vehicle: Vehicle): boolean {
    return !!this.localReservation.getLatestReservationForVehicle(vehicle.id);
  }

  /**
   * Ouvre le modal d'informations du véhicule
   */
  openVehicleInfoModal(vehicle: Vehicle): void {
    const reservation = this.localReservation.getLatestReservationForVehicle(vehicle.id);
    this.selectedVehicle.set(vehicle);
    this.selectedReservation.set(reservation ?? null);
    this.showVehicleInfoModal.set(true);
  }

  /**
   * Ferme le modal d'informations du véhicule
   */
  closeVehicleInfoModal(): void {
    this.showVehicleInfoModal.set(false);
    this.selectedVehicle.set(null);
    this.selectedReservation.set(null);
  }

  /**
   * Met à jour le statut d'un véhicule
   */
  onStatusChange(vehicle: Vehicle, newStatus: VehicleStatus): void {
    this.localReservation.updateVehicleStatus(vehicle.id, newStatus);
    this.loadVehicles();
  }

  /**
   * Formate une date ISO en format français
   */
  formatDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  /**
   * Exporte en CSV
   */
  exportToCSV(): void {
    this.isExporting.set(true);
    this.vehicleService.exportToCSV(this.filters()).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `vehicules_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.isExporting.set(false);
      },
      error: (error) => {
        console.error('Error exporting CSV:', error);
        this.isExporting.set(false);
      },
    });
  }

  /**
   * Exporte en Excel
   */
  exportToExcel(): void {
    this.isExporting.set(true);
    this.vehicleService.exportToExcel(this.filters()).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `vehicules_${new Date().toISOString().split('T')[0]}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.isExporting.set(false);
      },
      error: (error) => {
        console.error('Error exporting Excel:', error);
        this.isExporting.set(false);
      },
    });
  }

  /**
   * Obtient le badge de statut
   */
  getStatusBadgeClass(status: VehicleStatus): string {
    switch (status) {
      case 'available':
        return 'badge-success';
      case 'reserved':
      case 'rented':
        return 'badge-warning';
      case 'maintenance':
      case 'unavailable':
        return 'badge-error';
      default:
        return 'badge-info';
    }
  }

  /**
   * Obtient le texte du statut
   */
  getStatusText(status: VehicleStatus): string {
    switch (status) {
      case 'available':
        return 'Disponible';
      case 'reserved':
        return 'Réservé';
      case 'rented':
        return 'Loué';
      case 'maintenance':
        return 'En Maintenance';
      case 'unavailable':
        return 'Indisponible';
      default:
        return status;
    }
  }
}
