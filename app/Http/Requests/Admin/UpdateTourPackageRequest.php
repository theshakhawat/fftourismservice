<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rules\File;

class UpdateTourPackageRequest extends StoreTourPackageRequest
{
    /**
     * Same rules as adding a package, but the photo is only needed when replacing it.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'image' => ['nullable', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max('4mb')],
        ];
    }
}
