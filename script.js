const ctx = document.getElementById('loanChart').getContext('2d');
let loanChart;

// recalc monthly payment on salary change
document.getElementById('salary').addEventListener('input', () => {
  const salary = parseFloat(document.getElementById('salary').value) || 0;
  let baseMonthly = 0;
  if (salary > 28470) {
    baseMonthly = ((salary - 28470) * 0.09) / 12;
  }
  document.getElementById('monthlyPayment').value = baseMonthly.toFixed(2);
});

document.getElementById('calculateBtn').addEventListener('click', () => {
  const salary = parseFloat(document.getElementById('salary').value) || 0;
  const baseRate = parseFloat(document.getElementById('baseInterest').value) / 100;
  const principal = parseFloat(document.getElementById('startingDebt').value) || 0;
  const overpay = parseFloat(document.getElementById('monthlyOverpay').value) || 0;
  const initial = parseFloat(document.getElementById('initialPayment').value) || 0;

  // compute effective annual rate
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

  // setup dates
  const startVal = document.getElementById('startDate').value;
  let currentDate = startVal
    ? new Date(...startVal.split('-').map((v,i) => i === 1 ? v-1 : v))
    : new Date();
  currentDate.setDate(1);

  const monthlyRate = annualRate / 12;
  let balance = principal;
  const labels = [], debts = [], interests = [];
  const tbody = document.querySelector('#amortizationTable tbody');
  tbody.innerHTML = '';

  // apply one-off initial payment
  if (initial > 0) {
    const dateLabel = currentDate.toLocaleString('default', {
      month: 'short', year: 'numeric'
    });
    const newBalance = +(balance - initial).toFixed(2);
    tbody.insertAdjacentHTML('beforeend', `
      <tr>
        <td>${dateLabel}</td>
        <td>${balance.toFixed(2)}</td>
        <td>0.00</td>
        <td>${initial.toFixed(2)}</td>
        <td>${newBalance.toFixed(2)}</td>
      </tr>
    `);
    labels.push(dateLabel);
    debts.push(newBalance);
    interests.push(0);
    balance = newBalance;
    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  // amortize up to 360 months
  let count = 0;
  while (balance > 0 && count < 360) {
    count++;
    const interest = +(balance * monthlyRate).toFixed(2);
    const totalPay = +(parseFloat(document.getElementById('monthlyPayment').value) + overpay).toFixed(2);
    const newBalance = +(balance + interest - totalPay).toFixed(2);
    const dateLabel = currentDate.toLocaleString('default', {
      month: 'short', year: 'numeric'
    });

    tbody.insertAdjacentHTML('beforeend', `
      <tr>
        <td>${dateLabel}</td>
        <td>${balance.toFixed(2)}</td>
        <td>${interest.toFixed(2)}</td>
        <td>${totalPay.toFixed(2)}</td>
        <td>${newBalance > 0 ? newBalance.toFixed(2) : '0.00'}</td>
      </tr>
    `);

    labels.push(dateLabel);
    debts.push(newBalance > 0 ? newBalance : 0);
    interests.push(interest);

    balance = newBalance;
    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  // render chart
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
  const tbl = document.getElementById('amortizationTable');
  tbl.style.display = tbl.style.display === 'none' ? 'table' : 'none';
});
