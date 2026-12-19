// Transaction form elements
const transactionForm = document.getElementById("transaction-form");
const transactionDate = document.getElementById("transaction-date");
const transactionType = document.getElementById("transaction-type");
const transactionCategory = document.getElementById("transaction-category");
const transactionAmount = document.getElementById("transaction-amount");
const transactionNote = document.getElementById("transaction-note");

// Dashboard elements
const totalIncome = document.getElementById("total-income");
const totalExpense = document.getElementById("total-expense");
const currentBalance = document.getElementById("current-balance");
const transactionList = document.getElementById("transaction-list");

// Savings goal elements
const goalForm = document.getElementById("goal-form");
const goalAmount = document.getElementById("goal-amount");
const goalDate = document.getElementById("goal-date");
const goalProgress = document.getElementById("goal-progress");

// Chart and alert elements
const spendingChart = document.getElementById("spending-chart");
const smartAlerts = document.getElementById("smart-alerts");

// Filter elements
const filterCategory = document.getElementById("filter-category");
const filterStartDate = document.getElementById("filter-start-date");
const filterEndDate = document.getElementById("filter-end-date");
const searchTransaction = document.getElementById("search-transaction");
const clearFilters = document.getElementById("clear-filters");

// Bonus feature elements
const monthlyBudgetForm = document.getElementById("monthly-budget-form");
const monthlyBudgetAmount = document.getElementById("monthly-budget-amount");
const monthlyBudgetStatus = document.getElementById("monthly-budget-status");
const noSpendStreak = document.getElementById("no-spend-streak");
const savingsBadges = document.getElementById("savings-badges");

// Transaction data
let transactions = [];
let editingId = null;

// Load saved transactions
const savedTransactions = localStorage.getItem("moneywise-transactions");

if (savedTransactions) {
    transactions = JSON.parse(savedTransactions);
}

// Load saved goal
let savingsGoal =
    JSON.parse(localStorage.getItem("moneywise-goal")) || null;

// Load monthly budget
let monthlyBudget =
    Number(localStorage.getItem("moneywise-monthly-budget")) || 0;


// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "moneywise-transactions",
        JSON.stringify(transactions)
    );
}


// Calculate current balance
function getBalance() {
    let income = 0;
    let expense = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    return income - expense;
}


// Update dashboard totals
function updateDashboard() {
    let income = 0;
    let expense = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    totalIncome.textContent = "₹" + income.toFixed(2);
    totalExpense.textContent = "₹" + expense.toFixed(2);
    currentBalance.textContent = "₹" + (income - expense).toFixed(2);

    updateMonthlyBudget();
}


// Display filtered transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    const category = filterCategory.value;
    const startDate = filterStartDate.value;
    const endDate = filterEndDate.value;
    const search = searchTransaction.value.toLowerCase();

    const filteredTransactions = [...transactions].filter(function(transaction) {
        const matchesCategory =
            category === "" || transaction.category === category;

        const matchesStartDate =
            startDate === "" || transaction.date >= startDate;

        const matchesEndDate =
            endDate === "" || transaction.date <= endDate;

        const matchesSearch =
            transaction.category.toLowerCase().includes(search) ||
            (transaction.note || "").toLowerCase().includes(search);

        return matchesCategory &&
               matchesStartDate &&
               matchesEndDate &&
               matchesSearch;
    });

    filteredTransactions.reverse().forEach(function(transaction) {
        const row = document.createElement("tr");

        const dateCell = document.createElement("td");
        dateCell.textContent = transaction.date;

        const typeCell = document.createElement("td");
        typeCell.textContent =
            transaction.type === "income" ? "Money Received" : "Money Spent";

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category;

        const amountCell = document.createElement("td");
        amountCell.textContent = "₹" + transaction.amount.toFixed(2);

        const noteCell = document.createElement("td");
        noteCell.textContent = transaction.note || "-";

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.onclick = function() {
            editTransaction(transaction.id);
        };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            deleteTransaction(transaction.id);
        };

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(dateCell);
        row.appendChild(typeCell);
        row.appendChild(categoryCell);
        row.appendChild(amountCell);
        row.appendChild(noteCell);
        row.appendChild(actionCell);

        transactionList.appendChild(row);
    });

    if (filteredTransactions.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "No matching transactions found.";

        row.appendChild(cell);
        transactionList.appendChild(row);
    }
}


// Add or update transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newTransaction = {
        id: editingId || Date.now(),
        date: transactionDate.value,
        type: transactionType.value,
        category: transactionCategory.value,
        amount: Number(transactionAmount.value),
        note: transactionNote.value.trim()
    };

    if (
        !newTransaction.date ||
        !newTransaction.type ||
        !newTransaction.category ||
        !Number.isFinite(newTransaction.amount) ||
        newTransaction.amount <= 0
    ) {
        alert("Please fill in all required fields correctly.");
        return;
    }

    const enteredDate =
        new Date(newTransaction.date + "T00:00:00");

    if (Number.isNaN(enteredDate.getTime())) {
        alert("Please enter a valid date.");
        return;
    }

    if (editingId !== null) {
        transactions = transactions.map(function(transaction) {
            return transaction.id === editingId
                ? newTransaction
                : transaction;
        });

        editingId = null;
        alert("Transaction updated successfully!");

    } else {
        transactions.push(newTransaction);
        alert("Transaction added successfully!");
    }

    saveTransactions();
    refreshAllFeatures();

    transactionForm.reset();
});


// Edit transaction
function editTransaction(id) {
    const transaction = transactions.find(function(item) {
        return item.id === id;
    });

    if (!transaction) return;

    transactionDate.value = transaction.date;
    transactionType.value = transaction.type;
    transactionCategory.value = transaction.category;
    transactionAmount.value = transaction.amount;
    transactionNote.value = transaction.note;

    editingId = id;

    transactionForm.scrollIntoView({
        behavior: "smooth"
    });
}


// Delete transaction
function deleteTransaction(id) {
    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    refreshAllFeatures();
}


// Set savings goal
goalForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const amount = Number(goalAmount.value);
    const date = goalDate.value;

    if (!date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid goal amount and date.");
        return;
    }

    const selectedDate = new Date(date + "T00:00:00");

    if (Number.isNaN(selectedDate.getTime())) {
        alert("Please choose a valid date.");
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        alert("Please choose a future date.");
        return;
    }

    savingsGoal = {
        amount: amount,
        date: date
    };

    localStorage.setItem(
        "moneywise-goal",
        JSON.stringify(savingsGoal)
    );

    refreshAllFeatures();

    alert("Savings goal saved successfully!");
});


// Update savings goal progress
function updateGoalProgress() {
    if (!savingsGoal) {
        goalProgress.textContent =
            "Set a savings goal to see your progress!";
        return;
    }

    const balance = getBalance();
    const savedAmount = Math.max(0, balance);

    const percentage = Math.min(
        (savedAmount / savingsGoal.amount) * 100,
        100
    );

    goalProgress.innerHTML = `
        <p>Target Amount: ₹${savingsGoal.amount.toFixed(2)}</p>
        <p>Current Savings: ₹${savedAmount.toFixed(2)}</p>
        <p>Target Date: ${savingsGoal.date}</p>
        <p>Goal Completed: ${percentage.toFixed(1)}%</p>

        <div style="
            background-color: #dddddd;
            height: 18px;
            border-radius: 10px;
            overflow: hidden;
            margin-top: 10px;
        ">
            <div style="
                width: ${percentage}%;
                background-color: #3b7a57;
                height: 100%;
                border-radius: 10px;
            "></div>
        </div>
    `;
}


// Update spending chart
function updateSpendingChart() {
    spendingChart.innerHTML = "";

    const categoryTotals = {};

    transactions.forEach(function(transaction) {
        if (transaction.type === "expense") {
            if (!categoryTotals[transaction.category]) {
                categoryTotals[transaction.category] = 0;
            }

            categoryTotals[transaction.category] += transaction.amount;
        }
    });

    const categories = Object.keys(categoryTotals);

    if (categories.length === 0) {
        spendingChart.textContent =
            "No spending data available yet.";
        return;
    }

    const highestExpense =
        Math.max(...Object.values(categoryTotals));

    categories.forEach(function(category) {
        const amount = categoryTotals[category];
        const percentage = (amount / highestExpense) * 100;

        const categoryLabel = document.createElement("p");

        categoryLabel.textContent =
            category + " - ₹" + amount.toFixed(2);

        const barBackground = document.createElement("div");

        barBackground.style.backgroundColor = "#eeeeee";
        barBackground.style.height = "18px";
        barBackground.style.borderRadius = "10px";
        barBackground.style.marginBottom = "15px";
        barBackground.style.overflow = "hidden";

        const bar = document.createElement("div");

        bar.style.width = percentage + "%";
        bar.style.height = "100%";
        bar.style.backgroundColor = "#156938e9";
        bar.style.borderRadius = "10px";

        barBackground.appendChild(bar);

        spendingChart.appendChild(categoryLabel);
        spendingChart.appendChild(barBackground);
    });
}


// Update smart alerts
function updateSmartAlerts() {
    smartAlerts.innerHTML = "";

    let income = 0;
    let expense = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    const spendingAlert = document.createElement("p");

    if (income === 0 && expense > 0) {
        spendingAlert.textContent =
            "Spending Alert: You have recorded spending but no income yet. Keep an eye on your balance!";

    } else if (income > 0 && expense >= income * 0.7) {
        spendingAlert.textContent =
            "Spending Alert: Your spending has reached 70% or more of your recorded income. Try to save some money!";

    } else {
        spendingAlert.textContent =
            "Spending Alert: Your recorded spending is below 70% of your income.";
    }

    smartAlerts.appendChild(spendingAlert);

    const savingsAlert = document.createElement("p");

    if (!savingsGoal) {
        savingsAlert.textContent =
            "Savings Reminder: Set a savings goal to get a daily savings plan.";

    } else {
        const balance = Math.max(0, getBalance());
        const remaining = Math.max(0, savingsGoal.amount - balance);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const target =
            new Date(savingsGoal.date + "T00:00:00");

        const daysRemaining = Math.ceil(
            (target - today) / (1000 * 60 * 60 * 24)
        );

        if (remaining === 0) {
            savingsAlert.textContent =
                "Savings Reminder: Congratulations! You have reached your savings goal!";

        } else if (daysRemaining <= 0) {
            savingsAlert.textContent =
                "Savings Reminder: Your target date has arrived. You still need ₹" +
                remaining.toFixed(2) + " to reach your goal.";

        } else {
            const dailySaving = remaining / daysRemaining;

            savingsAlert.textContent =
                "Savings Reminder: Save approximately ₹" +
                dailySaving.toFixed(2) +
                " per day for the next " +
                daysRemaining +
                " days to reach your goal.";
        }
    }

    smartAlerts.appendChild(savingsAlert);
}


// =====================================
// BONUS FEATURE 1: MONTHLY SPENDING BUDGET
// =====================================

// Set monthly budget
if (monthlyBudgetForm) {
    monthlyBudgetForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const amount = Number(monthlyBudgetAmount.value);

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Please enter a valid monthly budget.");
            return;
        }

        monthlyBudget = amount;

        localStorage.setItem(
            "moneywise-monthly-budget",
            monthlyBudget
        );

        updateMonthlyBudget();

        alert("Monthly budget saved successfully!");
    });
}


// Calculate monthly spending
function updateMonthlyBudget() {
    if (!monthlyBudgetStatus) return;

    if (monthlyBudget <= 0) {
        monthlyBudgetStatus.textContent =
            "Set a monthly budget to track your spending.";
        return;
    }

    const today = new Date();

    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    let monthlyExpense = 0;

    transactions.forEach(function(transaction) {
        const transactionDate = new Date(
            transaction.date + "T00:00:00"
        );

        if (
            transaction.type === "expense" &&
            transactionDate.getMonth() === currentMonth &&
            transactionDate.getFullYear() === currentYear
        ) {
            monthlyExpense += transaction.amount;
        }
    });

    const remaining = monthlyBudget - monthlyExpense;

    if (remaining >= 0) {
        monthlyBudgetStatus.textContent =
            "Monthly Budget: ₹" + monthlyBudget.toFixed(2) +
            " | Spent: ₹" + monthlyExpense.toFixed(2) +
            " | Remaining: ₹" + remaining.toFixed(2);

    } else {
        monthlyBudgetStatus.textContent =
            "You have exceeded your monthly budget by ₹" +
            Math.abs(remaining).toFixed(2) +
            ". Try to manage your spending!";
    }
}


// =====================================
// BONUS FEATURE 2: NO-SPEND STREAK
// =====================================

function updateNoSpendStreak() {
    if (!noSpendStreak) return;

    const expenseDates = transactions
        .filter(function(transaction) {
            return transaction.type === "expense";
        })
        .map(function(transaction) {
            return transaction.date;
        })
        .sort();

    if (expenseDates.length === 0) {
        noSpendStreak.textContent =
            "No expenses recorded yet. Your no-spend streak can start today!";
        return;
    }

    const latestExpenseDate =
        expenseDates[expenseDates.length - 1];

    const latestDate =
        new Date(latestExpenseDate + "T00:00:00");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const difference = Math.floor(
        (today - latestDate) / (1000 * 60 * 60 * 24)
    );

    if (difference === 0) {
        noSpendStreak.textContent =
            "You recorded spending today. Your next no-spend streak can start tomorrow!";

    } else {
        noSpendStreak.textContent =
            "You have gone " + difference +
            " day(s) without recording an expense. Keep it going!";
    }
}

// BONUS FEATURE 3: SAVINGS MILESTONES

function updateSavingsBadges() {
    if (!savingsBadges) return;

    if (!savingsGoal) {
        savingsBadges.textContent =
            "Set a savings goal to unlock your milestones!";
        return;
    }

    const balance = Math.max(0, getBalance());

    const percentage =
        (balance / savingsGoal.amount) * 100;

    let badges = [];

    if (percentage >= 25) {
        badges.push("🌱 25% - Getting Started");
    }

    if (percentage >= 50) {
        badges.push("⭐ 50% - Halfway There");
    }

    if (percentage >= 75) {
        badges.push("🏆 75% - Almost There");
    }

    if (percentage >= 100) {
        badges.push("🎉 100% - Goal Achieved!");
    }

    if (badges.length === 0) {
        savingsBadges.textContent =
            "Keep saving! Your first milestone is 25%.";
    } else {
        savingsBadges.innerHTML =
            "<strong>Your Achievements:</strong><br>" +
            badges.join("<br>");
    }
}


// =====================================
// REFRESH ALL FEATURES
// =====================================

function refreshAllFeatures() {
    displayTransactions();
    updateDashboard();
    updateGoalProgress();
    updateSpendingChart();
    updateSmartAlerts();

    updateMonthlyBudget();
    updateNoSpendStreak();
    updateSavingsBadges();
}


// Filter event listeners
filterCategory.addEventListener("change", displayTransactions);
filterStartDate.addEventListener("change", displayTransactions);
filterEndDate.addEventListener("change", displayTransactions);
searchTransaction.addEventListener("input", displayTransactions);


// Clear filters
clearFilters.addEventListener("click", function() {
    filterCategory.value = "";
    filterStartDate.value = "";
    filterEndDate.value = "";
    searchTransaction.value = "";

    displayTransactions();
});


// Initial display
refreshAllFeatures();