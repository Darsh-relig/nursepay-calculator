// Simple Ask Ally Chat Functionality - Personal AI Assistant
async function askAlly() {
    const question = document.getElementById('chat-input').value.trim();
    if (!question) {
        alert('Please enter a question first!');
        return;
    }

    // Show loading state
    const button = document.getElementById('ask-button');
    const buttonText = document.getElementById('button-text');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    button.disabled = true;
    buttonText.textContent = 'Thinking...';
    loadingSpinner.classList.remove('hidden');

    // Show response area
    const responseArea = document.getElementById('chat-response');
    const responseContent = document.getElementById('response-content');
    
    responseArea.classList.remove('hidden');
    responseContent.innerHTML = `
        <div class="flex items-center justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <span class="ml-3 text-gray-600">Ally is thinking...</span>
        </div>
    `;

    try {
        // Call the AI API
        const response = await fetch('/api/general-chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                question: question,
                user_name: 'Scott Smith'
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            // Display AI response with model info
            const modelInfo = result.model_used ? ` (using ${result.model_used})` : '';
            const tokensInfo = result.tokens_used ? ` • ${result.tokens_used} tokens` : '';
            
            responseContent.innerHTML = `
                <div class="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div class="text-sm text-green-700">
                        ✅ AI Response Generated${modelInfo}${tokensInfo}
                    </div>
                </div>
                ${formatAIResponse(result.response)}
            `;
        } else {
            // Handle error
            responseContent.innerHTML = `
                <div class="text-red-600 p-4">
                    <h3 class="font-semibold mb-2">❌ AI Service Error</h3>
                    <p>${result.error || 'Something went wrong with the AI service'}</p>
                </div>
            `;
        }
        
    } catch (error) {
        console.error('Error calling AI API:', error);
        responseContent.innerHTML = `
            <div class="text-red-600 p-4">
                <h3 class="font-semibold mb-2">❌ Connection Error</h3>
                <p>Unable to connect to AI service. Please check your internet connection and try again.</p>
                <p class="text-sm mt-2">Error details: ${error.message}</p>
            </div>
        `;
    } finally {
        // Reset button state
        button.disabled = false;
        buttonText.textContent = 'Ask Ally';
        loadingSpinner.classList.add('hidden');
        
        // Scroll to response
        responseArea.scrollIntoView({ behavior: 'smooth' });
    }
}

// Format AI response with proper styling
function formatAIResponse(response) {
    if (typeof response === 'string') {
        // Convert markdown-like formatting to HTML
        return response
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/^/, '<p class="text-gray-800 leading-relaxed">')
            .replace(/$/, '</p>');
    }
    return response;
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Ask Ally Personal AI Assistant loaded successfully!');
    
    // Add Enter key support for the textarea
    const chatInput = document.getElementById('chat-input');
    chatInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.ctrlKey) {
            e.preventDefault();
            askAlly();
        }
    });
    
    // Focus on input when page loads
    chatInput.focus();
    
    // Add some helpful placeholder text
    const placeholders = [
        "What's the weather like today?",
        "How do I learn Python programming?",
        "Explain quantum computing in simple terms",
        "What are the best productivity tips?",
        "How do I start a business?",
        "Tell me a joke",
        "What's the meaning of life?",
        "How do I cook the perfect pasta?",
        "Explain machine learning to a beginner",
        "What are the benefits of meditation?"
    ];
    
    // Set a random placeholder
    const randomPlaceholder = placeholders[Math.floor(Math.random() * placeholders.length)];
    chatInput.placeholder = `Ask me anything! Example: ${randomPlaceholder}`;
});
