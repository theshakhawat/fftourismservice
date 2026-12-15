<?php

namespace Tests\Feature\Panel;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminGeneralSettingsTest extends TestCase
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
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'name' => '  Green  Trips ',
            'tagline' => 'Travel Partner',
            'meta_title' => 'Green Trips | Tours in Bangladesh',
            'meta_description' => 'Tours, hotels and visas from Dhaka.',
            'meta_keywords' => 'tours, Bangladesh , ,TOURS, visa',
            'custom_css' => '.hero { color: red; } </style><script>alert(1)</script>',
            ...$overrides,
        ];
    }

    public function test_only_admins_can_change_the_general_settings(): void
    {
        $this->get(route('admin.settings.general.edit'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->put(route('admin.settings.general.update'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseMissing('settings', ['key' => Setting::GENERAL]);
    }

    public function test_page_shows_the_current_settings(): void
    {
        $this->actingAs($this->admin)
            ->get(route('admin.settings.general.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/GeneralSettings')
                ->where('settings.name', config('site.name'))
                ->where('settings.logo', null)
                ->where('settings.meta_description', config('site.description')));
    }

    public function test_saved_settings_are_used_across_the_website(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.general.update'), $this->payload([
                'logo' => UploadedFile::fake()->image('logo.png', 200, 200),
                'favicon' => UploadedFile::fake()->image('icon.png', 64, 64),
            ]))
            ->assertRedirect(route('admin.settings.general.edit'))
            ->assertSessionHasNoErrors();

        $general = Setting::general();
        $this->assertSame('Green Trips', $general['name']);
        $this->assertSame('tours, Bangladesh, visa', $general['meta_keywords']);
        $this->assertStringNotContainsString('</style>', $general['custom_css']);
        Storage::disk('public')->assertExists([$general['logo'], $general['favicon']]);

        $response = $this->get(route('home'))
            ->assertSee('<title inertia>Green Trips | Tours in Bangladesh</title>', false)
            ->assertSee('<meta name="description" content="Tours, hotels and visas from Dhaka." data-inertia="description">', false)
            ->assertSee('<meta name="keywords" content="tours, Bangladesh, visa">', false)
            ->assertSee(Storage::disk('public')->url($general['favicon']), false)
            ->assertDontSee('<script>alert(1)</script>', false);

        $response->assertInertia(fn (Assert $page) => $page
            ->where('site.name', 'Green Trips')
            ->where('site.tagline', 'Travel Partner')
            ->where('site.logo', Storage::disk('public')->url($general['logo']))
            ->where('site.meta_title', 'Green Trips | Tours in Bangladesh'));

        $this->assertSame('Green Trips', config('app.name'));
    }

    public function test_custom_javascript_runs_on_public_pages_but_not_in_the_admin_panel(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.general.update'), $this->payload(['custom_js' => "window.fnfTracking = '</script>';"]))
            ->assertSessionHasNoErrors();

        $this->assertSame("window.fnfTracking = '</script>';", Setting::general()['custom_js']);

        $this->get(route('home'))
            ->assertSee("<script>window.fnfTracking = '<\\/script>';</script>", false);

        $this->actingAs($this->admin)
            ->get(route('admin.settings.general.edit'))
            ->assertDontSee('<script>window.fnfTracking', false)
            ->assertInertia(fn (Assert $page) => $page->where('settings.custom_js', "window.fnfTracking = '</script>';"));
    }

    public function test_a_pasted_snippet_with_script_tags_is_used_as_it_is(): void
    {
        $snippet = '<script async src="https://www.googletagmanager.com/gtag/js?id=G-TEST"></script>';

        $this->actingAs($this->admin)
            ->put(route('admin.settings.general.update'), $this->payload(['custom_js' => $snippet]));

        $this->get(route('home'))->assertSee($snippet, false);
    }

    public function test_images_can_be_replaced_and_removed(): void
    {
        $this->actingAs($this->admin)->put(route('admin.settings.general.update'), $this->payload([
            'logo' => UploadedFile::fake()->image('logo.png'),
        ]));
        $first = Setting::general()['logo'];

        $this->actingAs($this->admin)->put(route('admin.settings.general.update'), $this->payload([
            'logo' => UploadedFile::fake()->image('new-logo.png'),
        ]));
        $second = Setting::general()['logo'];

        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($second);

        $this->actingAs($this->admin)->put(route('admin.settings.general.update'), $this->payload(['remove_logo' => true]));

        $this->assertNull(Setting::general()['logo']);
        Storage::disk('public')->assertMissing($second);
        $this->assertSame(asset(config('site.logo')), Setting::branding()['logo']);
    }

    public function test_general_settings_are_validated(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.general.update'), [
                'name' => '',
                'meta_title' => str_repeat('a', 71),
                'logo' => UploadedFile::fake()->create('logo.pdf', 10, 'application/pdf'),
                'favicon' => UploadedFile::fake()->create('icon.gif', 10, 'image/gif'),
            ])
            ->assertSessionHasErrors(['name', 'meta_title', 'logo', 'favicon']);

        $this->assertDatabaseMissing('settings', ['key' => Setting::GENERAL]);
    }
}
