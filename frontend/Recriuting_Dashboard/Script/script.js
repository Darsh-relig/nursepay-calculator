document.addEventListener('DOMContentLoaded', () => {
    // Load navbar.html into the header
    fetch('navbar.html')
        .then(res => res.text())
        .then(data => {
            // Replace <header id="navbar"> with actual navbar content
            const navbar = document.getElementById('navbar');
            if (navbar) {
                navbar.outerHTML = data;
            }

            // Delay setup so DOM updates first
            setTimeout(() => {
                // Re-render Lucide icons
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }

                // Mobile menu toggle
                const mobileMenuButton = document.getElementById('mobile-menu-button');
                const mobileMenu = document.getElementById('mobile-menu');

                if (mobileMenuButton && mobileMenu) {
                    mobileMenuButton.addEventListener('click', () => {
                        mobileMenu.classList.toggle('hidden');
                    });
                }
            }, 0);
        })
        .catch(error => {
            console.error('Error loading navbar:', error);
        });

    // Load footer.html into the footer
    fetch('footer.html')
        .then(res => res.text())
        .then(data => {
            // Replace <footer id="footer"> with actual footer content
            const footer = document.getElementById('footer');
            if (footer) {
                footer.outerHTML = data;
            }

            // Set the current year in the footer
            setTimeout(() => {
                const footerYear = document.getElementById('footer-year');
                if (footerYear) {
                    footerYear.textContent = new Date().getFullYear() + ' ';
                }
                // Re-render Lucide icons in footer
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons({
                        nameAttr: 'data-lucide',
                    });
                }
            }, 0);
        })
        .catch(error => {
            console.error('Error loading footer:', error);
        });
});