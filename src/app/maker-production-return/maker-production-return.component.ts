import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AlertService } from '../Services/alert.service';
import { MakersProductionItemService } from '../Services/makers-production-item.service';

@Component({
  selector: 'app-maker-production-return',
  templateUrl: './maker-production-return.component.html',
  styleUrls: ['./maker-production-return.component.css'],
})
export class MakerProductionReturnComponent implements OnInit {
  returnForm!: FormGroup;

  productionItem: any = null;

  loading = true;
  submitting = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private makerProductionItemService: MakersProductionItemService,
    private alertService: AlertService,
  ) {}

  ngOnInit(): void {
    this.returnForm = this.fb.group({
      quantity: [1, [Validators.required, Validators.min(1)]],
      reason: ['', Validators.required],
      notes: [''],
    });

    const itemId = this.route.snapshot.paramMap.get('itemId');

    if (!itemId) {
      this.errorMessage = 'Production item ID not found';
      this.loading = false;
      return;
    }

    const stateItem = history.state?.productionItem;

    if (stateItem && String(stateItem._id) === itemId) {
      this.productionItem = stateItem;
      this.loading = false;
      this.setQuantityValidator();
      return;
    }

    this.getProductionItem(itemId);
  }

  // GET PRODUCTION ITEM

  getProductionItem(itemId: string): void {
    this.makerProductionItemService
      .getMakerProductionItemById(itemId)
      .subscribe({
        next: (response: any) => {
          const item = response?.data || response?.makerProductionItem;

          if (response?.success && item) {
            this.productionItem = item;
            this.setQuantityValidator();
          } else {
            this.errorMessage =
              response?.message || 'Maker production item not found';
          }

          this.loading = false;
        },
        error: (error: any) => {
          console.error('Get Production Item Error:', error);

          this.errorMessage =
            error?.error?.message || 'Unable to load production item';

          this.loading = false;
        },
      });
  }

  // PENDING QUANTITY

  // AVAILABLE QUANTITY FOR RETURN

  get pendingQuantity(): number {
    return Number(this.productionItem?.availableQuantity || 0);
  }
  // RETURNED QUANTITY

  get returnedQuantity(): number {
    return Number(this.productionItem?.returnedQuantity || 0);
  }

  // VARIANT DETAILS

  getVariantLabel(): string {
    const item = this.productionItem;

    if (item?.variantDetails) {
      const details = item.variantDetails;

      return (
        [
          details.size ? `Size: ${details.size}` : '',
          details.metalPurity || '',
          details.metalColor || '',
        ]
          .filter(Boolean)
          .join(' | ') || '-'
      );
    }

    const variants = item?.product?.variants || [];
    const variantId = String(item?.variantId?._id || item?.variantId || '');

    const variant = variants.find((v: any) => String(v?._id) === variantId);

    if (!variant) return '-';

    return (
      [
        variant.size ? `Size: ${variant.size}` : '',
        variant.metalPurity || '',
        variant.metalColor || '',
      ]
        .filter(Boolean)
        .join(' | ') || '-'
    );
  }

  // SET QUANTITY VALIDATOR

  setQuantityValidator(): void {
    const quantityControl = this.returnForm.get('quantity');

    quantityControl?.setValidators([
      Validators.required,
      Validators.min(1),
      Validators.max(this.pendingQuantity),
    ]);

    quantityControl?.updateValueAndValidity();
  }

  // SUBMIT RETURN

  submitReturn(): void {
    if (this.submitting || !this.productionItem) return;

    const availableQuantity = this.pendingQuantity;

    if (availableQuantity <= 0) {
      this.errorMessage = 'No available quantity with goldsmith for return';
      return;
    }

    if (this.returnForm.invalid) {
      this.returnForm.markAllAsTouched();
      return;
    }

    const quantity = Number(this.returnForm.value.quantity);

    if (quantity > availableQuantity) {
      this.errorMessage = 'Return quantity exceeds available quantity';
      return;
    }

    const productionId =
      this.productionItem.production?._id || this.productionItem.production;

    const payload = {
      production: productionId,
      productionItem: this.productionItem._id,
      quantity,
      reason: this.returnForm.value.reason,
      notes: this.returnForm.value.notes || '',
    };

    this.submitting = true;
    this.errorMessage = '';

    this.makerProductionItemService
      .createMakerProductionReturn(payload)
      .subscribe({
        next: (response: any) => {
          this.submitting = false;

          if (response?.success) {
            Swal.fire({
              icon: 'success',
              title: 'Return Successful',
              text:
                response?.message ||
                'Maker production return completed successfully',
              timer: 2200,
              showConfirmButton: false,
            }).then(() => {
              this.router.navigate(['/admin/gold-smith-production-item-list']);
            });
          } else {
            this.errorMessage = response?.message || 'Unable to process return';
          }
        },
        error: (error: any) => {
          console.error('Maker Production Return Error:', error);

          this.submitting = false;

          this.errorMessage =
            error?.error?.message || 'Unable to process maker return';
        },
      });
  }

  // CANCEL

  goBack(): void {
    this.router.navigate(['/admin/gold-smith-production-item-list']);
  }

  // FORM CONTROL

  get f() {
    return this.returnForm.controls;
  }
}
