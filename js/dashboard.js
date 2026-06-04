/* ============================================
   LoanMarga — Dashboard Page Module
   ============================================ */

const DashboardPage = (() => {
  'use strict';

  function render() {
    const stats = LoanMargaData.dashboardStats;
    const activities = LoanMargaData.recentActivity;

    const pageContent = document.getElementById('pageContent');
    if (!pageContent) return;

    pageContent.innerHTML = `
      <!-- Stats Cards -->
      <div class="stats-grid">
        <!-- Card 1 -->
        <div class="stat-card accent-primary" style="cursor: pointer;" onclick="App.navigateTo('loans')">
          <div class="stat-icon bg-primary"><i class="fas fa-folder-open"></i></div>
          <div class="stat-info">
            <span class="stat-label">Total Submissions</span>
            <span class="stat-value">${stats.totalLoans}</span>
            <span class="stat-trend up"><i class="fas fa-arrow-trend-up"></i> +12% this month</span>
          </div>
        </div>
        <!-- Card 2 -->
        <div class="stat-card accent-success" style="cursor: pointer;" onclick="App.navigateTo('verify')">
          <div class="stat-icon bg-success"><i class="fas fa-wallet"></i></div>
          <div class="stat-info">
            <span class="stat-label">Disbursed / Approved</span>
            <span class="stat-value">${stats.approved}</span>
            <span class="stat-trend up"><i class="fas fa-arrow-trend-up"></i> 89.2% rate</span>
          </div>
        </div>
        <!-- Card 3 -->
        <div class="stat-card accent-warning" style="cursor: pointer;" onclick="App.navigateTo('verify')">
          <div class="stat-icon bg-warning"><i class="fas fa-clock"></i></div>
          <div class="stat-info">
            <span class="stat-label">Pending Verification</span>
            <span class="stat-value">${stats.pending + stats.underReview}</span>
            <span class="stat-trend down"><i class="fas fa-circle-exclamation"></i> Action required</span>
          </div>
        </div>
        <!-- Card 4 -->
        <div class="stat-card accent-danger" style="cursor: pointer;" onclick="App.navigateTo('loans')">
          <div class="stat-icon bg-danger"><i class="fas fa-shield-halved"></i></div>
          <div class="stat-info">
            <span class="stat-label">AI Flagged Fraud Risk</span>
            <span class="stat-value">${stats.flagged}</span>
            <span class="stat-trend down" style="color: var(--success-600);"><i class="fas fa-arrow-trend-down"></i> -15% vs last week</span>
          </div>
        </div>
      </div>

      <!-- Charts Grid -->
      <div class="charts-grid">
        <div class="chart-card full-width">
          <div class="chart-header">
            <h3>Loan Disbursements (Monthly Trend)</h3>
            <span style="font-size: var(--text-xs); color: var(--text-muted); font-weight: 600;">FY 2024-25</span>
          </div>
          <div class="chart-body">
            <canvas id="disbursementTrendChart"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <div class="chart-header">
            <h3>Welfare Schemes Comparison</h3>
          </div>
          <div class="chart-body">
            <canvas id="schemesDoughnutChart"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <div class="chart-header">
            <h3>State &amp; District Submissions</h3>
          </div>
          <div class="chart-body">
            <canvas id="regionalSubmissionsChart"></canvas>
          </div>
        </div>
      </div>

      <!-- Bottom Grid (Activity & Quick Actions) -->
      <div class="dashboard-bottom-grid">
        <!-- Recent Activities Card -->
        <div class="activity-card">
          <div class="chart-header">
            <h3>Recent System &amp; Audit Log</h3>
            <button class="btn btn-sm btn-ghost" onclick="App.navigateTo('loans')" style="padding: 4px 8px;">View All</button>
          </div>
          <div class="chart-body" style="padding: 0;">
            <div style="display: flex; flex-direction: column; max-height: 380px; overflow-y: auto; padding: var(--space-4) var(--space-6);">
              ${renderActivityTimeline(activities)}
            </div>
          </div>
        </div>

        <!-- Quick Actions Card -->
        <div class="chart-card">
          <div class="chart-header">
            <h3>Quick Action Console</h3>
          </div>
          <div class="chart-body" style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); height: calc(100% - 60px); align-content: center;">
            <button class="btn btn-primary" onclick="App.navigateTo('apply')" style="border-radius: var(--radius-xl); padding: var(--space-5); height: 100px; flex-direction: column; gap: var(--space-2);">
              <i class="fas fa-file-invoice-dollar" style="font-size: var(--text-2xl);"></i>
              New Application Form
            </button>
            <button class="btn btn-success" onclick="App.navigateTo('verify')" style="border-radius: var(--radius-xl); padding: var(--space-5); height: 100px; flex-direction: column; gap: var(--space-2);">
              <i class="fas fa-user-check" style="font-size: var(--text-2xl);"></i>
              Pending Queue Verification
            </button>
            <button class="btn btn-outline" onclick="App.navigateTo('reports')" style="border-radius: var(--radius-xl); padding: var(--space-5); height: 100px; flex-direction: column; gap: var(--space-2);">
              <i class="fas fa-chart-line" style="font-size: var(--text-2xl);"></i>
              Generate Analytics PDF
            </button>
            <button class="btn btn-ghost" onclick="App.navigateTo('settings')" style="border-radius: var(--radius-xl); padding: var(--space-5); height: 100px; flex-direction: column; gap: var(--space-2); border: 2px dashed var(--border-color); background: var(--bg-secondary);">
              <i class="fas fa-sliders" style="font-size: var(--text-2xl); color: var(--primary-500);"></i>
              Configure System Settings
            </button>
          </div>
        </div>
      </div>
    `;

    // Render Charts asynchronously
    setTimeout(initCharts, 50);
  }

  function renderActivityTimeline(activities) {
    let html = '';
    
    activities.forEach((act, index) => {
      const isLast = index === activities.length - 1;
      let dotColor = '#4299e1'; // info
      if (act.type === 'success') dotColor = '#48bb78';
      if (act.type === 'danger') dotColor = '#e53e3e';
      if (act.type === 'warning') dotColor = '#ecc94b';

      html += `
        <div style="display: flex; gap: var(--space-4); position: relative;">
          <!-- Line -->
          ${!isLast ? `<div style="position: absolute; left: 19px; top: 22px; bottom: -22px; width: 2px; background: var(--border-color-light);"></div>` : ''}
          
          <!-- Circle Icon -->
          <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--bg-secondary); border: 2px solid ${dotColor}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; z-index: 2;">
            <i class="fas ${act.icon}" style="color: ${dotColor}; font-size: var(--text-xs);"></i>
          </div>

          <!-- Text -->
          <div style="flex: 1; padding-bottom: var(--space-5); margin-top: 4px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
              <span style="font-size: var(--text-sm); font-weight: 600; color: var(--text-primary);">${act.action}</span>
              <span style="font-size: var(--text-xs); color: var(--text-muted);">${act.timeAgo}</span>
            </div>
            <p style="font-size: var(--text-xs); color: var(--text-muted);">
              Ref: <strong style="color: var(--primary-500); cursor: pointer;" onclick="LoansPage.openDetails('${act.loanId}')">${act.loanId}</strong> — ${act.beneficiary}
            </p>
          </div>
        </div>
      `;
    });

    return html;
  }

  function initCharts() {
    // 1. Line Chart (Disbursement Trend)
    const lineCtx = document.getElementById('disbursementTrendChart');
    if (lineCtx) {
      const labels = LoanMargaData.monthlyData.map(d => d.month);
      const amounts = LoanMargaData.monthlyData.map(d => d.amount / 100000); // converting to Lakhs
      const loans = LoanMargaData.monthlyData.map(d => d.disbursed);

      const chart = new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Disbursed Amount (in Lakhs ₹)',
              data: amounts,
              borderColor: '#667eea',
              backgroundColor: 'rgba(102, 126, 234, 0.15)',
              fill: true,
              borderWidth: 3,
              tension: 0.35,
              yAxisID: 'y'
            },
            {
              label: 'Loans Approved',
              data: loans,
              borderColor: '#764ba2',
              backgroundColor: 'transparent',
              borderWidth: 2,
              borderDash: [5, 5],
              tension: 0.3,
              yAxisID: 'y1'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom' }
          },
          scales: {
            y: {
              type: 'linear',
              position: 'left',
              grid: { color: 'rgba(0, 0, 0, 0.05)' },
              title: { display: true, text: 'Disbursement (Lakhs ₹)' }
            },
            y1: {
              type: 'linear',
              position: 'right',
              grid: { drawOnChartArea: false },
              title: { display: true, text: 'Number of Applications' }
            }
          }
        }
      });
      App.registerChart(chart);
    }

    // 2. Doughnut Chart (Schemes Distribution)
    const doughnutCtx = document.getElementById('schemesDoughnutChart');
    if (doughnutCtx) {
      const schemeCounts = {};
      LoanMargaData.loans.forEach(l => {
        schemeCounts[l.scheme.name] = (schemeCounts[l.scheme.name] || 0) + 1;
      });

      const chart = new Chart(doughnutCtx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(schemeCounts),
          datasets: [{
            data: Object.values(schemeCounts),
            backgroundColor: ['#667eea', '#764ba2', '#48bb78', '#ecc94b', '#4299e1', '#fc8181'],
            borderWidth: 3,
            borderColor: 'var(--bg-elevated)'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 12, padding: 15 }
            }
          },
          cutout: '65%'
        }
      });
      App.registerChart(chart);
    }

    // 3. Bar Chart (Regional Submissions)
    const barCtx = document.getElementById('regionalSubmissionsChart');
    if (barCtx) {
      const districts = LoanMargaData.regionalData.slice(0, 6);
      const labels = districts.map(d => d.district);
      const loansCount = districts.map(d => d.loans);

      const chart = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Total Submissions',
            data: loansCount,
            backgroundColor: 'rgba(118, 75, 162, 0.85)',
            borderWidth: 0,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { grid: { color: 'rgba(0, 0, 0, 0.05)' } }
          }
        }
      });
      App.registerChart(chart);
    }
  }

  // ---------- Public API ----------
  return {
    render
  };
})();
