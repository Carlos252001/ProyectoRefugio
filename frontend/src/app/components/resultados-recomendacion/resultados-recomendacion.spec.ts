import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultadosRecomendacionComponent } from './resultados-recomendacion';

describe('ResultadosRecomendacion', () => {
  let component: ResultadosRecomendacionComponent;
  let fixture: ComponentFixture<ResultadosRecomendacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResultadosRecomendacionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResultadosRecomendacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
