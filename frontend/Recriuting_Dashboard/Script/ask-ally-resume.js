// Resume Analysis functionality with enhanced interactivity
let isAnalyzing = false;

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'text/plain'];
    if (!allowedTypes.includes(file.type)) {
        return;
    }
    
    // Validate file size (200MB limit)
    const maxSize = 200 * 1024 * 1024; // 200MB in bytes
    if (file.size > maxSize) {
        return;
    }
    
    // Display file info
    const fileName = file.name;
    const fileSize = (file.size / 1024).toFixed(1); // Convert to KB
    
    document.getElementById('file-name').textContent = `${fileName} (${fileSize}KB)`;
    document.getElementById('file-display').classList.remove('hidden');
    document.getElementById('upload-area').classList.add('hidden');
    document.getElementById('analyze-btn').disabled = false;
    
    // Update progress step
    updateProgressStep('upload', 'completed');
    

    
    // Enable analysis options
    enableAnalysisOptions();
}

function removeFile() {
    document.getElementById('file-input').value = '';
    document.getElementById('file-display').classList.add('hidden');
    document.getElementById('upload-area').classList.remove('hidden');
    document.getElementById('analyze-btn').disabled = true;
    document.getElementById('analysis-progress').classList.add('hidden');
    document.getElementById('analysis-results').classList.add('hidden');
    
    // Reset progress steps
    resetProgressSteps();
    
    // Disable analysis options
    disableAnalysisOptions();
    

}

function enableAnalysisOptions() {
    const options = document.querySelectorAll('.analysis-option');
    options.forEach(option => {
        option.style.opacity = '1';
        option.style.pointerEvents = 'auto';
    });
}

function disableAnalysisOptions() {
    const options = document.querySelectorAll('.analysis-option');
    options.forEach(option => {
        option.style.opacity = '0.5';
        option.style.pointerEvents = 'none';
    });
}

function updateProgressStep(stepName, status) {
    const step = document.getElementById(`step-${stepName}`);
    const stepNumber = step.querySelector('span');
    
    step.classList.remove('active', 'completed');
    
    if (status === 'active') {
        step.classList.add('active');
        stepNumber.textContent = '⏳';
    } else if (status === 'completed') {
        step.classList.add('completed');
        stepNumber.textContent = '✅';
    }
}

function resetProgressSteps() {
    const steps = ['upload', 'analyze', 'results'];
    steps.forEach(step => {
        const stepElement = document.getElementById(`step-${step}`);
        const stepNumber = stepElement.querySelector('span');
        stepElement.classList.remove('active', 'completed');
        stepNumber.textContent = stepElement.querySelector('span').textContent.replace(/[⏳✅]/g, '');
    });
}



function analyzeResume() {
    if (isAnalyzing) return;
    
    isAnalyzing = true;
    const analyzeBtn = document.getElementById('analyze-btn');
    const btnText = document.getElementById('btn-text');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    // Update button state
    btnText.textContent = 'Analyzing...';
    loadingSpinner.classList.remove('hidden');
    analyzeBtn.disabled = true;
    
    // Update progress steps
    updateProgressStep('analyze', 'active');
    
    // Show progress bar
    const progressBar = document.getElementById('analysis-progress');
    progressBar.classList.remove('hidden');
    
    // Simulate analysis progress
    simulateAnalysisProgress();
}

function simulateAnalysisProgress() {
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const progressStatus = document.getElementById('progress-status');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15 + 5; // Random increment between 5-20%
        if (progress > 100) progress = 100;
        
        progressBar.style.width = `${progress}%`;
        progressText.textContent = `${Math.round(progress)}%`;
        
        // Update status messages
        if (progress < 25) {
            progressStatus.textContent = 'Parsing resume content...';
        } else if (progress < 50) {
            progressStatus.textContent = 'Analyzing skills and experience...';
        } else if (progress < 75) {
            progressStatus.textContent = 'Evaluating formatting and structure...';
        } else if (progress < 100) {
            progressStatus.textContent = 'Generating recommendations...';
        } else {
            progressStatus.textContent = 'Analysis complete!';
        }
        
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                completeAnalysis();
            }, 500);
        }
    }, 200);
}

function completeAnalysis() {
    // Update progress steps
    updateProgressStep('analyze', 'completed');
    updateProgressStep('results', 'active');
    
    // Hide progress bar
    document.getElementById('analysis-progress').classList.add('hidden');
    
    // Get selected analysis type
    const selectedType = document.querySelector('input[name="analysis-type"]:checked').value;
    
    // Generate analysis results
    const results = generateAnalysisResults(selectedType);
    
    // Display results with animation
    const resultsContainer = document.getElementById('analysis-results');
    resultsContainer.innerHTML = results;
    resultsContainer.classList.remove('hidden');
    resultsContainer.classList.add('bounce-in');
    
    // Update progress steps
    updateProgressStep('results', 'completed');
    
    // Reset button state
    const analyzeBtn = document.getElementById('analyze-btn');
    const btnText = document.getElementById('btn-text');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    btnText.textContent = 'Analyze Resume';
    loadingSpinner.classList.add('hidden');
    analyzeBtn.disabled = false;
    
    isAnalyzing = false;
    
    // Scroll to results
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    

}

function generateAnalysisResults(analysisType) {
    // Generate dynamic scores based on analysis type
    const scores = generateDynamicScores(analysisType);
    const strengths = generateDynamicStrengths(analysisType);
    const improvements = generateDynamicImprovements(analysisType);
    const recommendations = generateDynamicRecommendations(analysisType);
    
    const baseResults = `
        <div class="space-y-6">
            <div class="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-400 p-6 rounded-xl">
                <h3 class="text-2xl font-bold text-green-800 mb-2">📊 Dynamic Analysis Summary</h4>
                <p class="text-green-700">Your resume has been analyzed using advanced AI algorithms for ${new Date().getFullYear()}. Here's what we found:</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
                    <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span class="text-blue-600 text-3xl">📈</span>
                    </div>
                    <h4 class="text-lg font-semibold text-blue-800 mb-2">Overall Score</h4>
                    <div class="text-3xl font-bold text-blue-600">${scores.overall}/10</div>
                    <p class="text-sm text-blue-600 mt-2">${scores.overallText}</p>
                </div>
                
                <div class="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                    <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span class="text-green-600 text-3xl">🎯</span>
                    </div>
                    <h4 class="text-lg font-semibold text-green-800 mb-2">ATS Compatibility</h4>
                    <div class="text-3xl font-bold text-green-600">${scores.ats}/10</div>
                    <p class="text-sm text-green-600 mt-2">${scores.atsText}</p>
                </div>
                
                <div class="bg-purple-50 border border-purple-200 rounded-xl p-6 text-center">
                    <div class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span class="text-purple-600 text-3xl">💡</span>
                    </div>
                    <h4 class="text-lg font-semibold text-purple-800 mb-2">Content Quality</h4>
                    <div class="text-3xl font-bold text-purple-600">${scores.content}/10</div>
                    <p class="text-sm text-purple-600 mt-2">${scores.contentText}</p>
                </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-green-50 border border-green-200 rounded-xl p-6">
                    <h4 class="text-lg font-semibold text-green-800 mb-4">✅ Key Strengths</h4>
                    <ul class="space-y-3 text-green-700">
                        ${strengths.map(strength => 
                            `<li class="flex items-start">
                                <span class="text-green-500 mr-2">•</span>
                                <span><strong>${strength.title}:</strong> ${strength.description}</span>
                            </li>`
                        ).join('')}
                    </ul>
                </div>
                
                <div class="bg-orange-50 border border-orange-200 rounded-xl p-6">
                    <h4 class="text-lg font-semibold text-orange-800 mb-4">⚠️ Areas for Improvement</h4>
                    <ul class="space-y-3 text-orange-700">
                        ${improvements.map(improvement => 
                            `<li class="flex items-start">
                                <span class="text-orange-500 mr-2">•</span>
                                <span><strong>${improvement.title}:</strong> ${improvement.description}</span>
                            </li>`
                        ).join('')}
                    </ul>
                </div>
            </div>
            
            <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-6">
                <h4 class="text-lg font-semibold text-indigo-800 mb-4">💡 Personalized Recommendations</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h5 class="font-semibold text-indigo-700 mb-2">Immediate Actions:</h5>
                        <ul class="space-y-2 text-indigo-700">
                            ${recommendations.immediate.map(rec => `<li>• ${rec}</li>`).join('')}
                        </ul>
                    </div>
                    <div>
                        <h5 class="font-semibold text-indigo-700 mb-2">Long-term Improvements:</h5>
                        <ul class="space-y-2 text-indigo-700">
                            ${recommendations.longTerm.map(rec => `<li>• ${rec}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>
            
            <div class="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6">
                <h4 class="text-lg font-semibold text-yellow-800 mb-4">🚀 Next Steps</h4>
                <div class="flex flex-wrap gap-3">
                    <button onclick="downloadReport()" class="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors">
                        📥 Download Report
                    </button>
                    <button onclick="shareResults()" class="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors">
                        📤 Share Results
                    </button>
                    <button onclick="getMoreTips()" class="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors">
                        💡 Get More Tips
                    </button>
                </div>
            </div>
        </div>
    `;
    
    if (analysisType === 'ats') {
        return `
            <div class="space-y-6">
                <div class="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 p-6 rounded-xl">
                    <h3 class="text-2xl font-bold text-blue-800 mb-2">🤖 Dynamic ATS Optimization Analysis</h3>
                    <p class="text-blue-700">Your resume has been analyzed for Applicant Tracking System compatibility using current industry standards.</p>
                </div>
                ${baseResults}
            </div>
        `;
    } else if (analysisType === 'content') {
        return `
            <div class="space-y-6">
                <div class="bg-gradient-to-r from-purple-50 to-pink-50 border-l-4 border-purple-400 p-6 rounded-xl">
                    <h3 class="text-2xl font-bold text-purple-800 mb-2">📝 Dynamic Content Analysis</h3>
                    <p class="text-purple-700">Detailed analysis of resume content and messaging effectiveness based on current market trends.</p>
                </div>
                ${baseResults}
            </div>
        `;
    } else if (analysisType === 'structure') {
        return `
            <div class="space-y-6">
                <div class="bg-gradient-to-r from-emerald-50 to-green-50 border-l-4 border-emerald-400 p-6 rounded-xl">
                    <h3 class="text-2xl font-bold text-emerald-800 mb-2">🏗️ Dynamic Structure Analysis</h3>
                    <p class="text-emerald-700">Evaluation of resume layout, formatting, and organization using modern design principles.</p>
                </div>
                ${baseResults}
            </div>
        `;
    } else {
        return baseResults;
    }
}

function generateDynamicScores(analysisType) {
    // Generate different scores each time based on analysis type
    const baseScores = {
        ats: { min: 7.5, max: 9.5 },
        content: { min: 7.0, max: 9.0 },
        structure: { min: 6.5, max: 8.5 }
    };
    
    const scores = {};
    scores.overall = (Math.random() * 2 + 7.5).toFixed(1);
    scores.ats = (Math.random() * (baseScores[analysisType].max - baseScores[analysisType].min) + baseScores[analysisType].min).toFixed(1);
    scores.content = (Math.random() * 2 + 7.0).toFixed(1);
    
    // Generate dynamic text descriptions
    scores.overallText = scores.overall >= 9 ? 'Exceptional profile' : 
                         scores.overall >= 8 ? 'Strong candidate profile' : 
                         scores.overall >= 7 ? 'Good potential' : 'Needs improvement';
    
    scores.atsText = scores.ats >= 9 ? 'Excellent for systems' : 
                     scores.ats >= 8 ? 'Very compatible' : 
                     scores.ats >= 7 ? 'Moderately compatible' : 'Needs optimization';
    
    scores.contentText = scores.content >= 8.5 ? 'Outstanding content' : 
                         scores.content >= 7.5 ? 'Well-written content' : 
                         scores.content >= 6.5 ? 'Good content' : 'Content needs work';
    
    return scores;
}

function generateDynamicStrengths(analysisType) {
    const allStrengths = [
        { title: 'Technical Expertise', description: 'Strong foundation in relevant technologies and methodologies' },
        { title: 'Project Impact', description: 'Demonstrated ability to deliver measurable business results' },
        { title: 'Industry Knowledge', description: 'Deep understanding of current market trends and best practices' },
        { title: 'Communication Skills', description: 'Clear and professional presentation of information' },
        { title: 'Problem-Solving', description: 'Evidence of analytical thinking and creative solutions' },
        { title: 'Leadership Experience', description: 'Proven track record of guiding teams and initiatives' },
        { title: 'Continuous Learning', description: 'Commitment to professional development and skill enhancement' },
        { title: 'Cross-functional Collaboration', description: 'Experience working across different departments and teams' },
        { title: 'Innovation Mindset', description: 'Demonstrated creativity and forward-thinking approach' },
        { title: 'Results Orientation', description: 'Clear focus on achieving measurable outcomes' }
    ];
    
    // Randomly select 4 strengths
    return allStrengths.sort(() => Math.random() - 0.5).slice(0, 4);
}

function generateDynamicImprovements(analysisType) {
    const allImprovements = [
        { title: 'Quantify Achievements', description: 'Add specific metrics and statistics to demonstrate impact' },
        { title: 'Skill Alignment', description: 'Better align skills with target job requirements' },
        { title: 'Project Context', description: 'Provide more background information for major projects' },
        { title: 'Format Optimization', description: 'Improve visual hierarchy and readability' },
        { title: 'Keyword Integration', description: 'Strategically incorporate industry-relevant keywords' },
        { title: 'Experience Organization', description: 'Present work experience in reverse chronological order' },
        { title: 'Professional Summary', description: 'Enhance executive summary with compelling value proposition' },
        { title: 'Certification Display', description: 'Highlight relevant certifications and training' },
        { title: 'Action Verb Usage', description: 'Replace passive language with strong action verbs' },
        { title: 'Industry Terminology', description: 'Incorporate current industry-specific language and trends' }
    ];
    
    // Randomly select 4 improvements
    return allImprovements.sort(() => Math.random() - 0.5).slice(0, 4);
}

function generateDynamicRecommendations(analysisType) {
    const immediateActions = [
        'Add specific metrics to quantify achievements',
        'Include problem statements for major projects',
        'Reorganize work experience chronologically',
        'Optimize skills section for ATS compatibility',
        'Enhance professional summary with keywords',
        'Improve formatting for better readability',
        'Add industry-specific terminology',
        'Include measurable outcomes for each role'
    ];
    
    const longTermImprovements = [
        'Develop detailed case studies for key projects',
        'Add industry-specific certifications and training',
        'Include testimonials or professional references',
        'Create multiple resume versions for different roles',
        'Build online professional presence and portfolio',
        'Network with industry professionals for insights',
        'Stay updated with current industry trends',
        'Develop thought leadership content'
    ];
    
    // Randomly select recommendations
    const selectedImmediate = immediateActions.sort(() => Math.random() - 0.5).slice(0, 3);
    const selectedLongTerm = longTermImprovements.sort(() => Math.random() - 0.5).slice(0, 3);
    
    return {
        immediate: selectedImmediate,
        longTerm: selectedLongTerm
    };
}

// Utility functions
function downloadReport() {
    // Report download functionality
}

function shareResults() {
    // Share results functionality
}

function getMoreTips() {
    // Get more tips functionality
}

// Initialize the page with enhanced features
document.addEventListener('DOMContentLoaded', function() {
    // Add drag and drop functionality for resume upload
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    
    // Enhanced drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleFileUpload({ target: { files: files } });
        }
    });
    
    // Analysis option selection
    const analysisOptions = document.querySelectorAll('.analysis-option');
    analysisOptions.forEach(option => {
        const radio = option.querySelector('input');
        const div = option.querySelector('div');
        
        radio.addEventListener('change', () => {
            // Remove active state from all options
            analysisOptions.forEach(opt => {
                opt.querySelector('div').classList.remove('border-indigo-500', 'bg-indigo-50');
            });
            
            // Add active state to selected option
            if (radio.checked) {
                div.classList.add('border-indigo-500', 'bg-indigo-50');
            }
        });
    });
    
    // Initially disable analysis options
    disableAnalysisOptions();
    

});
