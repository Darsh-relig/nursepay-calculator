// General Chat functionality with enhanced interactivity
let isProcessing = false;

function setQuickQuestion(question) {
    const chatInput = document.getElementById('chat-input');
    chatInput.value = question;
    
    // Add a subtle animation to the input
    chatInput.classList.add('ring-2', 'ring-indigo-300');
    setTimeout(() => {
        chatInput.classList.remove('ring-2', 'ring-indigo-300');
    }, 1000);
    
    // Auto-focus the input
    chatInput.focus();
    

}



function askAlly() {
    if (isProcessing) return;
    
    const question = document.getElementById('chat-input').value.trim();
    if (!question) {
        return;
    }
    
    // Set processing state
    isProcessing = true;
    const askBtn = document.getElementById('ask-btn');
    const btnText = document.getElementById('btn-text');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    btnText.textContent = 'Processing...';
    loadingSpinner.classList.remove('hidden');
    askBtn.disabled = true;
    
    // Hide previous response
    const responseArea = document.getElementById('chat-response');
    responseArea.classList.add('hidden');
    
    // Show typing indicator
    const typingIndicator = document.getElementById('typing-indicator');
    typingIndicator.classList.add('show');
    
    // Call the actual AI API instead of simulating
    callAIAPI(question, typingIndicator, responseArea, askBtn, btnText, loadingSpinner);
}

function clearChat() {
    const chatInput = document.getElementById('chat-input');
    const responseArea = document.getElementById('chat-response');
    const typingIndicator = document.getElementById('typing-indicator');
    
    // Clear input
    chatInput.value = '';
    
    // Hide response and typing indicator
    responseArea.classList.add('hidden');
    typingIndicator.classList.remove('show');
    
    // Focus back to input
    chatInput.focus();
}

async function callAIAPI(question, typingIndicator, responseArea, askBtn, btnText, loadingSpinner) {
    try {
        // Call the dedicated general chat endpoint
        const response = await fetch('/api/general-chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                question: question,
                user_name: 'Scott Smith' // Using the API key from .env file
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        
        // Hide typing indicator
        typingIndicator.classList.remove('show');
        
        if (result.success) {
            // Display the AI response
            const responseContent = document.getElementById('response-content');
            responseContent.innerHTML = formatResponse(result.response || result.message);
            
            // Show response area with fade-in animation
            responseArea.classList.remove('hidden');
            responseArea.style.opacity = '0';
            responseArea.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                responseArea.style.transition = 'all 0.5s ease-out';
                responseArea.style.opacity = '1';
                responseArea.style.transform = 'translateY(0)';
            }, 100);
            
            // Scroll to response
            responseArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
            // Handle error
            const responseContent = document.getElementById('response-content');
            responseContent.innerHTML = `<div class="text-red-600">Error: ${result.error || 'Something went wrong'}</div>`;
            
            responseArea.classList.remove('hidden');
            responseArea.style.opacity = '0';
            responseArea.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                responseArea.style.transition = 'all 0.5s ease-out';
                responseArea.style.opacity = '1';
                responseArea.style.transform = 'translateY(0)';
            }, 100);
        }
        
    } catch (error) {
        console.error('Error calling AI API:', error);
        
        // Hide typing indicator
        typingIndicator.classList.remove('show');
        
        // Show error message
        const responseContent = document.getElementById('response-content');
        responseContent.innerHTML = `<div class="text-red-600">Error: Unable to connect to AI service. Please try again.</div>`;
        
        responseArea.classList.remove('hidden');
        responseArea.style.opacity = '0';
        responseArea.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            responseArea.style.transition = 'all 0.5s ease-out';
            responseArea.style.opacity = '1';
            responseArea.style.transform = 'translateY(0)';
        }, 100);
    } finally {
        // Reset button state
        btnText.textContent = 'Ask Ally';
        loadingSpinner.classList.add('hidden');
        askBtn.disabled = false;
        isProcessing = false;
    }
}

function formatResponse(response) {
    // Format the response with proper line breaks and styling
    if (typeof response === 'string') {
        // Convert markdown-like formatting to HTML
        return response
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/^/, '<p>')
            .replace(/$/, '</p>');
    }
    return response;
}

function generateChatResponse(question) {
    const lowerQuestion = question.toLowerCase();
    
    // Generate dynamic responses based on question content
    if (lowerQuestion.includes('linkedin') || lowerQuestion.includes('sourcing') || lowerQuestion.includes('candidate')) {
        const strategies = [
            'Advanced Boolean search techniques with industry-specific keywords',
            'Company and competitor analysis for passive candidate discovery',
            'Skill-based targeting with emerging technology trends',
            'Geographic and experience-based filtering strategies',
            'Content engagement and relationship building approaches',
            'AI-powered candidate matching algorithms',
            'Social media recruitment campaigns',
            'Employee referral program optimization'
        ];
        
        const randomStrategies = strategies.sort(() => Math.random() - 0.5).slice(0, 3);
        const currentTrend = strategies[Math.floor(Math.random() * strategies.length)];
        
        return `
            <div class="space-y-6">
                <div class="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-400 p-4 rounded-lg">
                    <h4 class="text-lg font-semibold text-green-800 mb-2">🎯 Dynamic Candidate Sourcing Strategy</h4>
                    <p class="text-green-700">Based on your question about "${question}", here are personalized strategies for ${new Date().getFullYear()}:</p>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h5 class="font-semibold text-blue-800 mb-3">🔍 Personalized Techniques</h5>
                        <ul class="space-y-2 text-blue-700">
                            ${randomStrategies.map(strategy => 
                                `<li class="flex items-start">
                                    <span class="text-blue-500 mr-2">•</span>
                                    <span>${strategy}</span>
                                </li>`
                            ).join('')}
                        </ul>
                    </div>
                    
                    <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <h5 class="font-semibold text-purple-800 mb-3">📊 Market Insights</h5>
                        <p class="text-purple-700">Current market trends show increased demand for ${lowerQuestion.includes('ai') ? 'AI/ML professionals' : lowerQuestion.includes('tech') ? 'technical roles' : 'diverse skill sets'}. Consider these approaches:</p>
                        <ul class="space-y-2 text-purple-700 mt-3">
                            <li>• Industry-specific networking events</li>
                            <li>• Skill-based community engagement</li>
                            <li>• Referral program optimization</li>
                            <li>• ${currentTrend.toLowerCase()}</li>
                        </ul>
                    </div>
                </div>
                
                <div class="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <h5 class="font-semibold text-indigo-800 mb-3">💡 Custom Recommendations</h5>
                    <p class="text-indigo-700">Based on your specific query, I recommend focusing on ${lowerQuestion.includes('senior') ? 'senior-level candidates' : lowerQuestion.includes('entry') ? 'entry-level talent' : 'mid-career professionals'} with expertise in ${lowerQuestion.includes('ai') ? 'artificial intelligence' : lowerQuestion.includes('data') ? 'data science' : 'relevant technical skills'}.</p>
                </div>
            </div>
        `;
    } else if (lowerQuestion.includes('interview') || lowerQuestion.includes('question') || lowerQuestion.includes('assessment')) {
        const questionTypes = [
            'Behavioral scenarios based on real workplace challenges',
            'Technical problem-solving with industry-specific cases',
            'Cultural fit assessment through situational questions',
            'Leadership and collaboration evaluation exercises',
            'Innovation and creativity testing scenarios',
            'Remote work adaptability assessment',
            'Cross-functional team collaboration scenarios',
            'Crisis management and problem-solving exercises'
        ];
        
        const randomTypes = questionTypes.sort(() => Math.random() - 0.5).slice(0, 3);
        const assessmentFocus = [
            'Problem-solving methodology and analytical thinking',
            'Industry knowledge depth and continuous learning',
            'Adaptability to change and innovation mindset',
            'Team collaboration and communication skills',
            'Leadership potential and decision-making ability'
        ];
        
        const randomFocus = assessmentFocus.sort(() => Math.random() - 0.5).slice(0, 3);
        
        return `
            <div class="space-y-6">
                <div class="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 p-4 rounded-lg">
                    <h4 class="text-lg font-semibold text-blue-800 mb-2">🎯 Dynamic Interview Strategy</h4>
                    <p class="text-blue-700">Personalized interview approach for your "${question}" query:</p>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h5 class="font-semibold text-green-800 mb-3">🧠 Question Framework</h5>
                        <ul class="space-y-2 text-green-700">
                            ${randomTypes.map(type => 
                                `<li class="flex items-start">
                                    <span class="text-green-500 mr-2">•</span>
                                    <span>${type}</span>
                                </li>`
                            ).join('')}
                        </ul>
                    </div>
                    
                    <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <h5 class="font-semibold text-purple-800 mb-3">🎯 Assessment Focus</h5>
                        <p class="text-purple-700">Based on your question, focus on evaluating:</p>
                        <ul class="space-y-2 text-purple-700 mt-3">
                            ${randomFocus.map(focus => `<li>• ${focus}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        `;
    } else if (lowerQuestion.includes('resume') || lowerQuestion.includes('cv') || lowerQuestion.includes('application')) {
        const optimizationAreas = [
            'ATS keyword optimization for specific industries',
            'Achievement quantification with measurable metrics',
            'Skill alignment with job requirements',
            'Professional summary enhancement',
            'Format optimization for different platforms',
            'Industry-specific terminology integration',
            'Quantitative impact demonstration',
            'Modern design principles application'
        ];
        
        const randomAreas = optimizationAreas.sort(() => Math.random() - 0.5).slice(0, 3);
        const industryTrends = [
            'Digital skill emphasis and remote work experience',
            'AI and automation competency demonstration',
            'Sustainability and ESG knowledge integration',
            'Cross-cultural communication skills',
            'Data-driven decision making examples'
        ];
        
        const randomTrends = industryTrends.sort(() => Math.random() - 0.5).slice(0, 2);
        
        return `
            <div class="space-y-6">
                <div class="bg-gradient-to-r from-emerald-50 to-green-50 border-l-4 border-emerald-400 p-4 rounded-lg">
                    <h4 class="text-lg font-semibold text-emerald-800 mb-2">📄 Personalized Resume Strategy</h4>
                    <p class="text-emerald-700">Custom optimization approach based on your "${question}" inquiry:</p>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h5 class="font-semibold text-blue-800 mb-3">🤖 Optimization Focus</h5>
                        <ul class="space-y-2 text-blue-700">
                            ${randomAreas.map(area => 
                                `<li class="flex items-start">
                                    <span class="text-blue-500 mr-2">•</span>
                                    <span>${area}</span>
                                </li>`
                            ).join('')}
                        </ul>
                    </div>
                    
                    <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <h5 class="font-semibold text-purple-800 mb-3">📊 Industry Insights</h5>
                        <p class="text-purple-700">Current trends for ${lowerQuestion.includes('tech') ? 'technology roles' : lowerQuestion.includes('senior') ? 'senior positions' : 'various industries'} include:</p>
                        <ul class="space-y-2 text-purple-700 mt-3">
                            ${randomTrends.map(trend => `<li>• ${trend}</li>`).join('')}
                            <li>• Continuous learning focus</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
    } else {
        // Generate a completely dynamic response for any other question
        const topics = [
            'recruitment automation and AI tools',
            'candidate experience optimization',
            'diversity and inclusion strategies',
            'employer branding techniques',
            'talent pipeline development',
            'remote hiring best practices',
            'skill gap analysis methods',
            'retention strategy development',
            'employer value proposition enhancement',
            'candidate journey mapping',
            'recruitment metrics and analytics',
            'talent acquisition technology trends'
        ];
        
        const randomTopics = topics.sort(() => Math.random() - 0.5).slice(0, 3);
        const currentTrend = topics[Math.floor(Math.random() * topics.length)];
        const marketInsights = [
            'AI-powered recruitment is transforming candidate sourcing',
            'Remote work has expanded global talent pools significantly',
            'Skills-based hiring is replacing traditional degree requirements',
            'Candidate experience is becoming a key differentiator',
            'Data-driven recruitment decisions are improving outcomes'
        ];
        
        const randomInsight = marketInsights[Math.floor(Math.random() * marketInsights.length)];
        
        return `
            <div class="space-y-6">
                <div class="bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-400 p-4 rounded-lg">
                    <h4 class="text-lg font-semibold text-indigo-800 mb-2">🌟 Personalized Recruitment Guidance</h4>
                    <p class="text-indigo-700">Based on your question about "${question}", here's what I can help you with in ${new Date().getFullYear()}:</p>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
                        <h5 class="font-semibold text-blue-800 mb-4 text-center">🎯 Relevant Topics</h5>
                        <div class="space-y-3">
                            ${randomTopics.map(topic => 
                                `<div class="flex items-center">
                                    <span class="text-blue-600 mr-3">🔍</span>
                                    <span class="text-blue-700">${topic}</span>
                                </div>`
                            ).join('')}
                        </div>
                    </div>
                    
                    <div class="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-6">
                        <h5 class="font-semibold text-purple-800 mb-4 text-center">💡 Current Trends</h5>
                        <div class="space-y-3">
                            <div class="flex items-center">
                                <span class="text-purple-600 mr-3">📊</span>
                                <span class="text-purple-700">${currentTrend} is gaining momentum</span>
                            </div>
                            <div class="flex items-center">
                                <span class="text-purple-600 mr-3">⚡</span>
                                <span class="text-purple-700">AI-powered recruitment tools</span>
                            </div>
                            <div class="flex items-center">
                                <span class="text-purple-600 mr-3">🌍</span>
                                <span class="text-purple-700">Global talent acquisition</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
                    <h5 class="text-lg font-semibold text-yellow-800 mb-3">💬 Ask Me Anything!</h5>
                    <p class="text-yellow-700 mb-3">I can provide personalized insights on any recruitment topic. Try asking about specific challenges, industry trends, or best practices!</p>
                    <div class="bg-white border-l-4 border-yellow-300 pl-3 py-2 rounded-r mt-3">
                        <p class="text-sm text-yellow-800"><strong>💡 Market Insight:</strong> ${randomInsight}</p>
                    </div>
                </div>
            </div>
        `;
    }
}

// Initialize the page with enhanced features
document.addEventListener('DOMContentLoaded', function() {
    const chatInput = document.getElementById('chat-input');
    
    // Add enter key support
    chatInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            askAlly();
        }
    });
    
    // Add input animation
    chatInput.addEventListener('focus', function() {
        this.parentElement.classList.add('ring-2', 'ring-indigo-300');
    });
    
    chatInput.addEventListener('blur', function() {
        this.parentElement.classList.remove('ring-2', 'ring-indigo-300');
    });
    
    // Add character counter
    chatInput.addEventListener('input', function() {
        const maxLength = 500;
        const currentLength = this.value.length;
        
        // Remove existing counter
        let counter = this.parentElement.querySelector('.char-counter');
        if (!counter) {
            counter = document.createElement('div');
            counter.className = 'char-counter absolute top-2 right-2 text-xs text-gray-400';
            this.parentElement.appendChild(counter);
        }
        
        counter.textContent = `${currentLength}/${maxLength}`;
        
        if (currentLength > maxLength * 0.8) {
            counter.className = 'char-counter absolute top-2 right-2 text-xs text-orange-500';
        } else {
            counter.className = 'char-counter absolute top-2 right-2 text-xs text-gray-400';
        }
    });
    

});
