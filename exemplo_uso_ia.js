// Exemplo de uso do sistema de relatórios com IA
import ReportingSystem from './reportingSystem.js';

// Criar instância do sistema de relatórios
const reportingSystem = new ReportingSystem();

// Dados de exemplo para trading
const dadosTrading = {
    trades: [
        {
            id: 1,
            symbol: 'PETR4',
            action: 'buy',
            pnl: 150.50,
            timestamp: new Date('2024-01-15T10:30:00'),
            volume: 100,
            signal: 'buy'
        },
        {
            id: 2,
            symbol: 'VALE3',
            action: 'sell',
            pnl: -75.25,
            timestamp: new Date('2024-01-15T14:45:00'),
            volume: 200,
            signal: 'sell'
        },
        {
            id: 3,
            symbol: 'ITUB4',
            action: 'buy',
            pnl: 200.00,
            timestamp: new Date('2024-01-16T09:15:00'),
            volume: 150,
            signal: 'buy'
        }
    ],
    performance: {
        equity: [10000, 10150, 10075, 10275],
        initialBalance: 10000,
        currentBalance: 10275
    },
    indicators: {
        rsi: 0.65,
        macd: 0.12,
        bollinger: 0.78,
        volume: 0.85
    },
    portfolio: {
        initialBalance: 10000,
        currentBalance: 10275,
        leverage: 1.0
    }
};

// Função para demonstrar o uso do sistema
async function demonstrarSistemaIA() {
    console.log('🚀 Iniciando demonstração do sistema de relatórios com IA...\n');

    try {
        // 1. Testar conexão com OpenAI
        console.log('1️⃣ Testando conexão com OpenAI...');
        const connectionTest = await reportingSystem.testOpenAIConnection();
        console.log('Resultado:', connectionTest.message);
        console.log('');

        // 2. Gerar relatório de performance com IA
        console.log('2️⃣ Gerando relatório de performance com IA...');
        const relatorioPerformance = await reportingSystem.generatePerformanceAIReport(dadosTrading);
        console.log('✅ Relatório de performance gerado com sucesso!');
        console.log(`   ID: ${relatorioPerformance.id}`);
        console.log(`   Tipo: ${relatorioPerformance.type}`);
        console.log(`   Insights de IA: ${relatorioPerformance.aiInsights ? '✅' : '❌'}`);
        console.log('');

        // 3. Gerar relatório de risco com IA
        console.log('3️⃣ Gerando relatório de risco com IA...');
        const relatorioRisco = await reportingSystem.generateRiskAIReport(dadosTrading);
        console.log('✅ Relatório de risco gerado com sucesso!');
        console.log(`   ID: ${relatorioRisco.id}`);
        console.log(`   Tipo: ${relatorioRisco.type}`);
        console.log(`   Insights de IA: ${relatorioRisco.aiInsights ? '✅' : '❌'}`);
        console.log('');

        // 4. Gerar relatório de trading com IA
        console.log('4️⃣ Gerando relatório de trading com IA...');
        const relatorioTrading = await reportingSystem.generateTradingAIReport(dadosTrading);
        console.log('✅ Relatório de trading gerado com sucesso!');
        console.log(`   ID: ${relatorioTrading.id}`);
        console.log(`   Tipo: ${relatorioTrading.type}`);
        console.log(`   Insights de IA: ${relatorioTrading.aiInsights ? '✅' : '❌'}`);
        console.log('');

        // 5. Gerar relatório completo de IA
        console.log('5️⃣ Gerando relatório completo de IA...');
        const relatorioCompleto = await reportingSystem.generateAIReport(dadosTrading, {
            aiAnalysisType: 'comprehensive'
        });
        console.log('✅ Relatório completo de IA gerado com sucesso!');
        console.log(`   ID: ${relatorioCompleto.id}`);
        console.log(`   Tipo: ${relatorioCompleto.type}`);
        console.log(`   Insights de IA: ${relatorioCompleto.aiInsights ? '✅' : '❌'}`);
        console.log('');

        // 6. Análise de sentimento de mercado
        console.log('6️⃣ Analisando sentimento de mercado...');
        const sentimento = await reportingSystem.analyzeMarketSentiment(dadosTrading);
        console.log('✅ Análise de sentimento concluída!');
        console.log(`   Sentimento: ${sentimento.sentiment}`);
        console.log(`   Confiança: ${sentimento.confidence}%`);
        console.log('');

        // 7. Análise de padrões de trading
        console.log('7️⃣ Analisando padrões de trading...');
        const padroes = await reportingSystem.analyzeTradingPatterns(dadosTrading.trades, '1m');
        console.log('✅ Análise de padrões concluída!');
        console.log(`   Trades analisados: ${padroes.tradesAnalyzed}`);
        console.log(`   Timeframe: ${padroes.timeframe}`);
        console.log('');

        // 8. Otimização de estratégia
        console.log('8️⃣ Otimizando estratégia...');
        const estrategiaOtimizada = await reportingSystem.optimizeStrategy(dadosTrading, 'risk-adjusted-returns');
        console.log('✅ Otimização de estratégia concluída!');
        console.log(`   Objetivo: ${estrategiaOtimizada.optimizationGoal}`);
        console.log(`   Recomendações: ${estrategiaOtimizada.recommendations.length}`);
        console.log('');

        // 9. Listar todos os relatórios
        console.log('9️⃣ Listando todos os relatórios...');
        const relatorios = reportingSystem.listReports();
        console.log('✅ Relatórios listados!');
        console.log(`   Total de relatórios: ${relatorios.length}`);
        relatorios.forEach((rel, index) => {
            console.log(`   ${index + 1}. ${rel.name} (${rel.type}) - IA: ${rel.aiEnabled ? '✅' : '❌'}`);
        });
        console.log('');

        // 10. Estatísticas de IA
        console.log('🔟 Obtendo estatísticas de IA...');
        const statsIA = reportingSystem.getAIStats();
        console.log('✅ Estatísticas de IA obtidas!');
        console.log(`   Total de relatórios: ${statsIA.totalReports}`);
        console.log(`   Relatórios com IA: ${statsIA.aiReports}`);
        console.log(`   Taxa de sucesso da IA: ${statsIA.aiSuccessRate}%`);
        console.log(`   Confiança média: ${statsIA.averageConfidence}%`);
        console.log(`   Modelo mais usado: ${statsIA.mostUsedModel}`);
        console.log('');

        // 11. Exportar relatório em diferentes formatos
        console.log('1️⃣1️⃣ Exportando relatório em diferentes formatos...');
        
        // Exportar para HTML
        const exportHTML = reportingSystem.exportReport(relatorioCompleto.id, 'html');
        console.log('✅ HTML:', exportHTML.message);
        
        // Exportar para CSV
        const exportCSV = reportingSystem.exportReport(relatorioCompleto.id, 'csv');
        console.log('✅ CSV:', exportCSV.message);
        
        // Exportar para JSON
        const exportJSON = reportingSystem.exportReport(relatorioCompleto.id, 'json');
        console.log('✅ JSON:', exportJSON.message);
        
        console.log('');

        console.log('🎉 Demonstração concluída com sucesso!');
        console.log('📊 O sistema de relatórios com IA está funcionando perfeitamente.');
        console.log('💡 Use os métodos disponíveis para gerar relatórios personalizados com análise de IA.');

    } catch (error) {
        console.error('❌ Erro durante a demonstração:', error);
        console.error('Detalhes:', error.message);
    }
}

// Função para demonstrar funcionalidades específicas
async function demonstrarFuncionalidadesEspecificas() {
    console.log('\n🔧 Demonstração de funcionalidades específicas...\n');

    try {
        // Configurar OpenAI com parâmetros personalizados
        console.log('1️⃣ Configurando OpenAI com parâmetros personalizados...');
        reportingSystem.configureOpenAI({
            model: 'gpt-4',
            maxTokens: 3000,
            temperature: 0.2
        });
        console.log('✅ Configuração atualizada!');
        console.log('');

        // Gerar insights específicos
        console.log('2️⃣ Gerando insights específicos...');
        const insightsRisco = await reportingSystem.generateAIInsights(dadosTrading, 'risk');
        console.log('✅ Insights de risco gerados!');
        console.log(`   Tipo: ${insightsRisco.type}`);
        console.log(`   Modelo: ${insightsRisco.metadata.model}`);
        console.log(`   Pontos de dados: ${insightsRisco.metadata.dataPoints}`);
        console.log('');

        const insightsOtimizacao = await reportingSystem.generateAIInsights(dadosTrading, 'optimization');
        console.log('✅ Insights de otimização gerados!');
        console.log(`   Tipo: ${insightsOtimizacao.type}`);
        console.log(`   Modelo: ${insightsOtimizacao.metadata.model}`);
        console.log(`   Pontos de dados: ${insightsOtimizacao.metadata.dataPoints}`);
        console.log('');

        const insightsMercado = await reportingSystem.generateAIInsights(dadosTrading, 'market');
        console.log('✅ Insights de mercado gerados!');
        console.log(`   Tipo: ${insightsMercado.type}`);
        console.log(`   Modelo: ${insightsMercado.metadata.model}`);
        console.log(`   Pontos de dados: ${insightsMercado.metadata.dataPoints}`);
        console.log('');

        console.log('🎯 Funcionalidades específicas demonstradas com sucesso!');

    } catch (error) {
        console.error('❌ Erro durante demonstração de funcionalidades:', error);
    }
}

// Função para demonstrar análise de dados em tempo real
async function demonstrarAnaliseTempoReal() {
    console.log('\n⏰ Demonstração de análise em tempo real...\n');

    try {
        // Simular dados em tempo real
        const dadosTempoReal = {
            ...dadosTrading,
            timestamp: new Date(),
            marketConditions: {
                volatility: 'high',
                trend: 'uptrend',
                volume: 'above_average'
            }
        };

        console.log('1️⃣ Analisando dados em tempo real...');
        
        // Análise de sentimento em tempo real
        const sentimentoTempoReal = await reportingSystem.analyzeMarketSentiment(dadosTempoReal);
        console.log('✅ Sentimento em tempo real:', sentimentoTempoReal.sentiment);
        console.log(`   Confiança: ${sentimentoTempoReal.confidence}%`);
        
        // Análise de padrões em tempo real
        const padroesTempoReal = await reportingSystem.analyzeTradingPatterns(dadosTempoReal.trades, '1d');
        console.log('✅ Padrões em tempo real analisados');
        console.log(`   Trades analisados: ${padroesTempoReal.tradesAnalyzed}`);
        
        // Otimização em tempo real
        const otimizacaoTempoReal = await reportingSystem.optimizeStrategy(dadosTempoReal, 'real-time');
        console.log('✅ Otimização em tempo real concluída');
        console.log(`   Recomendações: ${otimizacaoTempoReal.recommendations.length}`);
        
        console.log('');

        console.log('⚡ Análise em tempo real demonstrada com sucesso!');

    } catch (error) {
        console.error('❌ Erro durante análise em tempo real:', error);
    }
}

// Executar demonstrações
async function executarDemonstracoes() {
    console.log('🎬 INICIANDO DEMONSTRAÇÕES DO SISTEMA DE RELATÓRIOS COM IA');
    console.log('=' .repeat(70));
    
    await demonstrarSistemaIA();
    await demonstrarFuncionalidadesEspecificas();
    await demonstrarAnaliseTempoReal();
    
    console.log('\n' + '=' .repeat(70));
    console.log('🏁 TODAS AS DEMONSTRAÇÕES CONCLUÍDAS!');
    console.log('📚 Consulte a documentação para mais detalhes sobre o uso.');
}

// Exportar funções para uso externo
export {
    demonstrarSistemaIA,
    demonstrarFuncionalidadesEspecificas,
    demonstrarAnaliseTempoReal,
    executarDemonstracoes
};

// Executar automaticamente se o arquivo for executado diretamente
if (typeof window === 'undefined') {
    // Ambiente Node.js
    executarDemonstracoes().catch(console.error);
} else {
    // Ambiente de navegador
    window.demonstrarSistemaIA = demonstrarSistemaIA;
    window.demonstrarFuncionalidadesEspecificas = demonstrarFuncionalidadesEspecificas;
    window.demonstrarAnaliseTempoReal = demonstrarAnaliseTempoReal;
    window.executarDemonstracoes = executarDemonstracoes;
    
    console.log('🌐 Sistema carregado no navegador!');
    console.log('💡 Use as funções no console:');
    console.log('   - executarDemonstracoes()');
    console.log('   - demonstrarSistemaIA()');
    console.log('   - demonstrarFuncionalidadesEspecificas()');
    console.log('   - demonstrarAnaliseTempoReal()');
}
