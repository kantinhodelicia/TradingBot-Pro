/**
 * Exemplo de Uso das Funcionalidades de Moedas
 * Demonstra como configurar e usar o sistema de múltiplas moedas
 */

import { ReportingSystem } from './reportingSystem.js';
import { currencyManager } from './currencyManager.js';

// Dados de exemplo para demonstração
const dadosTrading = {
    trades: [
        { symbol: 'BTCUSDT', side: 'buy', quantity: 0.1, price: 45000, pnl: 500, timestamp: Date.now() - 86400000 },
        { symbol: 'ETHUSDT', side: 'sell', quantity: 1.5, price: 3000, pnl: -150, timestamp: Date.now() - 172800000 },
        { symbol: 'ADAUSDT', side: 'buy', quantity: 1000, price: 0.5, pnl: 200, timestamp: Date.now() - 259200000 }
    ],
    performance: {
        initialBalance: 10000,
        currentBalance: 10550,
        equity: [10000, 10100, 10200, 10300, 10400, 10550],
        maxDrawdown: 0.05
    },
    indicators: {
        rsi: [65, 70, 75, 60, 55, 50],
        macd: [0.5, 0.6, 0.7, 0.4, 0.3, 0.2],
        bollingerBands: {
            upper: [46000, 46500, 47000, 45500, 45000, 44500],
            middle: [45000, 45250, 45500, 45250, 45000, 44750],
            lower: [44000, 44000, 44000, 45000, 45000, 45000]
        }
    },
    portfolio: {
        USD: 5000,
        BTC: 0.1,
        ETH: 2.0,
        USDT: 3000
    }
};

/**
 * Demonstra as funcionalidades básicas de moedas
 */
async function demonstrarFuncionalidadesMoedas() {
    console.log('=== Demonstração das Funcionalidades de Moedas ===\n');

    try {
        // Inicializa o sistema de relatórios
        const reportingSystem = new ReportingSystem();
        
        // Aguarda a inicialização do suporte a moedas
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        console.log('1. Moeda de Exibição Atual:');
        const currentCurrency = reportingSystem.getDisplayCurrency();
        console.log(`   Código: ${currentCurrency.code}`);
        console.log(`   Precisão: ${currentCurrency.precision}`);
        console.log(`   Informações:`, currentCurrency.info);
        console.log('');

        console.log('2. Moedas Suportadas:');
        const supportedCurrencies = reportingSystem.getSupportedCurrencies();
        supportedCurrencies.forEach(currency => {
            console.log(`   ${currency.code}: ${currency.name} (${currency.symbol})`);
        });
        console.log('');

        console.log('3. Conversões de Moeda:');
        const testAmount = 1000;
        const testCurrency = 'USD';
        
        console.log(`   ${testAmount} ${testCurrency} em diferentes moedas:`);
        supportedCurrencies.forEach(currency => {
            if (currency.code !== testCurrency) {
                try {
                    const converted = reportingSystem.convertToDisplayCurrency(testAmount, testCurrency);
                    const formatted = reportingSystem.formatForDisplay(testAmount, testCurrency);
                    console.log(`     ${testAmount} ${testCurrency} = ${formatted}`);
                } catch (error) {
                    console.log(`     ${testAmount} ${testCurrency} = Erro na conversão`);
                }
            }
        });
        console.log('');

        console.log('4. Estatísticas de Conversão:');
        const currencyStats = reportingSystem.getCurrencyStats();
        if (currencyStats) {
            console.log(`   Moeda atual: ${currencyStats.currentDisplayCurrency}`);
            console.log(`   Última atualização: ${new Date(currencyStats.lastUpdate).toLocaleString()}`);
            console.log(`   Moedas suportadas: ${currencyStats.supportedCurrencies}`);
            console.log(`   Taxas de câmbio:`, currencyStats.exchangeRates);
        }
        console.log('');

    } catch (error) {
        console.error('Erro na demonstração:', error);
    }
}

/**
 * Demonstra a mudança de moeda de exibição
 */
async function demonstrarMudancaMoeda() {
    console.log('=== Demonstração de Mudança de Moeda ===\n');

    try {
        const reportingSystem = new ReportingSystem();
        await new Promise(resolve => setTimeout(resolve, 1000));

        const moedasParaTestar = ['EUR', 'BRL', 'BTC', 'ETH'];
        
        for (const moeda of moedasParaTestar) {
            console.log(`Alterando para ${moeda}...`);
            
            try {
                const currencyInfo = reportingSystem.setDisplayCurrency(moeda);
                console.log(`   ✓ Moeda alterada para: ${currencyInfo.name} (${currencyInfo.symbol})`);
                console.log(`   Precisão: ${currencyInfo.precision}`);
                
                // Testa formatação com a nova moeda
                const testValue = 1000;
                const formatted = reportingSystem.formatForDisplay(testValue, 'USD');
                console.log(`   Exemplo de formatação: ${testValue} USD = ${formatted}`);
                
            } catch (error) {
                console.log(`   ✗ Erro ao alterar para ${moeda}: ${error.message}`);
            }
            
            console.log('');
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        // Volta para USD
        console.log('Retornando para USD...');
        reportingSystem.setDisplayCurrency('USD');
        console.log('✓ Moeda retornada para USD\n');

    } catch (error) {
        console.error('Erro na demonstração de mudança de moeda:', error);
    }
}

/**
 * Demonstra relatórios com diferentes moedas
 */
async function demonstrarRelatoriosComMoedas() {
    console.log('=== Demonstração de Relatórios com Moedas ===\n');

    try {
        const reportingSystem = new ReportingSystem();
        await new Promise(resolve => setTimeout(resolve, 1000));

        const moedasParaTestar = ['USD', 'EUR', 'BRL', 'BTC'];
        
        for (const moeda of moedasParaTestar) {
            console.log(`Gerando relatório em ${moeda}...`);
            
            try {
                // Define a moeda de exibição
                reportingSystem.setDisplayCurrency(moeda);
                
                // Gera relatório com IA
                const report = await reportingSystem.generateAIReport(dadosTrading, {
                    includeAI: true,
                    analysisType: 'comprehensive'
                });
                
                console.log(`   ✓ Relatório gerado com sucesso`);
                console.log(`   Moeda de exibição: ${report.summary.currency.displayCurrency}`);
                console.log(`   Nome da moeda: ${report.summary.currency.currencyInfo.name}`);
                console.log(`   Símbolo: ${report.summary.currency.currencyInfo.symbol}`);
                
                // Exporta para HTML
                const htmlContent = reportingSystem.generateHTMLContent(report);
                console.log(`   ✓ Conteúdo HTML gerado (${htmlContent.length} caracteres)`);
                
            } catch (error) {
                console.log(`   ✗ Erro ao gerar relatório em ${moeda}: ${error.message}`);
            }
            
            console.log('');
            await new Promise(resolve => setTimeout(resolve, 500));
        }

    } catch (error) {
        console.error('Erro na demonstração de relatórios:', error);
    }
}

/**
 * Demonstra atualização de taxas de câmbio
 */
async function demonstrarAtualizacaoTaxas() {
    console.log('=== Demonstração de Atualização de Taxas ===\n');

    try {
        const reportingSystem = new ReportingSystem();
        await new Promise(resolve => setTimeout(resolve, 1000));

        console.log('1. Taxas atuais:');
        const statsAtuais = reportingSystem.getCurrencyStats();
        if (statsAtuais) {
            console.log(`   Última atualização: ${new Date(statsAtuais.lastUpdate).toLocaleString()}`);
            console.log(`   Taxas:`, statsAtuais.exchangeRates);
        }
        console.log('');

        console.log('2. Atualizando taxas...');
        try {
            await reportingSystem.updateExchangeRates();
            console.log('   ✓ Taxas atualizadas com sucesso');
            
            const statsAtualizadas = reportingSystem.getCurrencyStats();
            if (statsAtualizadas) {
                console.log(`   Nova última atualização: ${new Date(statsAtualizadas.lastUpdate).toLocaleString()}`);
                console.log(`   Novas taxas:`, statsAtualizadas.exchangeRates);
            }
            
        } catch (error) {
            console.log(`   ✗ Erro ao atualizar taxas: ${error.message}`);
        }
        console.log('');

    } catch (error) {
        console.error('Erro na demonstração de atualização:', error);
    }
}

/**
 * Demonstra análise de portfólio em diferentes moedas
 */
async function demonstrarAnalisePortfolio() {
    console.log('=== Demonstração de Análise de Portfólio ===\n');

    try {
        const reportingSystem = new ReportingSystem();
        await new Promise(resolve => setTimeout(resolve, 1000));

        const portfolio = dadosTrading.portfolio;
        console.log('Portfólio atual:', portfolio);
        console.log('');

        const moedasParaAnalise = ['USD', 'EUR', 'BRL', 'BTC'];
        
        for (const moeda of moedasParaAnalise) {
            console.log(`Analisando portfólio em ${moeda}...`);
            
            try {
                // Define a moeda de exibição
                reportingSystem.setDisplayCurrency(moeda);
                
                // Calcula valor total do portfólio na moeda selecionada
                if (reportingSystem.currencyManager) {
                    const valorTotal = reportingSystem.currencyManager.calculatePortfolioValue(portfolio, moeda);
                    const valorFormatado = reportingSystem.formatCurrency(valorTotal, moeda);
                    
                    console.log(`   Valor total do portfólio: ${valorFormatado}`);
                    
                    // Mostra breakdown por ativo
                    console.log(`   Breakdown por ativo:`);
                    Object.keys(portfolio).forEach(asset => {
                        if (portfolio[asset] > 0) {
                            try {
                                const valorConvertido = reportingSystem.currencyManager.convertCurrency(portfolio[asset], asset, moeda);
                                const valorFormatado = reportingSystem.formatCurrency(valorConvertido, moeda);
                                console.log(`     ${asset}: ${valorFormatado}`);
                            } catch (error) {
                                console.log(`     ${asset}: Erro na conversão`);
                            }
                        }
                    });
                }
                
            } catch (error) {
                console.log(`   ✗ Erro na análise em ${moeda}: ${error.message}`);
            }
            
            console.log('');
            await new Promise(resolve => setTimeout(resolve, 500));
        }

    } catch (error) {
        console.error('Erro na demonstração de análise de portfólio:', error);
    }
}

/**
 * Executa todas as demonstrações
 */
async function executarTodasDemonstracoes() {
    console.log('🚀 Iniciando demonstrações das funcionalidades de moedas...\n');
    
    await demonstrarFuncionalidadesMoedas();
    await demonstrarMudancaMoeda();
    await demonstrarRelatoriosComMoedas();
    await demonstrarAtualizacaoTaxas();
    await demonstrarAnalisePortfolio();
    
    console.log('✅ Todas as demonstrações foram concluídas!');
}

// Executa as demonstrações se o script for executado diretamente
if (typeof window === 'undefined') {
    // Ambiente Node.js
    executarTodasDemonstracoes().catch(console.error);
} else {
    // Ambiente browser - expõe as funções globalmente
    window.demonstrarFuncionalidadesMoedas = demonstrarFuncionalidadesMoedas;
    window.demonstrarMudancaMoeda = demonstrarMudancaMoeda;
    window.demonstrarRelatoriosComMoedas = demonstrarRelatoriosComMoedas;
    window.demonstrarAtualizacaoTaxas = demonstrarAtualizacaoTaxas;
    window.demonstrarAnalisePortfolio = demonstrarAnalisePortfolio;
    window.executarTodasDemonstracoes = executarTodasDemonstracoes;
    
    console.log('📚 Funções de demonstração de moedas disponíveis globalmente');
    console.log('Execute executarTodasDemonstracoes() para ver todas as funcionalidades');
}

// Exporta as funções para uso em outros módulos
export {
    demonstrarFuncionalidadesMoedas,
    demonstrarMudancaMoeda,
    demonstrarRelatoriosComMoedas,
    demonstrarAtualizacaoTaxas,
    demonstrarAnalisePortfolio,
    executarTodasDemonstracoes
};
