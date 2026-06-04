/* ============================================
   LoanMarga — Central Router & App Shell
   ============================================ */

const App = (() => {
  'use strict';

  // ---------- DOM Cache ----------
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const pageContent = document.getElementById('pageContent');
  const breadcrumb = document.getElementById('breadcrumb');
  const themeToggle = document.getElementById('themeToggle');
  const notifBtn = document.getElementById('notifBtn');
  const notifBadge = document.getElementById('notifBadge');
  const notifDropdown = document.getElementById('notifDropdown');
  const modalOverlay = document.getElementById('modalOverlay');
  const modalContainer = document.getElementById('modalContainer');
  const toastContainer = document.getElementById('toastContainer');
  const globalSearch = document.getElementById('globalSearch');

  // ---------- State ----------
  let currentRoute = 'dashboard';
  let chartInstances = []; // To track and destroy charts when navigating

  // ---------- Navigation Map ----------
  const routes = {
    dashboard: { title: 'Dashboard', render: () => DashboardPage.render() },
    loans: { title: 'Loan Directory', render: () => LoansPage.render() },
    apply: { title: 'New Application', render: () => renderApplyPage() },
    verify: { title: 'Verification Center', render: () => VerificationPage.render() },
    reports: { title: 'Analytics & Reports', render: () => renderReportsPage() },
    settings: { title: 'System Settings', render: () => renderSettingsPage() }
  };

  // ---------- Initialization ----------
  function init() {
    setupEventListeners();
    setupTheme();
    setupNotifications();
    handleRouting();
  }

  // ---------- Event Listeners ----------
  function setupEventListeners() {
    // Hash routing
    window.addEventListener('hashchange', handleRouting);

    // Sidebar Toggle
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });

    // Theme Toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Notification Dropdown Toggle
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!notifDropdown.contains(e.target) && e.target !== notifBtn) {
        notifDropdown.classList.remove('show');
      }
    });

    // Modal Close Overlay Click
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        closeModal();
      }
    });

    // Global Search redirect / handling
    globalSearch.addEventListener('input', (e) => {
      const val = e.target.value;
      if (currentRoute === 'loans') {
        const searchInput = document.getElementById('loanSearchInput');
        if (searchInput) {
          searchInput.value = val;
          searchInput.dispatchEvent(new Event('input'));
        }
      } else if (currentRoute === 'verify') {
        const searchInput = document.getElementById('verifySearchInput');
        if (searchInput) {
          searchInput.value = val;
          searchInput.dispatchEvent(new Event('input'));
        }
      }
    });
  }

  // ---------- Routing ----------
  function handleRouting() {
    const hash = window.location.hash.slice(1) || 'dashboard';
    
    if (routes[hash]) {
      currentRoute = hash;
      breadcrumb.textContent = routes[hash].title;
      
      // Clean up previous Chart instances to prevent memory leaks/overlap issues
      cleanupCharts();

      // Highlight active nav item
      document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-page') === hash) {
          item.classList.add('active');
        }
      });

      // Clear search box value when switching pages
      globalSearch.value = '';

      // Fade page content
      pageContent.style.opacity = '0';
      
      setTimeout(() => {
        // Execute render function
        routes[hash].render();
        pageContent.style.opacity = '1';
      }, 150);
    } else {
      window.location.hash = '#dashboard';
    }
  }

  function navigateTo(hash) {
    window.location.hash = hash;
  }

  // ---------- Chart Management ----------
  function registerChart(chartInstance) {
    chartInstances.push(chartInstance);
  }

  function cleanupCharts() {
    chartInstances.forEach(chart => {
      if (chart && typeof chart.destroy === 'function') {
        chart.destroy();
      }
    });
    chartInstances = [];
  }

  // ---------- Theme Switcher ----------
  function setupTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const target = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', target);
    localStorage.setItem('theme', target);
    updateThemeIcon(target);
    showToast(`Switched to ${target} mode`, 'info');
  }

  function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
      icon.className = 'fas fa-sun';
      themeToggle.title = 'Switch to Light Mode';
    } else {
      icon.className = 'fas fa-moon';
      themeToggle.title = 'Switch to Dark Mode';
    }
  }

  // ---------- Notifications ----------
  function setupNotifications() {
    const list = LoanMargaData.notifications;
    const count = LoanMargaData.getUnreadNotificationCount();

    if (count > 0) {
      notifBadge.textContent = count;
      notifBadge.style.display = 'flex';
    } else {
      notifBadge.style.display = 'none';
    }

    let html = `
      <div class="notif-header">
        <span>Notifications</span>
        <button class="btn btn-sm btn-ghost" id="markAllRead" style="padding: 4px 8px;">Mark all read</button>
      </div>
      <div class="notif-body">
    `;

    if (list.length === 0) {
      html += `<div style="padding: var(--space-6); text-align: center; color: var(--text-muted);">No new notifications</div>`;
    } else {
      list.forEach(n => {
        html += `
          <div class="notif-item ${n.read ? '' : 'unread'}" data-id="${n.id}">
            <div class="notif-icon ${n.type}">
              <i class="fas ${n.type === 'danger' ? 'fa-triangle-exclamation' : n.type === 'success' ? 'fa-circle-check' : n.type === 'warning' ? 'fa-circle-exclamation' : 'fa-info-circle'}"></i>
            </div>
            <div class="notif-content">
              <div class="notif-title">${n.title}</div>
              <div class="notif-message">${n.message}</div>
              <div class="notif-time">${n.time}</div>
            </div>
          </div>
        `;
      });
    }

    html += `</div>`;
    notifDropdown.innerHTML = html;

    // Attach click events inside dropdown
    const markAllBtn = notifDropdown.querySelector('#markAllRead');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        list.forEach(n => n.read = true);
        setupNotifications();
        showToast('All notifications marked as read', 'success');
      });
    }

    notifDropdown.querySelectorAll('.notif-item').forEach(item => {
      item.addEventListener('click', function () {
        const id = parseInt(this.getAttribute('data-id'));
        const notif = list.find(n => n.id === id);
        if (notif) {
          notif.read = true;
          setupNotifications();
          showToast(`Opened: ${notif.title}`, 'info');
        }
      });
    });
  }

  // ---------- Toast Notification System ----------
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-exclamation';
    if (type === 'warning') iconClass = 'fa-triangle-exclamation';

    toast.innerHTML = `
      <div class="toast-icon">
        <i class="fas ${iconClass}"></i>
      </div>
      <div class="toast-text">${message}</div>
      <button class="toast-dismiss"><i class="fas fa-xmark"></i></button>
    `;

    toastContainer.appendChild(toast);

    // Dismiss click
    toast.querySelector('.toast-dismiss').addEventListener('click', () => {
      dismissToast(toast);
    });

    // Auto dismiss
    setTimeout(() => {
      dismissToast(toast);
    }, 4000);
  }

  function dismissToast(toast) {
    if (toast.parentNode) {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }
  }

  // ---------- Modal Dialog System ----------
  function showModal(contentHtml) {
    modalContainer.innerHTML = contentHtml;
    modalOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalOverlay.classList.remove('show');
    document.body.style.overflow = '';
    setTimeout(() => {
      modalContainer.innerHTML = '';
    }, 300);
  }

  // ============================================
  // PAGE RENDERER: New Application Form
  // ============================================
  function renderApplyPage() {
    let currentStep = 1;
    const formState = {
      personal: {},
      details: {},
      documents: {}
    };

    function updateStepUI() {
      // Update step progress indicator circles
      document.querySelectorAll('.form-step-indicator').forEach(circle => {
        const stepNum = parseInt(circle.getAttribute('data-step'));
        circle.className = 'form-step-indicator';
        if (stepNum < currentStep) {
          circle.classList.add('completed');
          circle.innerHTML = '<i class="fas fa-check"></i>';
        } else if (stepNum === currentStep) {
          circle.classList.add('active');
          circle.textContent = stepNum;
        } else {
          circle.textContent = stepNum;
        }
      });

      // Update active sections in form
      document.querySelectorAll('.apply-form-section').forEach(section => {
        section.style.display = 'none';
        if (parseInt(section.getAttribute('data-step')) === currentStep) {
          section.style.display = 'block';
        }
      });

      // Buttons visibility
      const btnPrev = document.getElementById('btnPrev');
      const btnNext = document.getElementById('btnNext');
      const btnSubmit = document.getElementById('btnSubmit');

      if (currentStep === 1) {
        btnPrev.style.display = 'none';
      } else {
        btnPrev.style.display = 'inline-flex';
      }

      if (currentStep === 4) {
        btnNext.style.display = 'none';
        btnSubmit.style.display = 'inline-flex';
        renderReviewSummary();
      } else {
        btnNext.style.display = 'inline-flex';
        btnSubmit.style.display = 'none';
      }
    }

    function renderReviewSummary() {
      const summaryDiv = document.getElementById('reviewSummary');
      if (!summaryDiv) return;

      const p = formState.personal;
      const d = formState.details;
      const s = LoanMargaData.schemes.find(x => x.id === d.scheme) || { name: 'Unknown' };

      summaryDiv.innerHTML = `
        <div class="summary-card" style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-6); background: var(--bg-secondary); padding: var(--space-5); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
          <div>
            <h4 style="margin-bottom: var(--space-3); color: var(--primary-600); border-bottom: 1px solid var(--border-color); padding-bottom: 4px;">Personal Information</h4>
            <p><strong>Name:</strong> ${p.fullName || 'N/A'}</p>
            <p><strong>Aadhaar Number:</strong> ${p.aadhaar || 'N/A'}</p>
            <p><strong>Phone:</strong> ${p.phone || 'N/A'}</p>
            <p><strong>District/State:</strong> ${p.district || 'N/A'}, ${p.state || 'N/A'}</p>
            <p><strong>Address:</strong> ${p.address || 'N/A'}</p>
          </div>
          <div>
            <h4 style="margin-bottom: var(--space-3); color: var(--primary-600); border-bottom: 1px solid var(--border-color); padding-bottom: 4px;">Loan Details</h4>
            <p><strong>Scheme:</strong> ${s.name}</p>
            <p><strong>Requested Amount:</strong> ₹${parseInt(d.amount || 0).toLocaleString('en-IN')}</p>
            <p><strong>Purpose of Loan:</strong> ${d.purpose || 'N/A'}</p>
            <p><strong>Income Level:</strong> ${d.income || 'N/A'}</p>
          </div>
        </div>
      `;
    }

    function validateStep(step) {
      if (step === 1) {
        const name = document.getElementById('app_name').value.trim();
        const aadhaar = document.getElementById('app_aadhaar').value.trim();
        const phone = document.getElementById('app_phone').value.trim();
        const district = document.getElementById('app_district').value.trim();
        const state = document.getElementById('app_state').value.trim();
        const address = document.getElementById('app_address').value.trim();

        if (!name || !aadhaar || !phone || !district || !state || !address) {
          showToast('Please fill out all personal details', 'warning');
          return false;
        }

        if (aadhaar.replace(/\s/g, '').length !== 12) {
          showToast('Aadhaar number must be exactly 12 digits', 'warning');
          return false;
        }

        formState.personal = { fullName: name, aadhaar, phone, district, state, address };
        return true;
      }

      if (step === 2) {
        const scheme = document.getElementById('app_scheme').value;
        const amount = document.getElementById('app_amount').value;
        const purpose = document.getElementById('app_purpose').value.trim();
        const income = document.getElementById('app_income').value;

        if (!scheme || !amount || !purpose || !income) {
          showToast('Please fill out all loan details', 'warning');
          return false;
        }

        formState.details = { scheme, amount, purpose, income };
        return true;
      }

      if (step === 3) {
        // Mock file verification
        const photo = document.getElementById('app_photo').files.length;
        const doc = document.getElementById('app_doc').files.length;

        if (photo === 0 || doc === 0) {
          showToast('Please upload both the Asset Photo and ID Document', 'warning');
          return false;
        }

        formState.documents = { photoUploaded: true, docUploaded: true };
        return true;
      }

      return true;
    }

    let schemesDropdownOptions = '<option value="">Select Scheme</option>';
    LoanMargaData.schemes.forEach(s => {
      schemesDropdownOptions += `<option value="${s.id}">${s.name} (${s.category})</option>`;
    });

    let districtsOptions = '<option value="">Select District</option>';
    LoanMargaData.locations.forEach(loc => {
      districtsOptions += `<option value="${loc.district}">${loc.district} (${loc.state})</option>`;
    });

    pageContent.innerHTML = `
      <div class="card" style="max-width: 800px; margin: 0 auto;">
        <div class="card-body">
          <!-- Step Progress bar -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-8); position: relative; padding: 0 var(--space-4);">
            <div style="position: absolute; top: 18px; left: 30px; right: 30px; height: 3px; background: var(--border-color); z-index: 1;">
              <div id="stepProgressLine" style="width: 0%; height: 100%; background: var(--success-500); transition: width 0.3s ease;"></div>
            </div>
            
            <div style="display: flex; flex-direction: column; align-items: center; gap: var(--space-2); z-index: 2; position: relative;">
              <div class="form-step-indicator active" data-step="1" style="width: 38px; height: 38px; border-radius: 50%; background: var(--bg-primary); border: 2px solid var(--primary-500); display: flex; align-items: center; justify-content: center; font-weight: 700; color: var(--primary-500); transition: all 0.3s;">1</div>
              <span style="font-size: var(--text-xs); font-weight: 600; color: var(--text-secondary);">Personal</span>
            </div>

            <div style="display: flex; flex-direction: column; align-items: center; gap: var(--space-2); z-index: 2; position: relative;">
              <div class="form-step-indicator" data-step="2" style="width: 38px; height: 38px; border-radius: 50%; background: var(--bg-primary); border: 2px solid var(--border-color); display: flex; align-items: center; justify-content: center; font-weight: 700; color: var(--text-muted); transition: all 0.3s;">2</div>
              <span style="font-size: var(--text-xs); font-weight: 600; color: var(--text-secondary);">Loan Details</span>
            </div>

            <div style="display: flex; flex-direction: column; align-items: center; gap: var(--space-2); z-index: 2; position: relative;">
              <div class="form-step-indicator" data-step="3" style="width: 38px; height: 38px; border-radius: 50%; background: var(--bg-primary); border: 2px solid var(--border-color); display: flex; align-items: center; justify-content: center; font-weight: 700; color: var(--text-muted); transition: all 0.3s;">3</div>
              <span style="font-size: var(--text-xs); font-weight: 600; color: var(--text-secondary);">Documents</span>
            </div>

            <div style="display: flex; flex-direction: column; align-items: center; gap: var(--space-2); z-index: 2; position: relative;">
              <div class="form-step-indicator" data-step="4" style="width: 38px; height: 38px; border-radius: 50%; background: var(--bg-primary); border: 2px solid var(--border-color); display: flex; align-items: center; justify-content: center; font-weight: 700; color: var(--text-muted); transition: all 0.3s;">4</div>
              <span style="font-size: var(--text-xs); font-weight: 600; color: var(--text-secondary);">Review</span>
            </div>
          </div>

          <!-- Form Area -->
          <form id="loanApplyForm" onsubmit="return false;">
            
            <!-- Step 1 -->
            <div class="apply-form-section" data-step="1">
              <h3 style="margin-bottom: var(--space-5); color: var(--text-primary);">Beneficiary Personal Details</h3>
              
              <div class="form-group">
                <label class="form-label" for="app_name">Full Name (As in Aadhaar)</label>
                <input class="form-input" type="text" id="app_name" placeholder="e.g. Ramesh Chandra">
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
                <div class="form-group">
                  <label class="form-label" for="app_aadhaar">Aadhaar Card Number</label>
                  <input class="form-input" type="text" id="app_aadhaar" placeholder="12-digit UID e.g. 1234 5678 9012" maxlength="14">
                </div>
                <div class="form-group">
                  <label class="form-label" for="app_phone">Mobile Number</label>
                  <input class="form-input" type="tel" id="app_phone" placeholder="10-digit number e.g. +91 9876543210">
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
                <div class="form-group">
                  <label class="form-label" for="app_district">District</label>
                  <select class="form-select" id="app_district">
                    ${districtsOptions}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="app_state">State</label>
                  <input class="form-input" type="text" id="app_state" placeholder="e.g. Uttar Pradesh" readonly value="Uttar Pradesh">
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="app_address">Residential Address</label>
                <textarea class="form-textarea" id="app_address" placeholder="Complete address..."></textarea>
              </div>
            </div>

            <!-- Step 2 -->
            <div class="apply-form-section" data-step="2" style="display: none;">
              <h3 style="margin-bottom: var(--space-5); color: var(--text-primary);">Welfare Loan &amp; Scheme Details</h3>
              
              <div class="form-group">
                <label class="form-label" for="app_scheme">Welfare Scheme Type</label>
                <select class="form-select" id="app_scheme">
                  ${schemesDropdownOptions}
                </select>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
                <div class="form-group">
                  <label class="form-label" for="app_amount">Loan Amount Requested (INR)</label>
                  <input class="form-input" type="number" id="app_amount" placeholder="e.g. 50000" min="5000" max="1000000">
                </div>
                <div class="form-group">
                  <label class="form-label" for="app_income">Annual Family Income Range</label>
                  <select class="form-select" id="app_income">
                    <option value="">Select Range</option>
                    <option value="Under ₹1,00,000">Under ₹1,00,000</option>
                    <option value="₹1,00,000 - ₹2,50,000">₹1,00,000 - ₹2,50,000</option>
                    <option value="₹2,50,000 - ₹5,00,000">₹2,50,000 - ₹5,00,000</option>
                    <option value="Above ₹5,00,000">Above ₹5,00,000</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="app_purpose">Purpose of Loan</label>
                <textarea class="form-textarea" id="app_purpose" placeholder="Describe how the funds will be utilized (e.g. setting up a tailoring machine workshop)..."></textarea>
              </div>
            </div>

            <!-- Step 3 -->
            <div class="apply-form-section" data-step="3" style="display: none;">
              <h3 style="margin-bottom: var(--space-5); color: var(--text-primary);">Upload Verification Assets</h3>
              
              <div style="background: var(--warning-50); border: 1px solid var(--warning-100); padding: var(--space-4); border-radius: var(--radius-lg); margin-bottom: var(--space-5); font-size: var(--text-sm); color: var(--warning-600); display: flex; gap: var(--space-3); align-items: flex-start;">
                <i class="fas fa-triangle-exclamation" style="margin-top: 3px;"></i>
                <div>
                  <strong>Important:</strong> Uploaded photo files are processed by our on-device AI system to fetch embedded geotags, metadata, and cross-reference with official documentation to prevent double-pledging.
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="app_photo">Live Asset Photo (with Geo-tag)</label>
                <div style="border: 2px dashed var(--border-color); border-radius: var(--radius-lg); padding: var(--space-6); text-align: center; cursor: pointer; position: relative;" id="photo-drop-zone">
                  <i class="fas fa-camera" style="font-size: var(--text-3xl); color: var(--primary-400); margin-bottom: var(--space-3);"></i>
                  <p style="font-size: var(--text-sm); color: var(--text-secondary); margin-bottom: var(--space-2);">Drag and drop asset photo, or click to upload</p>
                  <p style="font-size: var(--text-xs); color: var(--text-muted);">Supports JPG, PNG with location metadata (Max 5MB)</p>
                  <input type="file" id="app_photo" accept="image/*" style="position: absolute; inset: 0; opacity: 0; cursor: pointer;">
                  <span id="photo-upload-status" style="display:block; margin-top: 8px; font-weight: 600; color: var(--success-500);"></span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="app_doc">Aadhaar Card / ID Proof Document</label>
                <div style="border: 2px dashed var(--border-color); border-radius: var(--radius-lg); padding: var(--space-6); text-align: center; cursor: pointer; position: relative;" id="doc-drop-zone">
                  <i class="fas fa-file-pdf" style="font-size: var(--text-3xl); color: var(--primary-400); margin-bottom: var(--space-3);"></i>
                  <p style="font-size: var(--text-sm); color: var(--text-secondary); margin-bottom: var(--space-2);">Drag and drop PDF/image of ID, or click to upload</p>
                  <p style="font-size: var(--text-xs); color: var(--text-muted);">Supports PDF, JPG, PNG (Max 5MB)</p>
                  <input type="file" id="app_doc" accept="application/pdf, image/*" style="position: absolute; inset: 0; opacity: 0; cursor: pointer;">
                  <span id="doc-upload-status" style="display:block; margin-top: 8px; font-weight: 600; color: var(--success-500);"></span>
                </div>
              </div>
            </div>

            <!-- Step 4 -->
            <div class="apply-form-section" data-step="4" style="display: none;">
              <h3 style="margin-bottom: var(--space-5); color: var(--text-primary);">Review &amp; Submit Application</h3>
              <p style="margin-bottom: var(--space-4); font-size: var(--text-sm); color: var(--text-secondary);">Verify all details below. Once submitted, the application will enter the verification queue for AI scoring and field agency review.</p>
              
              <div id="reviewSummary"></div>
            </div>

            <!-- Nav buttons -->
            <div style="display: flex; justify-content: flex-end; gap: var(--space-3); border-top: 1px solid var(--border-color); padding-top: var(--space-6); margin-top: var(--space-8);">
              <button class="btn btn-outline" id="btnPrev" style="display: none;">
                <i class="fas fa-arrow-left"></i> Previous
              </button>
              <button class="btn btn-primary" id="btnNext">
                Next <i class="fas fa-arrow-right"></i>
              </button>
              <button class="btn btn-success" id="btnSubmit" style="display: none;">
                <i class="fas fa-cloud-upload-alt"></i> Submit Application
              </button>
            </div>

          </form>
        </div>
      </div>
    `;

    // Form Navigation click listeners
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    const btnSubmit = document.getElementById('btnSubmit');
    const stepProgressLine = document.getElementById('stepProgressLine');

    // Auto-update Aadhaar spacing
    const aadhaarInput = document.getElementById('app_aadhaar');
    aadhaarInput.addEventListener('input', function () {
      let val = this.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      let matches = val.match(/\d{4,12}/g);
      let match = matches && matches[0] || '';
      let parts = [];
      for (let i = 0, len = match.length; i < len; i += 4) {
        parts.push(match.substring(i, i + 4));
      }
      if (parts.length > 0) {
        this.value = parts.join(' ');
      } else {
        this.value = val;
      }
    });

    // Auto update State when District changes
    const districtSelect = document.getElementById('app_district');
    districtSelect.addEventListener('change', function () {
      const loc = LoanMargaData.locations.find(l => l.district === this.value);
      if (loc) {
        document.getElementById('app_state').value = loc.state;
      }
    });

    // File Input Handlers
    const photoInput = document.getElementById('app_photo');
    photoInput.addEventListener('change', function() {
      if (this.files.length > 0) {
        document.getElementById('photo-upload-status').textContent = `Uploaded: ${this.files[0].name}`;
      }
    });

    const docInput = document.getElementById('app_doc');
    docInput.addEventListener('change', function() {
      if (this.files.length > 0) {
        document.getElementById('doc-upload-status').textContent = `Uploaded: ${this.files[0].name}`;
      }
    });

    btnNext.addEventListener('click', () => {
      if (validateStep(currentStep)) {
        currentStep++;
        stepProgressLine.style.width = ((currentStep - 1) / 3 * 100) + '%';
        updateStepUI();
      }
    });

    btnPrev.addEventListener('click', () => {
      currentStep--;
      stepProgressLine.style.width = ((currentStep - 1) / 3 * 100) + '%';
      updateStepUI();
    });

    btnSubmit.addEventListener('click', () => {
      // Create new application in mock data store
      const p = formState.personal;
      const d = formState.details;
      const scheme = LoanMargaData.schemes.find(x => x.id === d.scheme);

      const newLoan = {
        id: 'LM-' + String(2025000 + LoanMargaData.loans.length + 1).padStart(7, '0'),
        beneficiary: {
          name: p.fullName,
          aadhaar: p.aadhaar,
          phone: p.phone,
          district: p.district,
          state: p.state,
          address: p.address
        },
        scheme: scheme,
        amount: parseInt(d.amount),
        purpose: d.purpose,
        status: 'pending',
        appliedDate: new Date().toISOString().split('T')[0],
        lastUpdated: new Date().toISOString().split('T')[0],
        verificationScore: Math.floor(Math.random() * (95 - 65 + 1)) + 65,
        geoTag: { lat: 26.8467, lng: 80.9462 },
        notes: ''
      };

      LoanMargaData.loans.unshift(newLoan); // Add to beginning of array
      
      // Update queue
      LoanMargaData.verificationQueue.unshift({
        ...newLoan,
        submittedMedia: { photos: 1, videos: 1 },
        aiAnalysis: {
          confidenceScore: newLoan.verificationScore,
          photoAuthenticity: Math.floor(Math.random() * 30) + 70,
          geoTagMatch: Math.floor(Math.random() * 20) + 80,
          documentValidity: 95,
          faceMatch: 90,
          flags: []
        }
      });

      // Show alert & redirect
      showToast('Loan Application submitted successfully!', 'success');
      
      // Reset sidebar active item & change hash
      navigateTo('loans');
    });
  }

  // ============================================
  // PAGE RENDERER: Reports Page
  // ============================================
  function renderReportsPage() {
    pageContent.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-6);">
        <div style="display: flex; gap: var(--space-3); align-items: center;">
          <div class="form-group" style="margin-bottom: 0;">
            <input type="date" class="form-input" id="reportStartDate" value="2024-07-01" style="padding: 8px 12px; font-size: var(--text-sm);">
          </div>
          <span style="color: var(--text-muted);">to</span>
          <div class="form-group" style="margin-bottom: 0;">
            <input type="date" class="form-input" id="reportEndDate" value="2025-06-30" style="padding: 8px 12px; font-size: var(--text-sm);">
          </div>
          <button class="btn btn-primary btn-sm" id="btnApplyReportFilter" style="border-radius: var(--radius-lg); height: 38px;">Apply Filter</button>
        </div>
        <div style="display: flex; gap: var(--space-2);">
          <button class="btn btn-outline btn-sm" id="btnExportPDF" style="border-radius: var(--radius-lg);"><i class="fas fa-file-pdf"></i> Export PDF</button>
          <button class="btn btn-outline btn-sm" id="btnExportCSV" style="border-radius: var(--radius-lg);"><i class="fas fa-file-csv"></i> Export CSV</button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card accent-primary">
          <div class="stat-icon bg-primary"><i class="fas fa-hand-holding-dollar"></i></div>
          <div class="stat-info">
            <span class="stat-label">Total Disbursed Amount</span>
            <span class="stat-value">₹89.5L</span>
            <span class="stat-trend up"><i class="fas fa-arrow-trend-up"></i> +14.2%</span>
          </div>
        </div>
        <div class="stat-card accent-success">
          <div class="stat-icon bg-success"><i class="fas fa-circle-check"></i></div>
          <div class="stat-info">
            <span class="stat-label">Verification Rate</span>
            <span class="stat-value">91.8%</span>
            <span class="stat-trend up"><i class="fas fa-arrow-trend-up"></i> +2.1%</span>
          </div>
        </div>
        <div class="stat-card accent-warning">
          <div class="stat-icon bg-warning"><i class="fas fa-clock-rotate-left"></i></div>
          <div class="stat-info">
            <span class="stat-label">Avg Processing Time</span>
            <span class="stat-value">4.2 Days</span>
            <span class="stat-trend down"><i class="fas fa-arrow-trend-down"></i> -1.8 Days</span>
          </div>
        </div>
        <div class="stat-card accent-danger">
          <div class="stat-icon bg-danger"><i class="fas fa-user-shield"></i></div>
          <div class="stat-info">
            <span class="stat-label">Fraud Flags Prevented</span>
            <span class="stat-value">18 Cases</span>
            <span class="stat-trend down" style="color: var(--success-600);"><i class="fas fa-arrow-trend-down"></i> -22%</span>
          </div>
        </div>
      </div>

      <!-- Charts Grid -->
      <div class="charts-grid">
        <div class="chart-card">
          <div class="chart-header">
            <h3>Disbursement Analysis by Scheme</h3>
          </div>
          <div class="chart-body">
            <canvas id="schemePieChart"></canvas>
          </div>
        </div>
        <div class="chart-card">
          <div class="chart-header">
            <h3>Regional Performance Index (Top 6 Districts)</h3>
          </div>
          <div class="chart-body">
            <canvas id="regionalBarChart"></canvas>
          </div>
        </div>
      </div>
    `;

    // Export button actions
    document.getElementById('btnExportPDF').addEventListener('click', () => {
      showToast('Generating PDF report...', 'info');
      setTimeout(() => {
        showToast('PDF report downloaded successfully.', 'success');
      }, 1500);
    });

    document.getElementById('btnExportCSV').addEventListener('click', () => {
      showToast('Generating CSV file...', 'info');
      setTimeout(() => {
        showToast('CSV database exported successfully.', 'success');
      }, 1200);
    });

    document.getElementById('btnApplyReportFilter').addEventListener('click', () => {
      showToast('Updated report statistics for chosen timeframe', 'success');
    });

    // Render Charts
    setTimeout(() => {
      // Chart 1: Scheme Distribution Pie
      const pieCtx = document.getElementById('schemePieChart');
      if (pieCtx) {
        const schemeCounts = {};
        LoanMargaData.loans.forEach(l => {
          schemeCounts[l.scheme.id] = (schemeCounts[l.scheme.id] || 0) + 1;
        });

        const labels = Object.keys(schemeCounts);
        const data = Object.values(schemeCounts);

        const chart = new Chart(pieCtx, {
          type: 'pie',
          data: {
            labels: labels,
            datasets: [{
              data: data,
              backgroundColor: ['#667eea', '#764ba2', '#48bb78', '#ecc94b', '#4299e1', '#fc8181'],
              borderWidth: 2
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
            }
          }
        });
        registerChart(chart);
      }

      // Chart 2: Regional Performance (Districts)
      const barCtx = document.getElementById('regionalBarChart');
      if (barCtx) {
        const districts = LoanMargaData.regionalData.slice(0, 6);
        const labels = districts.map(x => x.district);
        const loansCount = districts.map(x => x.loans);
        const rates = districts.map(x => x.approvalRate);

        const chart = new Chart(barCtx, {
          type: 'bar',
          data: {
            labels: labels,
            datasets: [
              {
                label: 'Loans Count',
                data: loansCount,
                backgroundColor: 'rgba(102, 126, 234, 0.85)',
                yAxisID: 'y'
              },
              {
                label: 'Approval Rate (%)',
                data: rates,
                type: 'line',
                borderColor: '#48bb78',
                backgroundColor: 'transparent',
                borderWidth: 3,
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
                title: { display: true, text: 'Number of Loans' }
              },
              y1: {
                type: 'linear',
                position: 'right',
                title: { display: true, text: 'Approval Rate (%)' },
                grid: { drawOnChartArea: false },
                min: 0,
                max: 100
              }
            }
          }
        });
        registerChart(chart);
      }
    }, 50);
  }

  // ============================================
  // PAGE RENDERER: Settings Page
  // ============================================
  function renderSettingsPage() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    pageContent.innerHTML = `
      <div style="max-width: 800px; margin: 0 auto; display: grid; gap: var(--space-6);">
        
        <!-- Profile Card -->
        <div class="card">
          <div class="chart-header">
            <h3>Officer Profile Information</h3>
          </div>
          <div class="card-body">
            <div style="display: flex; gap: var(--space-6); align-items: center; margin-bottom: var(--space-6);">
              <div class="user-avatar" style="width: 80px; height: 80px; font-size: var(--text-2xl);">AO</div>
              <div>
                <h4 style="font-size: var(--text-lg); margin-bottom: 4px;">Admin Officer</h4>
                <p style="color: var(--text-muted); font-size: var(--text-sm); margin-bottom: var(--space-2);">Ministry of Social Justice &amp; Empowerment</p>
                <button class="btn btn-sm btn-outline">Change Avatar</button>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
              <div class="form-group">
                <label class="form-label" for="set_name">Officer Name</label>
                <input type="text" class="form-input" id="set_name" value="Admin Officer">
              </div>
              <div class="form-group">
                <label class="form-label" for="set_email">Email Address</label>
                <input type="email" class="form-input" id="set_email" value="officer.kryzen@gov.in">
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
              <div class="form-group">
                <label class="form-label" for="set_agency">Assigned Agency</label>
                <input type="text" class="form-input" id="set_agency" value="National Backward Classes Finance &amp; Dev. Corp" readonly>
              </div>
              <div class="form-group">
                <label class="form-label" for="set_region">Primary Region jurisdiction</label>
                <input type="text" class="form-input" id="set_region" value="Uttar Pradesh Central (Lucknow HQ)" readonly>
              </div>
            </div>
          </div>
        </div>

        <!-- Preferences Card -->
        <div class="card">
          <div class="chart-header">
            <h3>App Customizations &amp; Settings</h3>
          </div>
          <div class="card-body" style="display: flex; flex-direction: column; gap: var(--space-5);">
            
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <strong style="display: block;">Dark Interface Theme</strong>
                <span style="font-size: var(--text-xs); color: var(--text-muted);">Switch between light and dark modes</span>
              </div>
              <div>
                <label class="switch-container" style="position: relative; display: inline-block; width: 48px; height: 26px;">
                  <input type="checkbox" id="set_theme_checkbox" ${isDark ? 'checked' : ''} style="opacity: 0; width: 0; height: 0;">
                  <span class="slider" style="position: absolute; cursor: pointer; inset: 0; background-color: var(--gray-300); transition: .3s; border-radius: var(--radius-full);"></span>
                </label>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-color-light); padding-top: var(--space-4);">
              <div>
                <strong style="display: block;">Preferred Application Language</strong>
                <span style="font-size: var(--text-xs); color: var(--text-muted);">Changes dashboard system labels</span>
              </div>
              <div style="width: 160px;">
                <select class="form-select" id="set_lang" style="padding: 6px 12px; font-size: var(--text-sm);">
                  <option value="en">English (Default)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </select>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-color-light); padding-top: var(--space-4);">
              <div>
                <strong style="display: block;">AI Confidence Strictness (High-Risk Flag)</strong>
                <span style="font-size: var(--text-xs); color: var(--text-muted);">Confidence score threshold to auto-flag submissions</span>
              </div>
              <div style="width: 160px;">
                <select class="form-select" id="set_strictness" style="padding: 6px 12px; font-size: var(--text-sm);">
                  <option value="60">Medium (> 60%)</option>
                  <option value="75" selected>Strict (> 75%)</option>
                  <option value="85">High (> 85%)</option>
                </select>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-color-light); padding-top: var(--space-4);">
              <div>
                <strong style="display: block;">Sound Alerts on Critical Flags</strong>
                <span style="font-size: var(--text-xs); color: var(--text-muted);">Notify audit officer immediately via alert sound</span>
              </div>
              <div>
                <label class="switch-container" style="position: relative; display: inline-block; width: 48px; height: 26px;">
                  <input type="checkbox" checked style="opacity: 0; width: 0; height: 0;" id="set_sound_alert">
                  <span class="slider" style="position: absolute; cursor: pointer; inset: 0; background-color: var(--gray-300); transition: .3s; border-radius: var(--radius-full);"></span>
                </label>
              </div>
            </div>

          </div>
        </div>

        <!-- Action Button -->
        <div style="display: flex; justify-content: flex-end;">
          <button class="btn btn-primary" id="btnSaveSettings"><i class="fas fa-save"></i> Save Settings</button>
        </div>

      </div>
    `;

    // Inject Slider Custom CSS dynamically if not present
    if (!document.getElementById('slider-settings-css')) {
      const style = document.createElement('style');
      style.id = 'slider-settings-css';
      style.innerHTML = `
        .switch-container input:checked + .slider {
          background-color: var(--success-500) !important;
        }
        .slider::before {
          content: "";
          position: absolute;
          height: 18px;
          width: 18px;
          left: 4px;
          bottom: 4px;
          background-color: white;
          transition: .3s;
          border-radius: var(--radius-circle);
        }
        .switch-container input:checked + .slider::before {
          transform: translateX(22px);
        }
      `;
      document.head.appendChild(style);
    }

    // Toggle theme toggle switch
    const themeCheckbox = document.getElementById('set_theme_checkbox');
    themeCheckbox.addEventListener('change', () => {
      toggleTheme();
    });

    // Save button event
    document.getElementById('btnSaveSettings').addEventListener('click', () => {
      const name = document.getElementById('set_name').value.trim();
      const email = document.getElementById('set_email').value.trim();
      const lang = document.getElementById('set_lang').value;

      if (!name || !email) {
        showToast('Profile name and email cannot be empty!', 'error');
        return;
      }

      // Save name to UI sidebars
      document.querySelectorAll('.user-name').forEach(el => el.textContent = name);
      
      showToast('Configuration settings updated successfully!', 'success');
    });
  }

  // ---------- Public API ----------
  return {
    init,
    navigateTo,
    showToast,
    showModal,
    closeModal,
    registerChart
  };
})();

// Document Loaded
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
