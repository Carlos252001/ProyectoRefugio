import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetalleFormularioComponent } from './detalle-formulario.component';

describe('DetalleFormularioComponent', () => {
  let component: DetalleFormularioComponent;
  let fixture: ComponentFixture<DetalleFormularioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalleFormularioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetalleFormularioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
