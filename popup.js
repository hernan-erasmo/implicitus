class ArbitrageCalculator {
  constructor() {
    this.exchanges = ['A', 'B'];
    this.outcomes = ['A', 'B'];
    this.initializeEventListeners();
    this.updateArbitrageAnalysis();
  }

  initializeEventListeners() {
    // Add event listeners for all input fields
    this.exchanges.forEach(exchange => {
      this.outcomes.forEach(outcome => {
        const inputId = `exchange${exchange}-outcome${outcome}`;
        const input = document.getElementById(inputId);
        if (input) {
          input.addEventListener('input', (e) => {
            this.handleOddsInput(e, exchange, outcome);
          });
        }
      });
    });

    // Add exchange button
    const addExchangeBtn = document.getElementById('add-exchange-btn');
    if (addExchangeBtn) {
      addExchangeBtn.addEventListener('click', () => {
        this.addExchange();
      });
    }
  }

  handleOddsInput(event, exchange, outcome) {
    const value = parseFloat(event.target.value);
    const probSpanId = `exchange${exchange}-outcome${outcome}-prob`;
    const probSpan = document.getElementById(probSpanId);
    
    if (probSpan) {
      if (!isNaN(value) && value >= 1.01) {
        const impliedProb = this.calculateImpliedProbability(value);
        probSpan.textContent = `${impliedProb.toFixed(1)}%`;
        probSpan.style.color = '#28a745';
      } else {
        probSpan.textContent = '';
      }
    }

    this.updateArbitrageAnalysis();
  }

  calculateImpliedProbability(decimalOdds) {
    // Implied probability = 1 / decimal odds * 100
    return (1 / decimalOdds) * 100;
  }

  getOddsValue(exchange, outcome) {
    const inputId = `exchange${exchange}-outcome${outcome}`;
    const input = document.getElementById(inputId);
    const value = parseFloat(input?.value || '');
    return !isNaN(value) && value >= 1.01 ? value : null;
  }

  updateArbitrageAnalysis() {
    // Combination 1: Exchange A Outcome A + Exchange B Outcome B
    const combo1 = this.analyzeArbitrageCombination('A', 'A', 'B', 'B');
    this.updateCombinationDisplay('combo1', combo1);

    // Combination 2: Exchange A Outcome B + Exchange B Outcome A  
    const combo2 = this.analyzeArbitrageCombination('A', 'B', 'B', 'A');
    this.updateCombinationDisplay('combo2', combo2);
  }

  analyzeArbitrageCombination(exchange1, outcome1, exchange2, outcome2) {
    const odds1 = this.getOddsValue(exchange1, outcome1);
    const odds2 = this.getOddsValue(exchange2, outcome2);

    if (!odds1 || !odds2) {
      return {
        totalProbability: null,
        isArbitrage: false,
        isComplete: false
      };
    }

    const prob1 = this.calculateImpliedProbability(odds1);
    const prob2 = this.calculateImpliedProbability(odds2);
    const totalProbability = prob1 + prob2;

    return {
      totalProbability: totalProbability,
      isArbitrage: totalProbability < 100,
      isComplete: true,
      profit: totalProbability < 100 ? ((100 - totalProbability) / totalProbability * 100).toFixed(2) : 0
    };
  }

  updateCombinationDisplay(comboId, analysis) {
    const totalElement = document.getElementById(`${comboId}-total`);
    const statusElement = document.getElementById(`${comboId}-status`);

    if (!totalElement || !statusElement) return;

    if (!analysis.isComplete) {
      totalElement.textContent = '-- %';
      statusElement.textContent = 'Incomplete';
      statusElement.className = 'arbitrage-status incomplete';
      return;
    }

    totalElement.textContent = `${analysis.totalProbability.toFixed(1)}%`;

    if (analysis.isArbitrage) {
      statusElement.textContent = `Arbitrage! ${analysis.profit}% profit`;
      statusElement.className = 'arbitrage-status arbitrage';
    } else {
      statusElement.textContent = 'No Arbitrage';
      statusElement.className = 'arbitrage-status no-arbitrage';
    }
  }

  addExchange() {
    // This is a placeholder for future functionality
    // We'll implement dynamic exchange addition in future iterations
    alert('Adding more exchanges will be available in the next version!');
  }

  // Utility method to calculate optimal bet amounts for arbitrage opportunities
  calculateOptimalBets(totalStake, odds1, odds2) {
    const prob1 = 1 / odds1;
    const prob2 = 1 / odds2;
    const totalProb = prob1 + prob2;
    
    if (totalProb >= 1) {
      return null; // No arbitrage opportunity
    }

    const bet1 = (totalStake * prob1) / totalProb;
    const bet2 = (totalStake * prob2) / totalProb;

    return {
      bet1: bet1.toFixed(2),
      bet2: bet2.toFixed(2),
      payout1: (bet1 * odds1).toFixed(2),
      payout2: (bet2 * odds2).toFixed(2),
      profit: (Math.min(bet1 * odds1, bet2 * odds2) - totalStake).toFixed(2)
    };
  }
}

// Initialize the calculator when the popup loads
document.addEventListener('DOMContentLoaded', () => {
  new ArbitrageCalculator();
});

// Add some example data for testing (remove in production)
window.addEventListener('load', () => {
  setTimeout(() => {
    // Example: Set some test values
    const exampleData = {
      'exchangeA-outcomeA': '2.10',
      'exchangeA-outcomeB': '1.85',
      'exchangeB-outcomeA': '1.95',
      'exchangeB-outcomeB': '2.00'
    };

    // Uncomment the lines below to load example data automatically
    // Object.entries(exampleData).forEach(([id, value]) => {
    //   const input = document.getElementById(id);
    //   if (input) {
    //     input.value = value;
    //     input.dispatchEvent(new Event('input'));
    //   }
    // });
  }, 500);
});
