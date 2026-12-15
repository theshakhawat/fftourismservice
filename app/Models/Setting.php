<?php

namespace App\Models;

use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;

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

    /**
     * Key holding the navbar menu and button.
     */
    public const string NAVIGATION = 'navigation';

    /**
     * Key holding the footer columns, texts and switches.
     */
    public const string FOOTER = 'footer';

    /**
     * Key holding the home page banner, highlights, section headings and call to action.
     */
    public const string HOME = 'home';

    /**
     * Public-disk folder for the uploaded home page banner photo.
     */
    public const string HOME_FOLDER = 'home';

    /**
     * Home page sections filled from the catalogue, in the order they appear.
     *
     * @var array<int, string>
     */
    public const array HOME_LIST_SECTIONS = ['destinations', 'packages', 'services', 'blog'];

    /**
     * Key holding the mail server (SMTP) settings saved from the admin panel.
     */
    public const string MAIL = 'mail';

    /**
     * Key holding the SSLCommerz payment gateway account saved from the admin panel.
     */
    public const string SSLCOMMERZ = 'sslcommerz';

    /**
     * SSLCommerz modes: sandbox takes test cards only, live takes real payments.
     *
     * @var array<string, string>
     */
    public const array SSLCOMMERZ_HOSTS = [
        'sandbox' => 'https://sandbox.sslcommerz.com',
        'live' => 'https://securepay.sslcommerz.com',
    ];

    /**
     * Key holding the website name, logo, icon, SEO texts and custom CSS.
     */
    public const string GENERAL = 'general';

    /**
     * Public-disk folder for the uploaded logo and browser icon.
     */
    public const string BRANDING_FOLDER = 'branding';

    /**
     * Ways the connection to the mail server can be secured.
     *
     * @var array<int, string>
     */
    public const array MAIL_ENCRYPTIONS = ['tls', 'ssl', 'none'];

    /**
     * Key holding the "Call for visa information" phone list.
     */
    public const string VISA_CONTACTS = 'visa_contacts';

    /**
     * Key holding the heading and switch of the home page testimonials section.
     */
    public const string TESTIMONIALS = 'testimonials';

    /**
     * What the testimonials section shows until an admin changes it.
     *
     * @var array{is_visible: bool, tag: string, title: string, description: string}
     */
    public const array TESTIMONIALS_DEFAULTS = [
        'is_visible' => true,
        'tag' => 'Testimonials',
        'title' => 'What Our Travelers Say',
        'description' => 'Real stories from travelers who explored with us.',
    ];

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
     * Home page content: for each section, saved values over the config/home.php defaults.
     * The banner photo is a public-disk path, or null for the default photo.
     *
     * @return array{hero: array<string, mixed>, search: array{is_visible: bool}, highlights: array{is_visible: bool, items: array<int, array{icon: string, title: string, subtitle: string}>}, destinations: array<string, mixed>, packages: array<string, mixed>, services: array<string, mixed>, blog: array<string, mixed>, cta: array<string, mixed>}
     */
    public static function home(): array
    {
        $saved = (array) static::get(self::HOME, []);
        $defaults = config('home');
        $section = function (string $name) use ($saved, $defaults): array {
            $merged = array_replace($defaults[$name], Arr::only((array) ($saved[$name] ?? []), array_keys($defaults[$name])));

            return collect($merged)
                ->map(fn (mixed $value, string $key): mixed => match (true) {
                    $key === 'is_visible' => (bool) $value,
                    $key === 'count' => (int) $value,
                    $key === 'image' => filled($value) ? (string) $value : null,
                    default => (string) $value,
                })
                ->all();
        };

        $savedHighlights = (array) ($saved['highlights'] ?? []);
        $items = array_key_exists('items', $savedHighlights) ? (array) $savedHighlights['items'] : $defaults['highlights']['items'];

        return [
            'hero' => $section('hero'),
            'search' => ['is_visible' => (bool) ($saved['search']['is_visible'] ?? $defaults['search']['is_visible'])],
            'highlights' => [
                'is_visible' => (bool) ($savedHighlights['is_visible'] ?? $defaults['highlights']['is_visible']),
                'items' => collect($items)
                    ->filter(fn (mixed $item): bool => is_array($item) && filled($item['title'] ?? null))
                    ->map(fn (array $item): array => [
                        'icon' => (string) ($item['icon'] ?? 'plane'),
                        'title' => (string) $item['title'],
                        'subtitle' => (string) ($item['subtitle'] ?? ''),
                    ])
                    ->values()
                    ->all(),
            ],
            ...collect(self::HOME_LIST_SECTIONS)->mapWithKeys(fn (string $name): array => [$name => $section($name)])->all(),
            'cta' => $section('cta'),
        ];
    }

    /**
     * Public URL of the home page banner photo: the uploaded one or the default.
     */
    public static function homeHeroImageUrl(): string
    {
        $image = self::home()['hero']['image'];

        return $image !== null ? Storage::disk('public')->url($image) : asset((string) config('home.default_hero_image'));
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
     * Testimonials section heading and switch: saved values over the defaults.
     *
     * @return array{is_visible: bool, tag: string, title: string, description: string}
     */
    public static function testimonialsSection(): array
    {
        return array_replace(
            self::TESTIMONIALS_DEFAULTS,
            Arr::only((array) static::get(self::TESTIMONIALS, []), array_keys(self::TESTIMONIALS_DEFAULTS)),
        );
    }

    /**
     * Navbar menu and button: the saved navigation, or the config/navigation.php defaults.
     *
     * @return array{menu: array<int, array{label: string, url: string, new_tab: bool, is_visible: bool, children: array<int, array{label: string, url: string, new_tab: bool, is_visible: bool}>}>, button: array{label: string, url: string, is_visible: bool}}
     */
    public static function navigation(): array
    {
        $saved = (array) static::get(self::NAVIGATION, []);
        $link = fn (mixed $item): array => [
            'label' => (string) ($item['label'] ?? ''),
            'url' => (string) ($item['url'] ?? ''),
            'new_tab' => (bool) ($item['new_tab'] ?? false),
            'is_visible' => (bool) ($item['is_visible'] ?? true),
        ];

        return [
            'menu' => collect(array_key_exists('menu', $saved) ? (array) $saved['menu'] : config('navigation.menu'))
                ->filter(fn (mixed $item): bool => is_array($item))
                ->map(fn (array $item): array => [
                    ...$link($item),
                    'children' => collect((array) ($item['children'] ?? []))
                        ->filter(fn (mixed $child): bool => is_array($child))
                        ->map($link)
                        ->values()
                        ->all(),
                ])
                ->values()
                ->all(),
            'button' => array_replace(config('navigation.button'), Arr::only((array) ($saved['button'] ?? []), ['label', 'url', 'is_visible'])),
        ];
    }

    /**
     * What the website's navbar shows: only visible items, without the admin-only switches.
     *
     * @return array{menu: array<int, array{label: string, url: string, new_tab: bool, children: array<int, array{label: string, url: string, new_tab: bool}>}>, button: array{label: string, url: string}|null}
     */
    public static function visibleNavigation(): array
    {
        $navigation = self::navigation();
        $visible = fn (array $items): array => collect($items)
            ->where('is_visible', true)
            ->map(fn (array $item): array => Arr::except($item, 'is_visible'))
            ->values()
            ->all();

        return [
            'menu' => collect($visible($navigation['menu']))
                ->map(fn (array $item): array => [...$item, 'children' => $visible($item['children'])])
                ->all(),
            'button' => $navigation['button']['is_visible'] ? Arr::only($navigation['button'], ['label', 'url']) : null,
        ];
    }

    /**
     * Footer content: the saved footer over the config/footer.php defaults.
     *
     * @return array{about: array{description: string, show_socials: bool}, columns: array<int, array{title: string, is_visible: bool, links: array<int, array{label: string, url: string, new_tab: bool, is_visible: bool}>}>, contact: array{is_visible: bool, title: string, show_phone: bool, show_email: bool, show_address: bool}, newsletter: array{is_visible: bool, title: string, text: string}, copyright: string}
     */
    public static function footer(): array
    {
        $saved = (array) static::get(self::FOOTER, []);
        $defaults = config('footer');
        $section = fn (string $name): array => array_replace(
            $defaults[$name],
            Arr::only((array) ($saved[$name] ?? []), array_keys($defaults[$name])),
        );

        return [
            'about' => $section('about'),
            'columns' => collect(array_key_exists('columns', $saved) ? (array) $saved['columns'] : $defaults['columns'])
                ->filter(fn (mixed $column): bool => is_array($column))
                ->map(fn (array $column): array => [
                    'title' => (string) ($column['title'] ?? ''),
                    'is_visible' => (bool) ($column['is_visible'] ?? true),
                    'links' => collect((array) ($column['links'] ?? []))
                        ->filter(fn (mixed $link): bool => is_array($link))
                        ->map(fn (array $link): array => [
                            'label' => (string) ($link['label'] ?? ''),
                            'url' => (string) ($link['url'] ?? ''),
                            'new_tab' => (bool) ($link['new_tab'] ?? false),
                            'is_visible' => (bool) ($link['is_visible'] ?? true),
                        ])
                        ->values()
                        ->all(),
                ])
                ->values()
                ->all(),
            'contact' => $section('contact'),
            'newsletter' => $section('newsletter'),
            'copyright' => (string) ($saved['copyright'] ?? $defaults['copyright']),
        ];
    }

    /**
     * What the website's footer shows: visible columns and links only, hidden parts as null.
     *
     * @return array{description: string, show_socials: bool, columns: array<int, array{title: string, links: array<int, array{label: string, url: string, new_tab: bool}>}>, contact: array{title: string, show_phone: bool, show_email: bool, show_address: bool}|null, newsletter: array{title: string, text: string}|null, copyright: string}
     */
    public static function visibleFooter(): array
    {
        $footer = self::footer();

        return [
            'description' => $footer['about']['description'],
            'show_socials' => $footer['about']['show_socials'],
            'columns' => collect($footer['columns'])
                ->where('is_visible', true)
                ->map(fn (array $column): array => [
                    'title' => $column['title'],
                    'links' => collect($column['links'])
                        ->where('is_visible', true)
                        ->map(fn (array $link): array => Arr::except($link, 'is_visible'))
                        ->values()
                        ->all(),
                ])
                ->values()
                ->all(),
            'contact' => $footer['contact']['is_visible'] ? Arr::except($footer['contact'], 'is_visible') : null,
            'newsletter' => $footer['newsletter']['is_visible'] ? Arr::except($footer['newsletter'], 'is_visible') : null,
            'copyright' => $footer['copyright'],
        ];
    }

    /**
     * General settings as saved by an admin, over the config/site.php defaults.
     *
     * @return array{name: string, tagline: string, logo: ?string, favicon: ?string, meta_title: string, meta_description: string, meta_keywords: string, custom_css: string, custom_js: string}
     */
    public static function general(): array
    {
        $saved = (array) static::get(self::GENERAL, []);
        $defaults = [
            'name' => (string) config('site.name'),
            'tagline' => (string) config('site.tagline'),
            'logo' => null,
            'favicon' => null,
            'meta_title' => '',
            'meta_description' => (string) config('site.description'),
            'meta_keywords' => '',
            'custom_css' => '',
            'custom_js' => '',
        ];

        return array_replace($defaults, Arr::only($saved, array_keys($defaults)));
    }

    /**
     * What the website needs to show the brand and SEO tags: names, image URLs and texts.
     *
     * @return array{name: string, tagline: string, logo: string, favicon: ?string, meta_title: string, meta_description: string, meta_keywords: string, custom_css: string, custom_js: string}
     */
    public static function branding(): array
    {
        $general = self::general();
        $url = fn (?string $path): ?string => $path ? Storage::disk('public')->url($path) : null;

        return [
            ...$general,
            'logo' => $url($general['logo']) ?? asset((string) config('site.logo')),
            'favicon' => $url($general['favicon']),
        ];
    }

    /**
     * The admin's custom JavaScript as HTML for the page: pasted snippets that already
     * have <script> tags (Google Analytics, Facebook Pixel, chat widgets) are used as they
     * are; plain code is wrapped in a <script> tag that it cannot close early.
     */
    public static function customJavaScriptHtml(string $code): string
    {
        $code = trim($code);

        if ($code === '') {
            return '';
        }

        if (preg_match('/<script\b/i', $code) === 1) {
            return $code;
        }

        return '<script>'.preg_replace('#</(script)#i', '<\\/$1', $code).'</script>';
    }

    /**
     * Mail server settings saved from the admin panel, without the password;
     * null while the website still sends with the .env settings.
     *
     * @return array{host: string, port: int, encryption: string, username: ?string, from_address: string, from_name: string, has_password: bool}|null
     */
    public static function mailSettings(): ?array
    {
        $saved = static::get(self::MAIL);

        if (! is_array($saved) || blank($saved['host'] ?? null)) {
            return null;
        }

        return [
            'host' => (string) $saved['host'],
            'port' => (int) ($saved['port'] ?? 587),
            'encryption' => in_array($saved['encryption'] ?? null, self::MAIL_ENCRYPTIONS, true) ? $saved['encryption'] : 'tls',
            'username' => filled($saved['username'] ?? null) ? (string) $saved['username'] : null,
            'from_address' => (string) ($saved['from_address'] ?? ''),
            'from_name' => (string) ($saved['from_name'] ?? ''),
            'has_password' => filled($saved['password'] ?? null),
        ];
    }

    /**
     * SSLCommerz settings saved from the admin panel, without the store password; null until saved.
     *
     * @return array{enabled: bool, mode: string, store_id: string, has_password: bool}|null
     */
    public static function sslCommerzSettings(): ?array
    {
        $saved = static::get(self::SSLCOMMERZ);

        if (! is_array($saved) || blank($saved['store_id'] ?? null)) {
            return null;
        }

        return [
            'enabled' => (bool) ($saved['enabled'] ?? false),
            'mode' => array_key_exists($saved['mode'] ?? null, self::SSLCOMMERZ_HOSTS) ? $saved['mode'] : 'sandbox',
            'store_id' => (string) $saved['store_id'],
            'has_password' => filled($saved['store_password'] ?? null),
        ];
    }

    /**
     * Everything needed to talk to SSLCommerz, with the store password decrypted;
     * null when the account is not set up or the password can no longer be read (APP_KEY changed).
     *
     * @return array{enabled: bool, sandbox: bool, store_id: string, store_password: string, session_url: string, validation_url: string}|null
     */
    public static function sslCommerzCredentials(): ?array
    {
        $settings = self::sslCommerzSettings();
        $encrypted = static::get(self::SSLCOMMERZ)['store_password'] ?? null;

        if ($settings === null || blank($encrypted)) {
            return null;
        }

        try {
            $password = Crypt::decryptString($encrypted);
        } catch (DecryptException) {
            return null;
        }

        $host = self::SSLCOMMERZ_HOSTS[$settings['mode']];

        return [
            'enabled' => $settings['enabled'],
            'sandbox' => $settings['mode'] === 'sandbox',
            'store_id' => $settings['store_id'],
            'store_password' => $password,
            'session_url' => "{$host}/gwprocess/v4/api.php",
            'validation_url' => "{$host}/validator/api/validationserverAPI.php",
        ];
    }

    /**
     * Whether the website can take online payments through SSLCommerz right now.
     */
    public static function acceptsOnlinePayments(): bool
    {
        return self::sslCommerzCredentials()['enabled'] ?? false;
    }

    /**
     * The saved mail password, decrypted; null when none is saved or it can no longer be read (APP_KEY changed).
     */
    public static function mailPassword(): ?string
    {
        $encrypted = static::get(self::MAIL)['password'] ?? null;

        if (blank($encrypted)) {
            return null;
        }

        try {
            return Crypt::decryptString($encrypted);
        } catch (DecryptException) {
            return null;
        }
    }

    /**
     * Send mail with the admin's saved SMTP settings instead of the .env ones, when there are any.
     */
    public static function applyMailSettings(): void
    {
        $saved = self::mailSettings();

        if ($saved === null) {
            return;
        }

        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp.url' => null,
            'mail.mailers.smtp.scheme' => $saved['encryption'] === 'ssl' ? 'smtps' : 'smtp',
            'mail.mailers.smtp.host' => $saved['host'],
            'mail.mailers.smtp.port' => $saved['port'],
            'mail.mailers.smtp.username' => $saved['username'],
            'mail.mailers.smtp.password' => self::mailPassword(),
            'mail.mailers.smtp.auto_tls' => $saved['encryption'] !== 'none',
            'mail.mailers.smtp.require_tls' => $saved['encryption'] === 'tls',
            'mail.from.address' => $saved['from_address'],
            'mail.from.name' => $saved['from_name'],
        ]);
    }

    /**
     * People travelers can call about visas; the main office phone until an admin adds some.
     *
     * @return array<int, array{name: string, phone: string}>
     */
    public static function visaContacts(): array
    {
        $saved = static::get(self::VISA_CONTACTS);

        if (! is_array($saved)) {
            return [['name' => 'Visa Desk', 'phone' => (string) self::contact()['phone']]];
        }

        return collect($saved)
            ->filter(fn (mixed $contact): bool => is_array($contact) && filled($contact['phone'] ?? null))
            ->map(fn (array $contact): array => ['name' => (string) ($contact['name'] ?? ''), 'phone' => (string) $contact['phone']])
            ->values()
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
