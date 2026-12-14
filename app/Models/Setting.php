<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;

/**
 * Site-wide values that admins can edit, stored as JSON per key.
 * Anything not saved yet falls back to config/site.php.
 */
#[Fillable(['key', 'value'])]
class Setting extends Model
{
    /**
     * Key holding the contact details shown on the contact page and footer.
     */
    public const string CONTACT = 'contact';

    /**
     * Contact fields an admin can change, in the same shape as config('site').
     *
     * @var array<int, string>
     */
    public const array CONTACT_FIELDS = ['phone', 'whatsapp', 'email', 'address', 'office_hours', 'map_embed_url', 'socials'];

    /**
     * Key holding the content of the About page.
     */
    public const string ABOUT = 'about';

    protected static function booted(): void
    {
        static::saved(fn (Setting $setting) => Cache::forget(self::cacheKey($setting->key)));
        static::deleted(fn (Setting $setting) => Cache::forget(self::cacheKey($setting->key)));
    }

    /**
     * Stored value for a key, or the default when nothing is saved.
     */
    public static function get(string $key, mixed $default = null): mixed
    {
        $value = Cache::rememberForever(
            self::cacheKey($key),
            fn () => static::query()->where('key', $key)->value('value'),
        );

        return $value === null ? $default : json_decode($value, true);
    }

    /**
     * Save a value for a key.
     */
    public static function put(string $key, mixed $value): void
    {
        static::query()->updateOrCreate(['key' => $key], ['value' => json_encode($value)]);
    }

    /**
     * Contact details: saved values over the config/site.php defaults.
     *
     * @return array{phone: string, whatsapp: ?string, email: string, address: array<int, string>, office_hours: array<int, array{days: string, hours: string}>, map_embed_url: ?string, socials: array<int, array{name: string, icon: string, url: string, is_active: bool}>}
     */
    public static function contact(): array
    {
        $defaults = Arr::only(config('site'), self::CONTACT_FIELDS);
        $contact = array_replace($defaults, Arr::only(static::get(self::CONTACT, []), self::CONTACT_FIELDS));

        return [...$contact, 'socials' => self::normalizeSocials($contact['socials'] ?? [])];
    }

    /**
     * About page content: for each section, saved values over the config/about.php defaults.
     *
     * @return array<string, array<string, mixed>>
     */
    public static function about(): array
    {
        $saved = static::get(self::ABOUT, []);

        return collect(config('about'))
            ->map(fn (array $defaults, string $section): array => array_replace(
                $defaults,
                Arr::only((array) ($saved[$section] ?? []), array_keys($defaults)),
            ))
            ->all();
    }

    /**
     * Social links the website shows: switched on, without the admin-only status flag.
     *
     * @return array<int, array{name: string, icon: string, url: string}>
     */
    public static function visibleSocials(): array
    {
        return collect(self::contact()['socials'])
            ->where('is_active', true)
            ->map(fn (array $social): array => Arr::only($social, ['name', 'icon', 'url']))
            ->values()
            ->all();
    }

    /**
     * Social links as a list, also reading the older { network: url } shape.
     *
     * @param  array<int|string, mixed>  $socials
     * @return array<int, array{name: string, icon: string, url: string, is_active: bool}>
     */
    private static function normalizeSocials(array $socials): array
    {
        if (! array_is_list($socials)) {
            $socials = collect($socials)
                ->filter(fn (mixed $url): bool => is_string($url) && $url !== '' && $url !== '#')
                ->map(fn (string $url, string $network): array => [
                    'name' => match ($network) {
                        'youtube' => 'YouTube',
                        'linkedin' => 'LinkedIn',
                        default => ucfirst($network),
                    },
                    'icon' => $network,
                    'url' => $url,
                    'is_active' => true,
                ])
                ->values()
                ->all();
        }

        return collect($socials)
            ->filter(fn (mixed $social): bool => is_array($social) && filled($social['url'] ?? null))
            ->map(fn (array $social): array => [
                'name' => (string) ($social['name'] ?? ''),
                'icon' => (string) ($social['icon'] ?? 'website'),
                'url' => (string) $social['url'],
                'is_active' => (bool) ($social['is_active'] ?? true),
            ])
            ->values()
            ->all();
    }

    private static function cacheKey(string $key): string
    {
        return "settings.{$key}";
    }
}
