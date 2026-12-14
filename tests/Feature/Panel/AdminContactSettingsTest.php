<?php

namespace Tests\Feature\Panel;

use App\Http\Requests\Admin\UpdateContactSettingsRequest;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminContactSettingsTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function validPayload(array $overrides = []): array
    {
        return [
            'phone' => '+880 1811-223344',
            'whatsapp' => '+880 1811-223344',
            'email' => 'Hello@FNFTourism.com',
            'address' => ['  Level 4, Gulshan Avenue ', '', 'Dhaka - 1212, Bangladesh'],
            'office_hours' => [
                ['days' => 'Sunday - Thursday', 'hours' => '10:00 AM - 7:00 PM'],
                ['days' => 'Friday - Saturday', 'hours' => 'Closed'],
            ],
            'map_embed_url' => '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12&amp;x=1" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy"></iframe>',
            'socials' => [
                ['name' => ' Facebook ', 'icon' => 'facebook', 'url' => 'https://facebook.com/fnftourism', 'is_active' => true],
                ['name' => 'TikTok', 'icon' => 'tiktok', 'url' => 'https://tiktok.com/@fnftourism', 'is_active' => false],
            ],
            ...$overrides,
        ];
    }

    public function test_form_shows_the_current_details_from_config_by_default(): void
    {
        $this->actingAs($this->admin)
            ->get(route('admin.settings.contact.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/ContactSettings')
                ->where('contact.phone', config('site.phone'))
                ->where('contact.email', config('site.email'))
                ->where('contact.address', config('site.address'))
                ->where('contact.socials', [])
                ->where('socialIcons', UpdateContactSettingsRequest::SOCIAL_ICONS)
            );
    }

    public function test_admin_can_update_the_contact_details_shown_on_the_website(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.contact.update'), $this->validPayload())
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.settings.contact.edit'));

        $this->get(route('contact'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('site.phone', '+880 1811-223344')
                ->where('site.email', 'hello@fnftourism.com')
                ->where('site.address', ['Level 4, Gulshan Avenue', 'Dhaka - 1212, Bangladesh'])
                ->where('site.office_hours.1', ['days' => 'Friday - Saturday', 'hours' => 'Closed'])
                ->where('site.map_embed_url', 'https://www.google.com/maps/embed?pb=!1m18!1m12&x=1')
                ->where('site.socials', [
                    ['name' => 'Facebook', 'icon' => 'facebook', 'url' => 'https://facebook.com/fnftourism'],
                ])
                ->where('site.name', config('site.name'))
            );
    }

    public function test_switched_off_social_links_stay_in_the_admin_form(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.contact.update'), $this->validPayload())
            ->assertSessionHasNoErrors();

        $this->actingAs($this->admin)
            ->get(route('admin.settings.contact.edit'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('contact.socials', 2)
                ->where('contact.socials.1', [
                    'name' => 'TikTok',
                    'icon' => 'tiktok',
                    'url' => 'https://tiktok.com/@fnftourism',
                    'is_active' => false,
                ])
            );
    }

    public function test_all_social_links_can_be_removed(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.contact.update'), $this->validPayload(['socials' => []]))
            ->assertSessionHasNoErrors();

        $this->get(route('contact'))
            ->assertInertia(fn (Assert $page) => $page->where('site.socials', []));
    }

    public function test_social_links_saved_in_the_old_format_are_still_shown(): void
    {
        Setting::put(Setting::CONTACT, [
            'socials' => ['facebook' => 'https://facebook.com/old', 'instagram' => null, 'youtube' => '#'],
        ]);

        $this->assertSame(
            [['name' => 'Facebook', 'icon' => 'facebook', 'url' => 'https://facebook.com/old', 'is_active' => true]],
            Setting::contact()['socials'],
        );
    }

    public function test_social_links_are_limited(): void
    {
        $socials = array_fill(0, UpdateContactSettingsRequest::MAX_SOCIALS + 1, [
            'name' => 'Website', 'icon' => 'website', 'url' => 'https://example.com', 'is_active' => true,
        ]);

        $this->actingAs($this->admin)
            ->put(route('admin.settings.contact.update'), $this->validPayload(['socials' => $socials]))
            ->assertSessionHasErrors('socials');
    }

    public function test_optional_fields_can_be_cleared(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.contact.update'), $this->validPayload([
                'whatsapp' => '',
                'map_embed_url' => '',
            ]))
            ->assertSessionHasNoErrors();

        $contact = Setting::contact();

        $this->assertNull($contact['whatsapp']);
        $this->assertNull($contact['map_embed_url']);
    }

    public function test_details_are_validated(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.contact.update'), $this->validPayload([
                'phone' => 'call me',
                'email' => 'not-an-email',
                'address' => ['', ''],
                'office_hours' => [['days' => '', 'hours' => '9 - 5']],
                'socials' => [['name' => '', 'icon' => 'myspace', 'url' => 'javascript:alert(1)', 'is_active' => true]],
            ]))
            ->assertSessionHasErrors([
                'phone', 'email', 'address', 'office_hours.0.days',
                'socials.0.name', 'socials.0.icon', 'socials.0.url',
            ]);

        $this->assertDatabaseCount('settings', 0);
    }

    public function test_only_google_maps_can_be_embedded(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.contact.update'), $this->validPayload([
                'map_embed_url' => '<iframe src="https://evil.example.com/page"></iframe>',
            ]))
            ->assertSessionHasErrors('map_embed_url');
    }

    public function test_travelers_cannot_change_contact_details(): void
    {
        $this->actingAs(User::factory()->create())
            ->put(route('admin.settings.contact.update'), $this->validPayload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('settings', 0);
    }
}
