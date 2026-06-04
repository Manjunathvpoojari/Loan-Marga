/* ============================================
   LoanMarga — Verification Center Module
   ============================================ */

const VerificationPage = (() => {
  'use strict';

  // ---------- Local State ----------
  let selectedQueueId = null;
  let queueSearch = '';

  function render() {
    const pageContent = document.getElementById('pageContent');
    if (!pageContent) return;

    // Filter queue list based on local search
    const queue = LoanMargaData.verificationQueue.filter(item => {
      if (!queueSearch) return true;
      const q = queueSearch.toLowerCase();
      return item.id.toLowerCase().includes(q) ||
        item.beneficiary.name.toLowerCase().includes(q) ||
        item.beneficiary.district.toLowerCase().includes(q);
    });

    // Default selection
    if (queue.length > 0 && (!selectedQueueId || !queue.find(x => x.id === selectedQueueId))) {
      selectedQueueId = queue[0].id;
    } else if (queue.length === 0) {
      selectedQueueId = null;
    }

    pageContent.innerHTML = `
      <div style="display: grid; grid-template-columns: 360px 1fr; gap: var(--space-6); height: calc(100vh - 120px);">
        
        <!-- Queue Column (Left) -->
        <div style="display: flex; flex-direction: column; gap: var(--space-4); height: 100%;">
          
          <!-- Queue Search -->
          <div class="card" style="flex-shrink: 0;">
            <div class="card-body" style="padding: var(--space-3) var(--space-4);">
              <div class="form-group" style="margin-bottom: 0; position: relative;">
                <input type="text" class="form-input" id="verifySearchInput" placeholder="Search queue..." value="${queueSearch}" style="padding-left: 36px; padding-top: 8px; padding-bottom: 8px; font-size: var(--text-sm);">
                <i class="fas fa-search" style="position: absolute; left: 14px; top: 12px; color: var(--text-muted); font-size: var(--text-sm);"></i>
              </div>
            </div>
          </div>

          <!-- Queue List -->
          <div class="card" style="flex: 1; overflow: hidden; display: flex; flex-direction: column;">
            <div class="chart-header" style="padding: var(--space-3) var(--space-4); flex-shrink: 0;">
              <h3 style="font-size: var(--text-sm); font-weight: 700;">Pending Verification (${queue.length})</h3>
            </div>
            <div class="card-body" style="padding: 0; overflow-y: auto; flex: 1;" id="queueListContainer">
              ${renderQueueList(queue)}
            </div>
          </div>

        </div>

        <!-- Details Column (Right) -->
        <div class="card" style="height: 100%; display: flex; flex-direction: column; overflow: hidden;" id="verificationDetailsPanel">
          ${renderDetailsPanel()}
        </div>

      </div>
    `;

    setupEvents();
  }

  function renderQueueList(queue) {
    if (queue.length === 0) {
      return `
        <div style="padding: var(--space-8) var(--space-4); text-align: center; color: var(--text-muted);">
          <i class="fas fa-circle-check" style="font-size: var(--text-3xl); color: var(--success-400); margin-bottom: var(--space-3); display: block;"></i>
          Queue Cleared!<br>
          <span style="font-size: var(--text-xs);">All applications verified.</span>
        </div>
      `;
    }

    let html = '';
    queue.forEach(item => {
      const isSelected = item.id === selectedQueueId;
      const score = item.aiAnalysis.confidenceScore;
      
      let borderLeftColor = 'var(--primary-300)';
      if (item.status === 'flagged') borderLeftColor = 'var(--danger-500)';
      else if (item.status === 'under_review') borderLeftColor = 'var(--info-500)';

      let scoreColor = 'var(--success-500)';
      if (score < 50) scoreColor = 'var(--danger-500)';
      else if (score < 75) scoreColor = 'var(--warning-500)';

      html += `
        <div class="queue-item" data-id="${item.id}" style="padding: var(--space-4); border-bottom: 1px solid var(--border-color-light); cursor: pointer; transition: all var(--transition-fast); border-left: 4px solid ${borderLeftColor}; background: ${isSelected ? 'var(--primary-50)' : 'transparent'};">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2px;">
            <strong style="font-size: var(--text-sm); color: var(--text-primary);">${item.beneficiary.name}</strong>
            <span style="font-family: var(--font-mono); font-size: var(--text-xs); font-weight: 700; color: var(--primary-600);">${item.id}</span>
          </div>
          <div style="font-size: var(--text-xs); color: var(--text-muted); margin-bottom: var(--space-2);">${item.scheme.id} &bull; ${item.beneficiary.district}</div>
          
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <span class="badge badge-neutral" style="font-size: 9px; padding: 2px 6px;">${item.status.toUpperCase().replace('_', ' ')}</span>
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="font-size: 11px; font-weight: 600; color: var(--text-secondary);">AI Trust Index:</span>
              <span style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: ${scoreColor};">${score}%</span>
            </div>
          </div>
        </div>
      `;
    });

    return html;
  }

  function renderDetailsPanel() {
    if (!selectedQueueId) {
      return `
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--text-muted); padding: var(--space-8);">
          <i class="fas fa-folder-open" style="font-size: var(--text-5xl); color: var(--gray-300); margin-bottom: var(--space-4);"></i>
          <h3>No Application Selected</h3>
          <p style="font-size: var(--text-sm); text-align: center; max-width: 320px; margin-top: var(--space-2);">Select an item from the pending queue to run AI audit scans and audit decision validations.</p>
        </div>
      `;
    }

    const item = LoanMargaData.verificationQueue.find(x => x.id === selectedQueueId);
    if (!item) return '';

    const score = item.aiAnalysis.confidenceScore;
    let scoreColor = 'var(--success-500)';
    if (score < 50) scoreColor = 'var(--danger-500)';
    else if (score < 75) scoreColor = 'var(--warning-500)';

    return `
      <!-- Panel Header -->
      <div class="chart-header" style="flex-shrink: 0; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h3 style="font-size: var(--text-lg); font-weight: 700;">Audit Verification Panel</h3>
          <span style="font-size: var(--text-xs); color: var(--text-muted);">Reviewing application: <strong style="color: var(--primary-600);">${item.id}</strong> — ${item.beneficiary.name}</span>
        </div>
        <div style="display: flex; gap: var(--space-2);">
          <button class="btn btn-sm btn-outline" onclick="LoansPage.openDetails('${item.id}')" style="border-radius: var(--radius-lg);"><i class="fas fa-file-lines"></i> Full File</button>
        </div>
      </div>

      <!-- Panel Scrollable Body -->
      <div style="flex: 1; overflow-y: auto; padding: var(--space-6);">
        
        <!-- Trust Meter & Summary Section -->
        <div style="display: grid; grid-template-columns: 180px 1fr; gap: var(--space-6); margin-bottom: var(--space-6); background: var(--bg-secondary); border-radius: var(--radius-xl); padding: var(--space-5); border: 1px solid var(--border-color);">
          <!-- Circular Progress Meter -->
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-2);">
            <div style="position: relative; width: 110px; height: 110px; border-radius: 50%; background: conic-gradient(${scoreColor} ${score * 3.6}deg, var(--border-color) 0deg); display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm);">
              <div style="position: absolute; width: 90px; height: 90px; border-radius: 50%; background: var(--bg-primary); display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <span style="font-family: var(--font-mono); font-size: var(--text-2xl); font-weight: 800; color: var(--text-primary); line-height: 1;">${score}%</span>
                <span style="font-size: 9px; text-transform: uppercase; font-weight: 700; color: var(--text-muted); margin-top: 4px;">Trust Index</span>
              </div>
            </div>
          </div>
          
          <!-- Summary Points -->
          <div style="display: flex; flex-direction: column; justify-content: center; gap: 4px;">
            <h4 style="font-size: var(--text-base); color: var(--text-primary); margin-bottom: var(--space-2);">${item.beneficiary.name} (${item.beneficiary.district}, ${item.beneficiary.state})</h4>
            <p style="font-size: var(--text-sm);"><strong>Welfare Scheme:</strong> ${item.scheme.name}</p>
            <p style="font-size: var(--text-sm);"><strong>Requested Funds:</strong> <strong style="color: var(--primary-600);">${LoanMargaData.formatCurrency(item.amount)}</strong></p>
            <p style="font-size: var(--text-sm);"><strong>Stated Purpose:</strong> ${item.purpose}</p>
          </div>
        </div>

        <!-- Mismatch Warnings -->
        ${renderWarningFlags(item)}

        <!-- Assets & AI Breakdown Split -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-6);">
          
          <!-- Left Panel: Submitted Assets with Geo tags -->
          <div>
            <h4 style="font-size: var(--text-sm); font-weight: 700; margin-bottom: var(--space-4); color: var(--text-primary);"><i class="fas fa-camera" style="margin-right: 6px;"></i> Submitted Field Media</h4>
            
            <div style="display: grid; gap: var(--space-4);">
              <!-- Asset Photo 1 -->
              <div style="border: 1px solid var(--border-color); border-radius: var(--radius-lg); background: var(--bg-primary); overflow: hidden;">
                <!-- Simulated photo placeholder -->
                <div style="height: 140px; background: linear-gradient(135deg, var(--gray-100) 0%, var(--gray-200) 100%); display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative;">
                  <i class="fas fa-image" style="font-size: var(--text-3xl); color: var(--gray-400);"></i>
                  <span style="font-size: var(--text-xs); font-weight: 600; color: var(--text-secondary); margin-top: 6px;">Asset Photo: Tailoring Setup</span>
                  <!-- Watermark GPS badge -->
                  <div style="position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.65); color: white; padding: 2px 8px; border-radius: var(--radius-sm); font-size: 9px; font-family: var(--font-mono); display: flex; align-items: center; gap: 4px;">
                    <i class="fas fa-map-marker-alt" style="color: var(--danger-400);"></i> GPS Stamp Verified
                  </div>
                </div>
                <div style="padding: var(--space-3); font-size: var(--text-xs); color: var(--text-secondary); border-top: 1px solid var(--border-color-light);">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                    <span>Coordinates:</span>
                    <strong>${item.geoTag.lat.toFixed(4)} N, ${item.geoTag.lng.toFixed(4)} E</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between;">
                    <span>Captured:</span>
                    <strong>${LoanMargaData.formatDate(item.lastUpdated)} at 11:24 AM</strong>
                  </div>
                </div>
              </div>

              <!-- ID Document proof -->
              <div style="border: 1px solid var(--border-color); border-radius: var(--radius-lg); background: var(--bg-primary); overflow: hidden;">
                <div style="height: 100px; background: linear-gradient(135deg, var(--gray-100) 0%, var(--gray-200) 100%); display: flex; flex-direction: column; align-items: center; justify-content: center;">
                  <i class="fas fa-file-lines" style="font-size: var(--text-2xl); color: var(--gray-400);"></i>
                  <span style="font-size: var(--text-xs); font-weight: 600; color: var(--text-secondary); margin-top: 6px;">Aadhaar Copy Upload</span>
                </div>
                <div style="padding: var(--space-3); font-size: var(--text-xs); color: var(--text-secondary); border-top: 1px solid var(--border-color-light);">
                  <div style="display: flex; justify-content: space-between;">
                    <span>Document ID OCR Match:</span>
                    <strong style="color: var(--success-600);"><i class="fas fa-circle-check"></i> UID Match 100%</strong>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- Right Panel: AI Authenticity Scans -->
          <div>
            <h4 style="font-size: var(--text-sm); font-weight: 700; margin-bottom: var(--space-4); color: var(--text-primary);"><i class="fas fa-robot" style="margin-right: 6px;"></i> Deep AI Security Scans</h4>
            
            <div style="display: flex; flex-direction: column; gap: var(--space-4);">
              <!-- Scan 1 -->
              <div>
                <div style="display: flex; justify-content: space-between; font-size: var(--text-xs); font-weight: 600; margin-bottom: 4px;">
                  <span>Photo Metadata Integrity (Tampering Check)</span>
                  <strong>${item.aiAnalysis.photoAuthenticity}%</strong>
                </div>
                <div style="height: 6px; background: var(--border-color-light); border-radius: 3px;">
                  <div style="width: ${item.aiAnalysis.photoAuthenticity}%; height: 100%; background: ${item.aiAnalysis.photoAuthenticity < 70 ? 'var(--danger-500)' : 'var(--success-500)'}; border-radius: 3px;"></div>
                </div>
              </div>

              <!-- Scan 2 -->
              <div>
                <div style="display: flex; justify-content: space-between; font-size: var(--text-xs); font-weight: 600; margin-bottom: 4px;">
                  <span>GPS Geotag Radius Match</span>
                  <strong>${item.aiAnalysis.geoTagMatch}%</strong>
                </div>
                <div style="height: 6px; background: var(--border-color-light); border-radius: 3px;">
                  <div style="width: ${item.aiAnalysis.geoTagMatch}%; height: 100%; background: ${item.aiAnalysis.geoTagMatch < 70 ? 'var(--danger-500)' : 'var(--success-500)'}; border-radius: 3px;"></div>
                </div>
              </div>

              <!-- Scan 3 -->
              <div>
                <div style="display: flex; justify-content: space-between; font-size: var(--text-xs); font-weight: 600; margin-bottom: 4px;">
                  <span>ID Document Authenticity OCR</span>
                  <strong>${item.aiAnalysis.documentValidity}%</strong>
                </div>
                <div style="height: 6px; background: var(--border-color-light); border-radius: 3px;">
                  <div style="width: ${item.aiAnalysis.documentValidity}%; height: 100%; background: ${item.aiAnalysis.documentValidity < 70 ? 'var(--danger-500)' : 'var(--success-500)'}; border-radius: 3px;"></div>
                </div>
              </div>

              <!-- Scan 4 -->
              <div>
                <div style="display: flex; justify-content: space-between; font-size: var(--text-xs); font-weight: 600; margin-bottom: 4px;">
                  <span>Face Match (Aadhaar Photo vs Submitted Profile)</span>
                  <strong>${item.aiAnalysis.faceMatch}%</strong>
                </div>
                <div style="height: 6px; background: var(--border-color-light); border-radius: 3px;">
                  <div style="width: ${item.aiAnalysis.faceMatch}%; height: 100%; background: ${item.aiAnalysis.faceMatch < 70 ? 'var(--danger-500)' : 'var(--success-500)'}; border-radius: 3px;"></div>
                </div>
              </div>
            </div>

            <!-- Verification Map Mock -->
            <div style="border: 1px solid var(--border-color); border-radius: var(--radius-lg); margin-top: var(--space-6); background: var(--bg-primary); overflow: hidden; padding: var(--space-3);">
              <span style="font-size: var(--text-xs); font-weight: 700; color: var(--text-muted); text-transform: uppercase; display: block; margin-bottom: 6px;">Asset Geographical Coordinate Map</span>
              <div style="height: 110px; background: radial-gradient(circle, rgba(102,126,234,0.15) 0%, rgba(255,255,255,1) 75%); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; position: relative;">
                <!-- Center point marker -->
                <div style="position: absolute; width: 14px; height: 14px; border-radius: 50%; background: var(--danger-500); border: 2px solid white; animation: pulse 2s infinite;"></div>
                <span style="font-size: 10px; color: var(--text-secondary); margin-top: 36px; z-index: 2;">GPS Coordinates: ${item.geoTag.lat.toFixed(4)} N, ${item.geoTag.lng.toFixed(4)} E</span>
              </div>
            </div>

          </div>

        </div>

      </div>

      <!-- Action Footer -->
      <div style="flex-shrink: 0; padding: var(--space-4) var(--space-6); border-top: 1px solid var(--border-color); display: flex; justify-content: flex-end; gap: var(--space-3); background: var(--bg-secondary);">
        <button class="btn btn-danger btn-sm" id="btnVerifyReject" style="border-radius: var(--radius-lg);"><i class="fas fa-circle-xmark"></i> Reject File</button>
        <button class="btn btn-outline btn-sm" id="btnVerifyRetry" style="border-radius: var(--radius-lg);"><i class="fas fa-rotate"></i> Re-verify</button>
        <button class="btn btn-success btn-sm" id="btnVerifyApprove" style="border-radius: var(--radius-lg);"><i class="fas fa-circle-check"></i> Approve &amp; Disburse</button>
      </div>
    `;
  }

  function renderWarningFlags(item) {
    if (!item.aiAnalysis.flags || item.aiAnalysis.flags.length === 0) return '';

    let itemsHtml = '';
    item.aiAnalysis.flags.forEach(flag => {
      itemsHtml += `<li><i class="fas fa-circle-exclamation" style="margin-right: 6px; color: var(--danger-500);"></i> ${flag}</li>`;
    });

    return `
      <div style="background: var(--danger-50); border: 1px solid var(--danger-100); padding: var(--space-4); border-radius: var(--radius-xl); margin-bottom: var(--space-6); color: var(--danger-600); font-size: var(--text-sm);">
        <strong style="font-size: var(--text-sm); display: block; margin-bottom: var(--space-2);"><i class="fas fa-shield-halved"></i> Critical Audit Warning Signals Detected</strong>
        <ul style="list-style: none; display: flex; flex-direction: column; gap: 4px;">
          ${itemsHtml}
        </ul>
      </div>
    `;
  }

  function setupEvents() {
    // Search queue list listener
    const search = document.getElementById('verifySearchInput');
    if (search) {
      search.addEventListener('input', (e) => {
        queueSearch = e.target.value;
        render();
      });
    }

    // Queue items click
    document.querySelectorAll('.queue-item').forEach(item => {
      item.addEventListener('click', function () {
        selectedQueueId = this.getAttribute('data-id');
        render();
      });
    });

    // Verification action buttons
    const btnApprove = document.getElementById('btnVerifyApprove');
    if (btnApprove) {
      btnApprove.addEventListener('click', () => {
        handleVerificationAction('disbursed', 'Application Approved & Sent to Treasury for disbursement.');
      });
    }

    const btnReject = document.getElementById('btnVerifyReject');
    if (btnReject) {
      btnReject.addEventListener('click', () => {
        handleVerificationAction('rejected', 'Application Rejected based on audit evaluation.');
      });
    }

    const btnRetry = document.getElementById('btnVerifyRetry');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        handleVerificationAction('under_review', 'Re-verification request registered. Sent for field-agent review.');
      });
    }
  }

  function handleVerificationAction(status, message) {
    if (!selectedQueueId) return;

    // Update main loan database record
    const loan = LoanMargaData.getLoanById(selectedQueueId);
    if (loan) {
      loan.status = status;
      loan.lastUpdated = new Date().toISOString().split('T')[0];
      
      // Remove from queue
      const queueIndex = LoanMargaData.verificationQueue.findIndex(x => x.id === selectedQueueId);
      if (queueIndex >= 0) {
        LoanMargaData.verificationQueue.splice(queueIndex, 1);
      }

      // Add recent activity log item
      LoanMargaData.recentActivity.unshift({
        action: status === 'disbursed' ? 'Loan approved for disbursement' : status === 'rejected' ? 'Application Rejected' : 'Verification scan requested',
        icon: status === 'disbursed' ? 'fa-thumbs-up' : status === 'rejected' ? 'fa-circle-xmark' : 'fa-rotate',
        type: status === 'disbursed' ? 'success' : status === 'rejected' ? 'danger' : 'warning',
        loanId: loan.id,
        beneficiary: loan.beneficiary.name,
        timeAgo: 'Just now'
      });

      // Recalculate dashboard stats
      LoanMargaData.dashboardStats.approved = LoanMargaData.loans.filter(l => l.status === 'approved' || l.status === 'disbursed').length;
      LoanMargaData.dashboardStats.pending = LoanMargaData.loans.filter(l => l.status === 'pending').length;
      LoanMargaData.dashboardStats.underReview = LoanMargaData.loans.filter(l => l.status === 'under_review').length;
      LoanMargaData.dashboardStats.flagged = LoanMargaData.loans.filter(l => l.status === 'flagged').length;
      LoanMargaData.dashboardStats.rejected = LoanMargaData.loans.filter(l => l.status === 'rejected').length;
      LoanMargaData.dashboardStats.disbursed = LoanMargaData.loans.filter(l => l.status === 'disbursed').length;

      App.showToast(message, status === 'disbursed' ? 'success' : status === 'rejected' ? 'error' : 'warning');
      
      selectedQueueId = null;
      render();
    }
  }

  // ---------- Public API ----------
  return {
    render
  };
})();
