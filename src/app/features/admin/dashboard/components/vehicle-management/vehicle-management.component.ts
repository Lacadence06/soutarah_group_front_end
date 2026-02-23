/**
 * Vehicle Management Component
 * Gestion complète des véhicules (CRUD)
 */
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { VehicleService } from '../../../../../core/services/vehicle.service';
import { LocalReservationService } from '../../../../../core/services/local-reservation.service';
import { Vehicle, VehicleCategory, VehicleStatus } from '../../../../../core/models/vehicle.model';

@Component({
    selector: 'app-vehicle-management',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './vehicle-management.component.html',
    styleUrls: ['./vehicle-management.component.css'],
})
export class VehicleManagementComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly vehicleService = inject(VehicleService);
    private readonly localReservation = inject(LocalReservationService);

    // State
    vehicles = signal<Vehicle[]>([]);
    isLoading = signal(false);
    showAddModal = signal(false);
    showInfoModal = signal(false);
    selectedVehicle = signal<Vehicle | null>(null);

    // Form
    vehicleForm!: FormGroup;

    // Constants
    readonly CATEGORIES: { value: VehicleCategory; label: string }[] = [
        { value: 'citadines', label: 'Citadines' },
        { value: 'suv', label: 'SUV' },
        { value: '4x4', label: '4x4' },
        { value: 'pickup', label: 'Pick-Up' },
        { value: 'luxe', label: 'Luxe' },
        { value: 'fourgon', label: 'Fourgon' },
        { value: 'minibus', label: 'Mini Bus' },
    ];

    readonly FUEL_TYPES = [
        { value: 'essence', label: 'Essence' },
        { value: 'gazoil', label: 'Gazoil' },
        { value: 'hybrid', label: 'Hybride' },
        { value: 'electric', label: 'Électrique' },
    ];

    readonly TRANSMISSIONS = [
        { value: 'manuelle', label: 'Manuelle' },
        { value: 'automatique', label: 'Automatique' },
    ];

    ngOnInit(): void {
        this.initForm();
        this.loadVehicles();
    }

    /**
     * Initialise le formulaire
     */
    private initForm(): void {
        this.vehicleForm = this.fb.group({
            model: ['', [Validators.required, Validators.minLength(3)]],
            licensePlate: ['', [Validators.required, Validators.pattern(/^[A-Z]{2}-\d{4}-[A-Z]{2}$/)]],
            category: ['', Validators.required],
            capacity: [5, [Validators.required, Validators.min(1), Validators.max(50)]],
            fuelType: ['essence', Validators.required],
            transmission: ['automatique', Validators.required],
            dailyRate: [0, [Validators.required, Validators.min(0)]],
            driverRate: [0, [Validators.min(0)]],
            description: [''],
            insured: [true],
        });
    }

    /**
     * Charge tous les véhicules
     */
    loadVehicles(): void {
        this.isLoading.set(true);
        this.vehicleService.getVehicles().subscribe({
            next: (response) => {
                this.vehicles.set(response.data);
                this.isLoading.set(false);
            },
            error: (error) => {
                console.error('Erreur lors du chargement des véhicules:', error);
                this.isLoading.set(false);
            },
        });
    }

    /**
     * Ouvre le modal d'ajout
     */
    openAddModal(): void {
        this.vehicleForm.reset({
            capacity: 5,
            fuelType: 'essence',
            transmission: 'automatique',
            insured: true,
            dailyRate: 0,
            driverRate: 0,
        });
        this.showAddModal.set(true);
    }

    /**
     * Ferme le modal d'ajout
     */
    closeAddModal(): void {
        this.showAddModal.set(false);
        this.vehicleForm.reset();
    }

    /**
     * Soumet le formulaire d'ajout
     */
    onSubmit(): void {
        if (this.vehicleForm.invalid) {
            Object.keys(this.vehicleForm.controls).forEach((key) => {
                this.vehicleForm.get(key)?.markAsTouched();
            });
            return;
        }

        const formValue = this.vehicleForm.value;

        // Ici, en production, on appellerait l'API
        // Pour le moment, on simule l'ajout en local
        const newVehicle: Partial<Vehicle> = {
            id: `vehicle-${Date.now()}`,
            model: formValue.model,
            licensePlate: formValue.licensePlate,
            category: formValue.category,
            status: 'available',
            capacity: formValue.capacity,
            fuelType: formValue.fuelType,
            transmission: formValue.transmission,
            dailyRate: formValue.dailyRate,
            driverRate: formValue.driverRate || 0,
            description: formValue.description,
            insured: formValue.insured,
            images: [],
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        // Ajouter temporairement à la liste (en attendant l'API)
        this.vehicles.update((vehicles) => [...vehicles, newVehicle as Vehicle]);

        alert('✅ Véhicule ajouté avec succès !\n\nNote: En mode local (sans API). Le véhicule sera perdu au rafraîchissement.');
        this.closeAddModal();
    }

    /**
     * Ouvre le modal d'informations
     */
    openInfoModal(vehicle: Vehicle): void {
        this.selectedVehicle.set(vehicle);
        this.showInfoModal.set(true);
    }

    /**
     * Ferme le modal d'informations
     */
    closeInfoModal(): void {
        this.showInfoModal.set(false);
        this.selectedVehicle.set(null);
    }

    /**
     * Supprime un véhicule
     */
    deleteVehicle(vehicle: Vehicle): void {
        const confirmDelete = confirm(
            `⚠️ Êtes-vous sûr de vouloir supprimer le véhicule :\n\n${vehicle.model} (${vehicle.licensePlate}) ?\n\nCette action est irréversible.`
        );

        if (!confirmDelete) return;

        // Vérifier si le véhicule a des réservations
        const hasReservation = this.localReservation.getLatestReservationForVehicle(vehicle.id);

        if (hasReservation && vehicle.status === 'reserved') {
            alert('❌ Impossible de supprimer ce véhicule.\n\nIl possède une réservation active.');
            return;
        }

        // En production, on appellerait l'API
        // Pour le moment, on supprime localement
        this.vehicles.update((vehicles) => vehicles.filter((v) => v.id !== vehicle.id));

        // Nettoyer le statut dans localStorage
        localStorage.removeItem(`vehicle_status_${vehicle.id}`);

        alert('✅ Véhicule supprimé avec succès !');
    }

    /**
     * Vérifie si un véhicule a une réservation
     */
    hasReservation(vehicle: Vehicle): boolean {
        return !!this.localReservation.getLatestReservationForVehicle(vehicle.id);
    }

    /**
     * Récupère la dernière réservation d'un véhicule
     */
    getVehicleReservation(vehicle: Vehicle) {
        return this.localReservation.getLatestReservationForVehicle(vehicle.id);
    }

    /**
     * Obtient le texte du statut
     */
    getStatusText(status: VehicleStatus): string {
        const statusMap: Record<VehicleStatus, string> = {
            available: 'Disponible',
            reserved: 'Réservé',
            rented: 'Loué',
            maintenance: 'En Maintenance',
            unavailable: 'Indisponible',
        };
        return statusMap[status] || status;
    }

    /**
     * Obtient la classe CSS du badge de statut
     */
    getStatusBadgeClass(status: VehicleStatus): string {
        const classMap: Record<VehicleStatus, string> = {
            available: 'badge-success',
            reserved: 'badge-warning',
            rented: 'badge-warning',
            maintenance: 'badge-error',
            unavailable: 'badge-error',
        };
        return classMap[status] || 'badge-info';
    }

    /**
     * Vérifie si un champ a une erreur
     */
    hasError(field: string, error: string): boolean {
        const control = this.vehicleForm.get(field);
        return !!(control && control.hasError(error) && control.touched);
    }

    /**
     * Formate une date
     */
    formatDate(date: Date | string): string {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        return dateObj.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    }
}