/* ============================================
   LoanMarga — Mock Data Store
   ============================================ */

const LoanMargaData = (() => {

  // ---------- Schemes ----------
  const schemes = [
    { id: 'PMSJY', name: 'PM Svanidhi Yojana', category: 'Micro Enterprise' },
    { id: 'NSFDC', name: 'NSFDC Loan Scheme', category: 'Scheduled Caste' },
    { id: 'NBCFDC', name: 'NBCFDC Term Loan', category: 'Backward Classes' },
    { id: 'NSKFDC', name: 'NSKFDC Scheme', category: 'Safai Karamchari' },
    { id: 'PMEGP', name: 'PM Employment Gen.', category: 'Employment' },
    { id: 'MUDRA', name: 'Mudra Yojana', category: 'Business' },
  ];

  // ---------- Districts / States ----------
  const locations = [
    { district: 'Lucknow', state: 'Uttar Pradesh' },
    { district: 'Patna', state: 'Bihar' },
    { district: 'Jaipur', state: 'Rajasthan' },
    { district: 'Bhopal', state: 'Madhya Pradesh' },
    { district: 'Raipur', state: 'Chhattisgarh' },
    { district: 'Ranchi', state: 'Jharkhand' },
    { district: 'Kolkata', state: 'West Bengal' },
    { district: 'Hyderabad', state: 'Telangana' },
    { district: 'Bengaluru', state: 'Karnataka' },
    { district: 'Pune', state: 'Maharashtra' },
    { district: 'Varanasi', state: 'Uttar Pradesh' },
    { district: 'Indore', state: 'Madhya Pradesh' },
  ];

  // ---------- Names ----------
  const firstNames = [
    'Aarav', 'Priya', 'Rahul', 'Sunita', 'Vikram', 'Meera', 'Arun', 'Kavita',
    'Deepak', 'Anita', 'Suresh', 'Lakshmi', 'Manoj', 'Geeta', 'Rajesh', 'Pooja',
    'Sanjay', 'Rekha', 'Amit', 'Neha', 'Kiran', 'Ravi', 'Suman', 'Dinesh'
  ];
  const lastNames = [
    'Sharma', 'Verma', 'Patel', 'Kumar', 'Singh', 'Devi', 'Yadav', 'Gupta',
    'Das', 'Joshi', 'Mishra', 'Chauhan', 'Reddy', 'Nair', 'Thakur', 'Rao',
    'Pandey', 'Tiwari', 'Saxena', 'Agarwal'
  ];

  // ---------- Statuses ----------
  const statuses = ['approved', 'pending', 'under_review', 'flagged', 'rejected', 'disbursed'];
  const statusLabels = {
    approved: 'Approved',
    pending: 'Pending',
    under_review: 'Under Review',
    flagged: 'Flagged',
    rejected: 'Rejected',
    disbursed: 'Disbursed'
  };
  const statusColors = {
    approved: 'success',
    pending: 'warning',
    under_review: 'info',
    flagged: 'danger',
    rejected: 'danger',
    disbursed: 'success'
  };

  // ---------- Helper Functions ----------
  function randomFrom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateAadhaar() {
    let id = '';
    for (let i = 0; i < 12; i++) {
      id += Math.floor(Math.random() * 10);
      if ((i + 1) % 4 === 0 && i < 11) id += ' ';
    }
    return id;
  }

  function generatePhone() {
    const prefixes = ['98', '97', '96', '95', '94', '93', '91', '90', '88', '87', '86', '85'];
    return '+91 ' + randomFrom(prefixes) + randomBetween(10000000, 99999999);
  }

  function generateLoanId(index) {
    return 'LM-' + String(2025000 + index).padStart(7, '0');
  }

  function randomDate(startYear, endYear) {
    const year = randomBetween(startYear, endYear);
    const month = randomBetween(1, 12);
    const day = randomBetween(1, 28);
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function formatCurrency(amount) {
    return '₹' + amount.toLocaleString('en-IN');
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  // ---------- Generate Loan Records ----------
  const amounts = [
    10000, 15000, 20000, 25000, 30000, 50000, 75000, 100000,
    150000, 200000, 250000, 300000, 400000, 500000
  ];

  const purposes = [
    'Small business setup', 'Dairy farming', 'Tailoring shop',
    'Auto-rickshaw purchase', 'Grocery store', 'Mobile repair shop',
    'Poultry farming', 'Vegetable vending', 'Handicraft business',
    'Welding workshop', 'Computer training center', 'Beauty parlour',
    'Tea stall expansion', 'Fruit vending cart', 'Cycle repair shop'
  ];

  const loans = [];
  const statusDistribution = [
    'approved', 'approved', 'approved', 'approved', 'disbursed', 'disbursed',
    'pending', 'pending', 'pending',
    'under_review', 'under_review',
    'flagged', 'flagged',
    'rejected'
  ];

  for (let i = 0; i < 24; i++) {
    const loc = randomFrom(locations);
    const status = statusDistribution[i % statusDistribution.length];
    const amount = randomFrom(amounts);
    const scheme = randomFrom(schemes);

    loans.push({
      id: generateLoanId(i + 1),
      beneficiary: {
        name: randomFrom(firstNames) + ' ' + randomFrom(lastNames),
        aadhaar: generateAadhaar(),
        phone: generatePhone(),
        district: loc.district,
        state: loc.state,
        address: `${randomBetween(1, 500)}, Ward ${randomBetween(1, 20)}, ${loc.district}`
      },
      scheme: scheme,
      amount: amount,
      purpose: randomFrom(purposes),
      status: status,
      appliedDate: randomDate(2024, 2025),
      lastUpdated: randomDate(2025, 2025),
      verificationScore: status === 'flagged' ? randomBetween(15, 40) : randomBetween(55, 98),
      geoTag: {
        lat: randomBetween(18, 30) + Math.random().toFixed(4) * 1,
        lng: randomBetween(72, 88) + Math.random().toFixed(4) * 1
      },
      notes: status === 'flagged'
        ? 'AI detected anomaly in submitted documents'
        : status === 'rejected'
          ? 'Incomplete documentation'
          : ''
    });
  }

  // ---------- Dashboard Stats ----------
  const dashboardStats = {
    totalLoans: loans.length,
    totalAmount: loans.reduce((sum, l) => sum + l.amount, 0),
    approved: loans.filter(l => l.status === 'approved' || l.status === 'disbursed').length,
    pending: loans.filter(l => l.status === 'pending').length,
    underReview: loans.filter(l => l.status === 'under_review').length,
    flagged: loans.filter(l => l.status === 'flagged').length,
    rejected: loans.filter(l => l.status === 'rejected').length,
    disbursed: loans.filter(l => l.status === 'disbursed').length,
    avgVerificationScore: Math.round(loans.reduce((s, l) => s + l.verificationScore, 0) / loans.length)
  };

  // ---------- Monthly Disbursement Data (for charts) ----------
  const monthlyData = [
    { month: 'Jul 24', disbursed: 12, amount: 450000 },
    { month: 'Aug 24', disbursed: 18, amount: 720000 },
    { month: 'Sep 24', disbursed: 15, amount: 580000 },
    { month: 'Oct 24', disbursed: 22, amount: 950000 },
    { month: 'Nov 24', disbursed: 28, amount: 1200000 },
    { month: 'Dec 24', disbursed: 20, amount: 880000 },
    { month: 'Jan 25', disbursed: 32, amount: 1450000 },
    { month: 'Feb 25', disbursed: 35, amount: 1600000 },
    { month: 'Mar 25', disbursed: 40, amount: 1850000 },
    { month: 'Apr 25', disbursed: 38, amount: 1720000 },
    { month: 'May 25', disbursed: 45, amount: 2100000 },
    { month: 'Jun 25', disbursed: 42, amount: 1950000 }
  ];

  // ---------- Regional Data ----------
  const regionalData = locations.slice(0, 8).map(loc => ({
    district: loc.district,
    state: loc.state,
    loans: randomBetween(10, 60),
    amount: randomBetween(200000, 2000000),
    approvalRate: randomBetween(65, 95)
  }));

  // ---------- Recent Activity ----------
  const activityTypes = [
    { action: 'New loan application submitted', icon: 'fa-file-alt', type: 'info' },
    { action: 'Verification completed', icon: 'fa-check-circle', type: 'success' },
    { action: 'Loan approved for disbursement', icon: 'fa-thumbs-up', type: 'success' },
    { action: 'AI flagged suspicious submission', icon: 'fa-exclamation-triangle', type: 'danger' },
    { action: 'Document re-verification requested', icon: 'fa-redo', type: 'warning' },
    { action: 'Loan amount disbursed', icon: 'fa-rupee-sign', type: 'success' },
    { action: 'Beneficiary profile updated', icon: 'fa-user-edit', type: 'info' },
    { action: 'Field verification report uploaded', icon: 'fa-map-marker-alt', type: 'info' },
  ];

  const recentActivity = [];
  for (let i = 0; i < 10; i++) {
    const activity = randomFrom(activityTypes);
    const loan = randomFrom(loans);
    const hoursAgo = i === 0 ? randomBetween(1, 3) : randomBetween(i * 2, i * 5);
    recentActivity.push({
      ...activity,
      loanId: loan.id,
      beneficiary: loan.beneficiary.name,
      timeAgo: hoursAgo < 24
        ? `${hoursAgo}h ago`
        : `${Math.floor(hoursAgo / 24)}d ago`
    });
  }

  // ---------- Verification Queue ----------
  const verificationQueue = loans
    .filter(l => ['pending', 'under_review', 'flagged'].includes(l.status))
    .map(loan => ({
      ...loan,
      submittedMedia: {
        photos: randomBetween(2, 5),
        videos: randomBetween(0, 2),
      },
      aiAnalysis: {
        confidenceScore: loan.verificationScore,
        photoAuthenticity: randomBetween(60, 99),
        geoTagMatch: randomBetween(70, 100),
        documentValidity: randomBetween(50, 99),
        faceMatch: randomBetween(65, 99),
        flags: loan.status === 'flagged'
          ? ['Possible photo tampering detected', 'Geo-tag mismatch with registered address']
          : []
      }
    }));

  // ---------- Notifications ----------
  const notifications = [
    { id: 1, title: 'New Application', message: '3 new loan applications pending review', time: '2m ago', read: false, type: 'info' },
    { id: 2, title: 'AI Alert', message: 'Suspicious submission flagged for LM-2025013', time: '15m ago', read: false, type: 'danger' },
    { id: 3, title: 'Approved', message: '5 loans approved for disbursement', time: '1h ago', read: true, type: 'success' },
    { id: 4, title: 'Report Ready', message: 'Monthly analytics report is ready to download', time: '3h ago', read: true, type: 'info' },
    { id: 5, title: 'System Update', message: 'AI model updated to v2.3 with improved accuracy', time: '1d ago', read: true, type: 'warning' },
  ];

  // ---------- Public API ----------
  return {
    schemes,
    locations,
    loans,
    statusLabels,
    statusColors,
    dashboardStats,
    monthlyData,
    regionalData,
    recentActivity,
    verificationQueue,
    notifications,
    formatCurrency,
    formatDate,
    randomFrom,
    randomBetween,

    // Search / Filter
    filterLoans(filters = {}) {
      return loans.filter(loan => {
        if (filters.status && loan.status !== filters.status) return false;
        if (filters.scheme && loan.scheme.id !== filters.scheme) return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          return loan.id.toLowerCase().includes(q) ||
            loan.beneficiary.name.toLowerCase().includes(q) ||
            loan.beneficiary.district.toLowerCase().includes(q);
        }
        return true;
      });
    },

    getLoanById(id) {
      return loans.find(l => l.id === id);
    },

    getUnreadNotificationCount() {
      return notifications.filter(n => !n.read).length;
    }
  };
})();
