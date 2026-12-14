<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

/**
 * An 11-digit Bangladeshi mobile number such as 01712345678.
 *
 * Numbers start with 01 followed by an operator digit from 3 to 9
 * (013–019), so retired or unused prefixes like 010, 011 and 012 are rejected.
 */
class BangladeshiPhone implements ValidationRule
{
    public const string PATTERN = '/^01[3-9][0-9]{8}$/';

    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || preg_match(self::PATTERN, $value) !== 1) {
            $fail('Enter a valid 11-digit Bangladeshi mobile number, e.g. 01712345678.');
        }
    }
}
