// Interview Questions functionality with enhanced interactivity
let isGenerating = false;

function loadTemplate(templateType) {
    const templates = {
        'data-science': {
            title: 'Data Scientist',
            skills: 'Python, R, SQL, Machine Learning, Statistics, Data Visualization, Pandas, NumPy, Scikit-learn',
            experience: 'mid'
        },
        'software-engineer': {
            title: 'Software Engineer',
            skills: 'Java, Python, JavaScript, Data Structures, Algorithms, System Design, Git, Docker, AWS',
            experience: 'mid'
        },
        'product-manager': {
            title: 'Product Manager',
            skills: 'Product Strategy, User Research, Analytics, Agile, Stakeholder Management, Market Analysis, Roadmapping',
            experience: 'mid'
        },
        'sales': {
            title: 'Sales Representative',
            skills: 'Lead Generation, CRM, Negotiation, Communication, Relationship Building, Sales Strategy, Closing',
            experience: 'entry'
        }
    };
    
    const template = templates[templateType];
    if (template) {
        document.getElementById('job-title').value = template.title;
        document.getElementById('required-skills').value = template.skills;
        document.getElementById('experience-level').value = template.experience;
        
        // Highlight the loaded template
        const templateButtons = document.querySelectorAll('[onclick^="loadTemplate"]');
        templateButtons.forEach(btn => btn.classList.remove('ring-2', 'ring-indigo-500'));
        
        const clickedButton = document.querySelector(`[onclick="loadTemplate('${templateType}')"]`);
        if (clickedButton) {
            clickedButton.classList.add('ring-2', 'ring-indigo-500');
            setTimeout(() => {
                clickedButton.classList.remove('ring-2', 'ring-indigo-500');
            }, 2000);
        }
    }
}

function addQuestionType() {
    const input = document.getElementById('new-question-type');
    const newType = input.value.trim();
    
    if (!newType) {
        return;
    }
    
    // Check if type already exists
    const existingTypes = Array.from(document.querySelectorAll('.question-type-tag')).map(tag => 
        tag.textContent.replace('×', '').trim()
    );
    
    if (existingTypes.includes(newType)) {
        return;
    }
    
    // Create new tag
    const tagsContainer = document.querySelector('.question-type-tag').parentElement;
    const newTag = document.createElement('span');
    newTag.className = 'question-type-tag bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full text-sm flex items-center shadow-sm';
    newTag.innerHTML = `
        ${newType}
        <button onclick="removeTag(this)" class="ml-2 text-indigo-600 hover:text-indigo-800 transition-colors">×</button>
    `;
    
    tagsContainer.appendChild(newTag);
    
    // Clear input
    input.value = '';
    
    // Add animation
    newTag.style.opacity = '0';
    newTag.style.transform = 'scale(0.8)';
    setTimeout(() => {
        newTag.style.transition = 'all 0.3s ease';
        newTag.style.opacity = '1';
        newTag.style.transform = 'scale(1)';
    }, 100);
}

function removeTag(element) {
    const tag = element.parentElement;
    
    // Add removal animation
    tag.style.transition = 'all 0.3s ease';
    tag.style.opacity = '0';
    tag.style.transform = 'scale(0.8)';
    
    setTimeout(() => {
        tag.remove();
    }, 300);
}

function generateQuestions() {
    if (isGenerating) return;
    
    const jobTitle = document.getElementById('job-title').value.trim();
    const experienceLevel = document.getElementById('experience-level').value;
    const skills = document.getElementById('required-skills').value.trim();
    
    if (!jobTitle || !skills) {
        return;
    }
    
    isGenerating = true;
    const generateBtn = document.getElementById('generate-btn');
    const btnText = document.getElementById('btn-text');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    // Update button state
    btnText.textContent = 'Generating...';
    loadingSpinner.classList.remove('hidden');
    generateBtn.disabled = true;
    
    // Show progress bar
    const progressBar = document.getElementById('generation-progress');
    progressBar.classList.remove('hidden');
    
    // Simulate generation progress
    simulateGenerationProgress();
}

function simulateGenerationProgress() {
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
            progressStatus.textContent = 'Analyzing job requirements...';
        } else if (progress < 50) {
            progressStatus.textContent = 'Generating technical questions...';
        } else if (progress < 75) {
            progressStatus.textContent = 'Creating behavioral scenarios...';
        } else if (progress < 100) {
            progressStatus.textContent = 'Finalizing question set...';
        } else {
            progressStatus.textContent = 'Questions generated successfully!';
        }
        
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                completeGeneration();
            }, 500);
        }
    }, 300);
}

function completeGeneration() {
    // Hide progress bar
    document.getElementById('generation-progress').classList.add('hidden');
    
    // Get form values
    const jobTitle = document.getElementById('job-title').value;
    const experienceLevel = document.getElementById('experience-level').value;
    const skills = document.getElementById('required-skills').value;
    
    // Generate questions
    const questions = generateInterviewQuestions(jobTitle, experienceLevel, skills);
    
    // Display questions with animation
    const questionsContainer = document.getElementById('generated-questions');
    questionsContainer.innerHTML = questions;
    questionsContainer.classList.remove('hidden');
    questionsContainer.classList.add('bounce-in');
    
    // Reset button state
    const generateBtn = document.getElementById('generate-btn');
    const btnText = document.getElementById('btn-text');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    btnText.textContent = 'Generate Questions';
    loadingSpinner.classList.add('hidden');
    generateBtn.disabled = false;
    
    isGenerating = false;
    
    // Scroll to questions
    questionsContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function generateInterviewQuestions(jobTitle, experienceLevel, skills) {
    const levelText = experienceLevel === 'entry' ? 'Entry-Level' : 
                    experienceLevel === 'mid' ? 'Mid-Level' : 'Senior-Level';
    
    // Generate dynamic technical questions based on skills and job title
    const technicalQuestions = generateTechnicalQuestions(jobTitle, skills, experienceLevel);
    const behavioralQuestions = generateBehavioralQuestions(experienceLevel);
    const problemScenarios = generateProblemScenarios(jobTitle, experienceLevel);
    
    return `
        <div class="space-y-6">
            <div class="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-400 p-6 rounded-xl">
                <h3 class="text-2xl font-bold text-green-800 mb-2">🎯 Dynamic Interview Questions for ${levelText} ${jobTitle}</h3>
                <p class="text-green-700">Personalized question set generated based on your specific requirements and current market trends for ${new Date().getFullYear()}.</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-blue-50 border border-blue-200 rounded-xl p-6">
                    <h4 class="text-lg font-semibold text-blue-800 mb-4">🔬 Technical Questions</h4>
                    <div class="space-y-4">
                        ${technicalQuestions}
                    </div>
                </div>
                
                <div class="bg-purple-50 border border-purple-200 rounded-xl p-6">
                    <h4 class="text-lg font-semibold text-purple-800 mb-4">🧠 Behavioral Questions</h4>
                    <div class="space-y-4">
                        ${behavioralQuestions}
                    </div>
                </div>
            </div>
            
            <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-6">
                <h4 class="text-lg font-semibold text-indigo-800 mb-4">💡 Problem-Solving Scenarios</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    ${problemScenarios}
                </div>
            </div>
            
            <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <h4 class="text-lg font-semibold text-yellow-800 mb-4">🚀 Next Steps & Tips</h4>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="text-center">
                        <div class="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                            <span class="text-yellow-600 text-xl">📝</span>
                        </div>
                        <p class="text-sm text-yellow-700">Customize questions based on specific role requirements</p>
                    </div>
                    <div class="text-center">
                        <div class="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                            <span class="text-yellow-600 text-xl">⏱️</span>
                        </div>
                        <p class="text-sm text-yellow-700">Allocate appropriate time for each question type</p>
                    </div>
                    <div class="text-center">
                        <div class="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                            <span class="text-yellow-600 text-xl">🔄</span>
                        </div>
                        <p class="text-sm text-yellow-700">Use follow-up questions to dive deeper</p>
                    </div>
                </div>
                
                <div class="mt-6 flex flex-wrap gap-3">
                    <button onclick="exportQuestions()" class="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors">
                        📥 Export Questions
                    </button>
                    <button onclick="shareQuestions()" class="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors">
                        📤 Share Set
                    </button>
                    <button onclick="generateMore()" class="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors">
                        🔄 Generate More
                    </button>
                </div>
            </div>
        </div>
    `;
}

function generateTechnicalQuestions(jobTitle, skills, experienceLevel) {
    const skillArray = skills.toLowerCase().split(',').map(s => s.trim());
    const questions = [];
    
    // Generate questions based on skills mentioned
    if (skillArray.some(s => s.includes('python') || s.includes('ml') || s.includes('ai'))) {
        const aiQuestions = [
            {
                question: "How would you implement a recommendation system using collaborative filtering?",
                expected: "Discuss user-item matrix, similarity metrics, and collaborative approaches",
                followup: "What challenges would you face with sparse data?"
            },
            {
                question: "Explain the concept of overfitting and how you would prevent it in a machine learning model.",
                expected: "Discuss regularization, cross-validation, early stopping, and data augmentation",
                followup: "How would you choose between L1 and L2 regularization?"
            },
            {
                question: "Describe your approach to feature engineering for a classification problem.",
                expected: "Discuss feature selection, transformation, scaling, and domain knowledge integration",
                followup: "What methods would you use to handle categorical variables?"
            }
        ];
        questions.push(...aiQuestions.sort(() => Math.random() - 0.5).slice(0, 2));
    }
    
    if (skillArray.some(s => s.includes('java') || s.includes('spring') || s.includes('backend'))) {
        const javaQuestions = [
            {
                question: "Explain the difference between REST and GraphQL APIs. When would you choose each?",
                expected: "REST for simple CRUD, GraphQL for complex data requirements",
                followup: "How would you handle versioning in both approaches?"
            },
            {
                question: "Describe the Spring Framework's dependency injection and its benefits.",
                expected: "Discuss IoC container, bean lifecycle, and loose coupling advantages",
                followup: "What are the different types of dependency injection?"
            },
            {
                question: "How would you implement caching in a Spring Boot application?",
                expected: "Discuss @Cacheable, cache providers, and cache eviction strategies",
                followup: "What considerations would you have for distributed caching?"
            }
        ];
        questions.push(...javaQuestions.sort(() => Math.random() - 0.5).slice(0, 2));
    }
    
    if (skillArray.some(s => s.includes('javascript') || s.includes('react') || s.includes('frontend'))) {
        const jsQuestions = [
            {
                question: "Describe your approach to state management in a React application.",
                expected: "Discuss useState, useContext, Redux, or other state solutions",
                followup: "How do you handle performance optimization?"
            },
            {
                question: "Explain the concept of closures in JavaScript with a practical example.",
                expected: "Discuss lexical scoping, function scope, and practical use cases",
                followup: "How would you use closures for data privacy?"
            },
            {
                question: "How would you handle asynchronous operations in JavaScript?",
                expected: "Discuss callbacks, promises, async/await, and error handling",
                followup: "What are the advantages of async/await over promises?"
            }
        ];
        questions.push(...jsQuestions.sort(() => Math.random() - 0.5).slice(0, 2));
    }
    
    if (skillArray.some(s => s.includes('sql') || s.includes('database') || s.includes('data'))) {
        const dbQuestions = [
            {
                question: "How would you optimize a slow-running SQL query?",
                expected: "Index analysis, query rewriting, execution plan review",
                followup: "What tools would you use for query analysis?"
            },
            {
                question: "Explain the difference between INNER JOIN and LEFT JOIN with examples.",
                expected: "Discuss matching records, NULL handling, and use cases",
                followup: "When would you use a CROSS JOIN?"
            },
            {
                question: "How would you design a database schema for an e-commerce system?",
                expected: "Discuss normalization, relationships, and performance considerations",
                followup: "What indexing strategy would you implement?"
            }
        ];
        questions.push(...dbQuestions.sort(() => Math.random() - 0.5).slice(0, 2));
    }
    
    // Add generic technical questions based on experience level
    if (experienceLevel === 'entry') {
        const entryQuestions = [
            {
                question: "Walk me through your debugging process when encountering a bug.",
                expected: "Reproduce, isolate, identify root cause, fix, test",
                followup: "What debugging tools are you familiar with?"
            },
            {
                question: "How do you approach learning a new programming language or framework?",
                expected: "Discuss documentation reading, practice projects, and community resources",
                followup: "How do you measure your progress?"
            }
        ];
        questions.push(...entryQuestions.sort(() => Math.random() - 0.5).slice(0, 1));
    } else if (experienceLevel === 'mid') {
        const midQuestions = [
            {
                question: "How do you approach code reviews? What do you look for?",
                expected: "Functionality, readability, performance, security, testing",
                followup: "How do you handle disagreements in code reviews?"
            },
            {
                question: "Describe your testing strategy for a new feature.",
                expected: "Discuss unit tests, integration tests, and test-driven development",
                followup: "How do you ensure good test coverage?"
            }
        ];
        questions.push(...midQuestions.sort(() => Math.random() - 0.5).slice(0, 1));
    } else {
        const seniorQuestions = [
            {
                question: "Describe a time when you had to make a significant architectural decision.",
                expected: "Problem analysis, options evaluation, decision criteria, implementation",
                followup: "What would you do differently now?"
            },
            {
                question: "How would you design a scalable system architecture?",
                expected: "Discuss load balancing, caching, database sharding, and microservices",
                followup: "What trade-offs would you consider?"
            }
        ];
        questions.push(...seniorQuestions.sort(() => Math.random() - 0.5).slice(0, 1));
    }
    
    // Randomize and select 3 questions
    const selectedQuestions = questions.sort(() => Math.random() - 0.5).slice(0, 3);
    
    return selectedQuestions.map((q, index) => `
        <div class="bg-white border-l-4 border-blue-300 pl-4 py-3 rounded-r-lg">
            <p class="font-medium text-gray-800 mb-2">${index + 1}. ${q.question}</p>
            <p class="text-sm text-gray-600 mb-2"><strong>Expected answer:</strong> ${q.expected}</p>
            <p class="text-sm text-blue-600"><strong>Follow-up:</strong> ${q.followup}</p>
        </div>
    `).join('');
}

function generateBehavioralQuestions(experienceLevel) {
    const questions = [
        {
            question: "Tell me about a time when you had to learn a new technology or skill quickly.",
            lookFor: "Learning ability, resourcefulness, time management",
            followup: "How did you apply this knowledge in practice?"
        },
        {
            question: "Describe a situation where you had to work with a difficult team member.",
            lookFor: "Conflict resolution, communication skills, professionalism",
            followup: "What was the outcome and what did you learn?"
        },
        {
            question: "Give me an example of a project that didn't go as planned.",
            lookFor: "Problem-solving, adaptability, lessons learned",
            followup: "How would you approach it differently now?"
        },
        {
            question: "Tell me about a time when you had to make a decision with incomplete information.",
            lookFor: "Decision-making process, risk assessment, communication",
            followup: "How did you validate your decision?"
        },
        {
            question: "Describe a situation where you had to influence others without authority.",
            lookFor: "Leadership, persuasion, relationship building",
            followup: "What strategies did you use?"
        },
        {
            question: "Tell me about a time when you had to adapt to a significant change at work.",
            lookFor: "Adaptability, resilience, change management",
            followup: "How did you help others adapt as well?"
        },
        {
            question: "Describe a situation where you had to prioritize multiple competing deadlines.",
            lookFor: "Time management, prioritization, communication",
            followup: "How did you communicate with stakeholders?"
        }
    ];
    
    // Randomize and select 3 questions
    const selectedQuestions = questions.sort(() => Math.random() - 0.5).slice(0, 3);
    
    return selectedQuestions.map((q, index) => `
        <div class="bg-white border-l-4 border-purple-300 pl-4 py-3 rounded-r-lg">
            <p class="font-medium text-gray-800 mb-2">${index + 1}. ${q.question}</p>
            <p class="text-sm text-gray-600 mb-2"><strong>Look for:</strong> ${q.lookFor}</p>
            <p class="text-sm text-purple-600"><strong>Follow-up:</strong> ${q.followup}</p>
        </div>
    `).join('');
}

function generateProblemScenarios(jobTitle, experienceLevel) {
    const scenarios = [
        {
            title: "System Performance Issue",
            scenario: "Your application is experiencing slow response times during peak hours. How would you diagnose and resolve this?",
            keyPoints: "Performance monitoring, bottleneck identification, scaling strategies"
        },
        {
            title: "Data Security Breach",
            scenario: "You discover a potential data leak in your application. What immediate steps would you take?",
            keyPoints: "Incident response, security assessment, communication protocols"
        },
        {
            title: "Team Conflict Resolution",
            scenario: "Two team members have conflicting approaches to solving a technical problem. How would you facilitate a resolution?",
            keyPoints: "Conflict management, technical evaluation, team collaboration"
        },
        {
            title: "Technology Migration",
            scenario: "You need to migrate a legacy system to modern technology. How would you plan and execute this?",
            keyPoints: "Risk assessment, migration strategy, testing approach"
        },
        {
            title: "Client Requirement Changes",
            scenario: "A client requests significant changes mid-project. How would you handle this situation?",
            keyPoints: "Change management, impact analysis, stakeholder communication"
        },
        {
            title: "Scalability Challenge",
            scenario: "Your application needs to handle 10x more users. What architectural changes would you consider?",
            keyPoints: "Load balancing, caching, database optimization, microservices"
        },
        {
            title: "Quality Assurance Crisis",
            scenario: "A critical bug is discovered in production. How would you manage this crisis?",
            keyPoints: "Incident response, root cause analysis, communication, prevention"
        }
    ];
    
    // Randomize and select 2 scenarios
    const selectedScenarios = scenarios.sort(() => Math.random() - 0.5).slice(0, 2);
    
    return selectedScenarios.map(s => `
        <div class="bg-white border border-indigo-200 rounded-lg p-4">
            <h5 class="font-semibold text-indigo-800 mb-2">${s.title}</h5>
            <p class="text-sm text-gray-700 mb-3">"${s.scenario}"</p>
            <div class="text-xs text-indigo-600">
                <strong>Key points:</strong> ${s.keyPoints}
            </div>
        </div>
    `).join('');
}

// Utility functions
function exportQuestions() {
    // Export questions functionality
}

function shareQuestions() {
    // Share questions functionality
}

function generateMore() {
    // Reset form and generate new questions
    document.getElementById('generated-questions').classList.add('hidden');
    document.getElementById('generation-progress').classList.add('hidden');
}

// Initialize the page with enhanced features
document.addEventListener('DOMContentLoaded', function() {
    // Add enter key support for new question type input
    const newTypeInput = document.getElementById('new-question-type');
    newTypeInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            addQuestionType();
        }
    });
    
    // Add input animations
    const inputs = document.querySelectorAll('.skill-input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('ring-2', 'ring-indigo-300');
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.classList.remove('ring-2', 'ring-indigo-300');
        });
    });
});
