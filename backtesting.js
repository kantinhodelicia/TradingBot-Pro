import { INDICATOR_CONFIG } from './config.js';

class BacktestingEngine {
    constructor() {
        this.historicalData = {};
        this.results = {};
        this.currentStrategy = null;
        this.initialBalance = 10000;
        this.commission = 0.001; // 0.1% por trade
        this.slippage = 0.0005; // 0.05% de slippage
    }

    // Carregar dados históricos
    async loadHistoricalData(symbol, timeframe = '1h', days = 30) {
        try {
            // Para demonstração, vamos simular dados históricos
            // Em produção, você conectaria a uma API de dados históricos
            const data = await this.fetchHistoricalData(symbol, timeframe, days);
            this.historicalData[symbol] = data;
            return data;
        } catch (error) {
            console.error('Erro ao carregar dados históricos:', error);
            throw error;
        }
    }

    // Simular busca de dados históricos
    async fetchHistoricalData(symbol, timeframe, days) {
        // Simular dados históricos com variações realistas
        const data = [];
        const basePrice = symbol === 'BTCUSDT' ? 45000 : 3000;
        let currentPrice = basePrice;
        
        const now = Date.now();
        const interval = this.getTimeframeInterval(timeframe);
        
        for (let i = days; i >= 0; i--) {
            const timestamp = now - (i * interval);
            
            // Simular variação de preço realista
            const change = (Math.random() - 0.5) * 0.08; // ±4% por período
            currentPrice = currentPrice * (1 + change);
            
            // Simular volume
            const volume = Math.random() * 1000 + 100;
            
            // Simular indicadores técnicos
            const rsi = this.calculateRSI(data, 14);
            const macd = this.calculateMACD(data, 12, 26, 9);
            const bb = this.calculateBollingerBands(data, 20, 2);
            
            data.push({
                timestamp,
                open: currentPrice * (1 + (Math.random() - 0.5) * 0.01),
                high: currentPrice * (1 + Math.random() * 0.02),
                low: currentPrice * (1 - Math.random() * 0.02),
                close: currentPrice,
                volume,
                rsi: rsi || 50,
                macd: macd || { macd: 0, signal: 0, histogram: 0 },
                bb: bb || { upper: currentPrice * 1.02, middle: currentPrice, lower: currentPrice * 0.98 }
            });
        }
        
        return data;
    }

    // Calcular RSI
    calculateRSI(data, period) {
        if (data.length < period + 1) return null;
        
        let gains = 0;
        let losses = 0;
        
        for (let i = data.length - period; i < data.length; i++) {
            const change = data[i].close - data[i - 1].close;
            if (change > 0) {
                gains += change;
            } else {
                losses -= change;
            }
        }
        
        const avgGain = gains / period;
        const avgLoss = losses / period;
        const rs = avgGain / avgLoss;
        const rsi = 100 - (100 / (1 + rs));
        
        return rsi;
    }

    // Calcular MACD
    calculateMACD(data, fastPeriod, slowPeriod, signalPeriod) {
        if (data.length < slowPeriod) return null;
        
        const fastEMA = this.calculateEMA(data.map(d => d.close), fastPeriod);
        const slowEMA = this.calculateEMA(data.map(d => d.close), slowPeriod);
        const macdLine = fastEMA - slowEMA;
        
        // Para simplificar, vamos simular o signal line
        const signalLine = macdLine * 0.8;
        const histogram = macdLine - signalLine;
        
        return { macd: macdLine, signal: signalLine, histogram };
    }

    // Calcular EMA
    calculateEMA(prices, period) {
        const multiplier = 2 / (period + 1);
        let ema = prices[0];
        
        for (let i = 1; i < prices.length; i++) {
            ema = (prices[i] * multiplier) + (ema * (1 - multiplier));
        }
        
        return ema;
    }

    // Calcular Bollinger Bands
    calculateBollingerBands(data, period, stdDev) {
        if (data.length < period) return null;
        
        const prices = data.slice(-period).map(d => d.close);
        const sma = prices.reduce((sum, price) => sum + price, 0) / period;
        
        const variance = prices.reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) / period;
        const standardDeviation = Math.sqrt(variance);
        
        return {
            upper: sma + (standardDeviation * stdDev),
            middle: sma,
            lower: sma - (standardDeviation * stdDev)
        };
    }

    // Obter intervalo de tempo em milissegundos
    getTimeframeInterval(timeframe) {
        const intervals = {
            '1m': 60 * 1000,
            '5m': 5 * 60 * 1000,
            '15m': 15 * 60 * 1000,
            '1h': 60 * 60 * 1000,
            '4h': 4 * 60 * 60 * 1000,
            '1d': 24 * 60 * 60 * 1000
        };
        return intervals[timeframe] || intervals['1h'];
    }

    // Executar backtest
    async runBacktest(strategy, symbol, timeframe = '1h', days = 30) {
        console.log(`Iniciando backtest para ${strategy} em ${symbol}`);
        
        // Carregar dados históricos
        await this.loadHistoricalData(symbol, timeframe, days);
        const data = this.historicalData[symbol];
        
        // Configurar estratégia
        this.currentStrategy = strategy;
        
        // Inicializar variáveis de backtest
        let balance = this.initialBalance;
        let position = null;
        let trades = [];
        let equity = [balance];
        
        // Executar estratégia em cada candle
        for (let i = 20; i < data.length; i++) { // Começar após 20 candles para ter indicadores
            const currentCandle = data[i];
            const signal = this.generateSignal(strategy, data.slice(0, i + 1), currentCandle);
            
            // Executar trades baseado no sinal
            if (signal.action === 'buy' && !position) {
                position = this.executeBuy(currentCandle, balance, trades.length);
                balance -= position.cost;
                trades.push(position);
            } else if (signal.action === 'sell' && position) {
                const sellResult = this.executeSell(currentCandle, position);
                balance += sellResult.proceeds;
                trades.push(sellResult);
                position = null;
            }
            
            // Calcular equity atual
            const currentEquity = position ? 
                balance + (position.quantity * currentCandle.close) : 
                balance;
            equity.push(currentEquity);
        }
        
        // Fechar posição final se necessário
        if (position) {
            const finalCandle = data[data.length - 1];
            const sellResult = this.executeSell(finalCandle, position);
            balance += sellResult.proceeds;
            trades.push(sellResult);
        }
        
        // Calcular resultados
        const results = this.calculateResults(trades, equity, this.initialBalance);
        
        // Salvar resultados
        this.results[strategy] = {
            symbol,
            timeframe,
            days,
            trades,
            equity,
            metrics: results,
            timestamp: Date.now()
        };
        
        return this.results[strategy];
    }

    // Gerar sinal baseado na estratégia
    generateSignal(strategy, data, currentCandle) {
        switch (strategy) {
            case 'scalping':
                return this.scalpingSignal(data, currentCandle);
            case 'swing':
                return this.swingSignal(data, currentCandle);
            case 'grid':
                return this.gridSignal(data, currentCandle);
            default:
                return { action: 'hold', confidence: 0 };
        }
    }

    // Sinal de Scalping (RSI + Bollinger Bands)
    scalpingSignal(data, candle) {
        const rsi = candle.rsi;
        const bb = candle.bb;
        const price = candle.close;
        
        if (rsi < INDICATOR_CONFIG.rsi.oversold && price <= bb.lower) {
            return { action: 'buy', confidence: 0.8, reason: 'RSI oversold + price at lower BB' };
        } else if (rsi > INDICATOR_CONFIG.rsi.overbought && price >= bb.upper) {
            return { action: 'sell', confidence: 0.8, reason: 'RSI overbought + price at upper BB' };
        }
        
        return { action: 'hold', confidence: 0 };
    }

    // Sinal de Swing (MACD)
    swingSignal(data, candle) {
        const macd = candle.macd;
        
        if (macd && macd.histogram > 0 && Math.random() > 0.7) {
            return { action: 'buy', confidence: 0.6, reason: 'MACD bullish' };
        } else if (macd && macd.histogram < 0 && Math.random() > 0.7) {
            return { action: 'sell', confidence: 0.6, reason: 'MACD bearish' };
        }
        
        return { action: 'hold', confidence: 0 };
    }

    // Sinal de Grid
    gridSignal(data, candle) {
        const random = Math.random();
        
        if (random > 0.8) {
            return { 
                action: Math.random() > 0.5 ? 'buy' : 'sell', 
                confidence: 0.5, 
                reason: 'Grid level reached' 
            };
        }
        
        return { action: 'hold', confidence: 0 };
    }

    // Executar compra
    executeBuy(candle, availableBalance, tradeId) {
        const price = candle.close * (1 + this.slippage); // Adicionar slippage
        const maxQuantity = availableBalance / price;
        const quantity = maxQuantity * 0.95; // Usar 95% do saldo disponível
        const cost = quantity * price;
        const commission = cost * this.commission;
        const totalCost = cost + commission;
        
        return {
            id: tradeId,
            type: 'buy',
            timestamp: candle.timestamp,
            price,
            quantity,
            cost: totalCost,
            commission
        };
    }

    // Executar venda
    executeSell(candle, position) {
        const price = candle.close * (1 - this.slippage); // Subtrair slippage
        const proceeds = position.quantity * price;
        const commission = proceeds * this.commission;
        const netProceeds = proceeds - commission;
        const pnl = netProceeds - position.cost;
        
        return {
            id: position.id,
            type: 'sell',
            timestamp: candle.timestamp,
            price,
            quantity: position.quantity,
            proceeds: netProceeds,
            commission,
            pnl,
            roi: (pnl / position.cost) * 100
        };
    }

    // Calcular resultados do backtest
    calculateResults(trades, equity, initialBalance) {
        const buyTrades = trades.filter(t => t.type === 'buy');
        const sellTrades = trades.filter(t => t.type === 'sell');
        
        const totalTrades = sellTrades.length;
        const winningTrades = sellTrades.filter(t => t.pnl > 0).length;
        const losingTrades = sellTrades.filter(t => t.pnl < 0).length;
        
        const totalPnL = sellTrades.reduce((sum, t) => sum + t.pnl, 0);
        const totalCommission = trades.reduce((sum, t) => sum + t.commission, 0);
        
        const maxDrawdown = this.calculateMaxDrawdown(equity);
        const sharpeRatio = this.calculateSharpeRatio(equity);
        
        return {
            totalTrades,
            winningTrades,
            losingTrades,
            winRate: totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0,
            totalPnL,
            totalCommission,
            netPnL: totalPnL - totalCommission,
            finalBalance: initialBalance + totalPnL - totalCommission,
            totalReturn: ((initialBalance + totalPnL - totalCommission) / initialBalance - 1) * 100,
            maxDrawdown,
            sharpeRatio,
            avgWin: winningTrades > 0 ? sellTrades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0) / winningTrades : 0,
            avgLoss: losingTrades > 0 ? sellTrades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0) / losingTrades : 0,
            profitFactor: losingTrades > 0 ? 
                sellTrades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0) / 
                Math.abs(sellTrades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0)) : 0
        };
    }

    // Calcular máximo drawdown
    calculateMaxDrawdown(equity) {
        let maxDrawdown = 0;
        let peak = equity[0];
        
        for (let i = 1; i < equity.length; i++) {
            if (equity[i] > peak) {
                peak = equity[i];
            }
            
            const drawdown = (peak - equity[i]) / peak;
            if (drawdown > maxDrawdown) {
                maxDrawdown = drawdown;
            }
        }
        
        return maxDrawdown * 100; // Retornar em porcentagem
    }

    // Calcular Sharpe Ratio
    calculateSharpeRatio(equity) {
        if (equity.length < 2) return 0;
        
        const returns = [];
        for (let i = 1; i < equity.length; i++) {
            returns.push((equity[i] - equity[i - 1]) / equity[i - 1]);
        }
        
        const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
        const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
        const stdDev = Math.sqrt(variance);
        
        // Assumir taxa livre de risco de 0% para simplificar
        return stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0; // Anualizado
    }

    // Comparar estratégias
    compareStrategies(strategies, symbol, timeframe, days) {
        const promises = strategies.map(strategy => 
            this.runBacktest(strategy, symbol, timeframe, days)
        );
        
        return Promise.all(promises).then(results => {
            const comparison = {
                symbol,
                timeframe,
                days,
                strategies: {},
                bestStrategy: null,
                timestamp: Date.now()
            };
            
            let bestReturn = -Infinity;
            
            results.forEach(result => {
                comparison.strategies[result.metrics.strategy] = {
                    totalReturn: result.metrics.totalReturn,
                    winRate: result.metrics.winRate,
                    sharpeRatio: result.metrics.sharpeRatio,
                    maxDrawdown: result.metrics.maxDrawdown,
                    totalTrades: result.metrics.totalTrades
                };
                
                if (result.metrics.totalReturn > bestReturn) {
                    bestReturn = result.metrics.totalReturn;
                    comparison.bestStrategy = result.metrics.strategy;
                }
            });
            
            return comparison;
        });
    }

    // Exportar resultados
    exportResults(strategy) {
        const results = this.results[strategy];
        if (!results) return null;
        
        const csv = this.generateCSV(results);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `backtest_${strategy}_${results.symbol}_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        
        URL.revokeObjectURL(url);
    }

    // Gerar CSV dos resultados
    generateCSV(results) {
        let csv = 'Timestamp,Type,Price,Quantity,Cost/Proceeds,Commission,PnL,ROI\n';
        
        results.trades.forEach(trade => {
            csv += `${new Date(trade.timestamp).toISOString()},`;
            csv += `${trade.type},`;
            csv += `${trade.price},`;
            csv += `${trade.quantity},`;
            csv += `${trade.type === 'buy' ? trade.cost : trade.proceeds},`;
            csv += `${trade.commission},`;
            csv += `${trade.pnl || 0},`;
            csv += `${trade.roi || 0}\n`;
        });
        
        return csv;
    }

    // Limpar dados
    clearData() {
        this.historicalData = {};
        this.results = {};
    }
}

export default BacktestingEngine;

