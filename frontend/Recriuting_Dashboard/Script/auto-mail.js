 function togglePassword() {
      const passwordInput = document.getElementById('emailPassword');
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
    }

    // File upload handling
    document.getElementById('resumeUpload').addEventListener('change', function(e) {
      const fileName = e.target.files[0]?.name;
      const fileNameDisplay = document.getElementById('resumeFileName');
      if (fileName) {
        fileNameDisplay.textContent = `Selected: ${fileName}`;
        fileNameDisplay.classList.add('text-green-600', 'font-medium');
      }
    });

    // Add smooth entrance animations
    window.addEventListener('load', function() {
      const elements = document.querySelectorAll('.group');
      elements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        setTimeout(() => {
          el.style.transition = 'all 0.6s ease-out';
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, index * 100);
      });
    });

    // Add focus ring animations
    document.querySelectorAll('input, select, textarea').forEach(element => {
      element.addEventListener('focus', function() {
        this.parentElement.classList.add('scale-[1.02]');
      });
      
      element.addEventListener('blur', function() {
        this.parentElement.classList.remove('scale-[1.02]');
      });
    });