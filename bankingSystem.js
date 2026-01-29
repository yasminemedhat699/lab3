function createAccount(firstName, lastName, initialDeposit) {
    if (!firstName || !lastName || initialDeposit === undefined) {
        throw new Error("Missing required fields: firstName, lastName, initialDeposit");
    }

    if (initialDeposit < 50) {
        throw new Error("Initial deposit must be at least $50");
    }

    const accountNumber = String(Math.floor(Math.random() * 9000000000) + 1000000000);

    return {
        accountNumber,
        firstName,
        lastName,
        balance: initialDeposit,
        type: "CHECKING",
        status: "ACTIVE",
        transactions: [],
        createdAt: new Date().toISOString(),
        statusHistory: []
    };
}

function deposit(account, amount) {
    if (amount <= 0) {
        throw new Error("Deposit amount must be positive");
    }

    if (account.status !== "ACTIVE") {
        throw new Error(`Cannot deposit to ${account.status} account`);
    }

    account.balance += amount;
    const transaction = {
        type: "DEPOSIT",
        amount,
        date: new Date().toISOString(),
        newBalance: account.balance
    };

    account.transactions.push(transaction);

    return account;
}

function withdraw(account, amount) {
    if (amount <= 0) {
        throw new Error("Withdrawal amount must be positive");
    }

    if (account.status !== "ACTIVE") {
        throw new Error(`Cannot withdraw from ${account.status} account`);
    }

    if (amount > account.balance) {
        const penalty = 5;
        account.balance -= penalty;

        const transaction = {
            type: "OVERDRAFT_ATTEMPT",
            requestedAmount: amount,
            penalty,
            date: new Date().toISOString(),
            newBalance: account.balance
        };

        account.transactions.push(transaction);

        return {
            success: false,
            message: `Insufficient funds. Overdraft penalty of $${penalty} applied.`,
            account
        };
    }

    account.balance -= amount;

    const transaction = {
        type: "WITHDRAWAL",
        amount,
        date: new Date().toISOString(),
        newBalance: account.balance
    };

    account.transactions.push(transaction);

    return {
        success: true,
        message: "Withdrawal successful",
        account
    };
}

function transfer(fromAccount, toAccount, amount) {
    if (!fromAccount || !toAccount) {
        throw new Error("Both accounts must exist");
    }

    if (amount <= 0) {
        throw new Error("Transfer amount must be positive");
    }

    if (fromAccount.status !== "ACTIVE" || toAccount.status !== "ACTIVE") {
        throw new Error("Both accounts must be active to transfer");
    }

    if (amount > fromAccount.balance) {
        throw new Error("Insufficient funds for transfer");
    }

    fromAccount.balance -= amount;
    toAccount.balance += amount;

    const timestamp = new Date().toISOString();
    fromAccount.transactions.push({
        type: "TRANSFER_OUT",
        to: toAccount.accountNumber,
        toName: `${toAccount.firstName} ${toAccount.lastName}`,
        amount,
        date: timestamp,
        newBalance: fromAccount.balance
    });

    toAccount.transactions.push({
        type: "TRANSFER_IN",
        from: fromAccount.accountNumber,
        fromName: `${fromAccount.firstName} ${fromAccount.lastName}`,
        amount,
        date: timestamp,
        newBalance: toAccount.balance
    });

    return [fromAccount, toAccount];
}

// ============================================
function applyMonthlyInterest(account) {
    if (account.balance <= 500 || account.type !== "SAVINGS") {
        return account;
    }

    const interestAmount = account.balance * monthlyRate;

    account.balance += interestAmount;

    account.transactions.push({
        type: "INTEREST",
        amount: Math.round(interestAmount * 100) / 100,
        rate: "2% annual",
        date: new Date().toISOString(),
        newBalance: account.balance
    });

    return account;
}

// ============================================
// 6. RETRIEVE TRANSACTIONS BY DATE RANGE
// ============================================
function getTransactionsByDateRange(account, filters = {}) {
    const { startDate, endDate, type } = filters;

    function getTransactionsByDateRange(account, filters = {}) {
        const { startDate, endDate, type } = filters;

        let filtered = account.transactions;

        if (startDate || endDate) {
            const start = startDate ? new Date(startDate) : new Date(0);
            const end = endDate ? new Date(endDate) : new Date();

            filtered = filtered.filter(t => {
                const txDate = new Date(t.date);
                return txDate >= start && txDate <= end;
            });
        }

        if (type) {
            filtered = filtered.filter(t => t.type === type);
        }

        // ============================================
        // 7. MANAGE ACCOUNT FREEZE/UNFREEZE
        // ============================================
        function toggleAccountStatus(account, action, managerId) {
            // Validate manager approval
            if (!managerId) {
                function toggleAccountStatus(account, action, managerId) {
                    if (!managerId) {
                        throw new Error("Manager approval required for status changes");
                    }

                    const validActions = ["FREEZE", "UNFREEZE", "SUSPEND", "ACTIVATE"];

                    if (!validActions.includes(action)) {
                        throw new Error(`Invalid action. Allowed: ${validActions.join(", ")}`);
                    }

                    if (account.status === "FROZEN" && action !== "UNFREEZE") {
                        throw new Error("Cannot perform actions on frozen account except unfreeze");
                    }

                    const newStatus = action === "FREEZE" ? "FROZEN" :
                        action === "UNFREEZE" ? "ACTIVE" :
                        action === "SUSPEND" ? "SUSPENDED" :
                        "ACTIVE";

                    account.status = newStatus;

                    previousStatus: account.status,
                        newStatus,
                        by: managerId,
                        date: new Date().toISOString()
                });

            return account;
        }

        function withdrawWithDailyLimit(account, amount) {
            if (amount <= 0) {
                throw new Error("Withdrawal amount must be positive");
            }

            if (account.status !== "ACTIVE") {
                throw new Error(`Cannot withdraw from ${account.status} account`);
            }

            const today = new Date().toDateString();
            const todayWithdrawals = account.transactions
                .filter(t => {
                    const txDate = new Date(t.date).toDateString();
                    return txDate === today &&
                        (t.type === "WITHDRAWAL" || t.type === "OVERDRAFT_ATTEMPT");
                })
                .reduce((sum, t) => sum + (t.amount || t.requestedAmount || 0), 0);

            const DAILY_LIMIT = 500;

            if (todayWithdrawals + amount > DAILY_LIMIT) {
                throw new Error(
                    `Daily withdrawal limit exceeded ($${DAILY_LIMIT} max). ` +
                    `Already withdrawn: $${todayWithdrawals}, Requested: $${amount}`
                );
            }

            if (amount > account.balance) {
                throw new Error("Insufficient funds for withdrawal");
            }

            account.balance -= amount;

            account.transactions.push({
                type: "WITHDRAWAL",
                amount,
                date: new Date().toISOString(),
                newBalance: account.balance,
                dailyWithdrawnToday: todayWithdrawals + amount
            });

            return account;
        }

        function validatePassword(password) {
            const reasons = [];

            const commonPasswords = [
                "password123", "123456789", "qwerty123", "admin123",
                "letmein123", "welcome123", "monkey123", "dragon123"
            ];

            if (commonPasswords.includes(password.toLowerCase())) {
                reasons.push("Password is too common");
            }

            if (password.length < 12) {
                reasons.push("Password must be at least 12 characters");
            }

            if (!/[A-Z]/.test(password)) {
                reasons.push("Password must contain uppercase letter");
            }

            if (!/[a-z]/.test(password)) {
                reasons.push("Password must contain lowercase letter");
            }

            if (!/[0-9]/.test(password)) {
                reasons.push("Password must contain a number");
            }

            if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
                reasons.push("Password must contain a special character");
            }

            if (reasons.length === 0) {
                return { valid: true };
            }

            return {
                valid: false,
                reasons
            };
        }

        function checkForSuspiciousActivity(account) {
            const alerts = [];
            const LARGE_TRANSACTION_THRESHOLD = 10000;
            const RAPID_TRANSACTION_WINDOW = 5 * 60 * 1000;
            const RAPID_TRANSACTION_COUNT = 3;

            if (!account.transactions || account.transactions.length === 0) {
                return { suspicious: false, alerts: [] };
            }

            const largeTransactions = account.transactions.filter(t => {
                const amount = t.amount || t.requestedAmount || 0;
                return amount > LARGE_TRANSACTION_THRESHOLD &&
                    (t.type === "WITHDRAWAL" || t.type === "TRANSFER_OUT");
            });

            if (largeTransactions.length > 0) {
                largeTransactions.forEach(t => {
                    alerts.push({
                        type: "LARGE_TRANSACTION",
                        severity: "HIGH",
                        message: `Large transaction detected: $${t.amount || t.requestedAmount}`,
                        transaction: t
                    });
                });
            }

            const withdrawalTransactions = account.transactions
                .filter(t => t.type === "WITHDRAWAL" || t.type === "TRANSFER_OUT")
                .sort((a, b) => new Date(a.date) - new Date(b.date));

            for (let i = 0; i < withdrawalTransactions.length - RAPID_TRANSACTION_COUNT + 1; i++) {
                const timeWindow = withdrawalTransactions.slice(i, i + RAPID_TRANSACTION_COUNT);
                const firstTime = new Date(timeWindow[0].date);
                const lastTime = new Date(timeWindow[RAPID_TRANSACTION_COUNT - 1].date);

                if (lastTime - firstTime <= RAPID_TRANSACTION_WINDOW) {
                    alerts.push({
                        type: "RAPID_TRANSACTIONS",
                        severity: "MEDIUM",
                        message: `${RAPID_TRANSACTION_COUNT} transactions within 5 minutes detected`,
                        transactions: timeWindow,
                        timespan: lastTime - firstTime
                    });
                    break;
                }
            }

            return {
                suspicious: alerts.length > 0,
                alerts,
                accountNumber: account.accountNumber,
                timestamp: new Date().toISOString()
            };
        }

        module.exports = {
            createAccount,
            deposit,
            withdraw,
            transfer,
            applyMonthlyInterest,
            getTransactionsByDateRange,
            toggleAccountStatus,
            withdrawWithDailyLimit,
            validatePassword,
            checkForSuspiciousActivity
        };