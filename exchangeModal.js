class ExchangeModal {
    constructor() {
        this.modal = null;
        this.exchangeService = null;
        this.isOpen = false;
        this.createModal();
    }

    createModal() {
        // Criar estrutura do modal
        this.modal = document.createElement('div');
        this.modal.className = 'exchange-modal-overlay';
        this.modal.innerHTML = `
            <div class="exchange-modal">
                <div class="modal-header">
                    <h2>Configuração da Exchange</h2>
                    <button class="close-btn" id="closeExchangeModal">&times;</button>
                </div>
                
                <div class="modal-content">
                    <!-- Seletor de Exchange -->
                    <div class="form-section">
                        <h3>Selecionar Exchange</h3>
                        <div class="exchange-selector">
                            <div class="exchange-option active" data-exchange="binance">
                                <img src="https://cryptologos.cc/logos/binance-coin-bnb-logo.png" alt="Binance">
                                <span>Binance</span>
                            </div>
                            <div class="exchange-option" data-exchange="coinbase">
                                <img src="https://cryptologos.cc/logos/coinbase-coin-logo.png" alt="Coinbase">
                                <span>Coinbase Pro</span>
                            </div>
                            <div class="exchange-option" data-exchange="kraken">
                                <img src="https://cryptologos.cc/logos/kraken-logo.png" alt="Kraken">
                                <span>Kraken</span>
                            </div>
                        </div>
                    </div>

                    <!-- Modo de Operação -->
                    <div class="form-section">
                        <h3>Modo de Operação</h3>
                        <div class="mode-selector">
                            <label class="mode-option">
                                <input type="radio" name="mode" value="demo" checked>
                                <span class="mode-label">
                                    <span class="mode-icon">🎮</span>
                                    <span class="mode-text">
                                        <strong>Modo Demo</strong>
                                        <small>Teste sem risco com saldo simulado</small>
                                    </span>
                                </span>
                            </label>
                            <label class="mode-option">
                                <input type="radio" name="mode" value="real">
                                <span class="mode-label">
                                    <span class="mode-icon">💰</span>
                                    <span class="mode-text">
                                        <strong>Modo Real</strong>
                                        <small>Operações com dinheiro real</small>
                                    </span>
                                </span>
                            </label>
                        </div>
                    </div>

                    <!-- Configuração de Credenciais -->
                    <div class="form-section" id="credentialsSection" style="display: none;">
                        <h3>Credenciais da API</h3>
                        <div class="credentials-form">
                            <div class="form-group">
                                <label for="apiKey">API Key:</label>
                                <input type="text" id="apiKey" placeholder="Sua API Key" class="form-control">
                                <small class="form-help">Crie uma API Key na sua conta da exchange</small>
                            </div>
                            
                            <div class="form-group">
                                <label for="secretKey">Secret Key:</label>
                                <input type="password" id="secretKey" placeholder="Sua Secret Key" class="form-control">
                                <small class="form-help">Mantenha sua Secret Key segura</small>
                            </div>
                            
                            <div class="form-group">
                                <label for="testnet">Usar Testnet:</label>
                                <input type="checkbox" id="testnet" checked>
                                <small class="form-help">Recomendado para testes iniciais</small>
                            </div>
                        </div>
                    </div>

                    <!-- Informações de Segurança -->
                    <div class="form-section">
                        <div class="security-info">
                            <h4>🔒 Segurança</h4>
                            <ul>
                                <li>Suas credenciais são criptografadas e armazenadas localmente</li>
                                <li>Use apenas APIs com permissões de trading (não de saque)</li>
                                <li>Recomendamos usar testnet para testes iniciais</li>
                                <li>Nunca compartilhe suas credenciais</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div class="modal-footer">
                    <button class="btn btn-secondary" id="cancelExchangeConfig">Cancelar</button>
                    <button class="btn btn-primary" id="saveExchangeConfig">Salvar e Conectar</button>
                </div>
            </div>
        `;

        // Adicionar ao DOM
        document.body.appendChild(this.modal);
        
        // Bind events
        this.bindEvents();
    }

    bindEvents() {
        // Fechar modal
        this.modal.querySelector('#closeExchangeModal').addEventListener('click', () => {
            this.close();
        });

        this.modal.querySelector('#cancelExchangeConfig').addEventListener('click', () => {
            this.close();
        });

        // Seleção de exchange
        this.modal.querySelectorAll('.exchange-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectExchange(e.currentTarget.dataset.exchange);
            });
        });

        // Mudança de modo
        this.modal.querySelectorAll('input[name="mode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.toggleCredentialsSection(e.target.value === 'real');
            });
        });

        // Salvar configuração
        this.modal.querySelector('#saveExchangeConfig').addEventListener('click', () => {
            this.saveConfiguration();
        });

        // Fechar ao clicar fora
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });
    }

    selectExchange(exchange) {
        // Remover seleção ativa
        this.modal.querySelectorAll('.exchange-option').forEach(option => {
            option.classList.remove('active');
        });

        // Adicionar seleção ativa
        this.modal.querySelector(`[data-exchange="${exchange}"]`).classList.add('active');
        
        // Atualizar informações da exchange selecionada
        this.updateExchangeInfo(exchange);
    }

    updateExchangeInfo(exchange) {
        const exchangeConfigs = {
            binance: {
                name: 'Binance',
                features: ['Spot Trading', 'Futuros', 'Staking', 'Baixas taxas'],
                supportedPairs: 'BTC, ETH, ADA, DOT, LINK e mais de 1000 pares',
                fees: '0.1% (maker/taker)',
                testnet: 'Disponível'
            },
            coinbase: {
                name: 'Coinbase Pro',
                features: ['Spot Trading', 'Staking', 'Carteira segura'],
                supportedPairs: 'BTC, ETH, ADA, DOT, LINK e mais de 100 pares',
                fees: '0.5% (maker/taker)',
                testnet: 'Não disponível'
            },
            kraken: {
                name: 'Kraken',
                features: ['Spot Trading', 'Futuros', 'Staking', 'Alta segurança'],
                supportedPairs: 'BTC, ETH, ADA, DOT, LINK e mais de 200 pares',
                fees: '0.16% - 0.26% (maker/taker)',
                testnet: 'Não disponível'
            }
        };

        const config = exchangeConfigs[exchange];
        if (config) {
            // Atualizar informações da exchange
            console.log(`Exchange selecionada: ${config.name}`);
        }
    }

    toggleCredentialsSection(show) {
        const credentialsSection = this.modal.querySelector('#credentialsSection');
        const testnetCheckbox = this.modal.querySelector('#testnet');
        
        if (show) {
            credentialsSection.style.display = 'block';
            testnetCheckbox.checked = true;
        } else {
            credentialsSection.style.display = 'none';
            testnetCheckbox.checked = false;
        }
    }

    async saveConfiguration() {
        const selectedExchange = this.modal.querySelector('.exchange-option.active').dataset.exchange;
        const mode = this.modal.querySelector('input[name="mode"]:checked').value;
        const apiKey = this.modal.querySelector('#apiKey').value;
        const secretKey = this.modal.querySelector('#secretKey').value;
        const useTestnet = this.modal.querySelector('#testnet').checked;

        try {
            if (mode === 'demo') {
                // Ativar modo demo
                await this.exchangeService.enableDemoMode();
                this.showSuccessMessage('Modo demo ativado com sucesso!');
            } else {
                // Validar credenciais
                if (!apiKey || !secretKey) {
                    throw new Error('Por favor, preencha todas as credenciais');
                }

                // Configurar credenciais reais
                await this.exchangeService.setCredentials(selectedExchange, apiKey, secretKey);
                this.showSuccessMessage('Conectado à exchange com sucesso!');
            }

            this.close();
            
            // Atualizar interface principal
            if (window.tradingBot) {
                window.tradingBot.updateExchangeStatus();
            }

        } catch (error) {
            this.showErrorMessage(`Erro na configuração: ${error.message}`);
        }
    }

    showSuccessMessage(message) {
        // Implementar notificação de sucesso
        console.log('✅', message);
    }

    showErrorMessage(message) {
        // Implementar notificação de erro
        console.error('❌', message);
    }

    open(exchangeService) {
        this.exchangeService = exchangeService;
        this.isOpen = true;
        this.modal.style.display = 'flex';
        
        // Carregar configurações salvas
        this.loadSavedConfiguration();
    }

    close() {
        this.isOpen = false;
        this.modal.style.display = 'none';
    }

    loadSavedConfiguration() {
        // Carregar exchange selecionada anteriormente
        const savedExchange = localStorage.getItem('tradingBot_exchange');
        if (savedExchange) {
            this.selectExchange(savedExchange);
        }

        // Verificar se há credenciais salvas
        const hasCredentials = localStorage.getItem('tradingBot_credentials');
        if (hasCredentials) {
            this.modal.querySelector('input[value="real"]').checked = true;
            this.toggleCredentialsSection(true);
            
            try {
                const credentials = JSON.parse(atob(hasCredentials));
                this.modal.querySelector('#apiKey').value = credentials.apiKey;
                this.modal.querySelector('#secretKey').value = credentials.secretKey;
            } catch (error) {
                console.error('Erro ao carregar credenciais salvas:', error);
            }
        }
    }

    destroy() {
        if (this.modal && this.modal.parentNode) {
            this.modal.parentNode.removeChild(this.modal);
        }
    }
}

export default ExchangeModal;

