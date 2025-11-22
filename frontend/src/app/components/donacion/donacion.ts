import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-donacion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './donacion.html',
  styleUrls: ['./donacion.css']
})
export class DonacionComponent {
  // Control del consentimiento
  consentimientoAceptado: boolean = false;
  aceptoConsentimiento: boolean = false;
  
  // Mensaje de WhatsApp predefinido
  readonly whatsappMessage = `Hola! Acabo de hacer una donación y quiero registrar mis datos:
  
- Nombre completo: [POR COMPLETAR]
- Monto donado: [POR COMPLETAR] 
- Método de pago: [POR COMPLETAR]
- Fecha: [POR COMPLETAR]

Adjunto comprobante. Gracias!`;

  // Enlace de WhatsApp
  get whatsappLink(): string {
    return `https://wa.me/51994044386?text=${encodeURIComponent(this.whatsappMessage)}`;
  }

  aceptarConsentimiento() {
    this.consentimientoAceptado = true;
    // Opcional: guardar en localStorage para futuras visitas
    localStorage.setItem('consentimientoAceptado', 'true');
  }

  rechazarConsentimiento() {
    alert('Para realizar una donación es necesario aceptar el consentimiento de tratamiento de datos.');
  }

  // Método para PayPal
  openPayPal() {
    if (!this.consentimientoAceptado) {
      alert('Por favor acepte el consentimiento primero');
      return;
    }
    // PayPal se abre en nueva pestaña
  }

  // Método para copiar datos bancarios
  copiarDatosBanco(banco: string) {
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
}