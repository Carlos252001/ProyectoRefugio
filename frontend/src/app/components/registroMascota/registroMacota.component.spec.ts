import { ComponentFixture, TestBed } from '@angular/core/testing';

import { registroMascotaComponent } from './resgitroMascota.component';

describe('registroMascota', () => {
  let component: registroMascotaComponent;
  let fixture: ComponentFixture<registroMascotaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [registroMascotaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(registroMascotaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
