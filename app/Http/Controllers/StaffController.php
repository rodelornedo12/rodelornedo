<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class StaffController extends Controller
{
    public const NATIONALITIES = [
        'Afghan', 'Albanian', 'Algerian', 'American', 'Andorran', 'Angolan',
        'Antiguan and Barbudan', 'Argentine', 'Armenian', 'Australian', 'Austrian',
        'Azerbaijani', 'Bahamian', 'Bahraini', 'Bangladeshi', 'Barbadian', 'Belarusian',
        'Belgian', 'Belizean', 'Beninese', 'Bhutanese', 'Bolivian',
        'Bosnian and Herzegovinian', 'Botswanan', 'Brazilian', 'British', 'Bruneian',
        'Bulgarian', 'Burkinabe', 'Burmese', 'Burundian', 'Cambodian', 'Cameroonian',
        'Canadian', 'Cape Verdean', 'Central African', 'Chadian', 'Chilean', 'Chinese',
        'Colombian', 'Comoran', 'Congolese (DR Congo)', 'Congolese (Republic of the Congo)',
        'Costa Rican', 'Croatian', 'Cuban', 'Cypriot', 'Czech', 'Danish', 'Djiboutian',
        'Dominican (Dominica)', 'Dominican (Dominican Republic)', 'Dutch', 'East Timorese',
        'Ecuadorian', 'Egyptian', 'Emirati', 'Equatorial Guinean', 'Eritrean', 'Estonian',
        'Ethiopian', 'Fijian', 'Filipino', 'Finnish', 'French', 'Gabonese', 'Gambian',
        'Georgian', 'German', 'Ghanaian', 'Greek', 'Grenadian', 'Guatemalan', 'Guinean',
        'Guinea-Bissauan', 'Guyanese', 'Haitian', 'Honduran', 'Hungarian', 'Icelandic',
        'Indian', 'Indonesian', 'Iranian', 'Iraqi', 'Irish', 'Israeli', 'Italian',
        'Ivorian', 'Jamaican', 'Japanese', 'Jordanian', 'Kazakhstani', 'Kenyan',
        'Kittitian and Nevisian', 'Kiribati', 'Kosovar', 'Kuwaiti', 'Kyrgyz', 'Lao',
        'Latvian', 'Lebanese', 'Liberian', 'Libyan', 'Liechtensteiner', 'Lithuanian',
        'Luxembourgish', 'Malagasy', 'Malawian', 'Malaysian', 'Maldivian', 'Malian',
        'Maltese', 'Marshallese', 'Mauritanian', 'Mauritian', 'Mexican', 'Micronesian',
        'Moldovan', 'Monacan', 'Mongolian', 'Montenegrin', 'Moroccan', 'Mozambican',
        'Namibian', 'Nauruan', 'Nepalese', 'New Zealander', 'Nicaraguan', 'Nigerian',
        'Nigerien', 'North Korean', 'North Macedonian', 'Norwegian', 'Omani', 'Pakistani',
        'Palauan', 'Palestinian', 'Panamanian', 'Papua New Guinean', 'Paraguayan',
        'Peruvian', 'Polish', 'Portuguese', 'Qatari', 'Romanian', 'Russian', 'Rwandan',
        'Saint Lucian', 'Salvadoran', 'Samoan', 'San Marinese', 'São Toméan', 'Saudi',
        'Senegalese', 'Serbian', 'Seychellois', 'Sierra Leonean', 'Singaporean', 'Slovak',
        'Slovenian', 'Solomon Islander', 'Somali', 'South African', 'South Korean',
        'South Sudanese', 'Spanish', 'Sri Lankan', 'Sudanese', 'Surinamese', 'Swazi',
        'Swedish', 'Swiss', 'Syrian', 'Taiwanese', 'Tajik', 'Tanzanian', 'Thai', 'Togolese',
        'Tongan', 'Trinidadian and Tobagonian', 'Tunisian', 'Turkish', 'Turkmen',
        'Tuvaluan', 'Ugandan', 'Ukrainian', 'Uruguayan', 'Uzbek', 'Vanuatuan', 'Vatican',
        'Venezuelan', 'Vietnamese', 'Vincentian', 'Yemeni', 'Zambian', 'Zimbabwean',
    ];

    private function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'date_of_birth' => ['nullable', 'date', 'before_or_equal:today'],
            'phone_number' => ['nullable', 'string', 'max:30'],
            'residential_address' => ['nullable', 'string', 'max:500'],
            'country_code' => ['nullable', 'regex:/^[A-Z]{2}$/'],
            'state_code' => ['nullable', 'string', 'max:10'],
            'city' => ['nullable', 'string', 'max:255'],
            'district' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'street' => ['nullable', 'string', 'max:255'],
            'nationality' => ['nullable', Rule::in(self::NATIONALITIES)],
            'status' => ['required', Rule::in(['active', 'inactive'])],
            'type' => ['required', Rule::in(['admin', 'staff'])],
        ];
    }

    public function index()
    {
        return Inertia::render('staffs/index', [
            'staffs' => User::orderBy('id')->get([
                'id',
                'name',
                'email',
                'gender',
                'date_of_birth',
                'phone_number',
                'residential_address',
                'country_code',
                'state_code',
                'city',
                'district',
                'postal_code',
                'street',
                'nationality',
                'status',
                'type',
            ]),
            'nationalities' => self::NATIONALITIES,
            'currentUserId' => auth()->id(),
        ]);
    }

    public function add(Request $request)
    {
        $data = $request->validate($this->rules() + [
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', Password::defaults()],
        ]);

        $data['password'] = Hash::make($data['password']);
        $data['email_verified_at'] = now(); // added by an admin, so no email check needed

        (new User)->forceFill($data)->save();

        return back();
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate($this->rules() + [
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', Password::defaults()],
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        } else {
            $data['password'] = Hash::make($data['password']);
        }

        // you cannot deactivate your own account
        if ($user->id === auth()->id()) {
            $data['status'] = 'active';
            $data['type'] = $user->type;
        }

        $user->forceFill($data)->save();

        return back();
    }

    public function delete(User $user)
    {
        abort_if($user->id === auth()->id(), 403, 'You cannot delete your own account.');

        $user->delete();

        return back();
    }
}