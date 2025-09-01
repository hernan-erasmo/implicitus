# Implicitus - Betting Arbitrage Detector

A Chrome extension that helps detect betting arbitrage opportunities by analyzing decimal odds across multiple exchanges.

## Features

- **Decimal to Implied Probability Conversion**: Automatically converts decimal odds (e.g., 1.23, 4.63) to implied probabilities
- **Arbitrage Detection**: Analyzes cross-combinations of odds to identify arbitrage opportunities
- **Real-time Calculations**: Updates arbitrage analysis as you input odds
- **Clean, Modern UI**: Easy-to-use interface with visual indicators for arbitrage opportunities

## How It Works

1. **Input Decimal Odds**: Enter decimal odds for two outcomes across two exchanges
2. **Automatic Conversion**: The extension converts odds to implied probabilities using the formula: `1 / decimal odds`
3. **Arbitrage Analysis**: Checks two combinations:
   - Exchange A Outcome A + Exchange B Outcome B
   - Exchange A Outcome B + Exchange B Outcome A
4. **Opportunity Detection**: If the total implied probability is under 100%, an arbitrage opportunity exists

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the project directory
5. The extension icon will appear in your browser toolbar

## Usage

1. Click the Implicitus extension icon in your browser toolbar
2. Enter decimal odds for each outcome in each exchange
3. Watch as the extension calculates implied probabilities in real-time
4. Check the "Arbitrage Analysis" section for opportunities
5. Green indicators show profitable arbitrage opportunities

## Example

If you have:
- Exchange A: Outcome A = 2.10 (47.6%), Outcome B = 1.85 (54.1%)
- Exchange B: Outcome A = 1.95 (51.3%), Outcome B = 2.00 (50.0%)

The extension will show:
- A₁ + B₂: 47.6% + 50.0% = 97.6% (Arbitrage opportunity!)
- A₂ + B₁: 54.1% + 51.3% = 105.4% (No arbitrage)

## Future Features

- Support for more than 2 exchanges
- Optimal bet amount calculator
- Historical arbitrage tracking
- Custom exchange naming
- Export opportunities to CSV

## Development

The extension is built with vanilla HTML, CSS, and JavaScript following Chrome Extension Manifest V3 standards.

### File Structure
```
implicitus/
├── manifest.json       # Extension configuration
├── popup.html         # Main UI
├── popup.css          # Styling
├── popup.js           # Logic and calculations
├── icons/             # Extension icons
└── README.md          # This file
```

## License

This project is open source and available under the MIT License.
