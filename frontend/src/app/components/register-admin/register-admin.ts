import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router, RouterLink } from '@angular/router'; 
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register-admin.html',
  styleUrls: ['./register-admin.css']
})
export class RegisterAdminComponent {
  credentials = { username: '', password: '', confirmPassword: '' };
  errorMessage = '';
  successMessage = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    // Validaciones
    if (!this.credentials.username || !this.credentials.password) {
      this.errorMessage = 'Usuario y contraseña son requeridos';
      return;
    }

    if (this.credentials.password !== this.credentials.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    if (this.credentials.password.length < 6) {
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.registerAdmin(this.credentials.username, this.credentials.password)
      .subscribe({
        next: (response) => {
          this.loading = false;
          if (response.success) {
            this.successMessage = 'Administrador registrado exitosamente';
            this.credentials = { username: '', password: '', confirmPassword: '' };
          }
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = error.error?.message || 'Error al registrar administrador';
        }
      });
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}