import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { registroMascotaService } from '../../services/registroMascota.service';
import { mascota } from '../../models/mascotaModel';

@Component({
  selector: 'app-apadrinamiento',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './apadrinamiento.component.html',
  styleUrls: ['./apadrinamiento.component.css']
})
export class ApadrinamientoComponent implements OnInit {
  // Control del consentimiento
  consentimientoAceptado: boolean = false;
  aceptoConsentimiento: boolean = false;

  // Datos de la mascota
  mascota: mascota | null = null;
  mascotaId: string | null = null;
  cargando: boolean = true;

  // Mensaje de WhatsApp predefinido para apadrinamiento
  whatsappMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private registroMascotaService: registroMascotaService
  ) {}

  ngOnInit(): void {
    this.mascotaId = this.route.snapshot.paramMap.get('id');
    if (this.mascotaId) {
      this.cargarMascota(this.mascotaId);
    } else {
      this.cargando = false;
    }
  }

  cargarMascota(id: string): void {
    this.registroMascotaService.getMascotaPorId(id).subscribe({
      next: (mascota) => {
        this.mascota = mascota;
        this.prepararMensajeWhatsApp();
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar la mascota', error);
        this.cargando = false;
      }
    });
  }

  prepararMensajeWhatsApp(): void {
    if (!this.mascota) return;

    this.whatsappMessage = `Hola! Quiero apadrinar a ${this.mascota.nombre} y he realizado mi donación. Mis datos son:

- Nombre completo: [POR COMPLETAR]
- Apellidos: [POR COMPLETAR] 
- Monto de apadrinamiento mensual: [POR COMPLETAR]
- Método de pago: [POR COMPLETAR]
- Fecha: [POR COMPLETAR]
- Mascota apadrinada: ${this.mascota.nombre} (ID: ${this.mascota._id})

Adjunto comprobante. Gracias!`;
  }

  get whatsappLink(): string {
    return `https://wa.me/51994044386?text=${encodeURIComponent(this.whatsappMessage)}`;
  }

  aceptarConsentimiento(): void {
    this.consentimientoAceptado = true;
    localStorage.setItem('consentimientoApadrinamiento', 'true');
  }

  rechazarConsentimiento(): void {
    alert('Para apadrinar una mascota es necesario aceptar el consentimiento de tratamiento de datos.');
  }

  copiarDatosBanco(banco: string): void {
    if (!this.consentimientoAceptado) {
      alert('Por favor acepte el consentimiento primero');
      return;
    }
    
    let texto = '';
    if (banco === 'BCP') {
      texto = `BCP - Soles\nN° de Cuenta: 123-456789-0-12\nCCI: 00212312345678901234\nTitular: Refugio Animal Feliz`;
    } else if (banco === 'BBVA') {
      texto = `BBVA - Soles\nN° de Cuenta: 0011-0234-5678901234\nCCI: 01112300234567890123\nTitular: Refugio Animal Feliz`;
    }
    
    navigator.clipboard.writeText(texto).then(() => {
      alert(`Datos del ${banco} copiados al portapapeles`);
    });
  }

  // Método para abrir PayPal
  openPayPal(): void {
    if (!this.consentimientoAceptado) {
      alert('Por favor acepte el consentimiento primero');
      return;
    }
    // PayPal se abre en nueva pestaña automáticamente con el form
  }

  // ✅ MÉTODO AGREGADO: Para obtener el color según el estado de la mascota
  getEstadoColor(estado: string | undefined): string {
    if (!estado) return '#343434'; // Color por defecto si estado es undefined
    
    const colores: {[key: string]: string} = {
      'Disponible': '#64BABE',
      'En proceso': '#085979',
      'En cuarentena': '#F3505A',
      'En tratamiento': '#085979'
    };
    return colores[estado] || '#343434';
  }
}