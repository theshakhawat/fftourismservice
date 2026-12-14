<?php

namespace Tests\Feature\Panel;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminFooterSettingsTest extends TestCase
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
    private function payload(array $overrides = []): array
    {
        return [
            'about' => ['description' => ' Trips made easy. ', 'show_socials' => false],
            'columns' => [
                [
                    'title' => ' Explore ',
                    'is_visible' => true,
                    'links' => [
                        ['label' => 'Packages', 'url' => '/packages', 'new_tab' => false, 'is_visible' => true],
                        ['label' => 'Partner', 'url' => 'https://example.com', 'new_tab' => true, 'is_visible' => true],
                        ['label' => 'Old Offer', 'url' => '/offer', 'new_tab' => false, 'is_visible' => false],
                    ],
                ],
                ['title' => 'Hidden Column', 'is_visible' => false, 'links' => []],
            ],
            'contact' => ['is_visible' => true, 'title' => 'Reach Us', 'show_phone' => true, 'show_email' => false, 'show_address' => true],
            'newsletter' => ['is_visible' => false, 'title' => '', 'text' => ''],
            'copyright' => '© {year} {site}. Made in Dhaka.',
            ...$overrides,
        ];
    }

    public function test_only_admins_can_change_the_footer(): void
    {
        $this->get(route('admin.settings.footer.edit'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->put(route('admin.settings.footer.update'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseMissing('settings', ['key' => Setting::FOOTER]);
    }

    public function test_website_uses_the_original_footer_until_an_admin_changes_it(): void
    {
        $this->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('footer.columns.0.title', 'Quick Links')
                ->where('footer.columns.1.title', 'Our Services')
                ->where('footer.contact.title', 'Contact Us')
                ->where('footer.newsletter.title', 'Newsletter')
                ->where('footer.copyright', config('footer.copyright')));

        $this->actingAs($this->admin)
            ->get(route('admin.settings.footer.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/FooterSettings')
                ->where('settings.columns.0.links.0.label', 'Home')
                ->where('contact.phone', Setting::contact()['phone'])
                ->where('limits.columns', 3));
    }

    public function test_admin_can_change_the_footer_and_the_website_shows_only_visible_parts(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.footer.update'), $this->payload())
            ->assertRedirect(route('admin.settings.footer.edit'))
            ->assertSessionHasNoErrors();

        $this->assertSame('Explore', Setting::footer()['columns'][0]['title']);
        $this->assertFalse(Setting::footer()['columns'][0]['links'][2]['is_visible']);

        $this->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('footer.description', 'Trips made easy.')
                ->where('footer.show_socials', false)
                ->has('footer.columns', 1)
                ->where('footer.columns.0.links', [
                    ['label' => 'Packages', 'url' => '/packages', 'new_tab' => false],
                    ['label' => 'Partner', 'url' => 'https://example.com', 'new_tab' => true],
                ])
                ->where('footer.contact', ['title' => 'Reach Us', 'show_phone' => true, 'show_email' => false, 'show_address' => true])
                ->where('footer.newsletter', null)
                ->where('footer.copyright', '© {year} {site}. Made in Dhaka.'));
    }

    public function test_footer_is_validated(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.footer.update'), $this->payload([
                'columns' => [
                    ['title' => '', 'is_visible' => true, 'links' => [['label' => '', 'url' => 'javascript:alert(1)', 'new_tab' => false, 'is_visible' => true]]],
                    ['title' => 'B', 'is_visible' => true, 'links' => []],
                    ['title' => 'C', 'is_visible' => true, 'links' => []],
                    ['title' => 'D', 'is_visible' => true, 'links' => []],
                ],
                'contact' => ['is_visible' => true, 'title' => ''],
                'newsletter' => ['is_visible' => true, 'title' => ''],
                'copyright' => '',
            ]))
            ->assertSessionHasErrors([
                'columns', 'columns.0.title', 'columns.0.links.0.label', 'columns.0.links.0.url',
                'contact.title', 'newsletter.title', 'copyright',
            ]);

        $this->assertDatabaseMissing('settings', ['key' => Setting::FOOTER]);
    }

    public function test_admin_can_reset_to_the_original_footer(): void
    {
        Setting::put(Setting::FOOTER, $this->payload());

        $this->actingAs($this->admin)
            ->delete(route('admin.settings.footer.destroy'))
            ->assertRedirect(route('admin.settings.footer.edit'));

        $this->assertDatabaseMissing('settings', ['key' => Setting::FOOTER]);
        $this->assertSame(config('footer.columns'), Setting::footer()['columns']);
    }
}
