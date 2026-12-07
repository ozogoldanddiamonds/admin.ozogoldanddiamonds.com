import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import Chart from 'chart.js/auto';
import { OrderService } from '../Services/order.service';
import { Router } from '@angular/router';
import { UserService } from '../Services/user.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('barChart') barChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('donutChart') donutChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('lineChart') lineChartRef!: ElementRef<HTMLCanvasElement>;

  barChart?: Chart;
  donutChart?: Chart;
  lineChart?: Chart;

  loading = true;
  errorMessage = '';

  dashboard: any = null;

  totalRevenue = 0;
  totalOrders = 0;
  onlineOrders = 0;
  branchOrdersCount = 0;
  subBranchOrders = 0;
  totalCustomers = 0;
  totalSuppliers = 0;
  activeSchemes = 0;

  recentOrders: any[] = [];

  constructor(
    private userService: UserService,
    private router: Router,
  ) {}

  ngAfterViewInit(): void {
    this.getDashboard();
  }

  getDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getAdminDashboard().subscribe({
      next: (res: any) => {
        if (!res?.success || !res?.data) {
          this.errorMessage = 'Dashboard data not available';
          this.loading = false;
          return;
        }

        const data = res.data;

        this.dashboard = data;

        this.totalRevenue = data.sales?.totalRevenue || 0;
        this.totalOrders = data.orders?.total || 0;
        this.totalCustomers = data.users?.total || 0;
        this.totalSuppliers = data.suppliers?.total || 0;
        this.activeSchemes = data.schemes?.active || 0;

        const sources = data.orders?.bySource || [];

        this.onlineOrders = this.getSourceCount(sources, 'ONLINE');
        this.branchOrdersCount = this.getSourceCount(sources, 'BRANCH');
        this.subBranchOrders = this.getSourceCount(sources, 'SUB_BRANCH');

        this.recentOrders = data.recentOrders || [];

        // First show dashboard and let Angular render canvas elements
        this.loading = false;

        // Wait until Angular updates the DOM
        setTimeout(() => {
          this.loadCharts(data);
        }, 100);
      },

      error: (err: any) => {
        console.error('Dashboard API Error:', err);

        this.errorMessage =
          err?.error?.message || 'Unable to load dashboard data';

        this.loading = false;
      },
    });
  }

  private getSourceCount(sources: any[], source: string): number {
    const result = sources.find((item: any) => item._id === source);
    return result?.count || 0;
  }

  loadCharts(data: any): void {
    if (
      !this.barChartRef?.nativeElement ||
      !this.donutChartRef?.nativeElement ||
      !this.lineChartRef?.nativeElement
    ) {
      console.error('Chart canvas not found. Check ViewChild references.');
      return;
    }

    this.destroyCharts();

    // 1. MONTHLY SALES BAR CHART
    const monthlyData = data.sales?.monthlyChart || [];

    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    const salesLabels = monthlyData.map(
      (item: any) => `${monthNames[item._id.month - 1]} ${item._id.year}`,
    );

    const salesValues = monthlyData.map((item: any) => item.totalSales || 0);

    const salesCtx = this.barChartRef.nativeElement.getContext('2d');

    if (salesCtx) {
      const gradient = salesCtx.createLinearGradient(0, 0, 0, 280);
      gradient.addColorStop(0, '#78151b');
      gradient.addColorStop(1, '#e5a1a1');

      this.barChart = new Chart(salesCtx, {
        type: 'bar',
        data: {
          labels: salesLabels,
          datasets: [
            {
              label: 'Revenue',
              data: salesValues,
              backgroundColor: gradient,
              borderRadius: 7,
              maxBarThickness: 55,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (context: any) =>
                  'Revenue: ₹' + context.parsed.y.toLocaleString('en-IN'),
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
            },
            y: {
              beginAtZero: true,
              ticks: {
                callback: (value: any) =>
                  '₹' + Number(value).toLocaleString('en-IN'),
              },
            },
          },
        },
      });
    }

    // 2. ORDER STATUS DOUGHNUT CHART
    const statusData = data.orders?.byStatus || [];

    const statusLabels = statusData.map((item: any) => item._id);
    const statusValues = statusData.map((item: any) => item.count);

    const donutCtx = this.donutChartRef.nativeElement.getContext('2d');

    if (donutCtx) {
      this.donutChart = new Chart(donutCtx, {
        type: 'doughnut',
        data: {
          labels: statusLabels,
          datasets: [
            {
              data: statusValues,
              backgroundColor: [
                '#78151b',
                '#d6a34a',
                '#34495e',
                '#27ae60',
                '#8e44ad',
                '#e67e22',
                '#95a5a6',
              ],
              borderWidth: 0,
              hoverOffset: 8,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'bottom',
            },
          },
        },
      });
    }

    // 3. ORDER SOURCE BAR CHART
    const sourceData = data.orders?.bySource || [];

    const sourceLabels = sourceData.map((item: any) =>
      String(item._id).replace('_', ' '),
    );

    const sourceValues = sourceData.map((item: any) => item.count);

    const sourceCtx = this.lineChartRef.nativeElement.getContext('2d');

    if (sourceCtx) {
      this.lineChart = new Chart(sourceCtx, {
        type: 'bar',
        data: {
          labels: sourceLabels,
          datasets: [
            {
              label: 'Orders',
              data: sourceValues,
              backgroundColor: '#78151b',
              borderRadius: 7,
              maxBarThickness: 55,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
          },
          scales: {
            x: {
              grid: { display: false },
            },
            y: {
              beginAtZero: true,
              ticks: { precision: 0 },
            },
          },
        },
      });
    }
  }

  destroyCharts(): void {
    this.barChart?.destroy();
    this.donutChart?.destroy();
    this.lineChart?.destroy();

    this.barChart = undefined;
    this.donutChart = undefined;
    this.lineChart = undefined;
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  refreshDashboard(): void {
    this.destroyCharts();
    this.getDashboard();
  }

  totalRevenuew() {
    this.router.navigate(['/']);
  }

  totalCustomersList() {
    this.router.navigate(['/admin/user']);
  }
  totalOnlineOrders() {
    this.router.navigate(['admin/order-list']);
  }

  totalBranchOrders() {
    this.router.navigate(['/admin/main-branch-orders']);
  }

  totalSubBranchesOrders() {
    this.router.navigate(['/admin/sub-branches-orders']);
  }

  totalSuppliersList() {
    this.router.navigate(['/admin/supplier-list']);
  }
  totalActiveSchemes() {
    this.router.navigate(['/admin/scheme-list']);
  }
}
