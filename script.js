class AIAgentShowcase {
    constructor() {
        this.agents = {
            coordinator: {
                name: 'Koordinator-Agent',
                type: 'coordinator',
                color: '#f59e0b',
                icon: 'fas fa-crown',
                position: { x: 400, y: 200 },
                connections: ['analyst', 'writer', 'researcher'],
                tasks: 0,
                messages: []
            },
            analyst: {
                name: 'Analyse-Agent',
                type: 'specialist',
                color: '#8b5cf6',
                icon: 'fas fa-chart-line',
                position: { x: 200, y: 100 },
                connections: ['coordinator'],
                reports: 0,
                messages: []
            },
            writer: {
                name: 'Content-Agent',
                type: 'worker',
                color: '#06b6d4',
                icon: 'fas fa-pen',
                position: { x: 200, y: 300 },
                connections: ['coordinator'],
                texts: 0,
                messages: []
            },
            researcher: {
                name: 'Research-Agent',
                type: 'specialist',
                color: '#8b5cf6',
                icon: 'fas fa-search',
                position: { x: 600, y: 200 },
                connections: ['coordinator'],
                sources: 0,
                messages: []
            }
        };

        this.scenarios = {
            'content-creation': {
                name: 'Content-Erstellung',
                steps: [
                    { from: 'coordinator', to: 'researcher', message: 'Recherchiere Trends im KI-Bereich für unseren Blog-Artikel' },
                    { from: 'researcher', to: 'coordinator', message: 'Habe 15 relevante Quellen zu KI-Trends 2024 gefunden' },
                    { from: 'coordinator', to: 'analyst', message: 'Analysiere die Trend-Daten und erstelle eine Zusammenfassung' },
                    { from: 'analyst', to: 'coordinator', message: 'Analyse abgeschlossen: 3 Haupttrends identifiziert' },
                    { from: 'coordinator', to: 'writer', message: 'Erstelle einen Blog-Artikel basierend auf der Trend-Analyse' },
                    { from: 'writer', to: 'coordinator', message: 'Artikel "KI-Trends 2024" erfolgreich erstellt (1.200 Wörter)' }
                ]
            },
            'market-analysis': {
                name: 'Marktanalyse',
                steps: [
                    { from: 'coordinator', to: 'researcher', message: 'Sammle Marktdaten für den KI-Software Sektor' },
                    { from: 'researcher', to: 'coordinator', message: '50 Datenpunkte von führenden Unternehmen gesammelt' },
                    { from: 'coordinator', to: 'analyst', message: 'Führe eine Wettbewerbsanalyse durch' },
                    { from: 'analyst', to: 'coordinator', message: 'Marktanalyse zeigt 23% Wachstum im letzten Quartal' },
                    { from: 'coordinator', to: 'writer', message: 'Erstelle einen Executive Summary Report' },
                    { from: 'writer', to: 'coordinator', message: 'Marktbericht mit Visualisierungen fertiggestellt' }
                ]
            },
            'problem-solving': {
                name: 'Problemlösung',
                steps: [
                    { from: 'coordinator', to: 'analyst', message: 'Analysiere das Performance-Problem in unserem System' },
                    { from: 'analyst', to: 'coordinator', message: 'Bottleneck in der Datenbank identifiziert - 40% Verlangsamung' },
                    { from: 'coordinator', to: 'researcher', message: 'Suche nach bewährten Optimierungsstrategien' },
                    { from: 'researcher', to: 'coordinator', message: '8 Optimierungsmethoden gefunden, 3 besonders relevant' },
                    { from: 'coordinator', to: 'writer', message: 'Dokumentiere die Lösungsschritte' },
                    { from: 'writer', to: 'coordinator', message: 'Technische Dokumentation mit Implementierungsplan erstellt' }
                ]
            },
            'research-project': {
                name: 'Forschungsprojekt',
                steps: [
                    { from: 'coordinator', to: 'researcher', message: 'Starte Literaturrecherche zu "Explainable AI"' },
                    { from: 'researcher', to: 'coordinator', message: '127 wissenschaftliche Paper gefunden und kategorisiert' },
                    { from: 'coordinator', to: 'analyst', message: 'Analysiere die Forschungstrends der letzten 3 Jahre' },
                    { from: 'analyst', to: 'coordinator', message: 'Trend-Analyse zeigt 300% Anstieg der XAI-Publikationen' },
                    { from: 'coordinator', to: 'writer', message: 'Verfasse eine Forschungsübersicht' },
                    { from: 'writer', to: 'coordinator', message: 'Forschungsreview mit 25 Seiten und Literaturverzeichnis erstellt' }
                ]
            }
        };

        this.simulation = {
            isRunning: false,
            isPaused: false,
            currentStep: 0,
            currentScenario: 'content-creation',
            speed: 0.8, // Langsamere Standardgeschwindigkeit
            interval: null
        };

        this.performance = {
            efficiency: 0,
            connections: 0,
            messagesPerSecond: 0,
            totalMessages: 0
        };

        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupEventListeners();
        this.drawNetwork();
        this.updateDashboard();
        this.startPerformanceMonitoring();
    }

    setupCanvas() {
        this.canvas = document.getElementById('networkCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Make canvas responsive
        const container = this.canvas.parentElement;
        this.canvas.width = container.offsetWidth - 32; // Account for padding
        this.canvas.height = 600;
        
        // Update agent positions based on canvas size
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        this.agents.coordinator.position = { x: centerX, y: centerY };
        this.agents.analyst.position = { x: centerX - 200, y: centerY - 120 };
        this.agents.writer.position = { x: centerX - 200, y: centerY + 120 };
        this.agents.researcher.position = { x: centerX + 200, y: centerY };
        
        // Store canvas rect for overlay positioning
        this.canvasRect = this.canvas.getBoundingClientRect();
    }

    setupEventListeners() {
        // Simulation controls
        document.getElementById('startSimulation').addEventListener('click', () => this.startSimulation());
        document.getElementById('pauseSimulation').addEventListener('click', () => this.pauseSimulation());
        document.getElementById('resetSimulation').addEventListener('click', () => this.resetSimulation());
        
        // Scenario selection
        document.getElementById('scenario').addEventListener('change', (e) => {
            this.simulation.currentScenario = e.target.value;
            this.resetSimulation();
        });
        
        // Speed control
        const speedSlider = document.getElementById('speed');
        speedSlider.addEventListener('input', (e) => {
            this.simulation.speed = parseFloat(e.target.value);
            document.getElementById('speedValue').textContent = `${this.simulation.speed}x`;
            if (this.simulation.isRunning) {
                this.updateSimulationSpeed();
            }
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.setupCanvas();
            this.drawNetwork();
        });
        
        // Canvas click for interaction
        this.canvas.addEventListener('click', (e) => {
            this.handleCanvasClick(e);
        });
    }

    drawNetwork() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw connections
        this.drawConnections();
        
        // Draw communication arrows if active
        this.drawCommunicationArrows();
        
        // Draw agents
        this.drawAgents();
        
        // Draw active communication lines
        this.drawActiveCommunication();
    }

    drawConnections() {
        this.ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
        this.ctx.lineWidth = 2;
        
        Object.entries(this.agents).forEach(([agentId, agent]) => {
            agent.connections.forEach(targetId => {
                const target = this.agents[targetId];
                if (target) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(agent.position.x, agent.position.y);
                    this.ctx.lineTo(target.position.x, target.position.y);
                    this.ctx.stroke();
                }
            });
        });
    }

    drawAgents() {
        Object.entries(this.agents).forEach(([agentId, agent]) => {
            const { x, y } = agent.position;
            
            // Agent circle
            this.ctx.beginPath();
            this.ctx.arc(x, y, 30, 0, 2 * Math.PI);
            this.ctx.fillStyle = agent.color;
            this.ctx.fill();
            
            // Glow effect
            this.ctx.shadowColor = agent.color;
            this.ctx.shadowBlur = 15;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 25, 0, 2 * Math.PI);
            this.ctx.fillStyle = agent.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            
            // Inner circle
            this.ctx.beginPath();
            this.ctx.arc(x, y, 20, 0, 2 * Math.PI);
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            this.ctx.fill();
            
            // Agent label
            this.ctx.fillStyle = '#f8fafc';
            this.ctx.font = '12px Inter, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(agent.name.split('-')[0], x, y + 50);
        });
    }

    drawCommunicationArrows() {
        if (this.activeCommunication && this.activeCommunication.progress > 0.1) {
            const { from, to, progress } = this.activeCommunication;
            const fromAgent = this.agents[from];
            const toAgent = this.agents[to];
            
            if (fromAgent && toAgent) {
                // Draw animated connection line
                this.ctx.strokeStyle = `rgba(99, 102, 241, ${0.8 * progress})`;
                this.ctx.lineWidth = 4;
                this.ctx.setLineDash([10, 5]);
                this.ctx.lineDashOffset = -Date.now() / 50;
                
                this.ctx.beginPath();
                this.ctx.moveTo(fromAgent.position.x, fromAgent.position.y);
                this.ctx.lineTo(toAgent.position.x, toAgent.position.y);
                this.ctx.stroke();
                
                this.ctx.setLineDash([]);
                this.ctx.lineDashOffset = 0;
                
                // Draw arrow at the end
                if (progress > 0.7) {
                    this.drawArrow(fromAgent.position, toAgent.position, progress);
                }
            }
        }
    }

    drawArrow(from, to, progress) {
        const angle = Math.atan2(to.y - from.y, to.x - from.x);
        const arrowLength = 15;
        const arrowAngle = Math.PI / 6;
        
        // Arrow position
        const x = from.x + (to.x - from.x) * progress;
        const y = from.y + (to.y - from.y) * progress;
        
        this.ctx.strokeStyle = '#6366f1';
        this.ctx.fillStyle = '#6366f1';
        this.ctx.lineWidth = 3;
        
        // Arrow head
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        this.ctx.lineTo(
            x - arrowLength * Math.cos(angle - arrowAngle),
            y - arrowLength * Math.sin(angle - arrowAngle)
        );
        this.ctx.moveTo(x, y);
        this.ctx.lineTo(
            x - arrowLength * Math.cos(angle + arrowAngle),
            y - arrowLength * Math.sin(angle + arrowAngle)
        );
        this.ctx.stroke();
    }

    drawActiveCommunication() {
        // This will be called during simulation to show active message flows
        if (this.activeCommunication) {
            const { from, to, progress } = this.activeCommunication;
            const fromAgent = this.agents[from];
            const toAgent = this.agents[to];
            
            if (fromAgent && toAgent) {
                // Calculate message position along the line
                const x = fromAgent.position.x + (toAgent.position.x - fromAgent.position.x) * progress;
                const y = fromAgent.position.y + (toAgent.position.y - fromAgent.position.y) * progress;
                
                // Draw pulsing message packet
                const pulseScale = 1 + 0.3 * Math.sin(Date.now() / 200);
                const radius = 12 * pulseScale;
                
                // Outer glow
                this.ctx.shadowColor = '#06b6d4';
                this.ctx.shadowBlur = 20;
                this.ctx.beginPath();
                this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
                this.ctx.fillStyle = 'rgba(6, 182, 212, 0.3)';
                this.ctx.fill();
                
                // Inner core
                this.ctx.shadowBlur = 10;
                this.ctx.beginPath();
                this.ctx.arc(x, y, radius * 0.6, 0, 2 * Math.PI);
                this.ctx.fillStyle = '#06b6d4';
                this.ctx.fill();
                
                this.ctx.shadowBlur = 0;
                
                // Data packet effect
                this.ctx.strokeStyle = '#ffffff';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(x, y, radius * 0.3, 0, 2 * Math.PI);
                this.ctx.stroke();
            }
        }
    }

    startSimulation() {
        if (this.simulation.isPaused) {
            this.resumeSimulation();
            return;
        }
        
        this.simulation.isRunning = true;
        this.simulation.currentStep = 0;
        
        // Update UI
        document.getElementById('startSimulation').disabled = true;
        document.getElementById('pauseSimulation').disabled = false;
        
        // Clear previous messages
        this.clearCommunicationLog();
        
        // Start the simulation
        this.runSimulationStep();
    }

    pauseSimulation() {
        this.simulation.isPaused = true;
        this.simulation.isRunning = false;
        
        if (this.simulation.interval) {
            clearInterval(this.simulation.interval);
        }
        
        // Update UI
        document.getElementById('startSimulation').disabled = false;
        document.getElementById('pauseSimulation').disabled = true;
        document.getElementById('startSimulation').innerHTML = '<i class="fas fa-play"></i> Fortsetzen';
    }

    resumeSimulation() {
        this.simulation.isPaused = false;
        this.simulation.isRunning = true;
        
        // Update UI
        document.getElementById('startSimulation').disabled = true;
        document.getElementById('pauseSimulation').disabled = false;
        document.getElementById('startSimulation').innerHTML = '<i class="fas fa-play"></i> Simulation starten';
        
        this.runSimulationStep();
    }

    resetSimulation() {
        this.simulation.isRunning = false;
        this.simulation.isPaused = false;
        this.simulation.currentStep = 0;
        
        if (this.simulation.interval) {
            clearInterval(this.simulation.interval);
        }
        
        // Reset agent metrics
        Object.values(this.agents).forEach(agent => {
            agent.tasks = 0;
            agent.reports = 0;
            agent.texts = 0;
            agent.sources = 0;
        });
        
        // Update UI
        document.getElementById('startSimulation').disabled = false;
        document.getElementById('pauseSimulation').disabled = true;
        document.getElementById('startSimulation').innerHTML = '<i class="fas fa-play"></i> Simulation starten';
        
        // Clear communication log
        this.clearCommunicationLog();
        
        // Reset performance metrics
        this.performance.totalMessages = 0;
        this.updateAgentMetrics();
        this.updateDashboard();
        
        // Redraw network
        this.activeCommunication = null;
        this.drawNetwork();
    }

    runSimulationStep() {
        const scenario = this.scenarios[this.simulation.currentScenario];
        
        if (this.simulation.currentStep >= scenario.steps.length) {
            this.completeSimulation();
            return;
        }
        
        const step = scenario.steps[this.simulation.currentStep];
        this.executeStep(step);
        
        this.simulation.currentStep++;
        
        // Schedule next step with longer delays for better readability
        const baseDelay = 4000; // 4 seconds base delay
        const randomDelay = 2000; // Up to 2 seconds random delay
        const delay = (baseDelay / this.simulation.speed) + Math.random() * (randomDelay / this.simulation.speed);
        
        this.simulation.interval = setTimeout(() => {
            if (this.simulation.isRunning) {
                this.runSimulationStep();
            }
        }, delay);
    }

    executeStep(step) {
        // Update communication status
        this.updateCommunicationStatus('active', `${this.agents[step.from].name} → ${this.agents[step.to].name}`);
        
        // Show message overlay on canvas
        this.showMessageOverlay(step.from, step.to, step.message);
        
        // Animate message transmission
        this.animateMessage(step.from, step.to, () => {
            // Add message to log
            this.addMessageToLog(step.from, step.to, step.message);
            
            // Update agent metrics
            this.updateAgentForStep(step);
            
            // Update performance
            this.performance.totalMessages++;
            this.updateDashboard();
            
            // Reset communication status after longer delay
            setTimeout(() => {
                this.updateCommunicationStatus('ready', 'Bereit');
            }, 1500); // 1.5 Sekunden statt 0.5
        });
    }

    animateMessage(from, to, callback) {
        let progress = 0;
        const duration = 2500 / this.simulation.speed; // Längere Animation (2.5 Sekunden)
        const steps = 60;
        const increment = 1 / steps;
        
        this.activeCommunication = { from, to, progress: 0 };
        
        const animate = () => {
            progress += increment;
            this.activeCommunication.progress = progress;
            
            this.drawNetwork();
            
            if (progress >= 1) {
                this.activeCommunication = null;
                this.drawNetwork();
                callback();
            } else {
                setTimeout(animate, duration / steps);
            }
        };
        
        animate();
    }

    updateAgentForStep(step) {
        const agent = this.agents[step.from];
        
        // Update metrics based on agent type and action
        if (step.from === 'coordinator') {
            agent.tasks++;
        } else if (step.from === 'analyst') {
            agent.reports++;
        } else if (step.from === 'writer') {
            agent.texts++;
        } else if (step.from === 'researcher') {
            agent.sources += Math.floor(Math.random() * 10) + 1;
        }
        
        this.updateAgentMetrics();
    }

    updateAgentMetrics() {
        // Update coordinator metrics
        document.getElementById('coordinator-tasks').textContent = this.agents.coordinator.tasks;
        
        // Update analyst metrics
        document.getElementById('analyst-reports').textContent = this.agents.analyst.reports;
        
        // Update writer metrics
        document.getElementById('writer-texts').textContent = this.agents.writer.texts;
        
        // Update researcher metrics
        document.getElementById('researcher-sources').textContent = this.agents.researcher.sources;
    }

    addMessageToLog(from, to, message) {
        const log = document.getElementById('communicationLog');
        const placeholder = log.querySelector('.log-placeholder');
        
        if (placeholder) {
            placeholder.remove();
        }
        
        const messageElement = document.createElement('div');
        messageElement.className = 'message';
        
        const agent = this.agents[from];
        const time = new Date().toLocaleTimeString();
        
        messageElement.innerHTML = `
            <div class="message-avatar ${agent.type}" style="background: ${agent.color}">
                <i class="${agent.icon}"></i>
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">${agent.name}</span>
                    <span class="message-time">${time}</span>
                </div>
                <div class="message-text">${message}</div>
            </div>
        `;
        
        log.appendChild(messageElement);
        log.scrollTop = log.scrollHeight;
        
        // Limit messages to prevent memory issues
        const messages = log.querySelectorAll('.message');
        if (messages.length > 50) {
            messages[0].remove();
        }
    }

    clearCommunicationLog() {
        const log = document.getElementById('communicationLog');
        log.innerHTML = `
            <div class="log-placeholder">
                <i class="fas fa-comments"></i>
                <p>Simulation läuft...</p>
            </div>
        `;
    }

    completeSimulation() {
        this.simulation.isRunning = false;
        
        // Update UI
        document.getElementById('startSimulation').disabled = false;
        document.getElementById('pauseSimulation').disabled = true;
        
        // Add completion message
        const log = document.getElementById('communicationLog');
        const completionMessage = document.createElement('div');
        completionMessage.className = 'message';
        completionMessage.innerHTML = `
            <div class="message-avatar coordinator" style="background: #10b981">
                <i class="fas fa-check"></i>
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">System</span>
                    <span class="message-time">${new Date().toLocaleTimeString()}</span>
                </div>
                <div class="message-text">✅ Szenario "${this.scenarios[this.simulation.currentScenario].name}" erfolgreich abgeschlossen!</div>
            </div>
        `;
        log.appendChild(completionMessage);
        log.scrollTop = log.scrollHeight;
    }

    updateSimulationSpeed() {
        if (this.simulation.interval) {
            clearInterval(this.simulation.interval);
            this.runSimulationStep();
        }
    }

    updateDashboard() {
        // Update efficiency meter
        const efficiency = Math.min(95, (this.performance.totalMessages * 5) + Math.random() * 20);
        this.performance.efficiency = efficiency;
        
        document.getElementById('efficiencyMeter').style.width = `${efficiency}%`;
        document.getElementById('efficiencyValue').textContent = `${efficiency.toFixed(1)}%`;
        
        // Update connection stats
        const connections = Object.values(this.agents).reduce((sum, agent) => sum + agent.connections.length, 0);
        document.getElementById('totalConnections').textContent = connections;
        
        // Update messages per second
        const messagesPerSecond = this.simulation.isRunning ? (this.simulation.speed * 0.5).toFixed(1) : '0';
        document.getElementById('messagesPerSecond').textContent = messagesPerSecond;
        
        // Update performance chart
        this.updatePerformanceChart();
    }

    updatePerformanceChart() {
        const canvas = document.getElementById('performanceChart');
        const ctx = canvas.getContext('2d');
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Simple performance visualization
        const data = [
            this.agents.coordinator.tasks * 10,
            this.agents.analyst.reports * 15,
            this.agents.writer.texts * 12,
            this.agents.researcher.sources * 2
        ];
        
        const colors = ['#f59e0b', '#8b5cf6', '#06b6d4', '#8b5cf6'];
        const labels = ['Koordinator', 'Analyst', 'Writer', 'Researcher'];
        
        const maxValue = Math.max(...data, 100);
        const barWidth = canvas.width / data.length - 20;
        
        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * (canvas.height - 40);
            const x = index * (barWidth + 20) + 10;
            const y = canvas.height - barHeight - 20;
            
            // Draw bar
            ctx.fillStyle = colors[index];
            ctx.fillRect(x, y, barWidth, barHeight);
            
            // Draw value
            ctx.fillStyle = '#f8fafc';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(value.toString(), x + barWidth / 2, y - 5);
        });
    }

    showMessageOverlay(from, to, message) {
        const fromAgent = this.agents[from];
        const toAgent = this.agents[to];
        
        if (!fromAgent || !toAgent) return;
        
        const overlay = document.getElementById('currentMessage');
        const content = document.getElementById('overlayMessageContent');
        
        // Position the message bubble near the target agent
        const canvasRect = this.canvas.getBoundingClientRect();
        const x = canvasRect.left + toAgent.position.x - 125; // Center the bubble
        const y = canvasRect.top + toAgent.position.y - 80; // Position above the agent
        
        content.textContent = message;
        overlay.style.left = `${x}px`;
        overlay.style.top = `${y}px`;
        overlay.style.display = 'block';
        
        // Auto-hide after longer duration for better readability
        setTimeout(() => {
            overlay.style.display = 'none';
        }, 5000); // 5 Sekunden statt 3
    }

    updateCommunicationStatus(status, text) {
        const statusIndicator = document.getElementById('commStatus');
        const statusText = statusIndicator.querySelector('span');
        
        statusIndicator.className = `status-indicator ${status}`;
        statusText.textContent = text;
    }

    handleCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Check if click is on an agent
        Object.entries(this.agents).forEach(([agentId, agent]) => {
            const distance = Math.sqrt(
                Math.pow(x - agent.position.x, 2) + 
                Math.pow(y - agent.position.y, 2)
            );
            
            if (distance <= 30) { // Agent radius
                this.highlightAgent(agentId);
            }
        });
    }

    highlightAgent(agentId) {
        const agent = this.agents[agentId];
        const card = document.querySelector(`[data-agent="${agentId}"]`);
        
        if (card) {
            // Temporarily highlight the agent card
            card.style.transform = 'translateY(-10px) scale(1.02)';
            card.style.boxShadow = '0 0 30px rgba(99, 102, 241, 0.5)';
            
            setTimeout(() => {
                card.style.transform = '';
                card.style.boxShadow = '';
            }, 1000);
        }
        
        // Show agent info overlay
        this.showAgentInfo(agentId);
    }

    showAgentInfo(agentId) {
        const agent = this.agents[agentId];
        const overlay = document.getElementById('currentMessage');
        const content = document.getElementById('overlayMessageContent');
        
        const canvasRect = this.canvas.getBoundingClientRect();
        const x = canvasRect.left + agent.position.x - 125;
        const y = canvasRect.top + agent.position.y - 80;
        
        content.innerHTML = `
            <strong>${agent.name}</strong><br>
            <small>Klicke für Details</small>
        `;
        
        overlay.style.left = `${x}px`;
        overlay.style.top = `${y}px`;
        overlay.style.display = 'block';
        
        setTimeout(() => {
            overlay.style.display = 'none';
        }, 2000);
    }

    startPerformanceMonitoring() {
        setInterval(() => {
            this.updateDashboard();
            // Redraw network for animations
            if (this.simulation.isRunning) {
                this.drawNetwork();
            }
        }, 100); // More frequent updates for smooth animations
        
        // Separate interval for dashboard updates
        setInterval(() => {
            if (!this.simulation.isRunning) {
                this.updateDashboard();
            }
        }, 2000);
    }
}

// Initialize the showcase when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new AIAgentShowcase();
}); 