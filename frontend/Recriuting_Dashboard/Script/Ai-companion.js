// Simple JavaScript to handle the interface

// Sample candidate data - replace with your actual data source
const candidateData = {
    'darsh-chintan-shah': {
        name: 'Darsh Chintan Shah',
        email: 'darsh.shah@email.com',
        phone: '+1 (555) 123-4567',
        position: 'Software Engineer',
        experience: '3 years',
        skills: ['JavaScript', 'React', 'Node.js', 'Python'],
        education: 'Bachelor of Computer Science',
        location: 'San Francisco, CA',
        status: 'Active Candidate'
    },
    'john-smith': {
        name: 'John Smith',
        email: 'john.smith@email.com',
        phone: '+1 (555) 234-5678',
        position: 'Product Manager',
        experience: '5 years',
        skills: ['Product Strategy', 'Agile', 'User Research', 'Data Analysis'],
        education: 'MBA in Business Administration',
        location: 'New York, NY',
        status: 'Under Review'
    },
    'sarah-johnson': {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@email.com',
        phone: '+1 (555) 345-6789',
        position: 'UX Designer',
        experience: '4 years',
        skills: ['UI/UX Design', 'Figma', 'User Testing', 'Prototyping'],
        education: 'Bachelor of Design',
        location: 'Austin, TX',
        status: 'Interview Scheduled'
    },
    'michael-brown': {
        name: 'Michael Brown',
        email: 'michael.brown@email.com',
        phone: '+1 (555) 456-7890',
        position: 'Data Scientist',
        experience: '6 years',
        skills: ['Python', 'Machine Learning', 'SQL', 'Statistics'],
        education: 'Master of Data Science',
        location: 'Seattle, WA',
        status: 'Offer Extended'
    }
};

document.addEventListener('DOMContentLoaded', function () {
    const apiUserSelect = document.getElementById('api-user-select');
    const apiStatus = document.getElementById('api-status');
    const apiStatusText = document.getElementById('api-status-text');
    const generateBtn = document.getElementById('generate-btn');
    const generateBtnText = document.getElementById('generate-btn-text');
    const longApplicationSection = document.getElementById('long-application-section');
    const candidateSelect = document.getElementById('candidate-select');
    const candidateInfo = document.getElementById('candidate-info');
    const candidateDataElement = document.getElementById('candidate-data');

    // Handle API user selection
    apiUserSelect.addEventListener('change', function () {
        if (this.value) {
            const userName = this.options[this.selectedIndex].text;
            apiStatusText.textContent = `API Key for ${userName} will be used.`;
            apiStatus.classList.remove('hidden');
        } else {
            apiStatus.classList.add('hidden');
        }
    });

    // Handle candidate selection
    candidateSelect.addEventListener('change', function () {
        if (this.value && candidateData[this.value]) {
            const data = candidateData[this.value];
            candidateDataElement.textContent = JSON.stringify(data, null, 2);
            candidateInfo.classList.remove('hidden');
        } else {
            candidateInfo.classList.add('hidden');
        }
    });

    // Handle generate button click
    generateBtn.addEventListener('click', function () {
        const selectedUser = apiUserSelect.value;

        if (!selectedUser) {
            alert('Please select a user for API configuration.');
            return;
        }

        // Here you would integrate with your existing JavaScript files
        console.log('Selected User:', selectedUser);
        console.log('Tool: Long Application Analysis');

        // Call your existing functions based on the selection
        const selectedCandidate = candidateSelect.value;
        if (!selectedCandidate) {
            alert('Please select a candidate for analysis.');
            return;
        }
        console.log('Starting Long Application Analysis for:', selectedCandidate);
        console.log('Candidate Data:', candidateData[selectedCandidate]);
    });

    // Initialize with Long Application section visible
    longApplicationSection.style.display = 'block';
});