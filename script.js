let friends = [];
let balances = {};

// 🔹 Load data from localStorage when page starts
window.onload = function() {
  const savedFriends = localStorage.getItem("friends");
  const savedBalances = localStorage.getItem("balances");

  if (savedFriends) {
    friends = JSON.parse(savedFriends);
  }
  if (savedBalances) {
    balances = JSON.parse(savedBalances);
  }

  updateFriendsUI();
  updateBalancesUI();
};

function saveData() {
  localStorage.setItem("friends", JSON.stringify(friends));
  localStorage.setItem("balances", JSON.stringify(balances));
}

function addFriend() {
  const name = document.getElementById("friendName").value.trim();
  if (!name) return;
  if (friends.includes(name)) {
    alert("Friend already added!");
    return;
  }
  friends.push(name);
  balances[name] = 0;

  updateFriendsUI();
  saveData(); // 🔹 Save after adding
  document.getElementById("friendName").value = "";
}

function updateFriendsUI() {
  const list = document.getElementById("friendsList");
  const select = document.getElementById("paidBy");
  list.innerHTML = "";
  select.innerHTML = "";

  friends.forEach(f => {
    const li = document.createElement("li");
    li.textContent = f;
    list.appendChild(li);

    const option = document.createElement("option");
    option.value = f;
    option.textContent = f;
    select.appendChild(option);
  });
}

function addExpense() {
  const desc = document.getElementById("expenseDesc").value.trim();
  const amount = parseFloat(document.getElementById("expenseAmount").value);
  const payer = document.getElementById("paidBy").value;

  if (!desc || isNaN(amount) || !payer) {
    alert("Fill all fields!");
    return;
  }

  const share = amount / friends.length;

  friends.forEach(f => {
    if (f === payer) {
      balances[f] += (amount - share);
    } else {
      balances[f] -= share;
    }
  });

  updateBalancesUI();
  saveData(); // 🔹 Save after expense
  document.getElementById("expenseDesc").value = "";
  document.getElementById("expenseAmount").value = "";
}
function updateBalancesUI() {
  const list = document.getElementById("balancesList");
  list.innerHTML = "";

  const settlements = calculateSettlements();

  if (settlements.length === 0) {
    const li = document.createElement("li");
    li.textContent = "All settled up!";
    list.appendChild(li);
  } else {
    settlements.forEach(s => {
      const li = document.createElement("li");
      li.textContent = s;
      list.appendChild(li);
    });
  }
}

function resetData() {
  friends = [];
  balances = {};
  localStorage.clear();
  updateFriendsUI();
  updateBalancesUI();
}
function calculateSettlements() {
  let creditors = [];
  let debtors = [];

  // Split into two groups
  for (let [friend, balance] of Object.entries(balances)) {
    if (balance > 0) creditors.push({ name: friend, amount: balance });
    if (balance < 0) debtors.push({ name: friend, amount: -balance }); // make positive for easier math
  }

  let settlements = [];

  // Match debtors with creditors
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    let debtor = debtors[i];
    let creditor = creditors[j];

    let minAmount = Math.min(debtor.amount, creditor.amount);

    settlements.push(`${debtor.name} owes ${creditor.name} ₹${minAmount.toFixed(2)}`);

    debtor.amount -= minAmount;
    creditor.amount -= minAmount;

    if (debtor.amount === 0) i++;
    if (creditor.amount === 0) j++;
  }

  return settlements;
}


