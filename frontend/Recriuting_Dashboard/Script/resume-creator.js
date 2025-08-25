document.addEventListener('DOMContentLoaded', function () {
    // --- Tab Switching Logic ---
    const tabs = document.querySelectorAll('.sub-nav .tab');
    const contents = document.querySelectorAll('#resume .tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();

            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));

            tab.classList.add('active');
            const targetId = tab.getAttribute('href').substring(1);
            document.getElementById(targetId).classList.add('active');
        });
    });

    // --- Existing Candidate Form Elements ---
    const existingCandidateForm = document.getElementById('existing-candidate-form');
    const candidateSearch = document.getElementById('candidate-search');
    const searchCandidateBtn = document.getElementById('search-candidate-btn');
    const candidateResults = document.getElementById('candidate-results');
    const candidateList = document.getElementById('candidate-list');
    const selectedCandidateInfo = document.getElementById('selected-candidate-info');
    const candidateDetails = document.getElementById('candidate-details');
    const selectedCandidateId = document.getElementById('selected-candidate-id');
    const jobDescription = document.getElementById('job-description');
    const resumeFile = document.getElementById('resume-file');
    const submitBtn = document.getElementById('submit-btn');
    const loadingSection = document.getElementById('loading-section');
    const resultSection = document.getElementById('result-section');
    const errorSection = document.getElementById('error-section');
    const resumePreview = document.getElementById('resume-preview');
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    const createNewBtn = document.getElementById('create-new-btn');
    const errorMessage = document.getElementById('error-message');

    // --- File Upload UI Logic ---
    const fileUpload = document.querySelector('.file-upload');
    const fileHint = fileUpload.querySelector('.file-hint');
    const originalHintText = fileHint.innerHTML;

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        fileUpload.addEventListener(eventName, preventDefaults, false);
    });

    function highlight() {
        fileUpload.classList.add('highlight');
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        fileUpload.addEventListener(eventName, highlight, false);
    });

    function unhighlight() {
        fileUpload.classList.remove('highlight');
    }

    ['dragleave', 'drop'].forEach(eventName => {
        fileUpload.addEventListener(eventName, unhighlight, false);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            resumeFile.files = files;
            fileHint.textContent = `Selected: ${files[0].name}`;
            fileUpload.style.borderColor = '#4f46e5';
        }
    }

    fileUpload.addEventListener('drop', (e) => {
        handleFiles(e.dataTransfer.files);
    }, false);

    resumeFile.addEventListener('change', () => {
        handleFiles(resumeFile.files);
    });

    // --- Candidate Search Functionality ---
    searchCandidateBtn.addEventListener('click', async () => {
        const searchTerm = candidateSearch.value.trim();
        
        if (!searchTerm) {
            showError('Please enter a candidate name to search.');
            return;
        }

        try {
            // Show loading state
            searchCandidateBtn.textContent = '🔍 Searching...';
            searchCandidateBtn.disabled = true;
            
            // Search candidates
            const response = await fetch(`/api/search-candidates?name=${encodeURIComponent(searchTerm)}`);
            const result = await response.json();
            
            if (result.success && result.data) {
                displaySearchResults(result.data);
            } else {
                showError(result.error || 'No candidates found');
                hideSearchResults();
            }
        } catch (error) {
            console.error('Search error:', error);
            showError('Network error. Please try again.');
        } finally {
            searchCandidateBtn.textContent = '🔍 Search';
            searchCandidateBtn.disabled = false;
        }
    });

    function displaySearchResults(candidates) {
        if (candidates.length === 0) {
            candidateList.innerHTML = '<p class="text-gray-500">No candidates found</p>';
        } else {
            candidateList.innerHTML = candidates.map(candidate => `
                <div class="candidate-item p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors" 
                     data-candidate-id="${candidate.id}" data-candidate-name="${candidate.name || 'Unknown'}">
                    <div class="font-medium text-gray-800">${candidate.name || 'Unknown'}</div>
                    <div class="text-sm text-gray-600">${candidate.email || 'No email'}</div>
                    <div class="text-xs text-gray-500">${candidate.current_role || 'No role'} at ${candidate.current_company || 'No company'}</div>
                </div>
            `).join('');
            
            // Add click handlers
            document.querySelectorAll('.candidate-item').forEach(item => {
                item.addEventListener('click', () => selectCandidate(item.dataset.candidateId, item.dataset.candidateName));
            });
        }
        
        candidateResults.classList.remove('hidden');
        selectedCandidateInfo.classList.add('hidden');
    }

    function hideSearchResults() {
        candidateResults.classList.add('hidden');
    }

    function selectCandidate(candidateId, candidateName) {
        selectedCandidateId.value = candidateId;
        candidateDetails.innerHTML = `
            <strong>${candidateName}</strong><br>
            <span class="text-xs">ID: ${candidateId}</span>
        `;
        
        selectedCandidateInfo.classList.remove('hidden');
        candidateResults.classList.add('hidden');
        
        // Clear search field
        candidateSearch.value = '';
    }

    // --- Form Submission ---
    existingCandidateForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate form
        const candidateId = selectedCandidateId.value;
        const jobDesc = jobDescription.value.trim();
        const file = resumeFile.files[0];

        if (!candidateId) {
            showError('Please search and select a candidate first.');
            return;
        }

        if (!jobDesc) {
            showError('Please enter a job description.');
            return;
        }

        if (!file) {
            showError('Please upload a resume file.');
            return;
        }

        // Show loading state
        showLoading();
        hideError();
        hideResult();

        try {
            // Create FormData for file upload
            const formData = new FormData();
            formData.append('candidate_id', candidateId);
            formData.append('job_description', jobDesc);
            formData.append('resume_file', file);

            // Submit to API
            const response = await fetch('/api/create-customized-resume', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                showResult(result);
            } else {
                showError(result.error || 'Failed to create customized resume');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            showError('Network error. Please try again.');
        } finally {
            hideLoading();
        }
    });

    // --- UI State Management ---
    function showLoading() {
        loadingSection.classList.remove('hidden');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating Resume...';
    }

    function hideLoading() {
        loadingSection.classList.add('hidden');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Customized Resume';
    }

    function showResult(result) {
        // Display resume preview
        resumePreview.innerHTML = `<pre class="whitespace-pre-wrap font-mono text-sm">${result.resume_text}</pre>`;
        
        // Store PDF data for download
        downloadPdfBtn.onclick = () => downloadPdf(result.pdf_data, result.candidate_name);
        
        // Show result section
        resultSection.classList.remove('hidden');
    }

    function hideResult() {
        resultSection.classList.add('hidden');
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorSection.classList.remove('hidden');
    }

    function hideError() {
        errorSection.classList.add('hidden');
    }

    // --- PDF Download ---
    function downloadPdf(pdfHexData, candidateName) {
        try {
            // Convert hex back to bytes
            const pdfBytes = new Uint8Array(pdfHexData.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
            
            // Create blob and download
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `customized_resume_${candidateName.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading PDF:', error);
            alert('Error downloading PDF. Please try again.');
        }
    }

    // --- Create New Resume Button ---
    createNewBtn.addEventListener('click', () => {
        // Reset form
        existingCandidateForm.reset();
        fileHint.innerHTML = originalHintText;
        fileUpload.style.borderColor = '#cbd5e1';
        
        // Hide all sections
        hideResult();
        hideError();
        hideSearchResults();
        selectedCandidateInfo.classList.add('hidden');
    });

    // --- Enter key for search ---
    candidateSearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            searchCandidateBtn.click();
        }
    });
});
