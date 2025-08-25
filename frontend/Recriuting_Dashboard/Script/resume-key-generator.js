// Resume Key Generator JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const fileDisplay = document.getElementById('file-display');
    const fileName = document.getElementById('file-name');
    const fileSize = document.getElementById('file-size');
    const removeFile = document.getElementById('remove-file');
    const uploadSuccess = document.getElementById('upload-success');
    const showTextCheckbox = document.getElementById('show-text-checkbox');
    const extractedTextSection = document.getElementById('extracted-text-section');
    const extractedText = document.getElementById('extracted-text');
    const generateBtn = document.getElementById('generate-btn');
    const generationSuccess = document.getElementById('generation-success');
    const resultsSection = document.getElementById('results-section');
    const keywordsList = document.getElementById('keywords-list');
    const booleanSearch = document.getElementById('boolean-search');
    
    let uploadedFile = null;
    let extractedContent = '';
    
    // Call AI API to generate key strings from resume text
    async function generateKeyStringsFromResume(resumeText) {
        try {
            const response = await fetch('/api/generate-key-strings-resume', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    resume_text: resumeText,
                    user_name: 'Scott Smith' // Default user, can be made dynamic later
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            if (result.success) {
                return result.response;
            } else {
                throw new Error(result.error || 'Failed to generate key strings');
            }
            
        } catch (error) {
            console.error('Error calling AI API:', error);
            throw error;
        }
    }
    
    // Initialize the generator
    function initGenerator() {
        // Clear results initially
        resultsSection.classList.add('hidden');
        uploadSuccess.classList.add('hidden');
        generationSuccess.classList.add('hidden');
        extractedTextSection.classList.add('hidden');
        fileDisplay.classList.add('hidden');
        
        // Clear any existing content
        keywordsList.innerHTML = '';
        booleanSearch.textContent = '';
        extractedText.textContent = '';
        
        // Disable generate button initially
        generateBtn.disabled = true;
    }
    
    // Handle file upload
    function handleFileUpload(file) {
        if (file.type !== 'application/pdf') {
            alert('Please upload a PDF file.');
            return;
        }
        
        if (file.size > 200 * 1024 * 1024) { // 200MB limit
            alert('File size must be less than 200MB.');
            return;
        }
        
        uploadedFile = file;
        
        // Display file info
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        fileDisplay.classList.remove('hidden');
        
        // Extract text from PDF
        extractTextFromPDF(file);
    }
    
    // Extract text from PDF using backend API
    async function extractTextFromPDF(file) {
        // Show loading state
        generateBtn.disabled = true;
        generateBtn.textContent = 'Extracting text...';
        
        try {
            // Create FormData to send the file
            const formData = new FormData();
            formData.append('pdf_file', file);
            
            // Call the backend API to extract text
            const response = await fetch('/api/extract-pdf-text', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                // Store the extracted text
                extractedContent = result.extracted_text;
                
                // Show success message
                uploadSuccess.classList.remove('hidden');
                
                // Enable generate button
                generateBtn.disabled = false;
                generateBtn.textContent = 'Generate Key Strings';
                
                // Show extracted text if checkbox is checked
                if (showTextCheckbox.checked) {
                    showExtractedText();
                }
                
                // Scroll to success message
                uploadSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                console.log('PDF text extracted successfully:', extractedContent.length, 'characters');
                
            } else {
                throw new Error(result.error || 'Failed to extract text from PDF');
            }
            
        } catch (error) {
            console.error('Error extracting PDF text:', error);
            alert(`Error extracting text: ${error.message || 'Please try again.'}`);
            generateBtn.disabled = true;
            generateBtn.textContent = 'Generate Key Strings';
        }
    }
    

    

    

    
    // Show extracted text
    function showExtractedText() {
        if (extractedContent) {
            extractedText.textContent = extractedContent.substring(0, 500) + (extractedContent.length > 500 ? '...' : '');
            extractedTextSection.classList.remove('hidden');
        }
    }
    
    // Extract key strings from resume text
    function extractKeyStrings(resumeText) {
        const keyStrings = [];
        
        // Split text into words and clean them
        const words = resumeText
            .toLowerCase()
            .replace(/[^\w\s]/g, ' ') // Remove punctuation
            .split(/\s+/)
            .filter(word => word.length > 2); // Filter out very short words
        
        // Extract meaningful terms based on patterns
        const meaningfulTerms = new Set();
        
        // Look for job titles and roles (capitalized words)
        const capitalizedWords = resumeText.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [];
        capitalizedWords.forEach(word => {
            if (word.length > 3 && !isCommonWord(word)) {
                meaningfulTerms.add(word);
            }
        });
        
        // Look for technical terms and skills
        const technicalPatterns = [
            /\b[A-Z]{2,}(?:\s+[A-Z]{2,})*\b/g, // Acronyms like "API", "SQL", "AWS"
            /\b(?:Bachelor|Master|PhD|BSc|MSc|MBA|degree|certification|certified)\b/gi,
            /\b(?:software|platform|tool|system|technology|framework|library)\b/gi,
            /\b(?:management|leadership|strategy|planning|analysis|development|design)\b/gi
        ];
        
        technicalPatterns.forEach(pattern => {
            const matches = resumeText.match(pattern) || [];
            matches.forEach(match => {
                if (match.length > 3) {
                    meaningfulTerms.add(match);
                }
            });
        });
        
        // Look for industry-specific terms
        const industryPatterns = [
            /\b(?:machine learning|artificial intelligence|data science|computer vision|nlp|natural language processing)\b/gi,
            /\b(?:software engineering|web development|mobile development|cloud computing|devops)\b/gi,
            /\b(?:python|javascript|java|c\+\+|react|angular|vue|node\.js|django|flask)\b/gi,
            /\b(?:aws|azure|gcp|docker|kubernetes|jenkins|git|jira|confluence)\b/gi,
            /\b(?:tensorflow|pytorch|scikit-learn|pandas|numpy|matplotlib|seaborn)\b/gi
        ];
        
        industryPatterns.forEach(pattern => {
            const matches = resumeText.match(pattern) || [];
            matches.forEach(match => {
                meaningfulTerms.add(match);
            });
        });
        
        // Convert Set to Array and clean up
        const allTerms = Array.from(meaningfulTerms)
            .map(term => term.trim())
            .filter(term => term.length > 2 && !isCommonWord(term))
            .sort((a, b) => b.length - a.length); // Sort by length (longer terms first)
        
        return allTerms;
    }
    
    // Check if a word is a common word that shouldn't be included
    function isCommonWord(word) {
        const commonWords = [
            'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
            'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before',
            'after', 'above', 'below', 'between', 'among', 'within', 'without',
            'this', 'that', 'these', 'those', 'is', 'are', 'was', 'were', 'be',
            'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
            'would', 'could', 'should', 'may', 'might', 'can', 'must', 'shall',
            'a', 'an', 'all', 'any', 'each', 'every', 'few', 'many', 'much',
            'some', 'such', 'no', 'none', 'other', 'several', 'various', 'very'
        ];
        return commonWords.includes(word.toLowerCase());
    }
    
    // Generate boolean search terms
    function generateBooleanSearch(keyStrings) {
        if (keyStrings.length === 0) return 'No search terms generated.';
        
        // Group terms by similarity and length
        const shortTerms = keyStrings.filter(term => term.split(' ').length === 1);
        const mediumTerms = keyStrings.filter(term => term.split(' ').length === 2);
        const longTerms = keyStrings.filter(term => term.split(' ').length >= 3);
        
        // Build boolean search string with logical grouping
        let booleanString = '';
        
        // Add short terms (single words) as OR group
        if (shortTerms.length > 0) {
            const shortGroup = shortTerms.slice(0, 8); // Limit to 8 terms
            booleanString += `("${shortGroup.join('" OR "')}")`;
        }
        
        // Add medium terms (2-word phrases) as separate OR group
        if (mediumTerms.length > 0) {
            if (booleanString) booleanString += ' AND ';
            const mediumGroup = mediumTerms.slice(0, 6); // Limit to 6 terms
            booleanString += `("${mediumTerms.join('" OR "')}")`;
        }
        
        // Add long terms (3+ word phrases) as separate OR group
        if (longTerms.length > 0) {
            if (booleanString) booleanString += ' AND ';
            const longGroup = longTerms.slice(0, 4); // Limit to 4 terms
            booleanString += `("${longTerms.join('" OR "')}")`;
        }
        
        return booleanString;
    }
    
    // Display keywords with beautiful styling
    function displayKeywords(keywords) {
        keywordsList.innerHTML = '';
        
        if (keywords.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'col-span-full text-center py-12 text-slate-500';
            noResults.innerHTML = `
                <div class="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-slate-200 to-slate-300 rounded-full flex items-center justify-center">
                    <svg class="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"></path>
                    </svg>
                </div>
                <p class="text-xl font-medium text-slate-600 mb-2">No keywords found</p>
                <p class="text-slate-500">Try uploading a different resume</p>
            `;
            keywordsList.appendChild(noResults);
            return;
        }
        
        keywords.forEach((keyword, index) => {
            const keywordElement = document.createElement('div');
            keywordElement.className = 'group relative bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 text-slate-800 px-5 py-4 rounded-2xl text-base font-semibold border-2 border-blue-200/50 hover:border-blue-400 hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105 hover:-translate-y-1 backdrop-blur-sm';
            keywordElement.style.animationDelay = `${index * 0.1}s`;
            keywordElement.style.opacity = '0';
            keywordElement.style.transform = 'translateY(20px)';
            
            // Add copy icon
            const copyIcon = document.createElement('div');
            copyIcon.className = 'absolute top-2 right-2 w-6 h-6 bg-white/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-75 group-hover:scale-100';
            copyIcon.innerHTML = `
                <svg class="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                </svg>
            `;
            
            keywordElement.appendChild(copyIcon);
            keywordElement.textContent = keyword;
            
            // Add copy functionality
            keywordElement.addEventListener('click', () => {
                navigator.clipboard.writeText(keyword).then(() => {
                    // Show copied feedback with enhanced animation
                    const originalText = keywordElement.textContent;
                    const originalClasses = keywordElement.className;
                    
                    keywordElement.textContent = 'Copied! ✓';
                    keywordElement.className = 'group relative bg-gradient-to-br from-green-100 via-emerald-100 to-green-200 text-green-800 px-5 py-4 rounded-2xl text-base font-bold border-2 border-green-300 transition-all duration-300 transform scale-110 shadow-2xl';
                    
                    // Add success icon
                    const successIcon = document.createElement('div');
                    successIcon.className = 'absolute top-2 right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center';
                    successIcon.innerHTML = `
                        <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                    `;
                    keywordElement.appendChild(successIcon);
                    
                    setTimeout(() => {
                        keywordElement.textContent = originalText;
                        keywordElement.className = originalClasses;
                        keywordElement.appendChild(copyIcon);
                    }, 2000);
                });
            });
            
            // Add tooltip
            keywordElement.title = 'Click to copy this keyword';
            
            keywordsList.appendChild(keywordElement);
            
            // Animate in with staggered delay
            setTimeout(() => {
                keywordElement.style.opacity = '1';
                keywordElement.style.transform = 'translateY(0)';
            }, 100 + (index * 100));
        });
    }
    
    // Display boolean search terms
    function displayBooleanSearch(booleanString) {
        booleanSearch.textContent = booleanString;
        
        // Add copy button for boolean search
        const copyButton = document.createElement('button');
        copyButton.className = 'mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium';
        copyButton.textContent = 'Copy Boolean Search';
        copyButton.onclick = () => {
            navigator.clipboard.writeText(booleanString).then(() => {
                copyButton.textContent = 'Copied! ✓';
                copyButton.className = 'mt-4 px-4 py-2 bg-green-600 text-white rounded-lg transition-colors text-sm font-medium';
                setTimeout(() => {
                    copyButton.textContent = 'Copy Boolean Search';
                    copyButton.className = 'mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium';
                }, 2000);
            });
        };
        
        // Remove existing copy button if any
        const existingButton = booleanSearch.parentNode.querySelector('button');
        if (existingButton) {
            existingButton.remove();
        }
        
        booleanSearch.parentNode.appendChild(copyButton);
    }
    
    // Display boolean search terms individually with copy buttons
    function displayBooleanSearchTerms(booleanTerms) {
        // Clear existing content
        booleanSearch.innerHTML = '';
        
        // Add header
        const header = document.createElement('div');
        header.className = 'mb-4 text-center';
        header.innerHTML = `
            <h3 class="text-lg font-semibold text-slate-800 mb-2">LinkedIn Boolean Search Terms</h3>
            <p class="text-sm text-slate-600">Click the copy icon next to each search term to copy it</p>
        `;
        booleanSearch.appendChild(header);
        
        // Display each Boolean term individually
        booleanTerms.forEach((term, index) => {
            const termContainer = document.createElement('div');
            termContainer.className = 'mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 hover:border-blue-300 transition-all duration-300';
            
            // Format the term with proper quotes
            const formattedTerm = term.replace(/"/g, '"').replace(/'/g, '"');
            
            termContainer.innerHTML = `
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <p class="text-sm text-slate-600 mb-1">Search Term ${index + 1}:</p>
                        <p class="font-mono text-sm text-slate-800 leading-relaxed">${formattedTerm}</p>
                    </div>
                    <button class="ml-4 p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors" 
                            onclick="copyToClipboard('${formattedTerm.replace(/'/g, "\\'")}', this)" 
                            title="Copy this search term">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                        </svg>
                    </button>
                </div>
            `;
            
            booleanSearch.appendChild(termContainer);
        });
    }
    
    // Copy to clipboard function
    window.copyToClipboard = function(text, button) {
        navigator.clipboard.writeText(text).then(() => {
            // Show success feedback
            const originalHTML = button.innerHTML;
            button.innerHTML = `
                <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
            `;
            button.className = 'ml-4 p-2 text-green-600 bg-green-100 rounded-lg transition-colors';
            
            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.className = 'ml-4 p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors';
            }, 2000);
        });
    }
    
    // Generate key strings
    async function generateKeyStrings() {
        if (!extractedContent) {
            alert('Please upload a resume first.');
            return;
        }
        
        // Show loading state
        generateBtn.textContent = 'Analyzing with AI...';
        generateBtn.disabled = true;
        
        try {
            // Call AI API to generate key strings
            const aiResponse = await generateKeyStringsFromResume(extractedContent);
            
            // Debug: Log the raw AI response
            console.log('Raw AI Response:', aiResponse);
            console.log('AI Response Type:', typeof aiResponse);
            
            // Parse AI response
            let parsedResponse;
            try {
                // Try to parse as JSON
                if (typeof aiResponse === 'string') {
                    // Clean the response - remove any markdown formatting or extra text
                    let cleanedResponse = aiResponse.trim();
                    
                    // Look for JSON object in the response
                    const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        cleanedResponse = jsonMatch[0];
                    }
                    
                    console.log('Cleaned Response:', cleanedResponse);
                    parsedResponse = JSON.parse(cleanedResponse);
                } else {
                    parsedResponse = aiResponse;
                }
            } catch (parseError) {
                console.error('Failed to parse AI response:', parseError);
                console.error('Raw response that failed:', aiResponse);
                
                // Try to extract Boolean search terms from raw text
                const booleanTermsMatch = aiResponse.match(/\(".*?"\s+OR\s+".*?"\)\s+AND\s+\(".*?"\s+OR\s+".*?"\)[^"]*(?:\(".*?"\s+OR\s+".*?"\))?/g);
                if (booleanTermsMatch) {
                    parsedResponse = {
                        boolean_search_terms: booleanTermsMatch
                    };
                } else {
                    throw new Error(`Invalid AI response format. Response: ${aiResponse.substring(0, 200)}...`);
                }
            }
            
            // Check if we have Boolean search terms
            if (!parsedResponse.boolean_search_terms || parsedResponse.boolean_search_terms.length === 0) {
                console.error('Parsed response missing boolean_search_terms:', parsedResponse);
                
                // Try to extract Boolean terms from the raw response if parsing failed
                const booleanTermsMatch = aiResponse.match(/\(".*?"\s+OR\s+".*?"\)\s+AND\s+\(".*?"\s+OR\s+".*?"\)[^"]*(?:\(".*?"\s+OR\s+".*?"\))?/g);
                if (booleanTermsMatch && booleanTermsMatch.length > 0) {
                    console.log('Extracted Boolean terms using regex:', booleanTermsMatch);
                    parsedResponse.boolean_search_terms = booleanTermsMatch;
                } else {
                    throw new Error(`No Boolean search terms found. AI Response: ${aiResponse.substring(0, 300)}...`);
                }
            }
            
            // Display Boolean search terms individually
            displayBooleanSearchTerms(parsedResponse.boolean_search_terms);
            
            // Hide keywords section since we only want Boolean terms
            keywordsList.innerHTML = '';
            keywordsList.innerHTML = `
                <div class="col-span-full text-center py-8 text-slate-600">
                    <div class="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                        <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                    </div>
                    <p class="text-lg font-medium text-slate-700 mb-2">LinkedIn Boolean Search Terms Generated!</p>
                    <p class="text-slate-500">Generated 4-5 unique search terms. Click the copy icon next to each to copy it</p>
                </div>
            `;
            
            // Show success message and results
            generationSuccess.classList.remove('hidden');
            resultsSection.classList.remove('hidden');
            
            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            
        } catch (error) {
            console.error('Error generating key strings:', error);
            alert(`Error: ${error.message || 'An error occurred while generating key strings. Please try again.'}`);
        } finally {
            // Reset button
            generateBtn.textContent = 'Generate Key Strings';
            generateBtn.disabled = false;
        }
    }
    
    // Format file size
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
    
    // Event listeners
    browseBtn.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
        }
    });
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('border-blue-400', 'bg-blue-50/50');
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('border-blue-400', 'bg-blue-50/50');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('border-blue-400', 'bg-blue-50/50');
        
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    });
    
    removeFile.addEventListener('click', () => {
        uploadedFile = null;
        extractedContent = '';
        fileDisplay.classList.add('hidden');
        uploadSuccess.classList.add('hidden');
        generationSuccess.classList.add('hidden');
        extractedTextSection.classList.add('hidden');
        resultsSection.classList.add('hidden');
        generateBtn.disabled = true;
        fileInput.value = '';
        showTextCheckbox.checked = false;
    });
    
    showTextCheckbox.addEventListener('change', () => {
        if (showTextCheckbox.checked && extractedContent) {
            showExtractedText();
        } else {
            extractedTextSection.classList.add('hidden');
        }
    });
    
    generateBtn.addEventListener('click', generateKeyStrings);
    
    // Initialize generator
    initGenerator();
});
