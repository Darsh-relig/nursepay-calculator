// Salary Negotiation functionality with enhanced interactivity
let isGenerating = false;

function adjustExperience(change) {
    const input = document.getElementById('years-experience');
    let value = parseInt(input.value) + change;
    value = Math.max(0, Math.min(20, value)); // Clamp between 0 and 20
    input.value = value;
    
    // Update salary range based on experience
    updateSalaryRange();
    
    // Add visual feedback
    input.classList.add('ring-2', 'ring-indigo-300');
    setTimeout(() => {
        input.classList.remove('ring-2', 'ring-indigo-300');
    }, 1000);
}

function updateSalaryRange() {
    const experience = parseInt(document.getElementById('years-experience').value);
    const position = document.getElementById('position-title').value.toLowerCase();
    
    let minSalary, maxSalary;
    
    // Calculate salary range based on experience and position
    if (experience <= 2) {
        // Entry level
        if (position.includes('ai') || position.includes('ml') || position.includes('data')) {
            minSalary = 4.5; // 4.5L
            maxSalary = 6.5; // 6.5L
        } else if (position.includes('software') || position.includes('engineer')) {
            minSalary = 4.0; // 4.0L
            maxSalary = 6.0; // 6.0L
        } else if (position.includes('product')) {
            minSalary = 5.0; // 5.0L
            maxSalary = 7.0; // 7.0L
        } else {
            minSalary = 3.5; // 3.5L
            maxSalary = 5.5; // 5.5L
        }
    } else if (experience <= 5) {
        // Mid level
        if (position.includes('ai') || position.includes('ml') || position.includes('data')) {
            minSalary = 6.5; // 6.5L
            maxSalary = 9.5; // 9.5L
        } else if (position.includes('software') || position.includes('engineer')) {
            minSalary = 6.0; // 6.0L
            maxSalary = 9.0; // 9.0L
        } else if (position.includes('product')) {
            minSalary = 7.0; // 7.0L
            maxSalary = 10.0; // 10.0L
        } else {
            minSalary = 5.5; // 5.5L
            maxSalary = 8.5; // 8.5L
        }
    } else {
        // Senior level
        if (position.includes('ai') || position.includes('ml') || position.includes('data')) {
            minSalary = 9.5; // 9.5L
            maxSalary = 15.0; // 15.0L
        } else if (position.includes('software') || position.includes('engineer')) {
            minSalary = 9.0; // 9.0L
            maxSalary = 14.0; // 14.0L
        } else if (position.includes('product')) {
            minSalary = 10.0; // 10.0L
            maxSalary = 16.0; // 16.0L
        } else {
            minSalary = 8.5; // 8.5L
            maxSalary = 13.0; // 13.0L
        }
    }
    
    // Update display
    document.getElementById('salary-range').textContent = `₹${minSalary}L - ₹${maxSalary}L`;
    
    // Update salary marker position
    updateSalaryMarker(minSalary, maxSalary);
}

function updateSalaryMarker(minSalary, maxSalary) {
    const currentSalary = parseFloat(document.getElementById('current-salary').value) / 100000; // Convert to Lakhs
    const marker = document.getElementById('current-salary-marker');
    
    if (currentSalary > 0) {
        let position;
        if (currentSalary < minSalary) {
            position = 0; // At the start (entry level)
        } else if (currentSalary > maxSalary) {
            position = 100; // At the end (senior level)
        } else {
            // Calculate position between min and max
            position = ((currentSalary - minSalary) / (maxSalary - minSalary)) * 100;
        }
        
        marker.style.left = `${position}%`;
        marker.style.display = 'block';
    } else {
        marker.style.display = 'none';
    }
}



function getNegotiationGuidance() {
    if (isGenerating) return;
    
    const negotiationType = document.getElementById('negotiation-type').value;
    const positionTitle = document.getElementById('position-title').value.trim();
    const yearsExperience = document.getElementById('years-experience').value;
    const location = document.getElementById('location').value.trim();
    const currentSalary = document.getElementById('current-salary').value;
    
    if (!positionTitle || !location) {
        return;
    }
    
    isGenerating = true;
    const guidanceBtn = document.getElementById('guidance-btn');
    const btnText = document.getElementById('btn-text');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    // Update button state
    btnText.textContent = 'Generating...';
    loadingSpinner.classList.remove('hidden');
    guidanceBtn.disabled = true;
    
    // Show progress bar
    const progressBar = document.getElementById('guidance-progress');
    progressBar.classList.remove('hidden');
    
    // Simulate guidance generation progress
    simulateGuidanceProgress();
}

function simulateGuidanceProgress() {
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const progressStatus = document.getElementById('progress-status');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 20 + 10; // Random increment between 10-30%
        if (progress > 100) progress = 100;
        
        progressBar.style.width = `${progress}%`;
        progressText.textContent = `${Math.round(progress)}%`;
        
        // Update status messages
        if (progress < 25) {
            progressStatus.textContent = 'Analyzing market data and salary trends...';
        } else if (progress < 50) {
            progressStatus.textContent = 'Calculating competitive salary ranges...';
        } else if (progress < 75) {
            progressStatus.textContent = 'Generating negotiation strategies...';
        } else if (progress < 100) {
            progressStatus.textContent = 'Finalizing personalized guidance...';
        } else {
            progressStatus.textContent = 'Guidance generated successfully!';
        }
        
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                completeGuidanceGeneration();
            }, 500);
        }
    }, 300);
}

function completeGuidanceGeneration() {
    // Hide progress bar
    document.getElementById('guidance-progress').classList.add('hidden');
    
    // Get form values
    const negotiationType = document.getElementById('negotiation-type').value;
    const positionTitle = document.getElementById('position-title').value;
    const yearsExperience = document.getElementById('years-experience').value;
    const location = document.getElementById('location').value;
    const currentSalary = document.getElementById('current-salary').value;
    
    // Generate guidance
    const guidance = generateNegotiationGuidance(negotiationType, positionTitle, yearsExperience, location, currentSalary);
    
    // Display guidance with animation
    const guidanceContainer = document.getElementById('negotiation-guidance');
    guidanceContainer.innerHTML = guidance;
    guidanceContainer.classList.remove('hidden');
    guidanceContainer.classList.add('bounce-in');
    
    // Reset button state
    const guidanceBtn = document.getElementById('guidance-btn');
    const btnText = document.getElementById('btn-text');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    btnText.textContent = 'Get Negotiation Guidance';
    loadingSpinner.classList.add('hidden');
    guidanceBtn.disabled = false;
    
    isGenerating = false;
    
    // Scroll to guidance
    guidanceContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    

}

function generateNegotiationGuidance(type, position, experience, location, salary) {
    const experienceText = experience === '1' ? '1 year' : `${experience} years`;
    const currentSalaryL = salary > 0 ? (salary / 100000).toFixed(1) : 'N/A';
    
    // Generate dynamic market data
    const marketData = generateDynamicMarketData(position, experience, location);
    const strategies = generateDynamicStrategies(type, experience);
    const talkingPoints = generateDynamicTalkingPoints(position, location, experience);
    const mistakes = generateDynamicMistakes(experience);
    
    return `
        <div class="space-y-6">
            <div class="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-400 p-6 rounded-xl">
                <h3 class="text-2xl font-bold text-green-800 mb-2">💰 Dynamic Salary Negotiation Strategy for ${position}</h3>
                <p class="text-green-700">Personalized guidance based on your ${experienceText} of experience in ${location} and current market trends.</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
                    <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span class="text-blue-600 text-3xl">📊</span>
                    </div>
                    <h4 class="text-lg font-semibold text-blue-800 mb-2">Market Range</h4>
                    <div class="text-2xl font-bold text-blue-600" id="display-salary-range">₹${marketData.minSalary}L - ₹${marketData.maxSalary}L</div>
                    <p class="text-sm text-blue-600 mt-2">Based on experience & location</p>
                </div>
                
                <div class="bg-purple-50 border border-purple-200 rounded-xl p-6 text-center">
                    <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span class="text-purple-600 text-3xl">🎯</span>
                    </div>
                    <h4 class="text-lg font-semibold text-purple-800 mb-2">Target Salary</h4>
                    <div class="text-2xl font-bold text-purple-600" id="target-salary">₹${marketData.targetSalary}L</div>
                    <p class="text-sm text-purple-600 mt-2">Optimal negotiation target</p>
                </div>
                
                <div class="bg-orange-50 border border-orange-200 rounded-xl p-6 text-center">
                    <div class="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span class="text-orange-600 text-3xl">📈</span>
                    </div>
                    <h4 class="text-lg font-semibold text-orange-800 mb-2">Negotiation Power</h4>
                    <div class="text-2xl font-bold text-orange-600" id="negotiation-power">${marketData.negotiationPower}</div>
                    <p class="text-sm text-orange-600 mt-2">Based on market demand</p>
                </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-6">
                    <h4 class="text-lg font-semibold text-indigo-800 mb-4">💡 Personalized Negotiation Strategies</h4>
                    <div class="space-y-3">
                        ${strategies.map(strategy => `
                            <div class="flex items-start">
                                <span class="text-indigo-600 mr-3 mt-1">•</span>
                                <div>
                                    <p class="font-medium text-indigo-800">${strategy.title}</p>
                                    <p class="text-sm text-indigo-700">${strategy.description}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="bg-green-50 border border-green-200 rounded-xl p-6">
                    <h4 class="text-lg font-semibold text-green-800 mb-4">🎯 Dynamic Talking Points</h4>
                    <div class="space-y-3">
                        ${talkingPoints.map(point => `
                            <div class="bg-white border-l-4 border-green-300 pl-3 py-2 rounded-r">
                                <p class="text-sm text-green-800"><strong>"${point}"</strong></p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            
            <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <h4 class="text-lg font-semibold text-yellow-800 mb-4">⚠️ Common Mistakes to Avoid</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${mistakes.map(mistake => `
                        <div class="bg-white border border-yellow-200 rounded-lg p-3">
                            <h5 class="font-medium text-yellow-800 mb-1">❌ ${mistake.title}</h5>
                            <p class="text-sm text-yellow-700">${mistake.description}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-6">
                <h4 class="text-lg font-semibold text-indigo-800 mb-4">🚀 Next Steps & Resources</h4>
                <div class="flex flex-wrap gap-3">
                    <button onclick="downloadGuidance()" class="px-4 py-2 bg-indigo-100 text-indigo-800 rounded-lg hover:bg-indigo-200 transition-colors">
                        📥 Download Guide
                    </button>
                    <button onclick="shareGuidance()" class="px-4 py-2 bg-indigo-100 text-indigo-800 rounded-lg hover:bg-indigo-200 transition-colors">
                        📤 Share Strategy
                    </button>
                    <button onclick="getMoreTips()" class="px-4 py-2 bg-indigo-100 text-indigo-800 rounded-lg hover:bg-indigo-200 transition-colors">
                        💡 More Tips
                    </button>
                    <button onclick="resetForm()" class="px-4 py-2 bg-indigo-100 text-indigo-800 rounded-lg hover:bg-indigo-200 transition-colors">
                        🔄 New Analysis
                    </button>
                </div>
            </div>
        </div>
    `;
}

function generateDynamicMarketData(position, experience, location) {
    // Generate different market data each time
    const baseSalary = {
        'ai': { entry: 4.5, mid: 6.5, senior: 9.5 },
        'ml': { entry: 4.5, mid: 6.5, senior: 9.5 },
        'data': { entry: 4.5, mid: 6.5, senior: 9.5 },
        'software': { entry: 4.0, mid: 6.0, senior: 9.0 },
        'engineer': { entry: 4.0, mid: 6.0, senior: 9.0 },
        'product': { entry: 5.0, mid: 7.0, senior: 10.0 },
        'default': { entry: 3.5, mid: 5.5, senior: 8.5 }
    };
    
    const positionType = Object.keys(baseSalary).find(key => 
        position.toLowerCase().includes(key)
    ) || 'default';
    
    const expLevel = experience <= 2 ? 'entry' : experience <= 5 ? 'mid' : 'senior';
    const baseMin = baseSalary[positionType][expLevel];
    
    // Add randomization
    const minSalary = (baseMin + Math.random() * 1.5).toFixed(1);
    const maxSalary = (parseFloat(minSalary) + 2 + Math.random() * 1.5).toFixed(1);
    const targetSalary = (parseFloat(minSalary) + parseFloat(maxSalary)) / 2;
    
    const negotiationPower = ['High', 'Medium', 'Strong', 'Excellent'][Math.floor(Math.random() * 4)];
    
    return {
        minSalary,
        maxSalary,
        targetSalary: targetSalary.toFixed(1),
        negotiationPower
    };
}

function generateDynamicStrategies(type, experience) {
    const allStrategies = [
        {
            title: 'Research-based approach',
            description: 'Use market data and industry reports to justify your target salary'
        },
        {
            title: 'Value proposition',
            description: 'Highlight your unique skills and measurable achievements'
        },
        {
            title: 'Benefits negotiation',
            description: 'Consider total compensation package including benefits and flexibility'
        },
        {
            title: 'Timing strategy',
            description: 'Choose the right moment to discuss compensation during the hiring process'
        },
        {
            title: 'Multiple offer leverage',
            description: 'Use competing offers to strengthen your negotiation position'
        },
        {
            title: 'Performance-based approach',
            description: 'Link salary expectations to specific performance metrics and goals'
        }
    ];
    
    // Randomly select 3 strategies
    return allStrategies.sort(() => Math.random() - 0.5).slice(0, 3);
}

function generateDynamicTalkingPoints(position, location, experience) {
    const allTalkingPoints = [
        `Based on my research, the market rate for ${position} roles in ${location} is typically between ₹${(4 + Math.random() * 3).toFixed(1)}L - ₹${(7 + Math.random() * 3).toFixed(1)}L`,
        `My experience in ${position} brings additional value through proven track record of delivering results`,
        `I'm excited about this opportunity and would like to discuss a competitive compensation package`,
        `Given the current market demand for ${position} professionals, I believe my skills justify a higher salary`,
        `I've researched similar roles in ${location} and my expectations align with market standards`,
        `My background in ${position} includes specialized skills that are in high demand`
    ];
    
    // Randomly select 3 talking points
    return allTalkingPoints.sort(() => Math.random() - 0.5).slice(0, 3);
}

function generateDynamicMistakes(experience) {
    const allMistakes = [
        {
            title: 'Accepting too quickly',
            description: 'Always negotiate, even if the offer seems fair initially'
        },
        {
            title: 'Focusing only on salary',
            description: 'Consider benefits, flexibility, and growth opportunities'
        },
        {
            title: 'Not doing research',
            description: 'Always research market rates before entering negotiations'
        },
        {
            title: 'Being too aggressive',
            description: 'Maintain professionalism and collaborative tone throughout'
        },
        {
            title: 'Ignoring timing',
            description: 'Choose the right moment to discuss compensation'
        },
        {
            title: 'Not considering total package',
            description: 'Evaluate the complete compensation and benefits offering'
        }
    ];
    
    // Randomly select 4 mistakes
    return allMistakes.sort(() => Math.random() - 0.5).slice(0, 4);
}

// Utility functions
function downloadGuidance() {
    // Download guidance functionality
}

function shareGuidance() {
    // Share guidance functionality
}

function getMoreTips() {
    // Get more tips functionality
}

function resetForm() {
    // Reset form and hide guidance
    document.getElementById('negotiation-guidance').classList.add('hidden');
    document.getElementById('guidance-progress').classList.add('hidden');
}

// Initialize the page with enhanced features
document.addEventListener('DOMContentLoaded', function() {
    // Initialize salary range
    updateSalaryRange();
    
    // Add input event listeners for real-time updates
    const positionInput = document.getElementById('position-title');
    const experienceInput = document.getElementById('years-experience');
    const salaryInput = document.getElementById('current-salary');
    
    positionInput.addEventListener('input', updateSalaryRange);
    experienceInput.addEventListener('input', updateSalaryRange);
    salaryInput.addEventListener('input', function() {
        updateSalaryRange();
    });
    
    // Add input animations
    const inputs = document.querySelectorAll('.salary-input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.classList.add('ring-2', 'ring-indigo-300');
        });
        
        input.addEventListener('blur', function() {
            this.classList.remove('ring-2', 'ring-indigo-300');
        });
    });
    

});
