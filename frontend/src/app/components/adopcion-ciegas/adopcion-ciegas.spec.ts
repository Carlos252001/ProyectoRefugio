import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdopcionCiegas } from './adopcion-ciegas';

describe('AdopcionCiegas', () => {
  let component: AdopcionCiegas;
  let fixture: ComponentFixture<AdopcionCiegas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdopcionCiegas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdopcionCiegas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
