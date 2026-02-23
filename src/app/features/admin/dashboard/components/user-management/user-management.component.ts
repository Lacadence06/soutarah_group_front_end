/**
 * User Management Component
 * Gestion complète des utilisateurs (CRUD)
 */
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

interface User {
    id: string;
    email: string;
    name: string;
    phone?: string;
    role: 'admin' | 'client';
    createdAt: Date;
    isActive: boolean;
}

@Component({
    selector: 'app-user-management',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './user-management.component.html',
    styleUrls: ['./user-management.component.css'],
})
export class UserManagementComponent implements OnInit {
    private readonly fb = inject(FormBuilder);

    // State
    users = signal<User[]>([]);
    isLoading = signal(false);
    showAddModal = signal(false);

    // Form
    userForm!: FormGroup;

    ngOnInit(): void {
        this.initForm();
        this.loadUsers();
    }

    /**
     * Initialise le formulaire
     */
    private initForm(): void {
        this.userForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            name: ['', [Validators.required, Validators.minLength(3)]],
            phone: ['', Validators.pattern(/^(\+?[0-9]{1,4}[-.\s]?)?[0-9]{8,15}$/)],
            role: ['client', Validators.required],
            password: ['', [Validators.required, Validators.minLength(6)]],
        });
    }

    /**
     * Charge tous les utilisateurs
     */
    loadUsers(): void {
        this.isLoading.set(true);

        // Simulation de chargement depuis localStorage ou API
        // En production, appeler l'API ici
        const storedUsers = localStorage.getItem('soutarah_users');

        if (storedUsers) {
            const users = JSON.parse(storedUsers);
            this.users.set(users);
        } else {
            // Utilisateurs par défaut
            const defaultUsers: User[] = [
                {
                    id: 'user-1',
                    email: 'admin@soutarah.bf',
                    name: 'Administrateur SOUTARAH',
                    phone: '+226 70 11 11 11',
                    role: 'admin',
                    createdAt: new Date('2024-01-01'),
                    isActive: true,
                },
                {
                    id: 'user-2',
                    email: 'client@example.bf',
                    name: 'Jean Dupont',
                    phone: '+226 70 12 34 56',
                    role: 'client',
                    createdAt: new Date('2024-02-15'),
                    isActive: true,
                },
            ];

            localStorage.setItem('soutarah_users', JSON.stringify(defaultUsers));
            this.users.set(defaultUsers);
        }

        setTimeout(() => this.isLoading.set(false), 300);
    }

    /**
     * Sauvegarde les utilisateurs dans localStorage
     */
    private saveUsers(): void {
        localStorage.setItem('soutarah_users', JSON.stringify(this.users()));
    }

    /**
     * Ouvre le modal d'ajout
     */
    openAddModal(): void {
        this.userForm.reset({
            role: 'client',
        });
        this.showAddModal.set(true);
    }

    /**
     * Ferme le modal d'ajout
     */
    closeAddModal(): void {
        this.showAddModal.set(false);
        this.userForm.reset();
    }

    /**
     * Soumet le formulaire d'ajout
     */
    onSubmit(): void {
        if (this.userForm.invalid) {
            Object.keys(this.userForm.controls).forEach((key) => {
                this.userForm.get(key)?.markAsTouched();
            });
            return;
        }

        const formValue = this.userForm.value;

        // Vérifier si l'email existe déjà
        const emailExists = this.users().some((u) => u.email === formValue.email);
        if (emailExists) {
            alert('❌ Cet email est déjà utilisé.');
            return;
        }

        const newUser: User = {
            id: `user-${Date.now()}`,
            email: formValue.email,
            name: formValue.name,
            phone: formValue.phone || undefined,
            role: formValue.role,
            createdAt: new Date(),
            isActive: true,
        };

        this.users.update((users) => [...users, newUser]);
        this.saveUsers();

        alert(`✅ Utilisateur créé avec succès !\n\nNote: Le mot de passe est : ${formValue.password}\n(En production, un email serait envoyé)`);
        this.closeAddModal();
    }

    /**
     * Supprime un utilisateur
     */
    deleteUser(user: User): void {
        // Empêcher la suppression de l'admin principal
        if (user.email === 'admin@soutarah.bf') {
            alert('❌ Impossible de supprimer l\'administrateur principal.');
            return;
        }

        const confirmDelete = confirm(
            `⚠️ Êtes-vous sûr de vouloir supprimer l'utilisateur :\n\n${user.name} (${user.email}) ?\n\nCette action est irréversible.`
        );

        if (!confirmDelete) return;

        this.users.update((users) => users.filter((u) => u.id !== user.id));
        this.saveUsers();

        alert('✅ Utilisateur supprimé avec succès !');
    }

    /**
     * Bascule le statut actif/inactif
     */
    toggleUserStatus(user: User): void {
        this.users.update((users) =>
            users.map((u) =>
                u.id === user.id ? { ...u, isActive: !u.isActive } : u
            )
        );
        this.saveUsers();
    }

    /**
     * Obtient le texte du rôle
     */
    getRoleText(role: 'admin' | 'client'): string {
        return role === 'admin' ? 'Administrateur' : 'Client';
    }

    /**
     * Obtient la classe CSS du badge de rôle
     */
    getRoleBadgeClass(role: 'admin' | 'client'): string {
        return role === 'admin' ? 'badge-error' : 'badge-info';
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

    /**
     * Vérifie si un champ a une erreur
     */
    hasError(field: string, error: string): boolean {
        const control = this.userForm.get(field);
        return !!(control && control.hasError(error) && control.touched);
    }
}
