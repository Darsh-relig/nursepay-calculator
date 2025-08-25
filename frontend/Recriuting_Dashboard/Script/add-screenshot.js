// Wait for the HTML document to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM Element Selection (Fixed) ---
    const screenshotForm = document.querySelector('#upload-form'); // Changed from '#screenshots form'
    const fileInput = document.querySelector('#file-input');
    const fileUploadArea = document.querySelector('#drop-area'); // Changed from '.file-upload'
    const screenshotGallery = document.querySelector('#gallery'); // Changed from '.screenshot-gallery'
    
    // More specific selectors for input fields
    const employeeNameInput = document.querySelector('input[placeholder="Alice Smith"]');
    const employeeNumberInput = document.querySelector('input[placeholder="E001"]');
    const candidateNameInput = document.querySelector('input[placeholder="e.g., John Doe"]');
    const companyNameInput = document.querySelector('input[placeholder="e.g., Innovate LLC"]');

    // This variable will hold the file selected by the user
    let currentFile = null;

    // --- 2. Drag and Drop Logic ---
    // Prevent default browser behavior for drag events
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
        }, false);
    });

    // Add visual feedback when dragging a file over the drop zone
    ['dragenter', 'dragover'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, () => {
            fileUploadArea.classList.add('border-indigo-500', 'bg-indigo-100/90');
        }, false);
    });

    // Remove visual feedback when the file leaves the drop zone
    ['dragleave', 'drop'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, () => {
            fileUploadArea.classList.remove('border-indigo-500', 'bg-indigo-100/90');
        }, false);
    });

    // Handle the file drop
    fileUploadArea.addEventListener('drop', (e) => {
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            handleFile(droppedFile);
        }
    }, false);

    // --- 3. File Input (Click to Browse) Logic ---
    fileInput.addEventListener('change', (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            handleFile(selectedFile);
        }
    });

    // --- 4. Shared File Handling & Preview Logic ---
    function handleFile(file) {
        // Check if the file is an image
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file (PNG, JPG, JPEG).');
            return;
        }

        // Check file size (20MB limit)
        if (file.size > 20 * 1024 * 1024) {
            alert('File size must be less than 20MB.');
            return;
        }

        currentFile = file; // Store the file for submission
        
        // Use FileReader to show a preview
        const reader = new FileReader();
        reader.onload = () => {
            // Replace the uploader content with the image preview
            fileUploadArea.innerHTML = `
                <div class="mx-auto mb-4">
                    <img src="${reader.result}" alt="Image preview" class="max-w-full max-h-48 rounded-lg shadow-lg mx-auto"/>
                </div>
                <p class="text-sm font-medium text-indigo-700">${file.name}</p>
                <p class="text-xs text-indigo-600 mt-1">Click to change file</p>
            `;
            fileUploadArea.classList.add('border-green-400', 'bg-green-50/80');
            fileUploadArea.classList.remove('border-indigo-300');
        }
        reader.readAsDataURL(file);
    }

    // --- 5. Form Submission Logic ---
    screenshotForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Stop the form from actually submitting

        const employeeName = employeeNameInput.value.trim();
        const employeeNumber = employeeNumberInput.value.trim();
        const candidateName = candidateNameInput.value.trim();
        const companyName = companyNameInput.value.trim();

        // Validate that a file is selected and fields are filled
        if (!currentFile) {
            alert('Please select a screenshot to upload.');
            return;
        }
        if (employeeName === '' || employeeNumber === '' || candidateName === '' || companyName === '') {
            alert('Please fill in all fields.');
            return;
        }

        // Clear the "no screenshots" placeholder
        const placeholder = screenshotGallery.querySelector('.col-span-full');
        if (placeholder) {
            placeholder.remove();
        }

        // Add the card to the gallery
        addScreenshotCard(URL.createObjectURL(currentFile), employeeName, employeeNumber, candidateName, companyName);

        // Reset the form and the uploader
        screenshotForm.reset();
        currentFile = null;
        resetFileUploadArea();
        
        // Show success message
        showSuccessMessage();
    });

    // --- 6. Add Screenshot Card to Gallery ---
    function addScreenshotCard(imageUrl, employeeName, employeeNumber, candidate, company) {
        const card = document.createElement('div');
        card.className = 'bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow duration-300 group';
        
        const currentDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        card.innerHTML = `
            <div class="aspect-video bg-gray-100 overflow-hidden">
                <img src="${imageUrl}" alt="Screenshot for ${candidate}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
            </div>
            <div class="p-4">
                <div class="flex items-start justify-between mb-2">
                    <h3 class="font-semibold text-gray-900 text-sm">${candidate}</h3>
                    <button class="delete-btn text-red-400 hover:text-red-600 transition-colors p-1 rounded hover:bg-red-50" title="Delete Screenshot">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
                <p class="text-xs text-gray-600 mb-1"><strong>Company:</strong> ${company}</p>
                <p class="text-xs text-gray-600 mb-1"><strong>Employee:</strong> ${employeeName} (${employeeNumber})</p>
                <p class="text-xs text-gray-500">${currentDate}</p>
            </div>
        `;

        screenshotGallery.prepend(card); // Add the new card to the beginning of the gallery
    }
    
    // --- 7. Reset Uploader to Initial State ---
    function resetFileUploadArea() {
        fileUploadArea.classList.remove('border-green-400', 'bg-green-50/80');
        fileUploadArea.classList.add('border-indigo-300');
        fileUploadArea.innerHTML = `
            <div class="mx-auto w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
                <div class="text-4xl">☁️</div>
            </div>
            <p class="text-lg font-semibold text-indigo-700 mb-2">Drag & drop or <span class="text-indigo-800 font-bold">click to browse</span></p>
            <p class="text-sm text-indigo-600">Max 20MB • PNG, JPG, JPEG</p>
            <input id="file-input" type="file" accept=".png,.jpg,.jpeg" class="hidden" />
            <div class="inline-flex items-center px-6 py-3 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors mt-4">
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                </svg>
                Choose File
            </div>
        `;
        
        // Re-attach listener to the new input element
        const newFileInput = document.querySelector('#file-input');
        newFileInput.addEventListener('change', (e) => {
            const selectedFile = e.target.files[0];
            if (selectedFile) {
                handleFile(selectedFile);
            }
        });
    }

    // --- 8. Delete Card Logic (Event Delegation) ---
    screenshotGallery.addEventListener('click', (e) => {
        // Check if a delete button was clicked
        if (e.target.closest('.delete-btn')) {
            if (confirm('Are you sure you want to delete this screenshot?')) {
                const card = e.target.closest('.bg-white');
                card.remove();
                
                // If no more cards, show placeholder
                if (screenshotGallery.children.length === 0) {
                    screenshotGallery.innerHTML = `
                        <div class="text-center py-16 col-span-full">
                            <div class="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                                <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                </svg>
                            </div>
                            <p class="text-gray-500 text-lg">No screenshots uploaded yet</p>
                            <p class="text-gray-400 text-sm mt-2">Upload your first screenshot to get started</p>
                        </div>
                    `;
                }
            }
        }
    });

    // --- 9. Success Message ---
    function showSuccessMessage() {
        const successDiv = document.createElement('div');
        successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up';
        successDiv.innerHTML = `
            <div class="flex items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                Screenshot uploaded successfully!
            </div>
        `;
        
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
            successDiv.remove();
        }, 3000);
    }

});