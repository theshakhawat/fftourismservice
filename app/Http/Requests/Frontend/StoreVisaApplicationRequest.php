<?php

namespace App\Http\Requests\Frontend;

use App\Http\Requests\Concerns\IdentifiesTraveler;
use App\Models\Visa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;

/**
 * A traveler applying for a visa, with a file for every required document.
 * Files are sent as documents[<group index>][], in the order the visa lists its document groups.
 */
class StoreVisaApplicationRequest extends FormRequest
{
    use IdentifiesTraveler;

    /**
     * Most files a traveler may upload for one document.
     */
    public const int MAX_FILES = 3;

    /**
     * Largest file accepted, in kilobytes (5 MB).
     */
    public const int MAX_FILE_KB = 5120;

    /**
     * File types accepted for documents.
     *
     * @var array<int, string>
     */
    public const array FILE_TYPES = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];

    /**
     * Anyone can apply for a published visa (a guest gets an account); hidden visas are not found.
     */
    public function authorize(): bool
    {
        $visa = $this->route('visa');

        abort_unless($visa instanceof Visa && $visa->is_published, 404);

        return true;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        $this->rememberPageForLogin();

        $this->merge([
            'name' => trim((string) $this->input('name')),
            'email' => strtolower(trim((string) $this->input('email'))),
            'phone' => trim((string) $this->input('phone')),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $documentRules = [];

        foreach ($this->requirements() as $index => $requirement) {
            $documentRules["documents.{$index}"] = [$requirement['optional'] ? 'nullable' : 'required', 'array', 'max:'.self::MAX_FILES];
            $documentRules["documents.{$index}.*"] = ['file', 'mimes:'.implode(',', self::FILE_TYPES), 'max:'.self::MAX_FILE_KB];
        }

        return [
            ...$this->travelerRules(),
            'travelers' => ['required', 'integer', 'between:1,20'],
            'travel_date' => ['nullable', 'date', 'after_or_equal:today'],
            'message' => ['nullable', 'string', 'max:2000'],
            'documents' => ['nullable', 'array'],
            ...$documentRules,
            // Honeypot: real visitors never see or fill this field.
            'website' => ['prohibited'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        $messages = [
            ...$this->travelerMessages(),
            'travel_date.after_or_equal' => 'Choose today or a later date.',
        ];

        foreach ($this->requirements() as $index => $requirement) {
            $messages["documents.{$index}.required"] = "Upload your {$requirement['title']} document.";
            $messages["documents.{$index}.max"] = 'Upload up to '.self::MAX_FILES.' files for each document.';
            $messages["documents.{$index}.*.file"] = 'This file could not be uploaded. Please try again.';
            $messages["documents.{$index}.*.mimes"] = 'Upload a PDF, JPG, PNG or WEBP file.';
            $messages["documents.{$index}.*.max"] = 'Each file must be smaller than '.(self::MAX_FILE_KB / 1024).' MB.';
        }

        return $messages;
    }

    /**
     * The uploaded files, grouped by the document they were sent for.
     *
     * @return array<int, array{title: string, optional: bool, files: array<int, UploadedFile>}>
     */
    public function documentUploads(): array
    {
        return collect($this->requirements())
            ->map(fn (array $requirement, int $index): array => [
                'title' => $requirement['title'],
                'optional' => $requirement['optional'],
                'files' => array_values(array_filter(
                    (array) $this->file("documents.{$index}", []),
                    fn (mixed $file): bool => $file instanceof UploadedFile,
                )),
            ])
            ->filter(fn (array $document): bool => $document['files'] !== [])
            ->values()
            ->all();
    }

    /**
     * The document groups of the visa being applied for.
     *
     * @return array<int, array{title: string, points: array<int, string>, optional: bool}>
     */
    private function requirements(): array
    {
        $visa = $this->route('visa');

        return $visa instanceof Visa ? $visa->documentRequirements() : [];
    }
}
