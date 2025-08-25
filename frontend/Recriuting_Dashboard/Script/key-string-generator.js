// Key String Generator JavaScript - Fixed Version

document.addEventListener('DOMContentLoaded', function() {
    console.log('=== DOM CONTENT LOADED ===');
    console.log('Key string generator script loaded successfully');
    
    // Get DOM elements
    const jobDescriptionInput = document.getElementById('job-description');
    const generateBtn = document.getElementById('generate-btn');
    const successMessage = document.getElementById('success-message');
    const resultsSection = document.getElementById('results-section');
    const keyStringsList = document.getElementById('key-strings-list');
    const booleanSearch = document.getElementById('boolean-search');
    
    // Debug: Check if all elements are found
    console.log('Elements found:');
    console.log('- jobDescriptionInput:', jobDescriptionInput);
    console.log('- generateBtn:', generateBtn);
    console.log('- successMessage:', successMessage);
    console.log('- resultsSection:', resultsSection);
    console.log('- keyStringsList:', keyStringsList);
    console.log('- booleanSearch:', booleanSearch);
    
    // Initialize the generator
    function initGenerator() {
        // Clear results initially
        resultsSection.classList.add('hidden');
        successMessage.classList.add('hidden');
        
        // Clear any existing content
        keyStringsList.innerHTML = '';
        booleanSearch.textContent = '';
    }
    
    // Call AI API to generate key strings from job description
    async function generateKeyStringsFromJobDescription(jobDescription) {
        console.log('=== API CALL STARTED ===');
        console.log('Calling API for job description:', jobDescription.substring(0, 100) + '...');
        console.log('API endpoint: /api/generate-key-strings-job');
        
        try {
            console.log('Making fetch request...');
            const response = await fetch('/api/generate-key-strings-job', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    job_description: jobDescription,
                    user_name: 'Scott Smith' // Default user, can be made dynamic later
                })
            });
            console.log('API response received!');
            console.log('API response status:', response.status);
            console.log('API response ok:', response.ok);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            console.log('Parsing response JSON...');
            const result = await response.json();
            console.log('Parsed result:', result);
            console.log('Result success:', result.success);
            
            if (result.success) {
                console.log('API call successful, returning response');
                return result.response;
            } else {
                console.error('API call failed:', result.error);
                throw new Error(result.error || 'Failed to generate key strings');
            }
            
        } catch (error) {
            console.error('Error calling AI API:', error);
            throw error;
        }
    }
    
    // Display boolean search terms individually with copy buttons
    function displayBooleanSearchTerms(booleanTerms) {
        console.log('=== DISPLAY FUNCTION STARTED ===');
        console.log('Boolean terms received:', booleanTerms);
        console.log('Boolean terms length:', booleanTerms.length);
        
        if (!booleanSearch) {
            console.error('ERROR: booleanSearch element not found!');
            return;
        }
        
        // Clear existing content
        booleanSearch.innerHTML = '';
        console.log('Cleared booleanSearch element');
        
        // Add header
        const header = document.createElement('div');
        header.className = 'mb-4 text-center';
        header.innerHTML = `
            <h3 class="text-lg font-semibold text-slate-800 mb-2">LinkedIn Boolean Search Terms</h3>
            <p class="text-sm text-slate-600">Click the copy icon next to each search term to copy it</p>
        `;
        booleanSearch.appendChild(header);
        console.log('Header added');
        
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
            button.className = 'ml-4 p-2 text-blue-600 bg-green-100 rounded-lg transition-colors';
            
            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.className = 'ml-4 p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors';
            }, 2000);
        });
    }
    
    // Generate key strings
    async function generateKeyStrings() {
        console.log('=== GENERATE KEY STRINGS FUNCTION STARTED ===');
        console.log('Generate key strings function called!');
        
        // Check if elements exist
        if (!jobDescriptionInput) {
            console.error('ERROR: jobDescriptionInput element not found!');
            return;
        }
        if (!generateBtn) {
            console.error('ERROR: generateBtn element not found!');
            return;
        }
        
        const jobDescription = jobDescriptionInput.value.trim();
        console.log('Job description length:', jobDescription.length);
        console.log('Job description preview:', jobDescription.substring(0, 100) + '...');
        
        if (!jobDescription) {
            console.log('No job description provided, showing alert');
            alert('Please paste a job description first.');
            return;
        }
        
        // Show loading state
        generateBtn.innerHTML = `
            <span class="flex items-center">
                <svg class="animate-spin w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing with AI...
            </span>
        `;
        generateBtn.disabled = true;
        
        try {
            console.log('=== CALLING AI API ===');
            // Call AI API to generate key strings
            const aiResponse = await generateKeyStringsFromJobDescription(jobDescription);
            console.log('=== AI API CALL COMPLETED ===');
            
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
            
            console.log('=== DISPLAYING RESULTS ===');
            console.log('Boolean search terms to display:', parsedResponse.boolean_search_terms);
            
            // Display Boolean search terms individually
            displayBooleanSearchTerms(parsedResponse.boolean_search_terms);
            console.log('Boolean search terms displayed');
            
            // Hide key strings section since we only want Boolean terms
            keyStringsList.innerHTML = '';
            keyStringsList.innerHTML = `
                <div class="col-span-full text-center py-8 text-slate-600">
                    <div class="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                        <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                    </div>
                    <p class="text-lg font-medium text-slate-700 mb-2">LinkedIn Boolean Search Terms Generated!</p>
                    <p class="text-slate-500">Generated ${parsedResponse.boolean_search_terms.length} unique search terms. Click the copy icon next to each to copy it</p>
                </div>
            `;
            
            console.log('=== SHOWING SUCCESS ===');
            console.log('Success message element:', successMessage);
            console.log('Results section element:', resultsSection);
            
            // Show success message and results
            successMessage.classList.remove('hidden');
            resultsSection.classList.remove('hidden');
            console.log('Success message and results section shown');
            
            // Scroll to results smoothly
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            console.log('Scrolled to results');
            
        } catch (error) {
            console.error('=== ERROR OCCURRED ===');
            console.error('Error generating key strings:', error);
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
            alert(`Error: ${error.message || 'An error occurred while generating key strings. Please try again.'}`);
        } finally {
            // Reset button
            generateBtn.innerHTML = `
                <span class="flex items-center">
                    <svg class="w-7 h-7 mr-4 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                    </svg>
                    Generate Key Strings
                </span>
            `;
            generateBtn.disabled = false;
        }
    }
    
    // Event listeners
    generateBtn.addEventListener('click', generateKeyStrings);
    console.log('Event listener attached to generate button');
    
    // Allow Enter key in textarea
    jobDescriptionInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.ctrlKey) {
            generateKeyStrings();
        }
    });
    
    // Initialize generator
    initGenerator();
    console.log('Key string generator initialized');
});
