import { Component, OnInit } from '@angular/core';
import { DonacionService } from '../../services/donacion.service';
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { NgForm } from '@angular/forms';
import { Donacion, TipoDonacion, MetodoPago } from '../../models/donacion.model';
import { RouterModule, Router } from '@angular/router'; 
import { AuthService } from '../../services/auth.service'; 
import { registroMascotaService } from '../../services/registroMascota.service';
import { mascota } from '../../models/mascotaModel';

@Component({
  selector: 'app-donacion',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './gestion-donaciones.html',
  styleUrls: ['./gestion-donaciones.css']
})
export class GestionDonacionesComponent implements OnInit {
  recordatorios: any[] = [];
  mascotasDisponibles: mascota[] = [];
  estadisticas: any;

  constructor(
    public donacionService: DonacionService,
    private mascotaService: registroMascotaService,
    private authService: AuthService, 
    private router: Router 
  ){}

  ngOnInit(): void { 
    this.getDonaciones();
    this.getMascotasDisponibles();
    this.verificarRecordatorios();
    this.loadEstadisticas();
  }

  resetForm(form: NgForm){
    form.reset();
    this.donacionService.selectedDonacion = {
      nombre: "",
      apellido: "",
      telefono: "",
      monto: 0,
      metodo_pago: "",
      numero_operacion: "",
      tipo: TipoDonacion.Donacion,
      destino: "refugio",
      fecha_donacion: new Date().toISOString().split('T')[0],
      administrador_registro: "admin1",
      recordatorio_enviado: false,
      fecha_recordatorio: ""
    };
    this.getDonaciones();
  }

  getDonaciones(){
    this.donacionService.getDonaciones().subscribe(
      res => {
        this.donacionService.donaciones = res;
      },
      err => console.error(err)
    )
  }

  getMascotasDisponibles() {
    this.mascotaService.getMascotas().subscribe(
      res => {
        this.mascotasDisponibles = res.filter(mascota => 
          mascota.estado === 'Disponible' || mascota.estado === 'En proceso'
        );
      },
      err => console.error(err)
    );
  }

  addDonacion(form: NgForm){
    if(form.value._id){
      this.donacionService.updateDonacion(form.value._id, form.value).subscribe(
        res => {
          this.getDonaciones();
          form.reset();
          this.resetSelectedDonacion();
        },
        err => console.error(err)
      )
    } else {
      this.donacionService.createDonacion(form.value).subscribe(
        res => {
          this.getDonaciones();
          form.reset();
          this.verificarRecordatorios();
        },
        err => console.error(err)
      )
    }
  }

  deleteDonacion(id: string){
    if( confirm('¿Estás seguro de querer eliminar este registro?')){
      this.donacionService.deleteDonacion(id).subscribe(
        (res) =>{
          this.getDonaciones();
        },
        (err)=> console.error(err)
      );
    }
  }

  editDonacion(donacion: Donacion){
    this.donacionService.selectedDonacion = { ...donacion };
  }


  verificarRecordatorios() {
    this.donacionService.getRecordatorios().subscribe(
      res => {
        this.recordatorios = res.recordatorios;
        if (this.recordatorios.length > 0) {
          // Mostrar alerta solo si hay recordatorios nuevos
          setTimeout(() => {
            alert(`📅 Tienes ${this.recordatorios.length} recordatorio(s) de apadrinamiento pendiente(s)`);
          }, 1000);
        }
      },
      err => console.error(err)
    );
  }

  loadEstadisticas() {
  this.donacionService.getEstadisticas().subscribe(
    res => {
      this.estadisticas = res;
    },
    err => console.error(err)
  );
}

  onTipoChange() {
    if (this.donacionService.selectedDonacion.tipo === TipoDonacion.Donacion) {
      this.donacionService.selectedDonacion.destino = 'refugio';
    } else {
      this.donacionService.selectedDonacion.destino = '';
    }
  }

  private resetSelectedDonacion() {
    this.donacionService.selectedDonacion = {
      nombre: "",
      apellido: "",
      telefono: "",
      monto: 0,
      metodo_pago: "",
      numero_operacion: "",
      tipo: TipoDonacion.Donacion,
      destino: "refugio",
      fecha_donacion: new Date().toISOString().split('T')[0],
      administrador_registro: "admin1",
      recordatorio_enviado: false,
      fecha_recordatorio: ""
    };
  }

  logout(): void {
    this.authService.logout();
  }
}