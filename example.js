// Exemplo de uso dos sistemas implementados
import TradingBot from './script.js';
import BacktestingEngine from './backtestingEngine.js';
import DataManager from './dataManager.js';
import TechnicalIndicators from './technicalIndicators.js';
import AlertSystem from './alertSystem.js';
import ReportingSystem from './reportingSystem.js';

// Classe principal que integra todos os sistemas
class TradingBotPro {
    constructor() {
        this.tradingBot = new TradingBot();
        this.backtestingEngine = new BacktestingEngine();
        this.dataManager = new DataManager();
        this.technicalIndicators = new TechnicalIndicators();
        this.alertSystem = new AlertSystem();
        this.reportingSystem = new ReportingSystem();
        
        this.initialize();
    }

    async initialize() {
        console.log('🚀 Inicializando TradingBot Pro...');
        
        // Configurar sistema de alertas
        this.setupAlerts();
        
        // Carregar dados salvos
        await this.loadSavedData();
        
        // Executar backtest inicial
        await this.runInitialBacktest();
        
        console.log('✅ TradingBot Pro inicializado com sucesso!');
    }

    // Configurar sistema de alertas
    setupAlerts() {
        // Alerta de preço
        this.alertSystem.createAlert({
            name: 'Alerta de Preço BTC',
            type: 'price',
            symbol: 'BTCUSDT',
            condition: 'above',
            value: 50000,
            notifications: ['popup', 'sound'],
            message: 'Bitcoin ultrapassou $50,000!'
        });

        // Alerta de indicador
        this.alertSystem.createAlert({
            name: 'Alerta RSI Oversold',
            type: 'indicator',
            symbol: 'BTCUSDT',
            condition: 'below',
            value: 30,
            notifications: ['popup', 'telegram'],
            metadata: {
                indicator: 'RSI',
                telegramBotToken: 'YOUR_BOT_TOKEN',
                telegramChatId: 'YOUR_CHAT_ID'
            },
            message: 'RSI em nível de oversold - oportunidade de compra!'
        });

        // Alerta de volume
        this.alertSystem.createAlert({
            name: 'Alerta de Volume Alto',
            type: 'volume',
            symbol: 'BTCUSDT',
            condition: 'above',
            value: 1000000,
            notifications: ['popup'],
            message: 'Volume acima de 1M - possível movimento de preço!'
        });

        console.log('🔔 Sistema de alertas configurado');
    }

    // Carregar dados salvos
    async loadSavedData() {
        try {
            // Carregar configurações
            const config = this.dataManager.loadData('botConfig');
            if (config) {
                console.log('📁 Configurações carregadas:', config);
            }

            // Carregar histórico de trades
            const trades = this.dataManager.loadData('tradeHistory');
            if (trades) {
                console.log('📊 Histórico de trades carregado:', trades.length, 'trades');
            }

            // Carregar alertas salvos
            const alerts = this.dataManager.loadData('savedAlerts');
            if (alerts) {
                console.log('🔔 Alertas salvos carregados:', alerts.length, 'alertas');
            }

        } catch (error) {
            console.error('❌ Erro ao carregar dados:', error);
        }
    }

    // Executar backtest inicial
    async runInitialBacktest() {
        try {
            console.log('📈 Executando backtest inicial...');
            
            // Backtest de estratégia de scalping
            const scalpingResults = await this.backtestingEngine.runBacktest(
                'scalping', 
                'BTCUSDT', 
                '1h', 
                30
            );
            
            console.log('📊 Resultados do Scalping:', {
                totalTrades: scalpingResults.metrics.totalTrades,
                winRate: scalpingResults.metrics.winRate.toFixed(2) + '%',
                totalReturn: scalpingResults.metrics.totalReturn.toFixed(2) + '%',
                sharpeRatio: scalpingResults.metrics.sharpeRatio.toFixed(2)
            });

            // Salvar resultados
            this.dataManager.saveData('backtestResults', {
                scalping: scalpingResults,
                timestamp: Date.now()
            }, { type: 'backtest' });

        } catch (error) {
            console.error('❌ Erro no backtest:', error);
        }
    }

    // Executar análise técnica
    async runTechnicalAnalysis(symbol = 'BTCUSDT') {
        try {
            console.log(`📊 Executando análise técnica para ${symbol}...`);
            
            // Simular dados OHLC
            const ohlcData = this.generateMockOHLCData();
            
            // Calcular todos os indicadores
            const indicators = this.technicalIndicators.getAllIndicators(ohlcData);
            
            console.log('📈 Indicadores calculados:', {
                rsi: indicators.rsi ? indicators.rsi[indicators.rsi.length - 1].toFixed(2) : 'N/A',
                macd: indicators.macd ? indicators.macd.macd[indicators.macd.macd.length - 1].toFixed(4) : 'N/A',
                bb: indicators.bb ? {
                    upper: indicators.bb.upper[indicators.bb.upper.length - 1].toFixed(2),
                    middle: indicators.bb.middle[indicators.bb.middle.length - 1].toFixed(2),
                    lower: indicators.bb.lower[indicators.bb.lower.length - 1].toFixed(2)
                } : 'N/A'
            });

            // Salvar análise
            this.dataManager.saveData(`analysis_${symbol}`, {
                symbol,
                timestamp: Date.now(),
                indicators,
                ohlcData
            }, { type: 'analysis' });

            return indicators;

        } catch (error) {
            console.error('❌ Erro na análise técnica:', error);
            return null;
        }
    }

    // Gerar dados OHLC simulados
    generateMockOHLCData() {
        const data = [];
        let basePrice = 45000;
        
        for (let i = 0; i < 100; i++) {
            const change = (Math.random() - 0.5) * 0.02; // ±1% por período
            basePrice = basePrice * (1 + change);
            
            data.push({
                open: basePrice * (1 + (Math.random() - 0.5) * 0.01),
                high: basePrice * (1 + Math.random() * 0.02),
                low: basePrice * (1 - Math.random() * 0.02),
                close: basePrice,
                volume: Math.random() * 1000 + 100
            });
        }
        
        return {
            opens: data.map(d => d.open),
            highs: data.map(d => d.high),
            lows: data.map(d => d.low),
            closes: data.map(d => d.close)
        };
    }

    // Executar backtest de múltiplas estratégias
    async runStrategyComparison() {
        try {
            console.log('🔄 Executando comparação de estratégias...');
            
            const strategies = ['scalping', 'swing', 'grid'];
            const comparison = await this.backtestingEngine.compareStrategies(
                strategies, 
                'BTCUSDT', 
                '1h', 
                30
            );
            
            console.log('🏆 Melhor estratégia:', comparison.bestStrategy);
            console.log('📊 Comparação:', comparison.strategies);
            
            // Salvar comparação
            this.dataManager.saveData('strategyComparison', comparison, { type: 'comparison' });
            
            return comparison;

        } catch (error) {
            console.error('❌ Erro na comparação de estratégias:', error);
            return null;
        }
    }

    // Gerar relatório completo
    async generateComprehensiveReport() {
        try {
            console.log('📋 Gerando relatório completo...');
            
            // Preparar dados para o relatório
            const reportData = {
                portfolio: {
                    initialBalance: 10000,
                    currentBalance: 10500
                },
                trades: this.dataManager.loadData('tradeHistory') || [],
                performance: {
                    equity: this.generateMockEquityData()
                },
                indicators: await this.runTechnicalAnalysis()
            };
            
            // Gerar relatório de performance
            const performanceReport = await this.reportingSystem.generateReport(
                'performance', 
                reportData
            );
            
            console.log('📊 Relatório de performance gerado:', performanceReport.name);
            
            // Exportar relatório
            this.reportingSystem.exportReport(performanceReport.id, 'csv');
            this.reportingSystem.exportReport(performanceReport.id, 'json');
            
            return performanceReport;

        } catch (error) {
            console.error('❌ Erro ao gerar relatório:', error);
            return null;
        }
    }

    // Gerar dados de equity simulados
    generateMockEquityData() {
        const equity = [10000];
        let currentValue = 10000;
        
        for (let i = 1; i < 100; i++) {
            const change = (Math.random() - 0.5) * 0.04; // ±2% por dia
            currentValue = currentValue * (1 + change);
            equity.push(currentValue);
        }
        
        return equity;
    }

    // Monitorar mercado em tempo real
    startMarketMonitoring() {
        console.log('👁️ Iniciando monitoramento de mercado...');
        
        // Simular atualizações de preço
        setInterval(() => {
            const currentPrice = 45000 + (Math.random() - 0.5) * 1000;
            
            // Verificar alertas
            this.checkPriceAlerts(currentPrice);
            
            // Atualizar indicadores
            this.updateIndicators(currentPrice);
            
        }, 5000); // A cada 5 segundos
    }

    // Verificar alertas de preço
    checkPriceAlerts(currentPrice) {
        const alerts = this.alertSystem.getActiveAlerts();
        
        alerts.forEach(alert => {
            if (alert.type === 'price' && alert.symbol === 'BTCUSDT') {
                if (alert.condition === 'above' && currentPrice > alert.value) {
                    console.log(`🚨 Alerta acionado: ${alert.name} - Preço: $${currentPrice.toFixed(2)}`);
                }
            }
        });
    }

    // Atualizar indicadores
    updateIndicators(currentPrice) {
        // Simular atualização de indicadores
        const rsi = 50 + (Math.random() - 0.5) * 20;
        const macd = (Math.random() - 0.5) * 0.01;
        
        // Verificar alertas de indicadores
        this.checkIndicatorAlerts(rsi, macd);
    }

    // Verificar alertas de indicadores
    checkIndicatorAlerts(rsi, macd) {
        const alerts = this.alertSystem.getActiveAlerts();
        
        alerts.forEach(alert => {
            if (alert.type === 'indicator' && alert.symbol === 'BTCUSDT') {
                if (alert.metadata.indicator === 'RSI') {
                    if (alert.condition === 'below' && rsi < alert.value) {
                        console.log(`🚨 Alerta RSI: ${alert.name} - RSI: ${rsi.toFixed(2)}`);
                    }
                }
            }
        });
    }

    // Obter estatísticas do sistema
    getSystemStats() {
        const stats = {
            alerts: this.alertSystem.getAlertStats(),
            storage: this.dataManager.getStorageStats(),
            reports: this.reportingSystem.listReports().length
        };
        
        console.log('📊 Estatísticas do sistema:', stats);
        return stats;
    }

    // Limpar dados antigos
    cleanupOldData() {
        try {
            console.log('🧹 Limpando dados antigos...');
            
            // Limpar dados de análise antigos
            const analysisKeys = Object.keys(this.dataManager.getAllDataByType('analysis'));
            if (analysisKeys.length > 10) {
                analysisKeys.slice(0, analysisKeys.length - 10).forEach(key => {
                    this.dataManager.removeData(key);
                });
            }
            
            // Limpar relatórios antigos
            const reports = this.reportingSystem.listReports();
            if (reports.length > 20) {
                reports.slice(0, reports.length - 20).forEach(report => {
                    this.reportingSystem.removeReport(report.id);
                });
            }
            
            console.log('✅ Limpeza concluída');
            
        } catch (error) {
            console.error('❌ Erro na limpeza:', error);
        }
    }

    // Executar demonstração completa
    async runDemo() {
        console.log('🎬 Iniciando demonstração completa...');
        
        // 1. Análise técnica
        await this.runTechnicalAnalysis();
        
        // 2. Comparação de estratégias
        await this.runStrategyComparison();
        
        // 3. Geração de relatório
        await this.generateComprehensiveReport();
        
        // 4. Monitoramento de mercado
        this.startMarketMonitoring();
        
        // 5. Estatísticas do sistema
        this.getSystemStats();
        
        console.log('🎉 Demonstração concluída!');
    }
}

// Função para inicializar o sistema
async function initializeTradingBotPro() {
    try {
        const bot = new TradingBotPro();
        
        // Aguardar inicialização
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Executar demonstração
        await bot.runDemo();
        
        // Configurar limpeza automática
        setInterval(() => {
            bot.cleanupOldData();
        }, 24 * 60 * 60 * 1000); // A cada 24 horas
        
        return bot;
        
    } catch (error) {
        console.error('❌ Erro ao inicializar TradingBot Pro:', error);
        return null;
    }
}

// Exemplo de uso
if (typeof window !== 'undefined') {
    // No navegador
    window.TradingBotPro = TradingBotPro;
    window.initializeTradingBotPro = initializeTradingBotPro;
    
    // Auto-inicialização quando a página carregar
    window.addEventListener('load', () => {
        console.log('🌐 Página carregada, inicializando TradingBot Pro...');
        initializeTradingBotPro();
    });
} else {
    // No Node.js
    console.log('🖥️ Ambiente Node.js detectado');
    initializeTradingBotPro();
}

export default TradingBotPro;
