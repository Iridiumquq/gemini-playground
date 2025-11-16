/**
 * Investment IRR Calculator
 * Calculates the Internal Rate of Return for a series of cash flows
 */

class IRRCalculator {
    constructor() {
        this.flows = [];
        this.initializeEventListeners();
        this.renderFlows();
    }

    initializeEventListeners() {
        const addButton = document.getElementById('add-flow-button');
        const dateInput = document.getElementById('flow-date');
        const amountInput = document.getElementById('flow-amount');

        addButton.addEventListener('click', () => this.addFlow());

        // Allow Enter key to add flow
        dateInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addFlow();
        });
        amountInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addFlow();
        });
    }

    addFlow() {
        const dateInput = document.getElementById('flow-date');
        const amountInput = document.getElementById('flow-amount');
        const messageDiv = document.getElementById('validation-message');

        const date = dateInput.value;
        const amount = parseFloat(amountInput.value);

        // Validation
        if (!date) {
            this.showMessage('Please enter a date.', 'error');
            return;
        }

        if (isNaN(amount) || amount === 0) {
            this.showMessage('Please enter a non-zero amount.', 'error');
            return;
        }

        // Add flow
        this.flows.push({
            date: new Date(date),
            amount: amount
        });

        // Sort flows by date
        this.flows.sort((a, b) => a.date - b.date);

        // Clear inputs
        dateInput.value = '';
        amountInput.value = '';

        this.showMessage('Money flow added successfully!', 'success');
        this.renderFlows();
        this.calculateAndDisplayResults();
    }

    removeFlow(index) {
        this.flows.splice(index, 1);
        this.renderFlows();
        this.calculateAndDisplayResults();
    }

    renderFlows() {
        const flowsList = document.getElementById('flows-list');

        if (this.flows.length === 0) {
            flowsList.innerHTML = '<p class="info-message">No money flows added yet.</p>';
            return;
        }

        let html = '<table class="flows-table"><thead><tr><th>Date</th><th>Amount</th><th>Action</th></tr></thead><tbody>';

        this.flows.forEach((flow, index) => {
            const formattedDate = flow.date.toISOString().split('T')[0];
            const formattedAmount = flow.amount.toFixed(2);
            const amountClass = flow.amount > 0 ? 'positive' : 'negative';

            html += `
                <tr>
                    <td>${formattedDate}</td>
                    <td class="${amountClass}">$${formattedAmount}</td>
                    <td><button class="remove-button" onclick="calculator.removeFlow(${index})">Remove</button></td>
                </tr>
            `;
        });

        html += '</tbody></table>';
        flowsList.innerHTML = html;
    }

    calculateAndDisplayResults() {
        const resultsContainer = document.getElementById('results-container');

        // Check if we have at least one positive and one negative flow
        const hasPositive = this.flows.some(f => f.amount > 0);
        const hasNegative = this.flows.some(f => f.amount < 0);

        if (!hasPositive || !hasNegative) {
            resultsContainer.innerHTML = '<p class="info-message">Add at least one positive and one negative money flow to calculate IRR.</p>';
            return;
        }

        // Calculate date range
        const startDate = this.flows[0].date;
        const endDate = this.flows[this.flows.length - 1].date;
        const daysDiff = (endDate - startDate) / (1000 * 60 * 60 * 24);

        // Calculate IRR
        const irr = this.calculateIRR();

        if (irr === null) {
            resultsContainer.innerHTML = '<p class="error-message">Unable to calculate IRR. The cash flows may not have a valid solution.</p>';
            return;
        }

        // Display results
        const annualIRR = (irr * 100).toFixed(4);
        const formattedStartDate = startDate.toISOString().split('T')[0];
        const formattedEndDate = endDate.toISOString().split('T')[0];

        resultsContainer.innerHTML = `
            <div class="results-grid">
                <div class="result-item">
                    <span class="result-label">Date Range:</span>
                    <span class="result-value">${formattedStartDate} to ${formattedEndDate}</span>
                </div>
                <div class="result-item">
                    <span class="result-label">Total Days:</span>
                    <span class="result-value">${daysDiff.toFixed(0)} days</span>
                </div>
                <div class="result-item highlight">
                    <span class="result-label">Annual IRR:</span>
                    <span class="result-value">${annualIRR}%</span>
                </div>
            </div>
        `;
    }

    calculateIRR() {
        // Use Newton-Raphson method to find IRR
        const maxIterations = 1000;
        const tolerance = 1e-7;

        // Initial guess for daily rate
        let rate = 0.1;

        for (let i = 0; i < maxIterations; i++) {
            const { npv, derivative } = this.calculateNPVAndDerivative(rate);

            if (Math.abs(npv) < tolerance) {
                // Convert daily rate to annual rate (365 days)
                return Math.pow(1 + rate, 365) - 1;
            }

            if (Math.abs(derivative) < 1e-10) {
                // Derivative too small, try different initial guess
                rate = Math.random() * 0.5 - 0.25;
                continue;
            }

            // Newton-Raphson iteration
            rate = rate - npv / derivative;

            // Keep rate in reasonable bounds
            if (rate < -0.99) rate = -0.99;
            if (rate > 10) rate = 10;
        }

        // Check if final result is valid
        const { npv } = this.calculateNPVAndDerivative(rate);
        if (Math.abs(npv) < 0.01) {
            return Math.pow(1 + rate, 365) - 1;
        }

        return null; // No solution found
    }

    calculateNPVAndDerivative(dailyRate) {
        const startDate = this.flows[0].date;
        let npv = 0;
        let derivative = 0;

        this.flows.forEach(flow => {
            const days = (flow.date - startDate) / (1000 * 60 * 60 * 24);
            const discountFactor = Math.pow(1 + dailyRate, days);

            // NPV calculation
            npv += flow.amount / discountFactor;

            // Derivative of NPV with respect to rate
            derivative -= (flow.amount * days) / (discountFactor * (1 + dailyRate));
        });

        return { npv, derivative };
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('validation-message');
        messageDiv.textContent = message;
        messageDiv.className = `message ${type}-message`;

        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = 'message';
        }, 3000);
    }
}

// Initialize calculator when DOM is loaded
let calculator;
document.addEventListener('DOMContentLoaded', () => {
    calculator = new IRRCalculator();
});
