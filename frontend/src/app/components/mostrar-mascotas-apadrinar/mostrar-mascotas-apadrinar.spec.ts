import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MostrarMascotasApadrinarComponent } from './mostrar-mascotas-apadrinar';

describe('MostrarMascotasApadrinar', () => {
  let component: MostrarMascotasApadrinarComponent;
  let fixture: ComponentFixture<MostrarMascotasApadrinarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MostrarMascotasApadrinarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MostrarMascotasApadrinarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
