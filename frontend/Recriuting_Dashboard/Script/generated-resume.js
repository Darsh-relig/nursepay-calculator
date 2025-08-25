document.addEventListener('DOMContentLoaded', function () {
    // --- Generated Resume Form Elements ---
    const generatedResumeForm = document.getElementById('generated-resume-form');
    const candidateSelect = document.getElementById('candidate-select');
    const candidateInfo = document.getElementById('candidate-info');
    const candidateDetails = document.getElementById('candidate-details');
    const detectedField = document.getElementById('detected-field');
    const generateResumeBtn = document.getElementById('generate-resume-btn');

    // --- Sample Candidate Data ---
    // In a real application, this would come from an API or database
    const candidates = {
        'candidate1': {
            name: 'Darsh Chintan Shah',
            email: '10102003darsh@gmail.com',
            phone: '09624685400',
            gender: 'Male',
            address: 'xyz',
            field: 'IT/Software Development',
            education: 'Bachelors, Btech (CSE), 2021-2025, Indus University',
            projects: [
                'Traffic Eye - Real-time surveillance, traffic violation detection, YOLOv8, OCR, automated offender identification, email alerts',
                'Nifty50 Intelligent Daily Updates - Generating trading insights, fetching OHLCV data, computing indicators, classifying sentiment',
                'Jarvis Assistant (Voice + LLAMA) - Voice-controlled AI assistant, desktop automation, launching apps, sending emails, camera use, hands-free interaction, built in Python'
            ]
        },
        'candidate2': {
            name: 'John Doe',
            email: 'john.doe@email.com',
            phone: '+1 (555) 123-4567',
            gender: 'Male',
            address: 'New York, NY',
            field: 'Marketing & Communications',
            education: 'Masters, MBA, 2018-2020, Harvard Business School',
            projects: [
                'Digital Marketing Campaign - Increased conversion rates by 45% through targeted social media campaigns',
                'Brand Strategy Development - Led rebranding initiative for Fortune 500 company'
            ]
        },
        'candidate3': {
            name: 'Jane Smith',
            email: 'jane.smith@email.com',
            phone: '+1 (555) 987-6543',
            gender: 'Female',
            address: 'San Francisco, CA',
            field: 'Data Science & Analytics',
            education: 'PhD, Computer Science, 2015-2019, Stanford University',
            projects: [
                'Machine Learning Pipeline - Built automated ML pipeline reducing processing time by 60%',
                'Predictive Analytics Model - Developed customer churn prediction model with 92% accuracy'
            ]
        },
        'candidate4': {
            name: 'Mike Johnson',
            email: 'mike.j@email.com',
            phone: '+1 (555) 456-7890',
            gender: 'Male',
            address: 'Austin, TX',
            field: 'Product Management',
            education: 'Bachelors, Business Administration, 2016-2020, University of Texas',
            projects: [
                'Product Launch Strategy - Successfully launched 3 new products generating $2M in revenue',
                'User Experience Optimization - Improved user satisfaction scores from 7.2 to 8.8'
            ]
        }
    };

    // --- Candidate Selection Handling ---
    candidateSelect.addEventListener('change', () => {
        const selectedValue = candidateSelect.value;
        
        if (selectedValue && candidates[selectedValue]) {
            const candidate = candidates[selectedValue];
            
            // Show candidate info
            candidateInfo.classList.remove('hidden');
            
            // Populate candidate details
            candidateDetails.innerHTML = `
                <div class="space-y-3">
                    <div class="flex items-center gap-3">
                        <span class="text-sm font-medium text-gray-600">Name:</span>
                        <span class="text-gray-800 font-semibold">${candidate.name}</span>
                    </div>
                    <div class="flex items-center gap-3">
                        <span class="text-sm font-medium text-gray-600">Email:</span>
                        <a href="mailto:${candidate.email}" class="text-indigo-600 hover:text-indigo-700 underline">${candidate.email}</a>
                    </div>
                    <div class="flex items-center gap-3">
                        <span class="text-sm font-medium text-gray-600">Phone:</span>
                        <span class="text-gray-800">${candidate.phone}</span>
                    </div>
                    <div class="flex items-center gap-3">
                        <span class="text-sm font-medium text-gray-600">Gender:</span>
                        <span class="text-gray-800">${candidate.gender}</span>
                    </div>
                    <div class="flex items-center gap-3">
                        <span class="text-sm font-medium text-gray-600">Address:</span>
                        <span class="text-gray-800">${candidate.address}</span>
                    </div>
                </div>
                <div class="space-y-3">
                    <div class="flex items-start gap-3">
                        <span class="text-sm font-medium text-gray-600">Education:</span>
                        <span class="text-gray-800">${candidate.education}</span>
                    </div>
                    <div class="flex items-start gap-3">
                        <span class="text-sm font-medium text-gray-600">Projects:</span>
                        <div class="space-y-2">
                            ${candidate.projects.map(project => `
                                <div class="text-sm text-gray-800 bg-white/60 p-2 rounded-lg border border-gray-200 hover:bg-white/90 hover:border-green-300 transition-all duration-300 transform hover:translate-x-1">
                                    ${project}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
            
            // Update detected field
            detectedField.textContent = candidate.field;
            
            // Enable generate button
            generateResumeBtn.disabled = false;
            
            // Add animation
            candidateInfo.classList.add('animate-slide-in-right');
            setTimeout(() => {
                candidateInfo.classList.remove('animate-slide-in-right');
            }, 500);
            
            // Show success notification
            showNotification(`Selected candidate: ${candidate.name}`, 'success');
        } else {
            candidateInfo.classList.add('hidden');
            generateResumeBtn.disabled = true;
        }
    });

    // --- Form Submission ---
    generatedResumeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!candidateSelect.value) {
            showNotification('Please select a candidate.', 'error');
            return;
        }
        
        const selectedCandidate = candidates[candidateSelect.value];
        
        // Show loading state
        generateResumeBtn.disabled = true;
        generateResumeBtn.innerHTML = `
            <svg class="w-6 h-6 animate-spin" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            Generating Resume...
        `;
        
        // Simulate API call for resume generation
        setTimeout(() => {
            showNotification(`Resume generated successfully for ${selectedCandidate.name}!`, 'success');
            
            // Reset button
            generateResumeBtn.disabled = false;
            generateResumeBtn.innerHTML = `
                <svg class="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                </svg>
                Generate Resume
            `;
            
            // Show download option (in real app, this would trigger download)
            showDownloadOption(selectedCandidate.name);
        }, 2000);
    });

    // --- Download Option Display ---
    function showDownloadOption(candidateName) {
        // Remove existing download option
        const existingDownload = document.querySelector('.download-option');
        if (existingDownload) {
            existingDownload.remove();
        }
        
        // Create download option
        const downloadOption = document.createElement('div');
        downloadOption.className = 'download-option mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-200 animate-scale-in';
        downloadOption.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <span class="text-green-800 font-medium">Resume ready for download</span>
                </div>
                <button class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-300">
                    Download PDF
                </button>
            </div>
        `;
        
        // Add to form
        generatedResumeForm.appendChild(downloadOption);
        
        // Auto remove after 10 seconds
        setTimeout(() => {
            if (downloadOption.parentNode) {
                downloadOption.classList.add('animate-fade-out');
                setTimeout(() => {
                    downloadOption.remove();
                }, 300);
            }
        }, 10000);
    }

    // --- Notification System ---
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification fixed top-24 right-6 z-50 px-6 py-4 rounded-xl shadow-2xl transform transition-all duration-300 translate-x-full`;
        
        const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
        const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
        
        notification.innerHTML = `
            <div class="flex items-center gap-3 text-white">
                <span class="text-xl font-bold">${icon}</span>
                <span class="font-medium">${message}</span>
            </div>
        `;
        
        notification.classList.add(bgColor);
        
        // Add to DOM
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    // --- Initialize ---
    // Set initial state
    generateResumeBtn.disabled = true;
    
    // Add enhanced CSS for animations and styling
    const style = document.createElement('style');
    style.textContent = `
        .animate-scale-in {
            animation: scaleIn 0.3s ease-out;
        }
        
        .animate-fade-out {
            animation: fadeOut 0.3s ease-out;
        }
        
        @keyframes scaleIn {
            from {
                opacity: 0;
                transform: scale(0.9);
            }
            to {
                opacity: 1;
                transform: scale(1);
            }
        }
        
        @keyframes fadeOut {
            from {
                opacity: 1;
                transform: scale(1);
            }
            to {
                opacity: 0;
                transform: scale(0.9);
            }
        }
        
        .notification {
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .download-option {
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        
        .download-option:hover {
            transform: translateY(-1px);
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
            transition: all 0.3s ease;
        }
    `;
    document.head.appendChild(style);
});
