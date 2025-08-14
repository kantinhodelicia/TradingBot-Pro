class DataManager {
    constructor() {
        this.storagePrefix = 'tradingBot_';
        this.maxStorageSize = 50 * 1024 * 1024; // 50MB
        this.compressionEnabled = true;
        this.autoBackup = true;
        this.backupInterval = 24 * 60 * 60 * 1000; // 24 horas
        
        this.initializeStorage();
        this.setupAutoBackup();
    }

    // Inicializar sistema de storage
    initializeStorage() {
        try {
            // Verificar se localStorage está disponível
            if (typeof localStorage !== 'undefined') {
                this.storageAvailable = true;
                this.checkStorageQuota();
            } else {
                this.storageAvailable = false;
                console.warn('localStorage não disponível, usando memória temporária');
            }
        } catch (error) {
            console.error('Erro ao inicializar storage:', error);
            this.storageAvailable = false;
        }
    }

    // Verificar quota de storage
    checkStorageQuota() {
        try {
            const testKey = this.storagePrefix + 'test';
            const testData = 'x'.repeat(1024 * 1024); // 1MB
            
            localStorage.setItem(testKey, testData);
            localStorage.removeItem(testKey);
            
            // Verificar tamanho atual
            this.currentStorageSize = this.getStorageSize();
            
            if (this.currentStorageSize > this.maxStorageSize * 0.8) {
                this.cleanupOldData();
            }
        } catch (error) {
            console.warn('Storage quota limitada:', error);
        }
    }

    // Obter tamanho atual do storage
    getStorageSize() {
        let totalSize = 0;
        
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key) && key.startsWith(this.storagePrefix)) {
                totalSize += localStorage[key].length;
            }
        }
        
        return totalSize;
    }

    // Salvar dados
    saveData(key, data, options = {}) {
        const fullKey = this.storagePrefix + key;
        const timestamp = Date.now();
        
        try {
            const dataToSave = {
                data,
                timestamp,
                version: options.version || '1.0',
                metadata: options.metadata || {}
            };

            let serializedData;
            
            if (this.compressionEnabled && data.length > 1000) {
                serializedData = this.compressData(JSON.stringify(dataToSave));
            } else {
                serializedData = JSON.stringify(dataToSave);
            }

            if (this.storageAvailable) {
                localStorage.setItem(fullKey, serializedData);
                
                // Atualizar índice de dados
                this.updateDataIndex(key, {
                    size: serializedData.length,
                    timestamp,
                    type: options.type || 'general'
                });
                
                // Verificar quota
                this.currentStorageSize += serializedData.length;
                if (this.currentStorageSize > this.maxStorageSize * 0.9) {
                    this.cleanupOldData();
                }
            } else {
                // Fallback para memória
                this.memoryStorage[fullKey] = serializedData;
            }

            return true;
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            return false;
        }
    }

    // Carregar dados
    loadData(key, defaultValue = null) {
        const fullKey = this.storagePrefix + key;
        
        try {
            let data;
            
            if (this.storageAvailable) {
                data = localStorage.getItem(fullKey);
            } else {
                data = this.memoryStorage[fullKey];
            }

            if (!data) return defaultValue;

            // Tentar descomprimir se necessário
            let parsedData;
            try {
                parsedData = JSON.parse(data);
            } catch (e) {
                // Pode ser dados comprimidos
                parsedData = JSON.parse(this.decompressData(data));
            }

            // Verificar se é formato antigo
            if (!parsedData.timestamp) {
                // Formato antigo, retornar dados diretamente
                return parsedData;
            }

            // Atualizar estatísticas de acesso
            this.updateAccessStats(key);

            return parsedData.data;
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            return defaultValue;
        }
    }

    // Remover dados
    removeData(key) {
        const fullKey = this.storagePrefix + key;
        
        try {
            if (this.storageAvailable) {
                const data = localStorage.getItem(fullKey);
                if (data) {
                    this.currentStorageSize -= data.length;
                    localStorage.removeItem(fullKey);
                }
            } else {
                delete this.memoryStorage[fullKey];
            }

            // Remover do índice
            this.removeFromDataIndex(key);
            
            return true;
        } catch (error) {
            console.error('Erro ao remover dados:', error);
            return false;
        }
    }

    // Verificar se dados existem
    hasData(key) {
        const fullKey = this.storagePrefix + key;
        
        if (this.storageAvailable) {
            return localStorage.getItem(fullKey) !== null;
        } else {
            return this.memoryStorage[fullKey] !== undefined;
        }
    }

    // Obter todos os dados de um tipo
    getAllDataByType(type) {
        const data = {};
        
        if (this.storageAvailable) {
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key) && key.startsWith(this.storagePrefix)) {
                    const dataKey = key.replace(this.storagePrefix, '');
                    const dataInfo = this.getDataIndex()[dataKey];
                    
                    if (dataInfo && dataInfo.type === type) {
                        data[dataKey] = this.loadData(dataKey);
                    }
                }
            }
        }
        
        return data;
    }

    // Limpar dados por tipo
    clearDataByType(type) {
        const keysToRemove = [];
        
        if (this.storageAvailable) {
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key) && key.startsWith(this.storagePrefix)) {
                    const dataKey = key.replace(this.storagePrefix, '');
                    const dataInfo = this.getDataIndex()[dataKey];
                    
                    if (dataInfo && dataInfo.type === type) {
                        keysToRemove.push(dataKey);
                    }
                }
            }
        }
        
        keysToRemove.forEach(key => this.removeData(key));
        return keysToRemove.length;
    }

    // Backup automático
    setupAutoBackup() {
        if (!this.autoBackup) return;
        
        setInterval(() => {
            this.createBackup();
        }, this.backupInterval);
    }

    // Criar backup
    createBackup() {
        try {
            const backupData = {};
            const timestamp = new Date().toISOString().split('T')[0];
            
            if (this.storageAvailable) {
                for (let key in localStorage) {
                    if (localStorage.hasOwnProperty(key) && key.startsWith(this.storagePrefix)) {
                        const dataKey = key.replace(this.storagePrefix, '');
                        backupData[dataKey] = localStorage.getItem(key);
                    }
                }
            }

            const backup = {
                timestamp: Date.now(),
                data: backupData,
                metadata: {
                    version: '1.0',
                    totalKeys: Object.keys(backupData).length,
                    storageSize: this.getStorageSize()
                }
            };

            // Salvar backup
            const backupKey = `backup_${timestamp}`;
            this.saveData(backupKey, backup, { type: 'backup' });
            
            // Manter apenas os últimos 7 backups
            this.cleanupOldBackups();
            
            console.log('Backup criado com sucesso:', backupKey);
        } catch (error) {
            console.error('Erro ao criar backup:', error);
        }
    }

    // Restaurar backup
    restoreBackup(backupKey) {
        try {
            const backup = this.loadData(backupKey);
            if (!backup || !backup.data) {
                throw new Error('Backup inválido');
            }

            // Limpar dados atuais
            this.clearAllData();

            // Restaurar dados do backup
            for (let key in backup.data) {
                const fullKey = this.storagePrefix + key;
                localStorage.setItem(fullKey, backup.data[key]);
            }

            // Reconstruir índice
            this.rebuildDataIndex();
            
            console.log('Backup restaurado com sucesso:', backupKey);
            return true;
        } catch (error) {
            console.error('Erro ao restaurar backup:', error);
            return false;
        }
    }

    // Limpar backups antigos
    cleanupOldBackups() {
        const backups = this.getAllDataByType('backup');
        const backupKeys = Object.keys(backups).sort((a, b) => {
            return backups[b].timestamp - backups[a].timestamp;
        });

        // Manter apenas os últimos 7 backups
        if (backupKeys.length > 7) {
            backupKeys.slice(7).forEach(key => this.removeData(key));
        }
    }

    // Limpar dados antigos
    cleanupOldData() {
        try {
            const dataIndex = this.getDataIndex();
            const keysByAge = Object.keys(dataIndex).sort((a, b) => {
                return dataIndex[a].timestamp - dataIndex[b].timestamp;
            });

            let freedSpace = 0;
            const targetSpace = this.maxStorageSize * 0.7; // Liberar até 70%

            for (let key of keysByAge) {
                if (this.currentStorageSize - freedSpace <= targetSpace) break;
                
                const dataInfo = dataIndex[key];
                if (dataInfo && dataInfo.type !== 'backup' && dataInfo.type !== 'config') {
                    freedSpace += dataInfo.size;
                    this.removeData(key);
                }
            }

            console.log(`Limpeza concluída. Espaço liberado: ${(freedSpace / 1024).toFixed(2)}KB`);
        } catch (error) {
            console.error('Erro na limpeza de dados:', error);
        }
    }

    // Limpar todos os dados
    clearAllData() {
        try {
            if (this.storageAvailable) {
                const keysToRemove = [];
                
                for (let key in localStorage) {
                    if (localStorage.hasOwnProperty(key) && key.startsWith(this.storagePrefix)) {
                        keysToRemove.push(key);
                    }
                }
                
                keysToRemove.forEach(key => localStorage.removeItem(key));
            } else {
                this.memoryStorage = {};
            }

            this.currentStorageSize = 0;
            this.clearDataIndex();
            
            return true;
        } catch (error) {
            console.error('Erro ao limpar todos os dados:', error);
            return false;
        }
    }

    // Gerenciar índice de dados
    getDataIndex() {
        const index = this.loadData('dataIndex', {});
        return index;
    }

    updateDataIndex(key, info) {
        const index = this.getDataIndex();
        index[key] = info;
        this.saveData('dataIndex', index, { type: 'system' });
    }

    removeFromDataIndex(key) {
        const index = this.getDataIndex();
        delete index[key];
        this.saveData('dataIndex', index, { type: 'system' });
    }

    clearDataIndex() {
        this.removeData('dataIndex');
    }

    rebuildDataIndex() {
        const index = {};
        
        if (this.storageAvailable) {
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key) && key.startsWith(this.storagePrefix)) {
                    const dataKey = key.replace(this.storagePrefix, '');
                    const data = localStorage.getItem(key);
                    
                    index[dataKey] = {
                        size: data.length,
                        timestamp: Date.now(),
                        type: 'unknown'
                    };
                }
            }
        }
        
        this.saveData('dataIndex', index, { type: 'system' });
    }

    // Estatísticas de acesso
    updateAccessStats(key) {
        const stats = this.loadData('accessStats', {});
        
        if (!stats[key]) {
            stats[key] = { accessCount: 0, lastAccess: 0 };
        }
        
        stats[key].accessCount++;
        stats[key].lastAccess = Date.now();
        
        this.saveData('accessStats', stats, { type: 'system' });
    }

    // Compressão de dados
    compressData(data) {
        // Implementação simples de compressão
        // Em produção, você pode usar bibliotecas como LZ-string
        return data;
    }

    decompressData(data) {
        // Implementação simples de descompressão
        return data;
    }

    // Exportar dados
    exportData(keys = null) {
        try {
            const exportData = {};
            
            if (keys) {
                keys.forEach(key => {
                    if (this.hasData(key)) {
                        exportData[key] = this.loadData(key);
                    }
                });
            } else {
                // Exportar todos os dados
                if (this.storageAvailable) {
                    for (let key in localStorage) {
                        if (localStorage.hasOwnProperty(key) && key.startsWith(this.storagePrefix)) {
                            const dataKey = key.replace(this.storagePrefix, '');
                            exportData[dataKey] = this.loadData(dataKey);
                        }
                    }
                }
            }

            const exportBlob = new Blob([JSON.stringify(exportData, null, 2)], {
                type: 'application/json'
            });

            const url = URL.createObjectURL(exportBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tradingBot_export_${new Date().toISOString().split('T')[0]}.json`;
            a.click();

            URL.revokeObjectURL(url);
            return true;
        } catch (error) {
            console.error('Erro ao exportar dados:', error);
            return false;
        }
    }

    // Importar dados
    importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    let importedCount = 0;
                    
                    for (let key in data) {
                        if (this.saveData(key, data[key])) {
                            importedCount++;
                        }
                    }
                    
                    resolve(importedCount);
                } catch (error) {
                    reject(new Error('Arquivo de importação inválido'));
                }
            };
            
            reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
            reader.readAsText(file);
        });
    }

    // Obter estatísticas do storage
    getStorageStats() {
        const dataIndex = this.getDataIndex();
        const stats = {
            totalKeys: Object.keys(dataIndex).length,
            totalSize: this.getStorageSize(),
            maxSize: this.maxStorageSize,
            usagePercentage: (this.getStorageSize() / this.maxStorageSize) * 100,
            dataTypes: {},
            oldestData: null,
            newestData: null
        };

        let oldestTimestamp = Date.now();
        let newestTimestamp = 0;

        for (let key in dataIndex) {
            const info = dataIndex[key];
            
            // Contar por tipo
            if (!stats.dataTypes[info.type]) {
                stats.dataTypes[info.type] = 0;
            }
            stats.dataTypes[info.type]++;

            // Encontrar dados mais antigos e mais novos
            if (info.timestamp < oldestTimestamp) {
                oldestTimestamp = info.timestamp;
                stats.oldestData = { key, timestamp: info.timestamp };
            }
            
            if (info.timestamp > newestTimestamp) {
                newestTimestamp = info.timestamp;
                stats.newestData = { key, timestamp: info.timestamp };
            }
        }

        return stats;
    }
}

export default DataManager;

