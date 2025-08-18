from flask import Flask, render_template, request, jsonify
import requests
import datetime
import os

app = Flask(__name__)

# GSA API Configuration
GSA_API_KEY = os.environ.get('GSA_API_KEY', "JQ2bFDT7uhsuRrPNybGx9zdrUvE9u9yjD7WoVSk0")

def get_annual_per_diem_from_gsa_api(zip_code, fiscal_year):
    """
    Fetches all monthly lodging and the M&IE rate for a given ZIP code and fiscal year
    from the GSA Per Diem API using the direct ZIP code endpoint.
    """
    api_url = f"https://api.gsa.gov/travel/perdiem/v2/rates/zip/{zip_code}/year/{fiscal_year}"
    
    annual_rates = {}

    try:
        response = requests.get(api_url, headers={"X-API-KEY": GSA_API_KEY})
        response.raise_for_status()
        data = response.json()

        if data and 'rates' in data and data['rates']:
            found_rate_info_container = None
            clean_input_zip = str(zip_code).strip()
            
            for item in data['rates']:
                if item.get('rate') and isinstance(item['rate'], list) and len(item['rate']) > 0:
                    actual_per_diem_details = item['rate'][0]
                    
                    api_zip = actual_per_diem_details.get('zip')
                    clean_api_zip = str(api_zip).strip() if api_zip is not None else None

                    if clean_api_zip == clean_input_zip:
                        found_rate_info_container = item
                        break
            
            if found_rate_info_container:
                actual_per_diem_details = found_rate_info_container['rate'][0]
                mie_rate = actual_per_diem_details.get('meals')
                
                if mie_rate is None:
                    return None

                if 'months' in actual_per_diem_details and 'month' in actual_per_diem_details['months']:
                    for month_detail in actual_per_diem_details['months']['month']:
                        month_long_name = month_detail.get('long')
                        lodging_val = month_detail.get('value')
                        if month_long_name is not None and lodging_val is not None:
                            annual_rates[month_long_name] = (float(lodging_val), mie_rate)
                
                if annual_rates:
                    return annual_rates
                else:
                    return None
            else:
                return None
        else:
            return None

    except requests.exceptions.RequestException as e:
        return None
    except Exception as e:
        return None

@app.route('/')
def index():
    current_year = datetime.datetime.now().year
    years_to_offer = list(range(current_year - 2, current_year + 2))
    return render_template('index.html', years_to_offer=years_to_offer)

@app.route('/api/fetch-rates', methods=['POST'])
def fetch_rates():
    data = request.get_json()
    zip_code = data.get('zip_code')
    fiscal_year = data.get('fiscal_year')
    
    if not zip_code:
        return jsonify({'error': 'ZIP code is required'}), 400
    
    rates = get_annual_per_diem_from_gsa_api(zip_code, fiscal_year)
    
    if rates:
        return jsonify({
            'success': True,
            'rates': rates,
            'message': f'Successfully fetched rates for ZIP {zip_code}, FY{fiscal_year}'
        })
    else:
        return jsonify({
            'success': False,
            'message': f'No rates found for ZIP {zip_code}, FY{fiscal_year}'
        }), 404

@app.route('/api/calculate', methods=['POST'])
def calculate_pay():
    data = request.get_json()
    
    # Extract input values
    hourly_rate = float(data.get('hourly_rate', 0))
    weekly_hours = float(data.get('weekly_hours', 0))
    suggested_tax_percentage = float(data.get('suggested_tax_percentage', 0))
    lodging_per_day = float(data.get('lodging_per_day', 0))
    mie_per_day = float(data.get('mie_per_day', 0))
    
    # Calculate pay based on Excel logic
    excel_gross_weekly_pay = hourly_rate * weekly_hours
    excel_per_diem_rate = (lodging_per_day + mie_per_day) * 7

    if excel_per_diem_rate > excel_gross_weekly_pay:
        estimated_tax_deduction = 0.0
    else:
        taxable_base = excel_gross_weekly_pay - excel_per_diem_rate
        estimated_tax_deduction = taxable_base * (suggested_tax_percentage / 100)
    
    if excel_per_diem_rate > excel_gross_weekly_pay:
        take_home_pay = excel_gross_weekly_pay
    else:
        take_home_pay = excel_gross_weekly_pay - estimated_tax_deduction

    effective_hourly_rate = 0.0
    if weekly_hours > 0:
        effective_hourly_rate = take_home_pay / weekly_hours

    # Calculate minimum wage metrics
    minimum_wage_per_hour = 15.00
    weekly_minimum_wage = minimum_wage_per_hour * weekly_hours

    return jsonify({
        'success': True,
        'results': {
            'excel_gross_weekly_pay': round(excel_gross_weekly_pay, 2),
            'excel_per_diem_rate': round(excel_per_diem_rate, 2),
            'estimated_tax_deduction': round(estimated_tax_deduction, 2),
            'take_home_pay': round(take_home_pay, 2),
            'effective_hourly_rate': round(effective_hourly_rate, 2),
            'minimum_wage_per_hour': minimum_wage_per_hour,
            'weekly_minimum_wage': round(weekly_minimum_wage, 2),
            'warning': effective_hourly_rate < 15 and weekly_hours > 0
        }
    })

if __name__ == '__main__':
    # Get port from environment variable (for Render deployment)
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)
