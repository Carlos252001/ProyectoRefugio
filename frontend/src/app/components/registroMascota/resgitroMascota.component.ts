import { Component, OnInit } from '@angular/core';
import { registroMascotaService } from '../../services/registroMascota.service';
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { NgForm } from '@angular/forms';
import { mascota } from '../../models/mascotaModel';
import { RouterModule, Router } from '@angular/router'; 
import { AuthService } from '../../services/auth.service'; 

@Component({
  selector: 'app-mascota',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './registroMascota.html',
  styleUrls: ['./registroMascota.css']
})
export class registroMascotaComponent implements OnInit {

  constructor(
    public registroMascotaService: registroMascotaService,
    private authService: AuthService, 
    private router: Router 
  ){}
  ngOnInit(): void { 
    this.getMascotas();
  }

  resetForm(form: NgForm){
    form.reset();
    // También reseteamos el selectedMascota para limpiar completamente
    this.registroMascotaService.selectedMascota = {
      nombre: "",
      edad: 0,
      tamano: "",
      sexo: "",
      raza: "",
      historia: "",
      estado: "Disponible",
      fecha_ingreso: new Date().toISOString().split('T')[0],
      energia: "Media",
      vacunado: false,
      soc_ninos: false,
      soc_animales: false,
      imagenURL: ""
    };
    this.getMascotas();
  }

  getMascotas(){
    this.registroMascotaService.getMascotas().subscribe(
      res => {
        this.registroMascotaService.mascotas = res;
      },
      err => console.error(err)
    )
  }

  addMascota(form: NgForm){
    if(form.value._id){
      // CORRECCIÓN: Pasamos el id y los datos por separado
      this.registroMascotaService.updateMascota(form.value._id, form.value).subscribe(
       res => {
        this.getMascotas();
        form.reset();
        // Reseteamos el selectedMascota después de actualizar
        this.registroMascotaService.selectedMascota = {
          nombre: "",
          edad: 0,
          tamano: "",
          sexo: "",
          raza: "",
          historia: "",
          estado: "Disponible",
          fecha_ingreso: new Date().toISOString().split('T')[0],
          energia: "Media",
          vacunado: false,
          soc_ninos: false,
          soc_animales: false,
          imagenURL: ""
        };
      },
      err => console.error(err)
      )
    }else{
      this.registroMascotaService.createMascota(form.value).subscribe(
      res => {
        this.getMascotas();
        form.reset();
      },
      err => console.error(err)
    )
    }
  }

  deleteMascota(id: string){
    if( confirm('¿Estás seguro de querer eliminarlo?')){
      this.registroMascotaService.deleteMascota(id).subscribe(
        (res) =>{
          this.getMascotas();
        },
        (err)=> console.error(err)
      );
    }
  }

  editMascota(mascota: mascota){
    // Hacemos una copia del objeto para no modificar la referencia original
    this.registroMascotaService.selectedMascota = { ...mascota };
  }

  mascotaSeleccionada: mascota | null = null;

  verHistoria(mascota: mascota) {
    this.mascotaSeleccionada = mascota;
    const modal = new (window as any).bootstrap.Modal(document.getElementById('historiaModal'));
    modal.show();
  }

    logout(): void {
    this.authService.logout();
  }
}