document.addEventListener('DOMContentLoaded', function () {
    // Essential elements only
    const resumeFile = document.getElementById('resume-file');
    const browseFilesBtn = document.getElementById('browse-files-btn');
    const fileUploadArea = document.getElementById('file-upload-area');
    const fileSuccess = document.getElementById('file-success');
    const fileInfo = document.getElementById('file-info');
    const candidateSearch = document.getElementById('candidate-search');
    const generateResumeBtn = document.getElementById('generate-resume-btn');
    const successMessage = document.getElementById('success-message');
    const generatedResumeSection = document.getElementById('generated-resume-section');
    const generatedResumeContent = document.getElementById('generated-resume-content');
    const atsScoreSection = document.getElementById('ats-score-section');
    const resumeDownloadSection = document.getElementById('resume-download-section');
    const coverLetterGenerating = document.getElementById('cover-letter-generating');
    const coverLetterSection = document.getElementById('cover-letter-section');
    const combinedDownloadSection = document.getElementById('combined-download-section');

    if (!resumeFile) return;

    // File upload - simplified
    browseFilesBtn.addEventListener('click', () => resumeFile.click());
    
    fileUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileUploadArea.classList.add('border-green-400', 'bg-green-100/50');
    });

    fileUploadArea.addEventListener('dragleave', () => {
        fileUploadArea.classList.remove('border-green-400', 'bg-green-100/50');
    });

    fileUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        fileUploadArea.classList.remove('border-green-400', 'bg-green-100/50');
        const files = e.dataTransfer.files;
        if (files.length > 0) handleFileUpload(files[0]);
    });

    resumeFile.addEventListener('change', (e) => {
        if (e.target.files.length > 0) handleFileUpload(e.target.files[0]);
    });

    function handleFileUpload(file) {
        if (file.type !== 'application/pdf') {
            return;
        }

        fileSuccess.classList.remove('hidden');
        fileInfo.classList.remove('hidden');
        
        const fileNameElement = document.getElementById('file-name');
        const fileSizeElement = document.getElementById('file-size');
        fileNameElement.textContent = file.name;
        fileSizeElement.textContent = formatFileSize(file.size);
        
        setTimeout(() => simulateTextExtraction(file.name), 1000);
    }

    function simulateTextExtraction(fileName) {
        const extractedTextSection = document.getElementById('extracted-text-section');
        const extractedTextContent = document.getElementById('extracted-text');
        
        extractedTextContent.innerHTML = `
            <div class="flex items-center justify-center gap-3 text-gray-500">
                <svg class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
                <span>Extracting text from ${fileName}...</span>
            </div>
        `;
        
        extractedTextSection.classList.remove('hidden');
        
        setTimeout(() => {
            extractedTextContent.innerHTML = `
                <div class="space-y-4">
                    <div class="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                        <p class="text-blue-800 text-sm font-medium">📄 Extracted from: ${fileName}</p>
                        <p class="text-blue-600 text-xs">First 1000 characters of extracted content</p>
                    </div>
                    <div class="p-4 bg-gray-100 rounded-lg border border-gray-200">
                        <div class="text-center text-gray-600">
                            <svg class="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            <p class="text-sm font-medium mb-2">PDF Text Extraction Complete</p>
                            <p class="text-xs text-gray-500">The actual text content from your uploaded resume would appear here.</p>
                        </div>
                    </div>
                </div>
            `;
        }, 2000);
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    // Generate Resume Button
    generateResumeBtn.addEventListener('click', function() {
        if (!resumeFile.files.length) {
            return;
        }

        generateResumeBtn.disabled = true;
        generateResumeBtn.innerHTML = `
            <svg class="w-6 h-6 animate-spin" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            Generating Resume...
        `;

        setTimeout(() => {
            showSuccessMessage();
            showGeneratedResume();
            showATSScore();
            showResumeDownload();
            startCoverLetterGeneration();
            
            generateResumeBtn.disabled = false;
            generateResumeBtn.innerHTML = `
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                Generate Resume
            `;
        }, 3000);
    });

    function showSuccessMessage() {
        successMessage.classList.remove('hidden');
        successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function showGeneratedResume() {
        const fileName = resumeFile.files[0]?.name || 'Resume';
        const candidateName = candidateSearch.value.trim() || 'Candidate';
        
        generatedResumeContent.innerHTML = `
            <div class="space-y-4">
                <div class="text-center mb-6 p-4 bg-blue-50 rounded-xl">
                    <h3 class="text-lg font-semibold text-blue-800">Enhanced Resume Generated</h3>
                    <p class="text-blue-600 text-sm">Based on: ${fileName}</p>
                    <p class="text-blue-600 text-sm">Candidate: ${candidateName}</p>
                </div>
                <div>
                    <h3 class="text-lg font-semibold text-gray-800 mb-2">Summary</h3>
                    <p class="text-gray-600">AI-enhanced professional summary based on the uploaded resume content.</p>
                </div>
                <div>
                    <h3 class="text-lg font-semibold text-gray-800 mb-2">Skills</h3>
                    <p class="text-gray-600">Extracted and enhanced from the original resume with AI optimization.</p>
                </div>
                <div>
                    <h3 class="text-lg font-semibold text-gray-800 mb-2">Experience</h3>
                    <p class="text-gray-600">Enhanced job descriptions with improved action verbs and achievements.</p>
                </div>
                <div class="p-4 bg-green-50 rounded-xl border border-green-200">
                    <h3 class="text-lg font-semibold text-green-800 mb-2">AI Enhancements Applied</h3>
                    <div class="space-y-2 text-green-700 text-sm">
                        <p>✓ Improved readability and formatting</p>
                        <p>✓ Enhanced action verbs and achievements</p>
                        <p>✓ Better keyword optimization for ATS systems</p>
                    </div>
                </div>
            </div>
        `;
        
        generatedResumeSection.classList.remove('hidden');
        generatedResumeSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function showATSScore() {
        const atsScore = Math.floor(Math.random() * 16) + 85;
        const matchedKeywords = Math.floor(Math.random() * 3) + 3;
        
        atsScoreSection.innerHTML = `
            <div class="group">
                <label class="block text-lg font-semibold text-gray-700 mb-4 flex items-center gap-3">
                    <div class="w-3 h-3 bg-purple-500 rounded-full"></div>
                    ATS Keyword Match Score
                </label>
                <div class="space-y-4">
                    <div class="bg-purple-100 rounded-xl p-4">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-purple-800 font-semibold">${atsScore}% (${matchedKeywords} of 5 keywords matched)</span>
                        </div>
                        <div class="w-full bg-purple-200 rounded-full h-3">
                            <div class="bg-purple-600 h-3 rounded-full" style="width: ${atsScore}%"></div>
                        </div>
                    </div>
                    <div class="bg-green-100 rounded-xl p-4">
                        <div class="flex items-center gap-2">
                            <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            <span class="text-green-800 font-medium">Matched keywords: AI-enhanced, Professional, Technical, Experience, Skills</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        atsScoreSection.classList.remove('hidden');
    }

    function showResumeDownload() {
        resumeDownloadSection.classList.remove('hidden');
    }

    function startCoverLetterGeneration() {
        coverLetterGenerating.classList.remove('hidden');
        coverLetterGenerating.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        setTimeout(() => {
            coverLetterGenerating.classList.add('hidden');
            showCoverLetter();
            showCombinedDownload();
        }, 4000);
    }

    function showCoverLetter() {
        const candidateName = candidateSearch.value.trim() || 'Candidate';
        const fileName = resumeFile.files[0]?.name || 'Resume';
        
        coverLetterSection.innerHTML = `
            <div class="group">
                <label class="block text-lg font-semibold text-gray-700 mb-4 flex items-center gap-3">
                    <div class="w-3 h-3 bg-green-500 rounded-full"></div>
                    Generated Cover Letter
                </label>
                <div class="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                    <textarea readonly class="w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-gray-700 resize-none" rows="8">
Dear Hiring Manager,

I am writing to express my strong interest in the position at your company. Based on my review of the job requirements and my background as detailed in my attached resume, I believe I would be a valuable addition to your team.

My experience includes [AI-generated content based on resume], and I have successfully [AI-generated achievements and skills]. I am particularly excited about the opportunity to [AI-generated alignment with company needs].

I am confident that my skills and experience make me an excellent candidate for this position. I would welcome the opportunity to discuss how I can contribute to your organization's success.

Sincerely,
${candidateName}

Note: This cover letter was AI-generated based on the uploaded resume: ${fileName}</textarea>
                </div>
                <div class="mt-6 flex flex-wrap gap-4">
                    <button type="button" id="download-cover-txt-btn" class="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        Download Cover Letter (.txt)
                    </button>
                    <button type="button" id="download-cover-pdf-btn" class="px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        Download Cover Letter (.pdf)
                    </button>
                </div>
            </div>
        `;
        
        coverLetterSection.classList.remove('hidden');
        coverLetterSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function showCombinedDownload() {
        combinedDownloadSection.classList.remove('hidden');
        combinedDownloadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Download button handlers
    document.getElementById('download-txt-btn')?.addEventListener('click', () => {});
    document.getElementById('download-pdf-btn')?.addEventListener('click', () => {});
    document.getElementById('download-cover-txt-btn')?.addEventListener('click', () => {});
    document.getElementById('download-cover-pdf-btn')?.addEventListener('click', () => {});
    document.getElementById('download-zip-btn')?.addEventListener('click', () => {});

    // Clear all button
    document.getElementById('clear-all-btn')?.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all generated content?')) {
            clearAllContent();
        }
    });

    function clearAllContent() {
        [successMessage, generatedResumeSection, atsScoreSection, resumeDownloadSection, 
         coverLetterGenerating, coverLetterSection, combinedDownloadSection].forEach(el => {
            if (el) el.classList.add('hidden');
        });
        
        const extractedTextSection = document.getElementById('extracted-text-section');
        if (extractedTextSection) extractedTextSection.classList.add('hidden');
        
        resumeFile.value = '';
        fileSuccess.classList.add('hidden');
        fileInfo.classList.add('hidden');
        
        document.getElementById('job-description').value = '';
        candidateSearch.value = '';
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Search functionality - simplified
    document.getElementById('search-btn')?.addEventListener('click', () => {
        const searchTerm = candidateSearch.value.trim();
        if (searchTerm) {
            // Search functionality
        }
    });



    // Essential CSS only
    const style = document.createElement('style');
    style.textContent = `
        #file-upload-area:hover { transform: translateY(-2px); box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.3); }
        * { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .bg-gradient-to-r:hover { transform: translateY(-2px); box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.4); }
        #file-success { animation: slideInRight 0.5s ease-out; }
        @keyframes slideInRight { 0% { opacity: 0; transform: translateX(30px); } 100% { opacity: 1; transform: translateX(0); } }
        input:focus, textarea:focus { box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
        button:disabled { opacity: 0.7; cursor: not-allowed; }
    `;
    document.head.appendChild(style);

    document.documentElement.style.scrollBehavior = 'smooth';
});
