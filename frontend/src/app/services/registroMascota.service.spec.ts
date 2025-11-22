import { TestBed } from '@angular/core/testing';

import { registroMascotaService } from './registroMascota.service';

describe('mascota', () => {
  let service: registroMascotaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(registroMascotaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
