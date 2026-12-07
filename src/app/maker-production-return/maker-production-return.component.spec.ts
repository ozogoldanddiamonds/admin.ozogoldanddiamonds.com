import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MakerProductionReturnComponent } from './maker-production-return.component';

describe('MakerProductionReturnComponent', () => {
  let component: MakerProductionReturnComponent;
  let fixture: ComponentFixture<MakerProductionReturnComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MakerProductionReturnComponent]
    });
    fixture = TestBed.createComponent(MakerProductionReturnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
