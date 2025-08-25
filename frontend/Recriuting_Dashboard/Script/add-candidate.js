// lucide.createIcons();

// 2. Mobile Menu Toggle
// const mobileMenuButton = document.getElementById('mobile-menu-button');
// const mobileMenu = document.getElementById('mobile-menu');
// if (mobileMenuButton && mobileMenu) {
//     mobileMenuButton.addEventListener('click', () => {
//         mobileMenu.classList.toggle('hidden');
//     });
// .}

// 3. Dynamic Form Fields
document.addEventListener('DOMContentLoaded', function () {
    // Function to create a project entry form
    const createProjectEntry = (index) => {
        const projectDiv = document.createElement('div');
        projectDiv.className = 'p-6 border-l-4 border-indigo-400 rounded-r-lg space-y-4 bg-indigo-50 fade-in';
        projectDiv.innerHTML = `
                    <h3 class="text-lg font-semibold text-indigo-800">Project ${index}</h3>
                    <div class="form-group">
                        <label class="block text-sm font-medium text-gray-600 mb-1">Project Title</label>
                        <input type="text" placeholder="e.g., E-commerce Website" class="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
                    </div>
                    <div class="form-group">
                        <label class="block text-sm font-medium text-gray-600 mb-1">Project Description & Skills Used</label>
                        <textarea rows="4" placeholder="Describe the project and the technologies you used..." class="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"></textarea>
                    </div>
                `;
        return projectDiv;
    };

    // Function to create a company/experience entry form
    const createCompanyEntry = (index) => {
        const companyDiv = document.createElement('div');
        companyDiv.className = 'p-6 border-l-4 border-indigo-400 rounded-r-lg space-y-4 bg-indigo-50 fade-in';
        companyDiv.innerHTML = `
                    <h3 class="text-lg font-semibold text-indigo-800">Experience ${index}</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="form-group">
                            <label class="block text-sm font-medium text-gray-600 mb-1">Company Name</label>
                            <input type="text" placeholder="e.g., Tech Solutions Inc." class="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
                        </div>
                        <div class="form-group">
                            <label class="block text-sm font-medium text-gray-600 mb-1">Job Title</label>
                            <input type="text" placeholder="e.g., Software Engineer" class="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="block text-sm font-medium text-gray-600 mb-1">Responsibilities & Achievements</label>
                        <textarea rows="4" placeholder="Describe your role and key accomplishments..." class="w-full p-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"></textarea>
                    </div>
                `;
        return companyDiv;
    };

    // Generic function to handle number stepper logic
    const setupStepper = (plusBtnId, minusBtnId, countInputId, containerId, createEntryFn) => {
        const plusBtn = document.getElementById(plusBtnId);
        const minusBtn = document.getElementById(minusBtnId);
        const countInput = document.getElementById(countInputId);
        const container = document.getElementById(containerId);
        let count = 0;

        plusBtn.addEventListener('click', () => {
            count++;
            countInput.value = count;
            container.appendChild(createEntryFn(count));
        });

        minusBtn.addEventListener('click', () => {
            if (count > 0) {
                count--;
                countInput.value = count;
                if (container.lastChild) {
                    container.removeChild(container.lastChild);
                }
            }
        });
    };

    // Initialize steppers
    setupStepper('project-plus-btn', 'project-minus-btn', 'project-count', 'projects-container', createProjectEntry);
    setupStepper('company-plus-btn', 'company-minus-btn', 'company-count', 'companies-container', createCompanyEntry);
});

document.addEventListener('DOMContentLoaded', function () {
    lucide.createIcons();

    const qualificationSelect = document.getElementById('qualification-select');
    const educationFieldsContainer = document.getElementById('education-fields');

    const createEducationBlock = (labelPrefix) => {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = `
       <div class="space-y-5 border border-gray-200 rounded-xl p-6 bg-white">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">${labelPrefix} Degree Details</h3>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">${labelPrefix} University Name</label>
        <input type="text" class="w-full border border-gray-300 rounded p-2 " />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">${labelPrefix} Degree</label>
        <input type="text" class="w-full border border-gray-300 rounded p-2 " />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">${labelPrefix} Field of Study</label>
        <input type="text" class="w-full border border-gray-300 rounded p-2 " />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">${labelPrefix} Graduation Year</label>
        <input type="number" class="w-full border border-gray-300 rounded p-2 " />
      </div>
    </div>
      `;
        return wrapper;
    };

    // Add form submission handler for Flask backend integration
    const form = document.querySelector('form');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;
            
            try {
                // Collect form data
                const formData = new FormData(form);
                const candidateData = {
                    name: formData.get('name') || document.querySelector('input[name="name"]')?.value,
                    email: formData.get('email') || document.querySelector('input[name="email"]')?.value,
                    phone: formData.get('phone') || document.querySelector('input[name="phone"]')?.value,
                    address: formData.get('address') || document.querySelector('textarea[name="address"]')?.value,
                    date_of_birth: formData.get('date_of_birth') || document.querySelector('input[name="date_of_birth"]')?.value,
                    qualification: formData.get('qualification') || document.querySelector('select[name="qualification"]')?.value,
                    university: formData.get('university') || document.querySelector('input[name="university"]')?.value,
                    graduation_year: formData.get('graduation_year') || document.querySelector('input[name="graduation_year"]')?.value,
                    experience_years: formData.get('experience_years') || document.querySelector('input[name="experience_years"]')?.value,
                    current_company: formData.get('current_company') || document.querySelector('input[name="current_company"]')?.value,
                    current_role: formData.get('current_role') || document.querySelector('input[name="current_role"]')?.value,
                    skills: [], // Will be populated from skills input
                    resume_text: formData.get('resume_text') || document.querySelector('textarea[name="resume_text"]')?.value
                };
                
                // Collect skills from skills input
                const skillsInput = document.querySelector('input[name="skills"]');
                if (skillsInput && skillsInput.value) {
                    candidateData.skills = skillsInput.value.split(',').map(skill => skill.trim());
                }
                
                // Collect project and experience data
                const projects = [];
                const experiences = [];
                
                // Get projects
                const projectEntries = document.querySelectorAll('#projects-container > div');
                projectEntries.forEach(entry => {
                    const inputs = entry.querySelectorAll('input, textarea');
                    if (inputs.length >= 2) {
                        projects.push({
                            title: inputs[0].value,
                            description: inputs[1].value
                        });
                    }
                });
                
                // Get experiences
                const experienceEntries = document.querySelectorAll('#companies-container > div');
                experienceEntries.forEach(entry => {
                    const inputs = entry.querySelectorAll('input, textarea');
                    if (inputs.length >= 3) {
                        experiences.push({
                            company: inputs[0].value,
                            title: inputs[1].value,
                            description: inputs[2].value
                        });
                    }
                });
                
                // Add to candidate data
                candidateData.projects = projects;
                candidateData.experience = experiences;
                
                // Send to Flask backend
                const response = await fetch('/api/add-candidate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(candidateData)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    // Show success message
                    showNotification('Candidate added successfully!', 'success');
                    
                    // Reset form
                    form.reset();
                    
                    // Clear dynamic entries
                    document.getElementById('projects-container').innerHTML = '';
                    document.getElementById('companies-container').innerHTML = '';
                    document.getElementById('education-fields').innerHTML = '';
                    
                } else {
                    throw new Error(result.error || 'Failed to add candidate');
                }
                
            } catch (error) {
                console.error('Error:', error);
                showNotification(`Error: ${error.message}`, 'error');
            } finally {
                // Reset button state
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // Notification function
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
            type === 'success' ? 'bg-green-500 text-white' : 
            type === 'error' ? 'bg-red-500 text-white' : 
            'bg-blue-500 text-white'
        }`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
    }
    
    // Handle qualification change
    if (qualificationSelect && educationFieldsContainer) {
        qualificationSelect.addEventListener('change', function() {
            const selectedValue = this.value;
            educationFieldsContainer.innerHTML = '';
            
            if (selectedValue === 'bachelor') {
                educationFieldsContainer.appendChild(createEducationBlock('Bachelor'));
            } else if (selectedValue === 'master') {
                educationFieldsContainer.appendChild(createEducationBlock('Bachelor'));
                educationFieldsContainer.appendChild(createEducationBlock('Master'));
            } else if (selectedValue === 'phd') {
                educationFieldsContainer.appendChild(createEducationBlock('Bachelor'));
                educationFieldsContainer.appendChild(createEducationBlock('Master'));
                educationFieldsContainer.appendChild(createEducationBlock('PhD'));
            }
        });
    }
});
