import { Routes } from '@angular/router';
import { registroMascotaComponent } from './components/registroMascota/resgitroMascota.component';
import { Inicio } from './components/inicio/inicio';
import { mostrarMascotasAdopcion } from './components/mostrarMascotasAdopcion/mostrarMascotasAdopcion';
import { AdopcionCiegasComponent } from './components/adopcion-ciegas/adopcion-ciegas';
import { ResultadosRecomendacionComponent } from './components/resultados-recomendacion/resultados-recomendacion';
import { FormularioAdopcionComponent } from './components/formulario-adopcion.component/formulario-adopcion.component';
import { GestionFormulariosComponent } from './components/gestion-formularios/gestion-formularios.component';
import { DetalleFormularioComponent } from './components/detalle-formulario.component/detalle-formulario.component';
import { DonacionComponent } from './components/donacion/donacion';
import { MostrarMascotasApadrinarComponent } from './components/mostrar-mascotas-apadrinar/mostrar-mascotas-apadrinar';
import { ApadrinamientoComponent } from './components/apadrinamiento.component/apadrinamiento.component';
import { AuthGuard } from './guards/auth.guards';
import { LoginComponent } from './components/login.component/login.component';
import { RegisterAdminComponent } from './components/register-admin/register-admin';
import { GestionDonacionesComponent } from './components/gestion-donaciones/gestion-donaciones';
export const routes: Routes = [
  { path: '', component: Inicio }, // Página pública principal
  //{ path: 'gestion-mascotas', component: registroMascotaComponent }, 
  { path: 'mostrarMascotasAdopcion', component: mostrarMascotasAdopcion},
  {path: 'formulario-adopcion/:mascotaId', component: FormularioAdopcionComponent },
  { path: 'adopcion-ciegas', component: AdopcionCiegasComponent },
  { path: 'resultados-recomendacion', component: ResultadosRecomendacionComponent },
  //{ path: 'formularios', component: GestionFormulariosComponent },
  //{ path: 'detalle-formularios/:id', component: DetalleFormularioComponent },
  { path: 'donar', component: DonacionComponent},
  { path: 'mostrar-mascotas-apadrinar', component: MostrarMascotasApadrinarComponent},
  { path: 'apadrinamiento/:id', component: ApadrinamientoComponent},
  { path: 'login', component: LoginComponent},
  { 
    path: 'admin', 
    canActivate: [AuthGuard],
    children: [
      { 
        path: 'gestion-mascotas', component: registroMascotaComponent
      },
      { 
        path: 'register-admin', component: RegisterAdminComponent
      },
      { 
        path: 'formularios', component: GestionFormulariosComponent
      },
      { 
        path: 'detalle-formularios/:id', component: DetalleFormularioComponent
      },
      {
        path: 'gestion-donaciones', component: GestionDonacionesComponent
      }
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }

];
