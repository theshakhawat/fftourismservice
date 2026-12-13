<?php

namespace App\Enums;

enum TourType: string
{
    case Beach = 'beach';
    case Hill = 'hill';
    case Nature = 'nature';
    case International = 'international';

    public function label(): string
    {
        return match ($this) {
            self::Beach => 'Beach Tour',
            self::Hill => 'Hill Tour',
            self::Nature => 'Nature Tour',
            self::International => 'International Tour',
        };
    }

    /**
     * Options for select inputs on the frontend.
     *
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $type) => ['value' => $type->value, 'label' => $type->label()],
            self::cases(),
        );
    }
}
