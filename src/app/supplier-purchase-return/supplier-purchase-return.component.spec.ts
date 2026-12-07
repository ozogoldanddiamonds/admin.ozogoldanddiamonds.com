import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplierPurchaseReturnComponent } from './supplier-purchase-return.component';

describe('SupplierPurchaseReturnComponent', () => {
  let component: SupplierPurchaseReturnComponent;
  let fixture: ComponentFixture<SupplierPurchaseReturnComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SupplierPurchaseReturnComponent]
    });
    fixture = TestBed.createComponent(SupplierPurchaseReturnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
