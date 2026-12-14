<?php

namespace Tests\Unit;

use App\Rules\BangladeshiPhone;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class BangladeshiPhoneTest extends TestCase
{
    #[DataProvider('validNumbers')]
    public function test_it_accepts_bangladeshi_mobile_numbers(string $number): void
    {
        $this->assertTrue($this->passes($number));
    }

    #[DataProvider('invalidNumbers')]
    public function test_it_rejects_anything_else(mixed $number): void
    {
        $this->assertFalse($this->passes($number));
    }

    /**
     * @return array<string, array{string}>
     */
    public static function validNumbers(): array
    {
        return collect(['013', '014', '015', '016', '017', '018', '019'])
            ->mapWithKeys(fn (string $prefix): array => [$prefix => [$prefix.'12345678']])
            ->all();
    }

    /**
     * @return array<string, array{mixed}>
     */
    public static function invalidNumbers(): array
    {
        return [
            'retired 011 prefix' => ['01112345678'],
            'unused 010 prefix' => ['01012345678'],
            'unused 012 prefix' => ['01212345678'],
            'landline' => ['02912345678'],
            'too short' => ['0171234567'],
            'too long' => ['017123456789'],
            'country code' => ['+8801712345678'],
            'with dashes' => ['01712-345678'],
            'with spaces' => ['01712 345678'],
            'letters' => ['01712abc678'],
            'not a string' => [1712345678],
        ];
    }

    private function passes(mixed $value): bool
    {
        $passed = true;

        (new BangladeshiPhone)->validate('phone', $value, function () use (&$passed): void {
            $passed = false;
        });

        return $passed;
    }
}
