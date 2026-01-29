const banking = require('./bankingSystem');

console.log("================================");
console.log("BANKING SYSTEM LAB 3 - TEST CASES");
console.log("================================\n");

console.log("1. CREATE ACCOUNT");
console.log("-----------------");
try {
    const account1 = banking.createAccount("John", "Doe", 100);
    console.log("✓ Account created successfully");
    console.log(JSON.stringify(account1, null, 2));
} catch (error) {
    console.error("✗ Error:", error.message);
}

console.log("\n");

console.log("2. DEPOSIT MONEY");
console.log("----------------");
try {
    const account2 = banking.createAccount("Jane", "Smith", 100);
    banking.deposit(account2, 200);
    console.log("✓ Deposit successful");
    console.log(`Balance: $${account2.balance}`);
    console.log("Transactions:", JSON.stringify(account2.transactions, null, 2));
} catch (error) {
    console.error("✗ Error:", error.message);
}

console.log("\n");

// ============================================
// 3. WITHDRAWAL TEST
// ============================================
const account3 = banking.createAccount("Bob", "Johnson", 100);

// Successful withdrawal
const result1 = banking.withdraw(account3, 50);
console.log("✓ Successful withdrawal:", result1.message);

// Overdraft attempt
const result2 = banking.withdraw(account3, 100);
console.log("\n✓ Overdraft attempt:", result2.message);
console.log(`Balance after penalty: $${account3.balance}`);
tch(error) {
    console.error("✗ Error:", error.message);
}

console.log("\n");

// ============================================
// 4. TRANSFER TEST
// ============================================
console.log("4. TRANSFER MONEY");
console.log("-----------------");

const [from, to] = banking.transfer(fromAccount, toAccount, 75);
console.log("✓ Transfer successful");
console.log(`From Account Balance: $${from.balance}`);
console.log(`To Account Balance: $${to.balance}`);
console.log("\nFrom Account Transactions:", JSON.stringify(from.transactions, null, 2));
console.log("To Account Transactions:", JSON.stringify(to.transactions, null, 2));
}
catch (error) {
    console.error("✗ Error:", error.message);
}

console.log("\n");

// ============================================
// 5. MONTHLY INTEREST TEST
// ============================================
console.log("5. MONTHLY INTEREST");
console.log("-------------------");
try {
    const savingsAccount = banking.createAccount("Diana", "Miller", 1000);
    savingsAccount.type = "SAVINGS"; // Set as savings account
    console.log(`Balance: $${savingsAccount.balance.toFixed(2)}`);
    console.log("Transactions:", JSON.stringify(savingsAccount.transactions, null, 2));
} catch (error) {
    console.error("✗ Error:", error.message);
}

console.log("\n");

// ============================================
// 6. TRANSACTION FILTERING TEST
// ============================================
console.log("6. RETRIEVE TRANSACTIONS BY DATE RANGE");
console.log("--------------------------------------");
try {
    const account6 = banking.createAccount("Eve", "Davis", 1000);

    // Add multiple transactions
    banking.deposit(account6, 200);
    banking.withdraw(account6, 50);
    console.log("✓ All transactions (sorted by date, newest first):");
    console.log(JSON.stringify(allTransactions, null, 2));

    const depositsOnly = banking.getTransactionsByDateRange(account6, { type: "DEPOSIT" });
    console.log("\n✓ Deposits only:");
    console.log(JSON.stringify(depositsOnly, null, 2));
} catch (error) {
    console.error("✗ Error:", error.message);
}
console.log("\n");

// ============================================
// 7. ACCOUNT FREEZE TEST
// ============================================
console.log("7. MANAGE ACCOUNT STATUS");
console.log("------------------------");
try {
    const account7 = banking.createAccount("Frank", "Garcia", 100);

    // Freeze account
    banking.toggleAccountStatus(account7, "FREEZE", "manager001");
    console.log("✓ Account frozen");
    console.log(`Status: ${account7.status}`);

    // Try to deposit to frozen account (should fail)
    try {}

    // Unfreeze account
    banking.toggleAccountStatus(account7, "UNFREEZE", "manager001");
    console.log("✓ Account unfrozen");
    console.log(`Status: ${account7.status}`);
} catch (error) {
    console.error("✗ Error:", error.message);
}
console.log("\n");

// ============================================
// 8. DAILY WITHDRAWAL LIMIT TEST
// =ole.log("8. DAILY WITHDRAWAL LIMIT");
console.log("--------------------------");
try {
    const account8 = banking.createAccount("Grace", "Rodriguez", 1000);

    // First withdrawal
    banking.withdrawWithDailyLimit(account8, 250);
    console.log(`Balance: $${account8.balance}`);

    // Second withdrawal (still under limit)
    banking.withdrawWithDailyLimit(account8, 200);
    console.log("✓ Second withdrawal successful ($200)");
    console.log(`Balance: $${account8.balance}`);

    // Third withdrawal (exceeds limit)
    try {
        banking.withdrawWithDailyLimit(account8, 100);
    } catch (error) {
        console.error("✗ Error:", error.message);
    }

    console.log("\n");

    // ============================================
    // 9. PASSWORD VALIDATION TEST
    // =ole.log("9. PASSWORD VALIDATION");
    console.log("----------------------");
    const passwords = [
        "BankAccount123!",
        "weak",
        "password123"
    ];

    passwords.forEach(pwd => {
            const result = banking.validatePassword(pwd);
            console.log(`✓ "${pwd}" - Valid password`);
        } else {
            console.log(`✗ "${pwd}" - Invalid password:`);
            console.log(`  Reasons: ${result.reasons.join(", ")}`);
        }
    });

console.log("\n");

// ============================================
// 10. SUSPICIOUS ACTIVITY CHECK
// ============================================
const account10 = banking.createAccount("Henry", "Martinez", 50000);

// Add suspicious transactions
banking.deposit(account10, 15000); // Over $10,000
banking.withdraw(account10, 300);
banking.withdraw(account10, 300);
banking.withdraw(account10, 300); // Rapid sequence

const suspiciousCheck = banking.checkForSuspiciousActivity(account10);

if (suspiciousCheck.suspicious) {
    console.log("⚠ SUSPICIOUS ACTIVITY DETECTED");
    console.log(JSON.stringify(suspiciousCheck, null, 2));
} else {
    console.log("✓ No suspicious activity detected");
}
} catch (error) {
    console.error("✗ Error:", error.message);
}

console.log("\n");
console.log("================================");
console.log("TEST COMPLETED");
console.log("================================");
banking.deposit(account10, 15000);
banking.withdraw(account10, 300);
banking.withdraw(account10, 300);
banking.withdraw(account10, 300);