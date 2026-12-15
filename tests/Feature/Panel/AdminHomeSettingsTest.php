<?php

namespace Tests\Feature\Panel;

use App\Http\Requests\Admin\UpdateHomeSettingsRequest;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminHomeSettingsTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->admin = User::factory()->admin()->create();
    }

    /**
     * The form as the admin page sends it: switches as "1"/"0", like FormData.
     *
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        $section = fn (string $title, int $count): array => [
            'is_visible' => '1', 'tag' => 'Tag', 'title' => $title, 'description' => '', 'count' => (string) $count,
        ];

        $payload = array_replace_recursive([
            'hero' => [
                'badge' => ' Travel with FNF ',
                'title' => 'See Bangladesh',
                'description' => 'Trips made easy.',
                'primary_label' => 'Browse tours',
                'primary_url' => '/packages',
                'secondary_label' => '',
                'secondary_url' => '',
            ],
            'search' => ['is_visible' => '1'],
            'highlights' => ['is_visible' => '1', 'items' => [
                ['icon' => 'wallet', 'title' => 'Fair prices', 'subtitle' => 'No hidden fees'],
                ['icon' => 'award', 'title' => ' ', 'subtitle' => ''],
            ]],
            'destinations' => $section('Where to go', 5),
            'packages' => $section('Our tours', 8),
            'services' => $section('What we do', 6),
            'blog' => $section('Stories', 3),
            'cta' => ['is_visible' => '1', 'title' => 'Ready?', 'description' => '', 'button_label' => 'Book now', 'button_url' => '/packages'],
        ], $overrides);

        if (array_key_exists('items', $overrides['highlights'] ?? [])) {
            $payload['highlights']['items'] = $overrides['highlights']['items'];
        }

        return $payload;
    }

    public function test_only_admins_can_manage_the_home_page(): void
    {
        $this->get(route('admin.settings.home.edit'))->assertRedirect(route('login'));

        $traveler = User::factory()->create();

        $this->actingAs($traveler)
            ->put(route('admin.settings.home.update'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertNull(Setting::get(Setting::HOME));
    }

    public function test_admin_sees_the_current_home_page_content(): void
    {
        $this->actingAs($this->admin)
            ->get(route('admin.settings.home.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/HomeSettings')
                ->where('settings.hero.title', config('home.hero.title'))
                ->where('heroImage', ['url' => asset(config('home.default_hero_image')), 'is_custom' => false])
                ->where('limits.highlights', UpdateHomeSettingsRequest::MAX_HIGHLIGHTS)
            );
    }

    public function test_admin_updates_the_home_page_and_banner_photo(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.home.update'), $this->payload([
                'hero_image' => UploadedFile::fake()->image('banner.jpg', 1600, 700),
                'services' => ['is_visible' => '0', 'title' => ''],
            ]))
            ->assertRedirect(route('admin.settings.home.edit'))
            ->assertSessionHasNoErrors();

        $home = Setting::home();

        $this->assertSame('Travel with FNF', $home['hero']['badge']);
        $this->assertSame('See Bangladesh', $home['hero']['title']);
        $this->assertSame([['icon' => 'wallet', 'title' => 'Fair prices', 'subtitle' => 'No hidden fees']], $home['highlights']['items']);
        $this->assertSame(8, $home['packages']['count']);
        $this->assertFalse($home['services']['is_visible']);
        Storage::disk('public')->assertExists($home['hero']['image']);
        $this->assertStringStartsWith(Setting::HOME_FOLDER.'/', $home['hero']['image']);

        $this->get('/')
            ->assertInertia(fn (Assert $page) => $page
                ->where('home.hero.title', 'See Bangladesh')
                ->where('home.hero.image_url', Storage::disk('public')->url($home['hero']['image']))
                ->has('services', 0)
            );
    }

    public function test_a_new_photo_replaces_the_old_one_and_removing_it_restores_the_default(): void
    {
        $this->actingAs($this->admin)->put(route('admin.settings.home.update'), $this->payload([
            'hero_image' => UploadedFile::fake()->image('first.jpg', 1600, 700),
        ]));
        $first = Setting::home()['hero']['image'];

        $this->put(route('admin.settings.home.update'), $this->payload([
            'hero_image' => UploadedFile::fake()->image('second.jpg', 1600, 700),
        ]));
        $second = Setting::home()['hero']['image'];

        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($second);

        $this->put(route('admin.settings.home.update'), $this->payload(['remove_hero_image' => '1']));

        Storage::disk('public')->assertMissing($second);
        $this->assertNull(Setting::home()['hero']['image']);
        $this->assertSame(asset(config('home.default_hero_image')), Setting::homeHeroImageUrl());
    }

    public function test_invalid_content_is_rejected(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.home.update'), $this->payload([
                'hero' => ['title' => '', 'primary_url' => 'javascript:alert(1)'],
                'hero_image' => UploadedFile::fake()->image('small.jpg', 400, 300),
                'highlights' => ['items' => array_fill(0, UpdateHomeSettingsRequest::MAX_HIGHLIGHTS + 1, ['icon' => 'rocket', 'title' => 'X', 'subtitle' => ''])],
                'packages' => ['count' => '99'],
                'cta' => ['button_url' => ''],
            ]))
            ->assertSessionHasErrors([
                'hero.title', 'hero.primary_url', 'hero_image', 'highlights.items', 'highlights.items.0.icon', 'packages.count', 'cta.button_url',
            ]);

        $this->assertNull(Setting::get(Setting::HOME));
    }

    public function test_reset_restores_the_original_content_and_deletes_the_photo(): void
    {
        $this->actingAs($this->admin)->put(route('admin.settings.home.update'), $this->payload([
            'hero_image' => UploadedFile::fake()->image('banner.jpg', 1600, 700),
        ]));
        $image = Setting::home()['hero']['image'];

        $this->delete(route('admin.settings.home.destroy'))->assertRedirect(route('admin.settings.home.edit'));

        Storage::disk('public')->assertMissing($image);
        $this->assertNull(Setting::get(Setting::HOME));
        $this->assertSame(config('home.hero.title'), Setting::home()['hero']['title']);
    }
}
