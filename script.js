import ExchangeService from './exchangeService.js';
import ExchangeModal from './exchangeModal.js';

class TradingBot {
    constructor() {
        this.isRunning = false;
        this.currentStrategy = 'scalping';
        this.exchangeService = new ExchangeService();
        this.exchangeModal = new ExchangeModal();
        
        this.portfolio = {
            balance: 1000,
            dailyPnL: 0,
            trades: [],
            winRate: 0
        };
        
        this.mockData = {
            price: 45000,
            rsi: 50,
            macd: 0,
            bb: { upper: 46000, lower: 44000 }
        };
        
        this.initializeElements();
        this.bindEvents();
        this.initializeExchange();
        this.updateDisplay();
        this.simulateMarketData();
    }

    initializeElements() {
        this.elements = {
            startBot: document.getElementById('startBot'),
            stopBot: document.getElementById('stopBot'),
            statusDot: document.getElementById('statusDot'),
            statusText: document.getElementById('statusText'),
            exchangeConfigBtn: document.getElementById('exchangeConfigBtn'),
            strategy: document.getElementById('strategy'),
            investment: document.getElementById('investment'),
            stopLoss: document.getElementById('stopLoss'),
            takeProfit: document.getElementById('takeProfit'),
            displayCurrency: document.getElementById('displayCurrency'),
            totalBalance: document.getElementById('totalBalance'),
            dailyPnL: document.getElementById('dailyPnL'),
            tradesCount: document.getElementById('tradesCount'),
            winRate: document.getElementById('winRate'),
            tradesList: document.getElementById('tradesList')
        };
    }

    bindEvents() {
        this.elements.startBot.addEventListener('click', () => this.startBot());
        this.elements.stopBot.addEventListener('click', () => this.stopBot());
        this.elements.strategy.addEventListener('change', (e) => {
            this.currentStrategy = e.target.value;
            this.showNotification(`Estratégia alterada para: ${this.getStrategyName(e.target.value)}`, 'info');
        });
        
        // Evento para mudança de moeda de exibição
        this.elements.displayCurrency.addEventListener('change', (e) => {
            this.changeDisplayCurrency(e.target.value);
        });
        
        // Botão de configuração da exchange
        if (this.elements.exchangeConfigBtn) {
            this.elements.exchangeConfigBtn.addEventListener('click', () => {
                this.exchangeModal.open(this.exchangeService);
            });
        }
    }

    initializeExchange() {
        // Tentar carregar credenciais salvas
        if (this.exchangeService.loadCredentials()) {
            this.exchangeService.connect().then(() => {
                this.updateExchangeStatus();
            }).catch(error => {
                console.error('Erro ao conectar com credenciais salvas:', error);
                this.showNotification('Erro ao conectar com credenciais salvas. Use o modo demo.', 'error');
            });
        } else {
            // Ativar modo demo por padrão
            this.exchangeService.enableDemoMode();
            this.updateExchangeStatus();
        }

        // Configurar callbacks para atualizações
        this.exchangeService.onPriceUpdate((symbol, data) => {
            this.updatePriceData(symbol, data);
        });

        this.exchangeService.onOrderUpdate((order) => {
            this.handleOrderUpdate(order);
        });

        this.exchangeService.onAccountUpdate((accountInfo) => {
            this.updateAccountInfo(accountInfo);
        });
    }

    startBot() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.elements.startBot.disabled = true;
        this.elements.stopBot.disabled = false;
        this.elements.statusDot.classList.add('connected');
        this.elements.statusText.textContent = 'Conectado - Bot Ativo';
        
        this.showNotification('Bot de trading iniciado com sucesso!', 'success');
        
        // Simulate trading activity
        this.tradingInterval = setInterval(() => {
            this.checkTradingSignals();
        }, 5000); // Check every 5 seconds for demo
    }

    stopBot() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        this.elements.startBot.disabled = false;
        this.elements.stopBot.disabled = true;
        this.elements.statusDot.classList.remove('connected');
        this.elements.statusText.textContent = 'Desconectado';
        
        if (this.tradingInterval) {
            clearInterval(this.tradingInterval);
        }
        
        this.showNotification('Bot de trading parado', 'info');
    }

    updateExchangeStatus() {
        const isConnected = this.exchangeService.isConnected;
        const isDemo = this.exchangeService.isDemoMode;
        
        if (isConnected) {
            this.elements.statusDot.classList.add('connected');
            if (isDemo) {
                this.elements.statusText.textContent = 'Demo - Conectado';
            } else {
                this.elements.statusText.textContent = 'Real - Conectado';
            }
        } else {
            this.elements.statusDot.classList.remove('connected');
            this.elements.statusText.textContent = 'Desconectado';
        }
    }

    updatePriceData(symbol, data) {
        // Atualizar dados de preço em tempo real
        if (symbol === 'BTCUSDT') {
            this.mockData.price = data.price;
        }
        
        // Atualizar indicadores técnicos se necessário
        this.updateTechnicalIndicators();
    }

    handleOrderUpdate(order) {
        // Processar atualizações de ordens
        if (order.status === 'FILLED') {
            this.showNotification(`Ordem executada: ${order.symbol} ${order.side}`, 'success');
        } else if (order.status === 'CANCELED') {
            this.showNotification(`Ordem cancelada: ${order.symbol}`, 'info');
        }
    }

    updateAccountInfo(accountInfo) {
        // Atualizar informações da conta
        if (accountInfo && accountInfo.balances) {
            const usdtBalance = accountInfo.balances.find(b => b.asset === 'USDT');
            if (usdtBalance) {
                this.portfolio.balance = parseFloat(usdtBalance.free);
                this.updateDisplay();
            }
        }
    }

    updateTechnicalIndicators() {
        // Atualizar indicadores técnicos baseados no preço atual
        const price = this.mockData.price;
        
        // Simular RSI
        this.mockData.rsi = Math.max(0, Math.min(100, this.mockData.rsi + (Math.random() - 0.5) * 5));
        
        // Simular MACD
        this.mockData.macd = (Math.random() - 0.5) * 20;
        
        // Simular Bollinger Bands
        this.mockData.bb.upper = price + 1000;
        this.mockData.bb.lower = price - 1000;
    }

    checkTradingSignals() {
        const signal = this.analyzeMarket();
        
        if (signal.action !== 'hold') {
            this.executeTrade(signal);
        }
    }

    analyzeMarket() {
        // Simulate market analysis based on strategy
        const strategies = {
            scalping: this.scalpingStrategy,
            swing: this.swingStrategy,
            grid: this.gridStrategy
        };
        
        return strategies[this.currentStrategy].call(this);
    }

    scalpingStrategy() {
        const { rsi, bb } = this.mockData;
        const price = this.mockData.price;
        
        // RSI + Bollinger Bands strategy
        if (rsi < 30 && price <= bb.lower) {
            return { action: 'buy', confidence: 0.8, reason: 'RSI oversold + price at lower BB' };
        } else if (rsi > 70 && price >= bb.upper) {
            return { action: 'sell', confidence: 0.8, reason: 'RSI overbought + price at upper BB' };
        }
        
        return { action: 'hold', confidence: 0, reason: 'No clear signal' };
    }

    swingStrategy() {
        const { macd } = this.mockData;
        
        // Simple MACD strategy
        if (macd > 0 && Math.random() > 0.7) {
            return { action: 'buy', confidence: 0.6, reason: 'MACD bullish crossover' };
        } else if (macd < 0 && Math.random() > 0.7) {
            return { action: 'sell', confidence: 0.6, reason: 'MACD bearish crossover' };
        }
        
        return { action: 'hold', confidence: 0, reason: 'No MACD signal' };
    }

    gridStrategy() {
        // Simple grid strategy simulation
        const random = Math.random();
        
        if (random > 0.8) {
            return { 
                action: Math.random() > 0.5 ? 'buy' : 'sell', 
                confidence: 0.5, 
                reason: 'Grid level reached' 
            };
        }
        
        return { action: 'hold', confidence: 0, reason: 'Grid levels not met' };
    }

    async executeTrade(signal) {
        const investment = parseFloat(this.elements.investment.value);
        const stopLoss = parseFloat(this.elements.stopLoss.value);
        const takeProfit = parseFloat(this.elements.takeProfit.value);
        
        try {
            // Preparar dados da ordem
            const orderData = {
                symbol: 'BTCUSDT',
                side: signal.action === 'buy' ? 'BUY' : 'SELL',
                type: 'MARKET',
                quantity: (investment / this.mockData.price).toFixed(6),
                timeInForce: 'GTC'
            };

            // Executar ordem através do ExchangeService
            const order = await this.exchangeService.placeOrder(orderData);
            
            // Criar registro do trade
            const trade = {
                id: order.orderId || Date.now(),
                symbol: order.symbol,
                action: signal.action,
                price: this.mockData.price,
                amount: investment,
                timestamp: new Date(),
                stopLoss: signal.action === 'buy' ? 
                    this.mockData.price * (1 - stopLoss / 100) : 
                    this.mockData.price * (1 + stopLoss / 100),
                takeProfit: signal.action === 'buy' ? 
                    this.mockData.price * (1 + takeProfit / 100) : 
                    this.mockData.price * (1 - takeProfit / 100),
                result: null,
                pnl: 0,
                orderId: order.orderId
            };

            // Adicionar à lista de trades
            this.portfolio.trades.unshift(trade);
            
            // Manter apenas os últimos 10 trades
            if (this.portfolio.trades.length > 10) {
                this.portfolio.trades = this.portfolio.trades.slice(0, 10);
            }

            this.showNotification(
                `${signal.action.toUpperCase()} executado: $${investment} em BTCUSDT`, 
                'success'
            );

            // Simular resolução do trade (para modo demo)
            if (this.exchangeService.isDemoMode) {
                setTimeout(() => {
                    this.resolveTrade(trade);
                }, Math.random() * 10000 + 5000); // 5-15 seconds
            }

        } catch (error) {
            this.showNotification(`Erro ao executar trade: ${error.message}`, 'error');
        }
    }

    resolveTrade(trade) {
        // Simulate trade outcome
        const success = Math.random() > 0.4; // 60% success rate
        const priceChange = (Math.random() - 0.5) * 0.1; // ±5% price change
        
        if (success) {
            trade.result = 'profit';
            trade.pnl = trade.amount * (parseFloat(this.elements.takeProfit.value) / 100);
        } else {
            trade.result = 'loss';
            trade.pnl = -trade.amount * (parseFloat(this.elements.stopLoss.value) / 100);
        }
        
        this.portfolio.balance += trade.pnl;
        this.portfolio.dailyPnL += trade.pnl;
        this.portfolio.trades.unshift(trade);
        
        // Keep only last 10 trades for display
        if (this.portfolio.trades.length > 10) {
            this.portfolio.trades = this.portfolio.trades.slice(0, 10);
        }
        
        this.updateWinRate();
        this.updateDisplay();
        this.addTradeToList(trade);
        
        const message = trade.result === 'profit' ? 
            `Trade fechado com lucro: +$${trade.pnl.toFixed(2)}` :
            `Trade fechado com prejuízo: $${trade.pnl.toFixed(2)}`;
            
        this.showNotification(message, trade.result === 'profit' ? 'success' : 'error');
    }

    updateWinRate() {
        if (this.portfolio.trades.length === 0) {
            this.portfolio.winRate = 0;
            return;
        }
        
        const wins = this.portfolio.trades.filter(t => t.result === 'profit').length;
        this.portfolio.winRate = (wins / this.portfolio.trades.length) * 100;
    }

    updateDisplay() {
        this.elements.totalBalance.textContent = `$${this.portfolio.balance.toFixed(2)}`;
        
        const pnlElement = this.elements.dailyPnL;
        const pnl = this.portfolio.dailyPnL;
        pnlElement.textContent = `${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)}`;
        pnlElement.className = `stat-value pnl ${pnl >= 0 ? 'positive' : 'negative'}`;
        
        this.elements.tradesCount.textContent = this.portfolio.trades.length.toString();
        this.elements.winRate.textContent = `${this.portfolio.winRate.toFixed(1)}%`;
    }

    addTradeToList(trade) {
        if (this.elements.tradesList.querySelector('.no-trades')) {
            this.elements.tradesList.innerHTML = '';
        }
        
        const tradeElement = document.createElement('div');
        tradeElement.className = 'trade-item';
        tradeElement.innerHTML = `
            <div class="trade-info">
                <div class="trade-symbol">${trade.symbol} ${trade.action.toUpperCase()}</div>
                <div class="trade-time">${trade.timestamp.toLocaleTimeString('pt-BR')}</div>
            </div>
            <div class="trade-result ${trade.result}">
                ${trade.pnl >= 0 ? '+' : ''}$${trade.pnl.toFixed(2)}
            </div>
        `;
        
        this.elements.tradesList.prepend(tradeElement);
        
        // Remove excess trades from display
        const trades = this.elements.tradesList.querySelectorAll('.trade-item');
        if (trades.length > 10) {
            trades[trades.length - 1].remove();
        }
    }

    simulateMarketData() {
        // Simulate real-time market data updates
        setInterval(() => {
            this.mockData.price += (Math.random() - 0.5) * 100;
            this.mockData.rsi = Math.max(0, Math.min(100, this.mockData.rsi + (Math.random() - 0.5) * 10));
            this.mockData.macd = (Math.random() - 0.5) * 50;
            this.mockData.bb.upper = this.mockData.price + 1000;
            this.mockData.bb.lower = this.mockData.price - 1000;
        }, 2000);
    }

    getStrategyName(strategy) {
        const names = {
            scalping: 'Scalping (RSI + Bollinger)',
            swing: 'Swing Trading (MACD)',
            grid: 'Grid Trading'
        };
        return names[strategy] || strategy;
    }

    /**
     * Altera a moeda de exibição do sistema
     */
    async changeDisplayCurrency(currencyCode) {
        try {
            // Se o sistema de relatórios estiver disponível, atualiza a moeda
            if (window.reportingSystem) {
                window.reportingSystem.setDisplayCurrency(currencyCode);
                console.log(`Moeda de exibição alterada para: ${currencyCode}`);
            }
            
            // Atualiza a interface para refletir a mudança
            this.updateDisplayWithCurrency(currencyCode);
            
            // Mostra notificação de sucesso
            this.showNotification(`Moeda de exibição alterada para: ${this.getCurrencyName(currencyCode)}`, 'success');
            
        } catch (error) {
            console.error('Erro ao alterar moeda de exibição:', error);
            this.showNotification(`Erro ao alterar moeda: ${error.message}`, 'error');
        }
    }

    /**
     * Atualiza a exibição com a nova moeda
     */
    updateDisplayWithCurrency(currencyCode) {
        const currencyInfo = this.getCurrencyInfo(currencyCode);
        
        // Atualiza o seletor de moeda
        if (this.elements.displayCurrency) {
            this.elements.displayCurrency.value = currencyCode;
        }
        
        // Atualiza os valores exibidos com a nova moeda
        this.updateDisplay();
        
        // Atualiza o título da página para mostrar a moeda atual
        document.title = `Bot de Trading - ${currencyInfo.symbol} ${currencyInfo.name}`;
    }

    /**
     * Obtém informações de uma moeda específica
     */
    getCurrencyInfo(currencyCode) {
        const currencies = {
            USD: { symbol: '$', name: 'Dólar Americano' },
            EUR: { symbol: '€', name: 'Euro' },
            BRL: { symbol: 'R$', name: 'Real Brasileiro' },
            USDT: { symbol: 'USDT', name: 'Tether USD' },
            BTC: { symbol: '₿', name: 'Bitcoin' },
            ETH: { symbol: 'Ξ', name: 'Ethereum' }
        };
        
        return currencies[currencyCode] || currencies.USD;
    }

    /**
     * Obtém o nome amigável de uma moeda
     */
    getCurrencyName(currencyCode) {
        const info = this.getCurrencyInfo(currencyCode);
        return `${info.symbol} ${info.name}`;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        const container = document.getElementById('notifications');
        container.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
        
        // Remove if too many notifications
        const notifications = container.querySelectorAll('.notification');
        if (notifications.length > 3) {
            notifications[0].remove();
        }
    }
}

// Initialize the trading bot when page loads
document.addEventListener('DOMContentLoaded', () => {
    new TradingBot();
});

