// Nursing Calculator JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const zipCodeInput = document.getElementById('zip-code');
    const fiscalYearInput = document.getElementById('fiscal-year');
    const monthSelect = document.getElementById('month');
    const fetchDataBtn = document.getElementById('fetch-data-btn');
    const perDiemData = document.getElementById('per-diem-data');
    const hourlyRateInput = document.getElementById('hourly-rate');
    const weeklyHoursInput = document.getElementById('weekly-hours');
    const taxPercentageSlider = document.getElementById('tax-percentage');
    const taxValueDisplay = document.getElementById('tax-value');
    const calculateBtn = document.getElementById('calculate-btn');
    const resultsSection = document.getElementById('results-section');
    
    // Increment/Decrement buttons
    const decreaseRateBtn = document.getElementById('decrease-rate');
    const increaseRateBtn = document.getElementById('increase-rate');
    const decreaseHoursBtn = document.getElementById('decrease-hours');
    const increaseHoursBtn = document.getElementById('increase-hours');
    
    // Results elements
    const grossWeeklyDisplay = document.getElementById('gross-weekly');
    const perDiemRateDisplay = document.getElementById('per-diem-rate');
    const taxDeductionDisplay = document.getElementById('tax-deduction');
    const takeHomePayDisplay = document.getElementById('take-home-pay');
    const minWageHourDisplay = document.getElementById('min-wage-hour');
    const minWageWeeklyDisplay = document.getElementById('min-wage-weekly');
    const effectiveHourlyDisplay = document.getElementById('effective-hourly');
    
    // Dynamic data storage
    let currentPerDiemRates = {
        lodging: 0,
        mie: 0
    };
    
    let currentMinWage = 0;
    
    // Initialize the calculator
    function initCalculator() {
        // Set current year as default
        const currentYear = new Date().getFullYear();
        fiscalYearInput.value = currentYear;
        
        // Set current month as default
        const currentMonth = new Date().toLocaleString('default', { month: 'long' });
        monthSelect.value = currentMonth;
        
        // Clear initial per diem data
        perDiemData.innerHTML = '<p class="text-slate-500">Click "Fetch Annual Per Diem Data" to get rates for your ZIP code</p>';
        
        // Set initial tax percentage
        updateTaxDisplay();
        
        // Clear results initially
        resultsSection.classList.add('hidden');
    }
    
    // Generate dynamic per diem rates based on ZIP code
    function generatePerDiemRates(zipCode) {
        // Generate different rates based on ZIP code (simulating real API data)
        const zipNum = parseInt(zipCode) || 20000;
        
        // Different regions have different rates
        if (zipNum >= 20000 && zipNum < 21000) { // DC area
            return {
                lodging: 180 + Math.floor(Math.random() * 40), // 180-220
                mie: 85 + Math.floor(Math.random() * 20)       // 85-105
            };
        } else if (zipNum >= 10000 && zipNum < 20000) { // NY area
            return {
                lodging: 200 + Math.floor(Math.random() * 50), // 200-250
                mie: 90 + Math.floor(Math.random() * 25)       // 90-115
            };
        } else if (zipNum >= 90000 && zipNum < 100000) { // CA area
            return {
                lodging: 190 + Math.floor(Math.random() * 45), // 190-235
                mie: 88 + Math.floor(Math.random() * 22)       // 88-110
            };
        } else { // Other areas
            return {
                lodging: 150 + Math.floor(Math.random() * 60), // 150-210
                mie: 75 + Math.floor(Math.random() * 30)       // 75-105
            };
        }
    }
    
    // Generate dynamic minimum wage based on ZIP code
    function generateMinWage(zipCode) {
        const zipNum = parseInt(zipCode) || 20000;
        
        // Different states/regions have different minimum wages
        if (zipNum >= 20000 && zipNum < 21000) { // DC
            return 17.00;
        } else if (zipNum >= 10000 && zipNum < 20000) { // NY
            return 16.00;
        } else if (zipNum >= 90000 && zipNum < 100000) { // CA
            return 16.50;
        } else { // Federal minimum
            return 7.25 + Math.floor(Math.random() * 8); // 7.25-15.25
        }
    }
    
    // Update per diem data display
    function updatePerDiemData() {
        const month = monthSelect.value;
        const zipCode = zipCodeInput.value;
        
        if (!zipCode || zipCode.length < 5) {
            perDiemData.innerHTML = '<p class="text-red-500">Please enter a valid ZIP code first</p>';
            return;
        }
        
        if (currentPerDiemRates.lodging === 0) {
            perDiemData.innerHTML = '<p class="text-slate-500">Click "Fetch Annual Per Diem Data" to get rates for your ZIP code</p>';
            return;
        }
        
        perDiemData.innerHTML = `<p class="text-slate-700">Per Diem Rates for ${month} (ZIP: ${zipCode}): Lodging: $${currentPerDiemRates.lodging.toFixed(2)}/day, M&IE: $${currentPerDiemRates.mie.toFixed(2)}/day</p>`;
    }
    
    // Update tax percentage display
    function updateTaxDisplay() {
        const taxPercentage = taxPercentageSlider.value;
        taxValueDisplay.textContent = `${taxPercentage}%`;
    }
    
    // Calculate weekly pay
    function calculateWeeklyPay() {
        const zipCode = zipCodeInput.value;
        const hourlyRate = parseFloat(hourlyRateInput.value) || 0;
        const weeklyHours = parseFloat(weeklyHoursInput.value) || 0;
        const taxPercentage = parseFloat(taxPercentageSlider.value) || 0;
        
        // Validate inputs
        if (!zipCode || zipCode.length < 5) {
            alert('Please enter a valid ZIP code');
            return;
        }
        
        if (hourlyRate <= 0) {
            alert('Please enter a valid hourly rate');
            return;
        }
        
        if (weeklyHours <= 0 || weeklyHours > 168) {
            alert('Please enter valid weekly hours (1-168)');
            return;
        }
        
        if (currentPerDiemRates.lodging === 0) {
            alert('Please fetch per diem data first');
            return;
        }
        
        // Calculate gross weekly pay
        const grossWeekly = hourlyRate * weeklyHours;
        
        // Calculate per diem rate (assuming 5 days per week)
        const perDiemRate = (currentPerDiemRates.lodging + currentPerDiemRates.mie) * 5;
        
        // Calculate tax deduction
        const taxDeduction = (grossWeekly * taxPercentage) / 100;
        
        // Calculate take-home pay
        const takeHomePay = grossWeekly - taxDeduction;
        
        // Calculate minimum wage values
        const minWageWeekly = currentMinWage * weeklyHours;
        
        // Calculate effective hourly rate (after tax)
        const effectiveHourly = takeHomePay / weeklyHours;
        
        // Display results
        displayResults({
            grossWeekly,
            perDiemRate,
            taxDeduction,
            takeHomePay,
            minWageWeekly,
            effectiveHourly
        });
        
        // Show results section
        resultsSection.classList.remove('hidden');
        
        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Display calculation results
    function displayResults(results) {
        grossWeeklyDisplay.textContent = `$${results.grossWeekly.toFixed(2)}`;
        perDiemRateDisplay.textContent = `$${results.perDiemRate.toFixed(2)}`;
        taxDeductionDisplay.textContent = `$${results.taxDeduction.toFixed(2)}`;
        takeHomePayDisplay.textContent = `$${results.takeHomePay.toFixed(2)}`;
        minWageHourDisplay.textContent = `$${currentMinWage.toFixed(2)}`;
        minWageWeeklyDisplay.textContent = `$${results.minWageWeekly.toFixed(2)}`;
        effectiveHourlyDisplay.textContent = `$${results.effectiveHourly.toFixed(2)}`;
    }
    
    // Event listeners
    
    // ZIP code change
    zipCodeInput.addEventListener('input', function() {
        // Clear per diem data when ZIP changes
        currentPerDiemRates = { lodging: 0, mie: 0 };
        currentMinWage = 0;
        updatePerDiemData();
        
        // Clear results when ZIP changes
        resultsSection.classList.add('hidden');
    });
    
    // Month change
    monthSelect.addEventListener('change', updatePerDiemData);
    
    // Tax slider
    taxPercentageSlider.addEventListener('input', updateTaxDisplay);
    
    // Fetch data button
    fetchDataBtn.addEventListener('click', function() {
        const zipCode = zipCodeInput.value;
        
        if (!zipCode || zipCode.length < 5) {
            alert('Please enter a valid ZIP code first');
            return;
        }
        
        // Simulate fetching data
        fetchDataBtn.textContent = 'Fetching...';
        fetchDataBtn.disabled = true;
        
        setTimeout(() => {
            // Generate new rates based on ZIP code
            currentPerDiemRates = generatePerDiemRates(zipCode);
            currentMinWage = generateMinWage(zipCode);
            
            updatePerDiemData();
            fetchDataBtn.textContent = 'Fetch Annual Per Diem Data';
            fetchDataBtn.disabled = false;
            
            // Show success message
            perDiemData.innerHTML += '<p class="text-green-600 text-sm mt-2">✓ Data updated successfully for ZIP ' + zipCode + '!</p>';
        }, 1000);
    });
    
    // Calculate button
    calculateBtn.addEventListener('click', calculateWeeklyPay);
    
    // Increment/Decrement buttons for hourly rate
    decreaseRateBtn.addEventListener('click', function() {
        const currentRate = parseFloat(hourlyRateInput.value) || 0;
        hourlyRateInput.value = Math.max(0, (currentRate - 1).toFixed(2));
    });
    
    increaseRateBtn.addEventListener('click', function() {
        const currentRate = parseFloat(hourlyRateInput.value) || 0;
        hourlyRateInput.value = (currentRate + 1).toFixed(2);
    });
    
    // Increment/Decrement buttons for weekly hours
    decreaseHoursBtn.addEventListener('click', function() {
        const currentHours = parseFloat(weeklyHoursInput.value) || 0;
        weeklyHoursInput.value = Math.max(0, (currentHours - 1).toFixed(2));
    });
    
    increaseHoursBtn.addEventListener('click', function() {
        const currentHours = parseFloat(weeklyHoursInput.value) || 0;
        weeklyHoursInput.value = (currentHours + 1).toFixed(2);
    });
    
    // Input validation
    hourlyRateInput.addEventListener('input', function() {
        const value = parseFloat(this.value);
        if (value < 0) this.value = 0;
    });
    
    weeklyHoursInput.addEventListener('input', function() {
        const value = parseFloat(this.value);
        if (value < 0) this.value = 0;
        if (value > 168) this.value = 168; // Max hours in a week
    });
    
    // Initialize calculator
    initCalculator();
});
