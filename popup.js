class ArbitrageCalculator {
  constructor() {
    this.exchanges = ['A', 'B'];
    this.outcomes = ['A', 'B'];
    this.editableFields = new Map();
    this.storageKey = 'implicitus_data';
    this.initializeEventListeners();
    this.initializeEditableFields();
    this.loadStoredData();
  }

  async initializeEventListeners() {
    // Add event listeners for all input fields
    this.exchanges.forEach(exchange => {
      this.outcomes.forEach(outcome => {
        const inputId = `exchange${exchange}-outcome${outcome}`;
        const input = document.getElementById(inputId);
        if (input) {
          input.addEventListener('input', (e) => {
            this.handleOddsInput(e, exchange, outcome);
            this.saveData();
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

    // Add reset button
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.resetAllData();
      });
    }
  }

  initializeEditableFields() {
    // Find all editable fields and set up event listeners
    const editableFields = document.querySelectorAll('.editable-field');
    
    editableFields.forEach(field => {
      this.setupEditableField(field);
    });
  }

  setupEditableField(field) {
    const originalText = field.textContent;
    const placeholder = field.dataset.placeholder || originalText;
    
    // Store original text
    this.editableFields.set(field.id, originalText);
    
    // Click to edit
    field.addEventListener('click', () => {
      if (!field.classList.contains('editing')) {
        this.startEditing(field, placeholder);
      }
    });
    
    // Handle keyboard events
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.finishEditing(field);
      } else if (e.key === 'Escape') {
        this.cancelEditing(field);
      }
    });
    
    // Handle blur (lose focus)
    field.addEventListener('blur', () => {
      this.finishEditing(field);
    });
  }

  startEditing(field, placeholder) {
    field.classList.add('editing');
    field.contentEditable = true;
    
    // If showing placeholder, clear it
    if (field.classList.contains('placeholder')) {
      field.textContent = '';
      field.classList.remove('placeholder');
    }
    
    // Select all text
    field.focus();
    const range = document.createRange();
    range.selectNodeContents(field);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  finishEditing(field) {
    field.classList.remove('editing');
    field.contentEditable = false;
    
    const newText = field.textContent.trim();
    const placeholder = field.dataset.placeholder;
    
    // If empty, show placeholder
    if (!newText) {
      field.textContent = placeholder;
      field.classList.add('placeholder');
    } else {
      field.classList.remove('placeholder');
      this.editableFields.set(field.id, newText);
    }
    
    // Update references in arbitrage analysis
    this.updateNameReferences();
    
    // Save data to storage
    this.saveData();
  }

  cancelEditing(field) {
    field.classList.remove('editing');
    field.contentEditable = false;
    
    // Restore original text
    const originalText = this.editableFields.get(field.id) || field.dataset.placeholder;
    field.textContent = originalText;
    
    if (originalText === field.dataset.placeholder) {
      field.classList.add('placeholder');
    } else {
      field.classList.remove('placeholder');
    }
  }

  updateNameReferences() {
    // Update exchange name references in arbitrage analysis
    const exchangeAName = this.getFieldText('exchange-name-A') || 'Exchange A';
    const exchangeBName = this.getFieldText('exchange-name-B') || 'Exchange B';
    const outcomeAName = this.getFieldText('outcome-label-A') || 'Outcome A';
    const outcomeBName = this.getFieldText('outcome-label-B') || 'Outcome B';
    
    // Update all references
    document.getElementById('exchange-A-name-ref').textContent = exchangeAName;
    document.getElementById('exchange-B-name-ref').textContent = exchangeBName;
    document.getElementById('exchange-A-name-ref-2').textContent = exchangeAName;
    document.getElementById('exchange-B-name-ref-2').textContent = exchangeBName;
    
    document.getElementById('outcome-A-name-ref').textContent = outcomeAName;
    document.getElementById('outcome-B-name-ref').textContent = outcomeBName;
    document.getElementById('outcome-A-name-ref-2').textContent = outcomeAName;
    document.getElementById('outcome-B-name-ref-2').textContent = outcomeBName;
    
    // Update outcome labels in both exchanges
    const outcomeLabelsA = document.querySelectorAll('#outcome-label-A-2');
    const outcomeLabelsB = document.querySelectorAll('#outcome-label-B-2');
    
    outcomeLabelsA.forEach(label => {
      if (!label.classList.contains('editing')) {
        label.textContent = outcomeAName + ':';
      }
    });
    
    outcomeLabelsB.forEach(label => {
      if (!label.classList.contains('editing')) {
        label.textContent = outcomeBName + ':';
      }
    });
  }

  getFieldText(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return null;
    
    if (field.classList.contains('placeholder')) {
      return field.dataset.placeholder;
    }
    
    return field.textContent.replace(':', '').trim();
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

  // Save data to Chrome storage
  async saveData() {
    try {
      const data = {
        editableFields: Object.fromEntries(this.editableFields),
        oddsValues: {},
        timestamp: Date.now()
      };

      // Save odds values
      this.exchanges.forEach(exchange => {
        this.outcomes.forEach(outcome => {
          const inputId = `exchange${exchange}-outcome${outcome}`;
          const input = document.getElementById(inputId);
          if (input && input.value) {
            data.oddsValues[inputId] = input.value;
          }
        });
      });

      await chrome.storage.local.set({ [this.storageKey]: data });
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  // Load data from Chrome storage
  async loadStoredData() {
    try {
      const result = await chrome.storage.local.get([this.storageKey]);
      const data = result[this.storageKey];

      if (data) {
        // Restore editable fields
        if (data.editableFields) {
          Object.entries(data.editableFields).forEach(([fieldId, value]) => {
            const field = document.getElementById(fieldId);
            if (field && value !== field.dataset.placeholder) {
              field.textContent = value;
              field.classList.remove('placeholder');
              this.editableFields.set(fieldId, value);
            }
          });
        }

        // Restore odds values
        if (data.oddsValues) {
          Object.entries(data.oddsValues).forEach(([inputId, value]) => {
            const input = document.getElementById(inputId);
            if (input) {
              input.value = value;
              // Trigger input event to update probabilities
              input.dispatchEvent(new Event('input'));
            }
          });
        }

        // Update references after loading
        this.updateNameReferences();
      }

      // Always update arbitrage analysis after loading
      this.updateArbitrageAnalysis();
    } catch (error) {
      console.error('Error loading data:', error);
      this.updateArbitrageAnalysis();
    }
  }

  // Reset all data
  async resetAllData() {
    try {
      // Show confirmation dialog
      const confirmed = confirm('Are you sure you want to reset all data? This will clear all exchange names, event name, and odds values.');
      
      if (!confirmed) return;

      // Clear storage
      await chrome.storage.local.remove([this.storageKey]);

      // Reset editable fields to placeholders
      this.editableFields.clear();
      const editableFields = document.querySelectorAll('.editable-field');
      editableFields.forEach(field => {
        field.textContent = field.dataset.placeholder;
        field.classList.add('placeholder');
      });

      // Clear all odds inputs
      this.exchanges.forEach(exchange => {
        this.outcomes.forEach(outcome => {
          const inputId = `exchange${exchange}-outcome${outcome}`;
          const input = document.getElementById(inputId);
          if (input) {
            input.value = '';
          }
          
          // Clear probability displays
          const probSpanId = `exchange${exchange}-outcome${outcome}-prob`;
          const probSpan = document.getElementById(probSpanId);
          if (probSpan) {
            probSpan.textContent = '';
          }
        });
      });

      // Update references and analysis
      this.updateNameReferences();
      this.updateArbitrageAnalysis();

      // Show success message
      this.showTemporaryMessage('All data has been reset!');
    } catch (error) {
      console.error('Error resetting data:', error);
    }
  }

  // Show temporary message
  showTemporaryMessage(message) {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #28a745;
      color: white;
      padding: 10px 20px;
      border-radius: 6px;
      font-weight: 600;
      z-index: 1000;
      animation: fadeInOut 2s ease;
    `;

    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        20%, 80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
      }
    `;
    document.head.appendChild(style);

    // Add to page and remove after animation
    document.body.appendChild(messageDiv);
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.parentNode.removeChild(messageDiv);
      }
      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    }, 2000);
  }
}

// Initialize the calculator when the popup loads
document.addEventListener('DOMContentLoaded', async () => {
  const calculator = new ArbitrageCalculator();
  
  // Set up initial placeholder states for fields that don't have stored data
  setTimeout(() => {
    const editableFields = document.querySelectorAll('.editable-field');
    editableFields.forEach(field => {
      const text = field.textContent.trim();
      const placeholder = field.dataset.placeholder;
      
      if (text === placeholder) {
        field.classList.add('placeholder');
      }
    });
  }, 100);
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
