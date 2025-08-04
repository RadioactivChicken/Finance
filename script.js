const ctx = document.getElementById('loanChart').getContext('2d');
let loanChart;

// auto‐calc monthly payment on salary input
document.getElementById('salary').addEventListener('input', () => {
  const salary = parseFloat(document.getElementById('salary').value) || 0;
  let monthlyPay = 0;
  if (salary > 28470) {
    monthlyPay = ((salary - 28470) * 0.09) / 12;
  }
  document.getElementById('monthlyPayment').value = monthlyPay.toFixed(2);
});

document.getElementById('calculateBtn').addEventListener('click', () => {
  const salary = parseFloat(document.getElementById('salary').value) || 0;
  const baseRate = parseFloat(document.getElementById('baseInterest').value) / 100;
  const principal = parseFloat(document.getElementById('startingDebt').value) || 0;
  const payment = parseFloat(document.getElementById('monthlyPayment').value) || 0;

  // determine effective annual rate
  let annualRate;
  if (salary <= 28470) {
    annualRate = baseRate;
  } else if (salary <= 51245) {
    const extra = ((salary - 28470) / (51245 - 28470)) * 0.03;
    annualRate = baseRate + extra;
  } else {
    annualRate = baseRate + 0.03;
  }
  document.getElementById('effectiveInterest').value = (annualRate * 100).toFixed(2);

  // parse start date or default to now
  const startVal = document.getElementById('startDate').value;
  let currentDate = startVal
    ? new Date(...startVal.split('-').map((v,i) => i === 1 ? v-1 : v))
    : new Date();
  currentDate.setDate(1);

  const monthlyRate = annualRate / 12;
  let balance = principal;
  let monthCount = 0;
  const labels = [];
  const debts = [];
  const interests = [];
  const tbody = document.querySelector('#amortizationTable tbody');
  tbody.innerHTML = '';

  // stop after 360 months (30 years) or when paid off
  while (balance > 0 && monthCount < 360) {
    monthCount++;
    const interest = +(balance * monthlyRate).toFixed(2);
    const endingDebt = +(balance + interest - payment).toFixed(2);

    // format month-year
    const label = currentDate.toLocaleString('default', {
      month: 'short',
      year: 'numeric'
    });

    tbody.insertAdjacentHTML('beforeend', `
      <tr>
        <td>${label}</td>
        <td>${balance.toFixed(2)}</td>
        <td>${interest.toFixed(2)}</td>
        <td>${payment.toFixed(2)}</td>
        <td>${endingDebt > 0 ? endingDebt.toFixed(2) : '0.00'}</td>
      </tr>
    `);

    labels.push(label);
    debts.push(endingDebt > 0 ? endingDebt : 0);
    interests.push(interest);

    balance = endingDebt;
    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  if (loanChart) loanChart.destroy();
  loanChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Remaining Debt (£)',
          data: debts,
          borderColor: 'rgba(0,120,212,0.8)',
          backgroundColor: 'rgba(0,120,212,0.2)',
          fill: true
        },
        {
          label: 'Monthly Interest (£)',
          data: interests,
          borderColor: 'rgba(212,120,0,0.8)',
          backgroundColor: 'rgba(212,120,0,0.2)',
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        x: { title: { display: true, text: 'Date' } },
        y: { title: { display: true, text: 'Amount (£)' } }
      }
    }
  });

  document.getElementById('amortizationTable').style.display = 'table';
});

document.getElementById('toggleTableBtn').addEventListener('click', () => {
  const t = document.getElementById('amortizationTable');
  t.style.display = t.style.display === 'none' ? 'table' : 'none';
});
