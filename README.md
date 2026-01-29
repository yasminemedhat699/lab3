# Banking System Lab 3 - Complete Implementation

A comprehensive banking system with all required functionalities for account management and transaction processing.

---

## 📋 Table of Contents

1. [Create Account](#1-create-account)
2. [Deposit Money](#2-deposit-money)
3. [Withdrawal with Overdraft](#3-withdrawal-with-overdraft-protection)
4. [Transfer Between Accounts](#4-transfer-money-between-accounts)
5. [Monthly Interest](#5-calculate-monthly-interest)
6. [Transaction Filtering](#6-retrieve-transactions-by-date-range)
7. [Account Status Management](#7-manage-accountfreeze--unfreeze)
8. [Daily Withdrawal Limit](#8-enforce-500-daily-withdrawal-limit)
9. [Password Validation](#9-validate-password)
10. [Suspicious Activity Detection](#10-check-for-suspicious-activity)

---

## 1. Create Account

**Function:** `createAccount(firstName, lastName, initialDeposit)`

Creates a new bank account with validation and unique account number generation.

### Rules:
- ✓ Must have `firstName`, `lastName`, `initialDeposit`
- ✓ Initial deposit minimum: **$50**
- ✓ Generates unique 10-digit account number
- ✓ Initializes empty transaction history

### Example:
```javascript
const account = createAccount("John", "Doe", 100);
// Output:
{
  accountNumber: "1000000001",
  firstName: "John",
  lastName: "Doe",
  balance: 100,
  type: "CHECKING",
  status: "ACTIVE",
  transactions: [],
  createdAt: "2023-11-15T10:30:00Z",
  statusHistory: []
}
```

---

## 2. Deposit Money

**Function:** `deposit(account, amount)`

Deposits money into an account with transaction recording.

### Rules:
- ✓ Amount must be positive
- ✓ Updates balance
- ✓ Records transaction with timestamp and new balance

### Example:
```javascript
const account = { accountNumber: "1000000001", balance: 100, transactions: [] };
const updated = deposit(account, 200);
// Output:
{
  accountNumber: "1000000001",
  balance: 300,
  transactions: [{
    type: "DEPOSIT",
    amount: 200,
    date: "2023-11-15T10:35:00Z",
    newBalance: 300
  }]
}
```

---

## 3. Withdrawal with Overdraft Protection

**Function:** `withdraw(account, amount)`

Processes withdrawals with overdraft protection and penalty fees.

### Rules:
- ✓ Rejects if insufficient funds
- ✓ **$5 penalty** for overdraft attempts
- ✓ Records all transaction attempts
- ✓ Returns success/failure status

### Example - Success:
```javascript
const result = withdraw(account, 50);
// Output:
{
  success: true,
  message: "Withdrawal successful",
  account: {
    accountNumber: "1000000001",
    balance: 50,
    transactions: [{
      type: "WITHDRAWAL",
      amount: 50,
      date: "2023-11-15T10:40:00Z",
      newBalance: 50
    }]
  }
}
```

### Example - Overdraft:
```javascript
const result = withdraw(account, 150); // Balance only $100
// Output:
{
  success: false,
  message: "Insufficient funds. Overdraft penalty of $5 applied.",
  account: {
    accountNumber: "1000000001",
    balance: 95,
    transactions: [{
      type: "OVERDRAFT_ATTEMPT",
      requestedAmount: 150,
      penalty: 5,
      date: "2023-11-15T10:45:00Z",
      newBalance: 95
    }]
  }
}
```

---

## 4. Transfer Money Between Accounts

**Function:** `transfer(fromAccount, toAccount, amount)`

Transfers money between two accounts with validation and dual transaction recording.

### Rules:
- ✓ Both accounts must exist
- ✓ No negative transfers
- ✓ Both accounts must be active
- ✓ Transaction recorded in both accounts (TRANSFER_OUT / TRANSFER_IN)

### Example:
```javascript
const fromAccount = { accountNumber: "1000000001", balance: 100 };
const toAccount = { accountNumber: "1000000002", balance: 200 };

const [from, to] = transfer(fromAccount, toAccount, 75);
// Output:
[
  {
    accountNumber: "1000000001",
    balance: 25,
    transactions: [{
      type: "TRANSFER_OUT",
      to: "1000000002",
      amount: 75,
      date: "2023-11-15T11:00:00Z",
      newBalance: 25
    }]
  },
  {
    accountNumber: "1000000002",
    balance: 275,
    transactions: [{
      type: "TRANSFER_IN",
      from: "1000000001",
      amount: 75,
      date: "2023-11-15T11:00:00Z",
      newBalance: 275
    }]
  }
]
```

---

## 5. Calculate Monthly Interest

**Function:** `applyMonthlyInterest(account)`

Applies monthly compound interest to savings accounts.

### Rules:
- ✓ **2% annual interest** (0.167% monthly)
- ✓ Applied only if balance **> $500**
- ✓ Account type must be **"SAVINGS"**
- ✓ Adds interest transaction record

### Example:
```javascript
const account = {
  accountNumber: "1000000001",
  balance: 1000,
  type: "SAVINGS",
  transactions: []
};

applyMonthlyInterest(account);
// Output:
{
  accountNumber: "1000000001",
  balance: 1001.67,
  transactions: [{
    type: "INTEREST",
    amount: 1.67,
    rate: "2% annual",
    date: "2023-11-30T23:59:59Z",
    newBalance: 1001.67
  }]
}
```

---

## 6. Retrieve Transactions by Date Range

**Function:** `getTransactionsByDateRange(account, filters)`

Filters transactions by date range and type with descending date sorting.

### Rules:
- ✓ Support filtering by type (DEPOSIT, WITHDRAWAL, etc.)
- ✓ Filter by date range (startDate, endDate)
- ✓ Sort by date **descending** (newest first)

### Example:
```javascript
const filters = {
  startDate: "2023-11-01",
  endDate: "2023-11-30",
  type: "DEPOSIT"
};

const transactions = getTransactionsByDateRange(account, filters);
// Output: Array of filtered transactions sorted newest first
[
  {
    type: "DEPOSIT",
    amount: 200,
    date: "2023-11-15T10:00:00Z"
  }
]
```

---

## 7. Manage Account Freeze / Unfreeze

**Function:** `toggleAccountStatus(account, action, managerId)`

Manages account status with security checks and approval tracking.

### Rules:
- ✓ Requires **manager approval** (managerId)
- ✓ Valid actions: FREEZE, UNFREEZE, SUSPEND, ACTIVATE
- ✓ Records status history with timestamp
- ✓ Prevents transactions on frozen accounts

### Supported Actions:
| Action | Result |
|--------|--------|
| FREEZE | Account → FROZEN |
| UNFREEZE | Account → ACTIVE |
| SUSPEND | Account → SUSPENDED |
| ACTIVATE | Account → ACTIVE |

### Example:
```javascript
const account = { accountNumber: "1000000001", status: "ACTIVE" };

toggleAccountStatus(account, "FREEZE", "manager123");
// Output:
{
  accountNumber: "1000000001",
  status: "FROZEN",
  statusHistory: [{
    action: "FREEZE",
    previousStatus: "ACTIVE",
    newStatus: "FROZEN",
    by: "manager123",
    date: "2023-11-15T12:00:00Z"
  }]
}
```

---

## 8. Enforce $500 Daily Withdrawal Limit

**Function:** `withdrawWithDailyLimit(account, amount)`

Processes withdrawals while enforcing daily limit restrictions.

### Rules:
- ✓ **$500 maximum** per day
- ✓ Calculates sum of today's withdrawals
- ✓ Rejects if limit exceeded
- ✓ Tracks daily withdrawal total

### Example - Success:
```javascript
// Already withdrawn $250 today
withdrawWithDailyLimit(account, 200);
// Output: Success - Total today: $450
{
  accountNumber: "1000000001",
  balance: 550,
  transactions: [..., {
    type: "WITHDRAWAL",
    amount: 200,
    date: "2023-11-15T14:00:00Z",
    newBalance: 550,
    dailyWithdrawnToday: 450
  }]
}
```

### Example - Failure:
```javascript
// Already withdrawn $250 today
withdrawWithDailyLimit(account, 300); // Would exceed $500 limit
// Output:
Error: Daily withdrawal limit exceeded ($500 max). Already withdrawn: $250, Requested: $300
```

---

## 9. Validate Password

**Function:** `validatePassword(password)`

Validates password strength with comprehensive security checks.

### Rules:
- ✓ **Minimum 12 characters**
- ✓ Must contain **uppercase** letter
- ✓ Must contain **lowercase** letter
- ✓ Must contain **number**
- ✓ Must contain **special character** (!@#$%^&*)
- ✓ Reject **common passwords**

### Common Passwords (Rejected):
- password123, 123456789, qwerty123, admin123, letmein123, welcome123, monkey123, dragon123

### Example - Valid:
```javascript
const result = validatePassword("BankAccount123!");
// Output:
{ valid: true }
```

### Example - Invalid:
```javascript
const result = validatePassword("weak");
// Output:
{
  valid: false,
  reasons: [
    "Password must be at least 12 characters",
    "Password must contain uppercase letter",
    "Password must contain a number",
    "Password must contain a special character"
  ]
}
```

---

## 10. Check for Suspicious Activity

**Function:** `checkForSuspiciousActivity(account)`

Detects and flags unusual transaction patterns.

### Detection Rules:

#### Rule 1: Large Transactions
- Alerts on **transactions > $10,000**
- Only for WITHDRAWAL and TRANSFER_OUT
- Severity: **HIGH**

#### Rule 2: Rapid Transactions
- Alerts on **3+ transactions within 5 minutes**
- Counts WITHDRAWAL and TRANSFER_OUT only
- Severity: **MEDIUM**

### Example:
```javascript
const account = {
  transactions: [
    { type: "WITHDRAWAL", amount: 300, date: "2023-11-15T10:00:00Z" },
    { type: "WITHDRAWAL", amount: 300, date: "2023-11-15T10:02:00Z" },
    { type: "WITHDRAWAL", amount: 300, date: "2023-11-15T10:04:00Z" },
    { type: "TRANSFER_OUT", amount: 15000, date: "2023-11-15T09:00:00Z" }
  ]
};

const result = checkForSuspiciousActivity(account);
// Output:
{
  suspicious: true,
  alerts: [
    {
      type: "LARGE_TRANSACTION",
      severity: "HIGH",
      message: "Large transaction detected: $15000",
      transaction: {...}
    },
    {
      type: "RAPID_TRANSACTIONS",
      severity: "MEDIUM",
      message: "3 transactions within 5 minutes detected",
      transactions: [...]
    }
  ]
}
```

---

## 📁 Files Included

1. **bankingSystem.js** - Main implementation with all 10 functions
2. **testCases.js** - Comprehensive test suite demonstrating all features
3. **README.md** - This documentation file

---

## 🚀 Usage

### Import the module:
```javascript
const banking = require('./bankingSystem');
```

### Create an account:
```javascript
const account = banking.createAccount("John", "Doe", 500);
```

### Perform operations:
```javascript
banking.deposit(account, 200);
banking.withdraw(account, 50);
const [from, to] = banking.transfer(account1, account2, 100);
```

### Run tests:
```bash
node testCases.js
```

---

## ✅ All Requirements Met

- ✓ 10 complete functions implemented
- ✓ All validation rules enforced
- ✓ Transaction history recorded
- ✓ Error handling implemented
- ✓ Test cases provided
- ✓ Comprehensive documentation

---

**Lab 3 Status: COMPLETE** ✓
