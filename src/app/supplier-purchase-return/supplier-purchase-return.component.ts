import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SupplierPurchaseItemsService } from '../Services/supplier-purchase-items.service';

@Component({
  selector: 'app-supplier-purchase-return',
  templateUrl: './supplier-purchase-return.component.html',
  styleUrls: ['./supplier-purchase-return.component.css'],
})
export class SupplierPurchaseReturnComponent implements OnInit {
  returnForm!: FormGroup;

  purchaseItem: any = null;

  loading = true;
  submitting = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private supplierPurchaseItemService: SupplierPurchaseItemsService,
  ) {}

  ngOnInit(): void {
    this.returnForm = this.fb.group({
      quantity: [1, [Validators.required, Validators.min(1)]],
      reason: ['', Validators.required],
      notes: [''],
    });

    const itemId = this.route.snapshot.paramMap.get('itemId');

    if (!itemId) {
      this.errorMessage = 'Purchase item ID not found';
      this.loading = false;
      return;
    }

    // Use navigation state first
    const stateItem = history.state?.purchaseItem;

    if (stateItem && String(stateItem._id) === itemId) {
      this.purchaseItem = stateItem;
      this.loading = false;
      this.setQuantityValidator();
      return;
    }

    // If page refreshed, fetch item from backend
    this.supplierPurchaseItemService
      .getSupplierPurchaseItemById(itemId)
      .subscribe({
        next: (res: any) => {
          if (res?.success && res?.data) {
            this.purchaseItem = res.data;
            this.setQuantityValidator();
          } else {
            this.errorMessage = 'Purchase item details not found';
          }

          this.loading = false;
        },
        error: (err: any) => {
          console.error('Purchase Item Error:', err);

          this.errorMessage =
            err?.error?.message || 'Unable to load purchase item';

          this.loading = false;
        },
      });
  }

  setQuantityValidator(): void {
    const available = Number(this.purchaseItem?.availableQuantity || 0);

    this.returnForm
      .get('quantity')
      ?.setValidators([
        Validators.required,
        Validators.min(1),
        Validators.max(available),
      ]);

    this.returnForm.get('quantity')?.updateValueAndValidity();
  }

  get availableQuantity(): number {
    return Number(this.purchaseItem?.availableQuantity || 0);
  }

  get returnedQuantity(): number {
    return Number(this.purchaseItem?.returnedQuantity || 0);
  }

  getVariantLabel(): string {
    const product = this.purchaseItem?.product;
    const variantId = this.purchaseItem?.variantId;

    if (!product?.variants || !variantId) {
      return '-';
    }

    const variant = product.variants.find(
      (v: any) => String(v._id) === String(variantId),
    );

    if (!variant) {
      return '-';
    }

    return (
      variant.size || variant.name || variant.variantName || String(variant._id)
    );
  }

  submitReturn(): void {
    if (this.returnForm.invalid || this.submitting) {
      this.returnForm.markAllAsTouched();
      return;
    }

    const quantity = Number(this.returnForm.value.quantity);

    if (quantity > this.availableQuantity) {
      this.errorMessage = 'Return quantity exceeds available quantity';
      return;
    }

    const payload = {
      purchase: this.purchaseItem.purchase?._id || this.purchaseItem.purchase,
      purchaseItem: this.purchaseItem._id,
      quantity,
      reason: this.returnForm.value.reason,
      notes: this.returnForm.value.notes || '',
    };

    this.submitting = true;
    this.errorMessage = '';

    this.supplierPurchaseItemService
      .createSupplierPurchaseReturn(payload)
      .subscribe({
        next: (res: any) => {
          this.submitting = false;

          if (res?.success) {
            alert('Supplier purchase return completed successfully');

            this.router.navigate(['/admin/supplier-purchase-item']);
          } else {
            this.errorMessage = res?.message || 'Return failed';
          }
        },
        error: (err: any) => {
          console.error('Supplier Return Error:', err);

          this.submitting = false;

          this.errorMessage =
            err?.error?.message || 'Unable to process supplier return';
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/admin/supplier-purchase-item']);
  }
}
