# Investment IRR Calculator

A web-based Internal Rate of Return (IRR) calculator for investment analysis.

## Features

- Add multiple money flows with dates and amounts (positive or negative)
- Automatically calculates date range of all money flows
- Computes annual IRR normalized to 365 days per year
- Clean, responsive user interface
- Real-time calculation updates

## How to Use

1. Open `src/static/irr-calculator.html` in a web browser
2. Enter a date and amount for each money flow:
   - Negative amounts represent investments/outflows (e.g., -10000)
   - Positive amounts represent returns/inflows (e.g., 12000)
3. Click "Add Money Flow" to add each entry
4. The IRR will be calculated automatically once you have at least one positive and one negative flow

## Technical Details

### IRR Calculation Method

The calculator uses the Newton-Raphson method to find the discount rate that makes the Net Present Value (NPV) of all cash flows equal to zero.

**Formula:**
- NPV = Σ (Cash Flow / (1 + r)^t) = 0
- Where r is the daily rate and t is the number of days from the start date
- Annual IRR = (1 + r)^365 - 1

### Example

**Investment Scenario:**
- Jan 1, 2024: -$10,000 (initial investment)
- Jul 1, 2024: $2,000 (return)
- Jan 1, 2025: $9,000 (final return)

**Result:**
- Date Range: 365 days
- Annual IRR: ~10.00%

## Files

- `src/static/irr-calculator.html` - Main HTML page
- `src/static/js/irr-calculator.js` - IRR calculation logic
- `src/static/css/irr-calculator.css` - Styling

## Deployment

If using Cloudflare Workers (as this project is configured):

```bash
npm run deploy
```

Then access the calculator at: `https://your-domain.workers.dev/irr-calculator.html`

## Local Development

Simply open the HTML file in a browser, or serve it using any web server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js http-server
npx http-server src/static
```

Then navigate to `http://localhost:8000/irr-calculator.html`
