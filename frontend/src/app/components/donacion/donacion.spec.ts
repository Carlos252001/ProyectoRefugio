import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DonacionComponent } from './donacion';

describe('Donacion', () => {
  let component: DonacionComponent;
  let fixture: ComponentFixture<DonacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonacionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DonacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
