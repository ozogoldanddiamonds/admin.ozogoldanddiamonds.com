import { Component, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { AdminLoginService } from 'src/app/Services/admin-login.service';
import { SupplierPurchaseItemsService } from 'src/app/Services/supplier-purchase-items.service';

@Component({
  selector: 'app-supplier-purchase-item',
  templateUrl: './supplier-purchase-item.component.html',
  styleUrls: ['./supplier-purchase-item.component.css'],
})
export class SupplierPurchaseItemComponent implements OnInit {
  // =========================
  // ROLE
  // =========================
  selectedPurchaseItem: any = null;
  showReturnDetails = false;
  role: string = '';

  // =========================
  // TABLE COLUMNS
  // =========================

  displayedColumns: string[] = [
    'sno',

    'supplier',

    // 'invoiceNumber',

    'product',

    'variants',

    'quantity',

    // 'purchasePrice',

    // 'discount',

    // 'tax',

    'totalAmount',

    'purchaseDate',

    'paymentStatus',

    'status',
    'returnStatus',

    'actions',
  ];

  // =========================
  // DATA SOURCE
  // =========================

  dataSource = new MatTableDataSource<any>();

  // =========================
  // PAGINATOR
  // =========================

  @ViewChild(MatPaginator)
  paginator!: MatPaginator;

  // =========================
  // SORT
  // =========================

  @ViewChild(MatSort)
  sort!: MatSort;

  // =========================
  // DATA
  // =========================

  supplierPurchaseItems: any[] = [];

  constructor(
    private supplierPurchaseItemService: SupplierPurchaseItemsService,

    private router: Router,

    public authService: AdminLoginService,
  ) {}

  // =========================
  // INIT
  // =========================

  ngOnInit(): void {
    this.role = localStorage.getItem('role') || '';

    console.log('ROLE =>', this.role);

    this.getAllSupplierPurchaseItems();
  }

  // =========================
  // GET ALL ITEMS
  // =========================

  getAllSupplierPurchaseItems(): void {
    this.supplierPurchaseItemService.getAllSupplierPurchaseItems().subscribe({
      next: (response: any) => {
        console.log(response, 'supplier purchase items');

        this.supplierPurchaseItems = response.data || [];

        this.dataSource.data = this.supplierPurchaseItems;

        // =========================
        // PAGINATOR
        // =========================

        this.dataSource.paginator = this.paginator;

        // =========================
        // SORT
        // =========================

        this.dataSource.sort = this.sort;

        // =========================
        // CUSTOM SEARCH
        // =========================

        this.dataSource.filterPredicate = (
          data: any,
          filter: string,
        ): boolean => {
          const searchText = [
            // Supplier
            data.purchase?.supplier?.name,

            // Invoice
            data.purchase?.invoiceNumber,

            // Product
            data.product?.name,

            // Variant ID
            data.variantId,

            // Quantity
            data.quantity,

            // Purchase Price
            data.purchasePrice,

            // Discount
            data.discount,

            // Tax
            data.tax,

            // Total
            data.totalAmount,

            // Payment Status
            data.purchase?.paymentStatus,

            // Purchase Status
            data.purchase?.status,
          ]
            .filter((value) => value !== undefined && value !== null)
            .join(' ')
            .toLowerCase();

          return searchText.includes(filter);
        };
      },

      error: (error) => {
        console.error(error);
      },
    });
  }

  viewSupplierPurchaseItem(element: any): void {
    console.log('VIEW ELEMENT:', element);

    const purchaseId = element.purchase?._id;

    if (!purchaseId) {
      console.error('Purchase ID not found');
      return;
    }

    this.router.navigate(
      ['/admin/update-supplier-purchase-item', purchaseId, element._id],
      {
        queryParams: {
          mode: 'view',
        },
      },
    );
  }
  // =========================
  // EDIT
  // =========================

  editSupplierPurchaseItem(element: any): void {
    const purchaseId =
      typeof element.purchase === 'string'
        ? element.purchase
        : element.purchase?._id;

    const itemId = element._id;

    if (!purchaseId || !itemId) {
      console.error('Purchase ID or Item ID missing:', element);
      return;
    }

    this.router.navigate([
      '/admin/update-supplier-purchase-item',
      purchaseId,
      itemId,
    ]);
  }

  // =========================
  // SEARCH
  // =========================

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;

    this.dataSource.filter = filterValue.trim().toLowerCase();

    // =========================
    // FIRST PAGE
    // =========================

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getVariantSize(element: any): string {
    const variant = element?.product?.variants?.find(
      (v: any) => v._id === element?.variantId,
    );

    return variant?.size || '-';
  }

  returnSupplierPurchaseItem(element: any): void {
    this.router.navigate(['/admin/supplier-purchase-return', element._id], {
      state: { purchaseItem: element },
    });
  }

  viewReturnDetails(element: any): void {
    console.log('Return Details:', element.returns);

    // Temporary display
    this.selectedPurchaseItem = element;
    this.showReturnDetails = true;
  }

  closeReturnDetails(): void {
    this.showReturnDetails = false;
    this.selectedPurchaseItem = null;
  }
}
