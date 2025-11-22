import { ComponentFixture, TestBed } from '@angular/core/testing';

import { mostrarMascotasAdopcion } from './mostrarMascotasAdopcion';

describe('mostrarMascotasAdopcion', () => {
  let component: mostrarMascotasAdopcion;
  let fixture: ComponentFixture<mostrarMascotasAdopcion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [mostrarMascotasAdopcion]
    })
    .compileComponents();

    fixture = TestBed.createComponent(mostrarMascotasAdopcion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
