<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CustomerController extends Controller
{
    private const INDUSTRIES = [
        'Accounting & Auditing',
        'Advertising & Marketing',
        'Aerospace & Defense',
        'Agriculture & Farming',
        'Architecture & Engineering',
        'Automotive',
        'Banking & Finance',
        'Beauty & Personal Care',
        'Construction',
        'Consulting',
        'E-commerce',
        'Education & Training',
        'Energy & Utilities',
        'Entertainment & Media',
        'Environmental Services',
        'Food & Beverage',
        'Government & Public Sector',
        'Healthcare & Medical',
        'Hospitality & Tourism',
        'Human Resources & Staffing',
        'Information Technology',
        'Insurance',
        'Legal Services',
        'Logistics & Transportation',
        'Manufacturing',
        'Mining & Metals',
        'Non-Profit',
        'Pharmaceuticals',
        'Real Estate',
        'Retail & Wholesale',
        'Security Services',
        'Telecommunications',
        'Textiles & Apparel',
        'Other',
    ];

    private function rules(): array
    {
        return [
            'company_name' => ['required', 'string', 'max:255'],
            'industry' => ['required', Rule::in(self::INDUSTRIES)],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'contact_number' => ['nullable', 'string', 'max:30'],
            'telephone_number' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'country_code' => ['nullable', 'regex:/^[A-Z]{2}$/'],
            'state_code' => ['nullable', 'string', 'max:10'],
            'city' => ['nullable', 'string', 'max:255'],
            'district' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'street' => ['nullable', 'string', 'max:255'],
            'status' => ['required', 'in:active,inactive'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function index()
    {
        return Inertia::render('customers/index', [
            'customers' => Customer::orderBy('id')->get(),
            'industries' => self::INDUSTRIES,
        ]);
    }

    public function add(Request $request)
    {
        Customer::create($request->validate($this->rules()));

        return back();
    }

    public function update(Request $request, Customer $customer)
    {
        $customer->update($request->validate($this->rules()));

        return back();
    }

    public function delete(Customer $customer)
    {
        $customer->delete();

        return back();
    }
}