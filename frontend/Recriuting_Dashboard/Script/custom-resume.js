document.addEventListener('DOMContentLoaded', function () {
    // --- Custom Resume Form Elements ---
    const customResumeForm = document.getElementById('custom-resume-form');
    const resumeFileInput = document.getElementById('resume-file-input');
    const fileUploadArea = document.getElementById('file-upload-area');
    const fileUploadDefault = document.getElementById('file-upload-default');
    const fileUploadSelected = document.getElementById('file-upload-selected');
    const selectedFileName = document.getElementById('selected-file-name');
    const selectedFileSize = document.getElementById('selected-file-size');
    const changeFileBtn = document.getElementById('change-file-btn');
    const createCustomResumeBtn = document.getElementById('create-custom-resume-btn');
    const jobDescription = document.getElementById('job-description');
    const charCount = document.getElementById('char-count');

    // --- File Upload Handling ---
    function handleFileUpload(files) {
        if (files.length > 0) {
            const file = files[0];
            
            // Validate file type
            if (file.type !== 'application/pdf') {
                showNotification('Please select a PDF file only.', 'error');
                return;
            }
            
            // Validate file size (200MB limit)
            if (file.size > 200 * 1024 * 1024) {
                showNotification('File size must be less than 200MB.', 'error');
                return;
            }
            
            // Update UI to show selected file
            selectedFileName.textContent = file.name;
            selectedFileSize.textContent = formatFileSize(file.size);
            
            fileUploadDefault.classList.add('hidden');
            fileUploadSelected.classList.remove('hidden');
            
            // Enable submit button
            createCustomResumeBtn.disabled = false;
            
            // Add success styling
            fileUploadArea.classList.add('border-green-400', 'bg-green-50/90');
            fileUploadArea.classList.remove('border-indigo-300', 'bg-indigo-50/80');
            
            // Add file-selected class for enhanced styling
            fileUploadArea.classList.add('file-selected');
        }
    }

    // File size formatting
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // --- Drag and Drop Functionality ---
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, unhighlight, false);
    });

    function highlight() {
        fileUploadArea.classList.add('highlight');
    }

    function unhighlight() {
        fileUploadArea.classList.remove('highlight');
        if (resumeFileInput.files.length === 0) {
            fileUploadArea.classList.add('border-indigo-300', 'bg-indigo-50/80');
        }
    }

    // Handle file drop
    fileUploadArea.addEventListener('drop', (e) => {
        handleFileUpload(e.dataTransfer.files);
    }, false);

    // Handle file input change
    resumeFileInput.addEventListener('change', () => {
        handleFileUpload(resumeFileInput.files);
    });

    // Change file button
    changeFileBtn.addEventListener('click', () => {
        resumeFileInput.value = '';
        fileUploadDefault.classList.remove('hidden');
        fileUploadSelected.classList.add('hidden');
        createCustomResumeBtn.disabled = true;
        
        // Reset styling
        fileUploadArea.classList.remove('border-green-400', 'bg-green-50/90', 'file-selected');
        fileUploadArea.classList.add('border-indigo-300', 'bg-indigo-50/80');
    });

    // --- Character Count for Job Description ---
    jobDescription.addEventListener('input', () => {
        const count = jobDescription.value.length;
        charCount.textContent = `${count} characters`;
        
        if (count > 1000) {
            charCount.classList.add('text-red-500');
        } else {
            charCount.classList.remove('text-red-500');
        }
    });

    // --- Form Submission ---
    customResumeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!resumeFileInput.files[0]) {
            showNotification('Please upload a resume file.', 'error');
            return;
        }
        
        // Show loading state
        createCustomResumeBtn.disabled = true;
        createCustomResumeBtn.innerHTML = `
            <svg class="w-6 h-6 animate-spin" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            Creating Resume...
        `;
        
        // Simulate API call
        setTimeout(() => {
            showNotification('Custom resume created successfully!', 'success');
            
            // Reset form
            customResumeForm.reset();
            resumeFileInput.value = '';
            fileUploadDefault.classList.remove('hidden');
            fileUploadSelected.classList.add('hidden');
            createCustomResumeBtn.disabled = true;
            
            // Reset styling
            fileUploadArea.classList.remove('border-green-400', 'bg-green-50/90', 'file-selected');
            fileUploadArea.classList.add('border-indigo-300', 'bg-indigo-50/80');
            
            // Reset button
            createCustomResumeBtn.disabled = false;
            createCustomResumeBtn.innerHTML = `
                <svg class="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                Create Custom Resume
            `;
        }, 2000);
    });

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
    createCustomResumeBtn.disabled = true;
    
    // Add enhanced CSS for file upload states
    const style = document.createElement('style');
    style.textContent = `
        .file-upload-area.file-selected {
            border-color: #10b981;
            background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
        }
        
        .file-upload-area.file-selected::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(45deg, transparent 30%, rgba(16, 185, 129, 0.1) 50%, transparent 70%);
            animation: shimmer 2s infinite;
        }
        
        @keyframes shimmer {
            0% {
                transform: translateX(-100%);
            }
            100% {
                transform: translateX(100%);
            }
        }
        
        .notification {
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
    `;
    document.head.appendChild(style);
});
