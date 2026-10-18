export function subtractUsdAmount(formattedBalance: string, amount: string): string {
    const { balance, transferAmount } = parseUsdAmounts(formattedBalance, amount);

    const result = balance - transferAmount;
    if (result < 0) {
        throw new Error('Transfer amount cannot exceed the selected account balance.');
    }

    return `$${result.toFixed(2)}`;
}

export function addUsdAmount(formattedBalance: string, amount: string): string {
    const { balance, transferAmount } = parseUsdAmounts(formattedBalance, amount);

    return `$${(balance + transferAmount).toFixed(2)}`;
}

function parseUsdAmounts(formattedBalance: string, amount: string): { balance: number; transferAmount: number } {
    const balanceMatch = /^\$(\d+(?:\.\d{1,2})?)$/.exec(formattedBalance.trim());
    const amountMatch = /^\d+(?:\.\d{1,2})?$/.exec(amount.trim());

    if (!balanceMatch || !amountMatch) {
        throw new Error(`Cannot calculate a USD balance from "${formattedBalance}" and "${amount}".`);
    }

    return { balance: Number(balanceMatch[1]), transferAmount: Number(amountMatch[0]) };
}
