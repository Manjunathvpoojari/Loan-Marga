/* ============================================
   LoanMarga — Loans Directory Module
   ============================================ */

const LoansPage = (() => {
  'use strict';

  // ---------- Local Page State ----------
  let filters = {
    search: '',
    scheme: '',
    status: ''
  };
  let sortField = 'id';
  let sortDirection = 'desc'; // 'asc' or 'desc'
  let currentPage = 1;
  const itemsPerPage = 8;

  function render() {
    const pageContent = document.getElementById('pageContent');
    if (!pageContent) return;

    let schemeOptions = '<option value="">All Schemes</option>';
    LoanMargaData.schemes.forEach(s => {
      schemeOptions += `<option value="${s.id}" ${filters.scheme === s.id ? 'selected' : ''}>${s.name}</option>`;
    });

    let statusOptions = '<option value="">All Statuses</option>';
    Object.keys(LoanMargaData.statusLabels).forEach(key => {
      statusOptions += `<option value="${key}" ${filters.status === key ? 'selected' : ''}>${LoanMargaData.statusLabels[key]}</option>`;
    });

    pageContent.innerHTML = `
      <!-- Filters Panel -->
      <div class="card" style="margin-bottom: var(--space-5);">
        <div class="card-body" style="padding: var(--space-4) var(--space-6);">
          <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: var(--space-4); align-items: center;">
            <div class="form-group" style="margin-bottom: 0; position: relative;">
              <input type="text" class="form-input" id="loanSearchInput" placeholder="Search by name, ID, or district..." value="${filters.search}" style="padding-left: 40px;">
              <i class="fas fa-search" style="position: absolute; left: 16px; top: 15px; color: var(--text-muted);"></i>
            </div>
            
            <div class="form-group" style="margin-bottom: 0;">
              <select class="form-select" id="loanSchemeFilter">
                ${schemeOptions}
              </select>
            </div>

            <div class="form-group" style="margin-bottom: 0;">
              <select class="form-select" id="loanStatusFilter">
                ${statusOptions}
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Data Table Panel -->
      <div class="card">
        <div class="card-body" style="padding: 0; overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; min-width: 800px;" id="loanTable">
            <thead>
              <tr style="border-bottom: 1px solid var(--border-color); text-align: left; background: var(--bg-secondary);">
                <th style="padding: var(--space-4) var(--space-6); font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; color: var(--text-muted); cursor: pointer;" data-sort="id">Loan ID ${renderSortIcon('id')}</th>
                <th style="padding: var(--space-4) var(--space-6); font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; color: var(--text-muted); cursor: pointer;" data-sort="beneficiary">Beneficiary ${renderSortIcon('beneficiary')}</th>
                <th style="padding: var(--space-4) var(--space-6); font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; color: var(--text-muted); cursor: pointer;" data-sort="amount">Amount ${renderSortIcon('amount')}</th>
                <th style="padding: var(--space-4) var(--space-6); font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; color: var(--text-muted); cursor: pointer;" data-sort="scheme">Scheme ${renderSortIcon('scheme')}</th>
                <th style="padding: var(--space-4) var(--space-6); font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; color: var(--text-muted); cursor: pointer;" data-sort="status">Status ${renderSortIcon('status')}</th>
                <th style="padding: var(--space-4) var(--space-6); font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; color: var(--text-muted); cursor: pointer;" data-sort="appliedDate">Applied Date ${renderSortIcon('appliedDate')}</th>
                <th style="padding: var(--space-4) var(--space-6); font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; color: var(--text-muted); text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${renderTableBody()}
            </tbody>
          </table>
        </div>

        <!-- Table Footer / Pagination -->
        <div class="card-footer" style="padding: var(--space-4) var(--space-6); border-top: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between;">
          <div style="font-size: var(--text-xs); color: var(--text-muted);" id="paginationInfo"></div>
          <div style="display: flex; gap: var(--space-2);" id="paginationButtons"></div>
        </div>
      </div>
    `;

    setupEvents();
    updatePagination();
  }

  function renderSortIcon(field) {
    if (sortField !== field) {
      return '<i class="fas fa-sort" style="margin-left: 4px; color: var(--gray-300);"></i>';
    }
    return sortDirection === 'asc'
      ? '<i class="fas fa-sort-up" style="margin-left: 4px; color: var(--primary-500);"></i>'
      : '<i class="fas fa-sort-down" style="margin-left: 4px; color: var(--primary-500);"></i>';
  }

  function renderTableBody() {
    const list = LoanMargaData.filterLoans(filters);
    
    // Sort
    list.sort((a, b) => {
      let valA, valB;
      if (sortField === 'id') {
        valA = a.id;
        valB = b.id;
      } else if (sortField === 'beneficiary') {
        valA = a.beneficiary.name.toLowerCase();
        valB = b.beneficiary.name.toLowerCase();
      } else if (sortField === 'amount') {
        valA = a.amount;
        valB = b.amount;
      } else if (sortField === 'scheme') {
        valA = a.scheme.id.toLowerCase();
        valB = b.scheme.id.toLowerCase();
      } else if (sortField === 'status') {
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      } else if (sortField === 'appliedDate') {
        valA = a.appliedDate;
        valB = b.appliedDate;
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    // Pagination slice
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedList = list.slice(startIndex, startIndex + itemsPerPage);

    if (paginatedList.length === 0) {
      return `
        <tr>
          <td colspan="7" style="padding: var(--space-8); text-align: center; color: var(--text-muted);">
            <i class="fas fa-face-frown" style="font-size: var(--text-3xl); margin-bottom: var(--space-3); color: var(--gray-300); display: block;"></i>
            No applications match your filtering criteria
          </td>
        </tr>
      `;
    }

    let html = '';
    paginatedList.forEach(loan => {
      const statusText = LoanMargaData.statusLabels[loan.status];
      const badgeClass = `badge-${LoanMargaData.statusColors[loan.status]}`;
      const verificationScore = loan.verificationScore;

      let scoreColor = 'var(--success-500)';
      if (verificationScore < 50) scoreColor = 'var(--danger-500)';
      else if (verificationScore < 75) scoreColor = 'var(--warning-500)';

      html += `
        <tr style="border-bottom: 1px solid var(--border-color-light); transition: background var(--transition-fast);" class="loan-row">
          <td style="padding: var(--space-4) var(--space-6); font-weight: 700; color: var(--primary-600);">${loan.id}</td>
          <td style="padding: var(--space-4) var(--space-6);">
            <strong style="display: block; color: var(--text-primary);">${loan.beneficiary.name}</strong>
            <span style="font-size: var(--text-xs); color: var(--text-muted);"><i class="fas fa-map-marker-alt" style="margin-right: 4px;"></i>${loan.beneficiary.district}</span>
          </td>
          <td style="padding: var(--space-4) var(--space-6); font-family: var(--font-mono); font-weight: 600;">${LoanMargaData.formatCurrency(loan.amount)}</td>
          <td style="padding: var(--space-4) var(--space-6); font-size: var(--text-sm);">
            <div style="font-weight: 600; color: var(--text-primary);">${loan.scheme.id}</div>
            <div style="font-size: 11px; color: var(--text-muted);">${loan.scheme.category}</div>
          </td>
          <td style="padding: var(--space-4) var(--space-6);">
            <span class="badge ${badgeClass}">${statusText}</span>
          </td>
          <td style="padding: var(--space-4) var(--space-6); font-size: var(--text-sm); color: var(--text-secondary);">${LoanMargaData.formatDate(loan.appliedDate)}</td>
          <td style="padding: var(--space-4) var(--space-6); text-align: right;">
            <div style="display: inline-flex; gap: var(--space-1);">
              <button class="btn btn-icon btn-sm btn-ghost" title="View details" onclick="LoansPage.openDetails('${loan.id}')"><i class="fas fa-eye"></i></button>
              ${loan.status === 'flagged' 
                ? `<button class="btn btn-icon btn-sm btn-ghost" title="Audit flag alert" onclick="App.navigateTo('verify')" style="color: var(--danger-500);"><i class="fas fa-circle-exclamation"></i></button>`
                : ''
              }
              <button class="btn btn-icon btn-sm btn-ghost" title="Add Audit note" onclick="LoansPage.addAuditNote('${loan.id}')"><i class="fas fa-note-sticky"></i></button>
            </div>
          </td>
        </tr>
      `;
    });

    return html;
  }

  function setupEvents() {
    // Search filter
    const searchInput = document.getElementById('loanSearchInput');
    searchInput.addEventListener('input', (e) => {
      filters.search = e.target.value;
      currentPage = 1;
      refreshTable();
    });

    // Scheme Filter
    const schemeSelect = document.getElementById('loanSchemeFilter');
    schemeSelect.addEventListener('change', (e) => {
      filters.scheme = e.target.value;
      currentPage = 1;
      refreshTable();
    });

    // Status Filter
    const statusSelect = document.getElementById('loanStatusFilter');
    statusSelect.addEventListener('change', (e) => {
      filters.status = e.target.value;
      currentPage = 1;
      refreshTable();
    });

    // Sorting Headers
    document.querySelectorAll('#loanTable th[data-sort]').forEach(th => {
      th.addEventListener('click', function () {
        const field = this.getAttribute('data-sort');
        if (sortField === field) {
          sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
          sortField = field;
          sortDirection = 'asc';
        }
        currentPage = 1;
        refreshTable();
        // Update sorting indicators
        renderHeaders();
      });
    });
  }

  function renderHeaders() {
    document.querySelectorAll('#loanTable th[data-sort]').forEach(th => {
      const field = th.getAttribute('data-sort');
      th.innerHTML = th.textContent.split(' ')[0] + ' ' + renderSortIcon(field);
    });
  }

  function refreshTable() {
    const tbody = document.querySelector('#loanTable tbody');
    if (tbody) {
      tbody.innerHTML = renderTableBody();
      updatePagination();
    }
  }

  function updatePagination() {
    const list = LoanMargaData.filterLoans(filters);
    const totalItems = list.length;
    const totalPages = Math.max(Math.ceil(totalItems / itemsPerPage), 1);
    
    // Limits
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    // Render Info
    const info = document.getElementById('paginationInfo');
    const start = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
    const end = Math.min(currentPage * itemsPerPage, totalItems);
    info.textContent = `Showing ${start} to ${end} of ${totalItems} applications`;

    // Render Buttons
    const btnContainer = document.getElementById('paginationButtons');
    let btnHtml = `
      <button class="btn btn-sm btn-outline" id="prevPage" ${currentPage === 1 ? 'disabled' : ''} style="border-radius: var(--radius-md); padding: 6px 12px;"><i class="fas fa-chevron-left"></i></button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      // Show page button if within window
      if (totalPages <= 5 || (i >= currentPage - 2 && i <= currentPage + 2)) {
        btnHtml += `
          <button class="btn btn-sm ${i === currentPage ? 'btn-primary' : 'btn-ghost'}" data-page="${i}" style="border-radius: var(--radius-md); min-width: 32px; padding: 6px 0;">${i}</button>
        `;
      }
    }

    btnHtml += `
      <button class="btn btn-sm btn-outline" id="nextPage" ${currentPage === totalPages ? 'disabled' : ''} style="border-radius: var(--radius-md); padding: 6px 12px;"><i class="fas fa-chevron-right"></i></button>
    `;

    btnContainer.innerHTML = btnHtml;

    // Attach listeners
    const btnPrev = btnContainer.querySelector('#prevPage');
    if (btnPrev && currentPage > 1) {
      btnPrev.addEventListener('click', () => {
        currentPage--;
        refreshTable();
      });
    }

    const btnNext = btnContainer.querySelector('#nextPage');
    if (btnNext && currentPage < totalPages) {
      btnNext.addEventListener('click', () => {
        currentPage++;
        refreshTable();
      });
    }

    btnContainer.querySelectorAll('button[data-page]').forEach(btn => {
      btn.addEventListener('click', function () {
        currentPage = parseInt(this.getAttribute('data-page'));
        refreshTable();
      });
    });
  }

  // ---------- Action: Open Loan Details Modal (Right drawer) ----------
  function openDetails(loanId) {
    const loan = LoanMargaData.getLoanById(loanId);
    if (!loan) return;

    const statusText = LoanMargaData.statusLabels[loan.status];
    const badgeClass = `badge-${LoanMargaData.statusColors[loan.status]}`;
    
    // Status Timeline
    const workflow = ['pending', 'under_review', 'approved', 'disbursed'];
    const currentStepIndex = workflow.indexOf(loan.status);
    const timelineLabels = ['Applied', 'In Review', 'Approved', 'Disbursed'];

    let timelineHtml = '<div style="display: flex; justify-content: space-between; position: relative; margin: var(--space-6) 0;">';
    timelineHtml += '<div style="position: absolute; top: 12px; left: 10px; right: 10px; height: 3px; background: var(--border-color); z-index: 1;"></div>';
    
    // Progress fill line
    let fillWidth = 0;
    if (currentStepIndex >= 0) {
      fillWidth = (currentStepIndex / 3) * 100;
    } else if (loan.status === 'rejected' || loan.status === 'flagged') {
      fillWidth = 33.33; // Mock it in verification phase
    }
    timelineHtml += `<div style="position: absolute; top: 12px; left: 10px; width: calc(${fillWidth}% - 20px); height: 3px; background: ${loan.status === 'rejected' ? 'var(--danger-500)' : loan.status === 'flagged' ? 'var(--warning-500)' : 'var(--success-500)'}; z-index: 2; transition: width 0.3s;"></div>`;

    timelineLabels.forEach((label, idx) => {
      let circleBg = 'var(--bg-elevated)';
      let circleBorder = 'var(--border-color)';
      let iconColor = 'var(--text-muted)';
      let iconClass = 'fa-circle';

      if (idx < currentStepIndex || loan.status === 'disbursed') {
        circleBg = 'var(--success-100)';
        circleBorder = 'var(--success-500)';
        iconColor = 'var(--success-600)';
        iconClass = 'fa-check';
      } else if (idx === currentStepIndex) {
        if (loan.status === 'flagged') {
          circleBg = 'var(--danger-50);';
          circleBorder = 'var(--danger-500);';
          iconColor = 'var(--danger-500)';
          iconClass = 'fa-triangle-exclamation';
        } else if (loan.status === 'rejected') {
          circleBg = 'var(--danger-50);';
          circleBorder = 'var(--danger-500);';
          iconColor = 'var(--danger-500)';
          iconClass = 'fa-xmark';
        } else {
          circleBg = 'var(--primary-50)';
          circleBorder = 'var(--primary-500)';
          iconColor = 'var(--primary-600)';
          iconClass = 'fa-spinner fa-spin';
        }
      }

      timelineHtml += `
        <div style="display: flex; flex-direction: column; align-items: center; z-index: 3; position: relative;">
          <div style="width: 26px; height: 26px; border-radius: 50%; background: ${circleBg}; border: 2px solid ${circleBorder}; display: flex; align-items: center; justify-content: center;">
            <i class="fas ${iconClass}" style="color: ${iconColor}; font-size: 10px;"></i>
          </div>
          <span style="font-size: 10px; font-weight: 600; color: var(--text-secondary); margin-top: 4px;">${label}</span>
        </div>
      `;
    });
    timelineHtml += '</div>';

    let detailsHtml = `
      <div class="modal-header">
        <h2>Application File: ${loan.id}</h2>
        <button class="modal-close" onclick="App.closeModal()"><i class="fas fa-xmark"></i></button>
      </div>

      <!-- Timeline Progress -->
      ${timelineHtml}

      <!-- Details Sections -->
      <div class="modal-section">
        <h3>Beneficiary Profile</h3>
        <div class="modal-detail-grid">
          <div class="modal-detail-item">
            <label>Full Name</label>
            <span>${loan.beneficiary.name}</span>
          </div>
          <div class="modal-detail-item">
            <label>Aadhaar Number (UID)</label>
            <span>${loan.beneficiary.aadhaar}</span>
          </div>
          <div class="modal-detail-item">
            <label>Contact Number</label>
            <span>${loan.beneficiary.phone}</span>
          </div>
          <div class="modal-detail-item">
            <label>Regional Jurisdiction</label>
            <span>${loan.beneficiary.district}, ${loan.beneficiary.state}</span>
          </div>
        </div>
        <div class="modal-detail-item" style="margin-top: var(--space-3);">
          <label>Residential Address</label>
          <span>${loan.beneficiary.address}</span>
        </div>
      </div>

      <div class="modal-section" style="border-top: 1px solid var(--border-color-light); padding-top: var(--space-4);">
        <h3>Loan Details</h3>
        <div class="modal-detail-grid">
          <div class="modal-detail-item">
            <label>Welfare Scheme</label>
            <span>${loan.scheme.name}</span>
          </div>
          <div class="modal-detail-item">
            <label>Requested Funds</label>
            <span style="font-family: var(--font-mono); font-weight: 700; color: var(--primary-600);">${LoanMargaData.formatCurrency(loan.amount)}</span>
          </div>
          <div class="modal-detail-item">
            <label>Submission Date</label>
            <span>${LoanMargaData.formatDate(loan.appliedDate)}</span>
          </div>
          <div class="modal-detail-item">
            <label>AI Trust Index Score</label>
            <span style="font-weight: 700; color: ${loan.verificationScore < 50 ? 'var(--danger-500)' : loan.verificationScore < 75 ? 'var(--warning-500)' : 'var(--success-500)'};">${loan.verificationScore}% Approval Index</span>
          </div>
        </div>
        <div class="modal-detail-item" style="margin-top: var(--space-3);">
          <label>Stated Asset / Loan Purpose</label>
          <span>${loan.purpose}</span>
        </div>
      </div>

      <div class="modal-section" style="border-top: 1px solid var(--border-color-light); padding-top: var(--space-4);">
        <h3>AI Fraud Detection Scan Data</h3>
        <div style="background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: var(--space-4);">
          <p style="font-size: var(--text-sm); margin-bottom: var(--space-2);"><strong>Embedded GPS coordinates:</strong> Lat ${loan.geoTag.lat}, Lng ${loan.geoTag.lng}</p>
          <p style="font-size: var(--text-sm); margin-bottom: var(--space-2);"><strong>Geotag Match:</strong> ${loan.verificationScore > 75 ? 'Match Verified within 12 meters' : 'GPS coordinate mismatch with residential district scope'}</p>
          <p style="font-size: var(--text-sm); color: var(--text-muted);">Timestamp: ${LoanMargaData.formatDate(loan.lastUpdated)} at 14:32:01 IST</p>
        </div>
      </div>

      ${loan.notes ? `
        <div class="modal-section" style="border-top: 1px solid var(--border-color-light); padding-top: var(--space-4);">
          <h3>Audit Notes</h3>
          <div style="background: var(--danger-50); border: 1px solid var(--danger-100); padding: var(--space-4); border-radius: var(--radius-lg); color: var(--danger-600); font-size: var(--text-sm);">
            <strong>System Flags:</strong> ${loan.notes}
          </div>
        </div>
      ` : ''}

      <div style="display: flex; gap: var(--space-3); justify-content: flex-end; margin-top: var(--space-8); border-top: 1px solid var(--border-color); padding-top: var(--space-5);">
        ${loan.status === 'pending' || loan.status === 'under_review' || loan.status === 'flagged'
          ? `<button class="btn btn-success btn-sm" onclick="App.closeModal(); App.navigateTo('verify');"><i class="fas fa-shield-halved"></i> Verify Application</button>`
          : ''
        }
        <button class="btn btn-ghost btn-sm" onclick="App.closeModal()">Close</button>
      </div>
    `;

    App.showModal(detailsHtml);
  }

  // ---------- Action: Add Audit Note ----------
  function addAuditNote(loanId) {
    const loan = LoanMargaData.getLoanById(loanId);
    if (!loan) return;

    let auditHtml = `
      <div class="modal-header">
        <h2>Add Audit Note: ${loan.id}</h2>
        <button class="modal-close" onclick="App.closeModal()"><i class="fas fa-xmark"></i></button>
      </div>
      <div class="form-group">
        <label class="form-label" for="new_audit_note">Write audit note remarks</label>
        <textarea class="form-textarea" id="new_audit_note" placeholder="Write any audit remarks, details discovered, or validation checklist comments...">${loan.notes || ''}</textarea>
      </div>
      <div style="display: flex; gap: var(--space-3); justify-content: flex-end; margin-top: var(--space-6);">
        <button class="btn btn-primary btn-sm" id="btnSaveAuditNote"><i class="fas fa-save"></i> Save Note</button>
        <button class="btn btn-ghost btn-sm" onclick="App.closeModal()">Cancel</button>
      </div>
    `;

    App.showModal(auditHtml);

    document.getElementById('btnSaveAuditNote').addEventListener('click', () => {
      const noteVal = document.getElementById('new_audit_note').value.trim();
      loan.notes = noteVal;
      
      // If we cleared the notes of a flagged item, we could reset it, but let's keep it simple
      App.closeModal();
      refreshTable();
      App.showToast('Audit note updated successfully!', 'success');
    });
  }

  // ---------- Public API ----------
  return {
    render,
    openDetails,
    addAuditNote
  };
})();
