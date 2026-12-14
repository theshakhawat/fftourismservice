<?php

namespace Tests\Feature\Panel;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminNavigationSettingsTest extends TestCase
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
            'menu' => [
                ['label' => ' Home ', 'url' => '/', 'new_tab' => false, 'is_visible' => true, 'children' => []],
                [
                    'label' => 'Tours',
                    'url' => '',
                    'new_tab' => false,
                    'is_visible' => true,
                    'children' => [
                        ['label' => 'Beach Tours', 'url' => '/packages?tour_type=beach', 'new_tab' => false, 'is_visible' => true],
                        ['label' => 'Old Offer', 'url' => '/packages', 'new_tab' => false, 'is_visible' => false],
                    ],
                ],
                ['label' => 'Partner', 'url' => 'https://example.com', 'new_tab' => true, 'is_visible' => true, 'children' => []],
                ['label' => 'Secret', 'url' => '/secret', 'new_tab' => false, 'is_visible' => false, 'children' => []],
            ],
            'button' => ['label' => 'Plan a Trip', 'url' => '/contact', 'is_visible' => true],
            ...$overrides,
        ];
    }

    public function test_only_admins_can_change_the_navigation(): void
    {
        $this->get(route('admin.settings.navigation.edit'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->put(route('admin.settings.navigation.update'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseMissing('settings', ['key' => Setting::NAVIGATION]);
    }

    public function test_website_uses_the_original_menu_until_an_admin_changes_it(): void
    {
        $this->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('navigation.menu.0.label', 'Home')
                ->where('navigation.menu.3.label', 'Services')
                ->has('navigation.menu.3.children', 6)
                ->where('navigation.button', ['label' => 'Book Now', 'url' => '/packages'])
            );

        $this->actingAs($this->admin)
            ->get(route('admin.settings.navigation.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/NavigationSettings')
                ->where('settings.menu.0.is_visible', true)
                ->where('limits.items', 10)
            );
    }

    public function test_admin_can_build_a_menu_and_the_website_shows_only_visible_items(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.navigation.update'), $this->payload())
            ->assertSessionHasNoErrors()
            ->assertInertiaFlash('success', 'Navigation saved. The website menu is updated.');

        $this->get(route('about'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('navigation.menu', 3)
                ->where('navigation.menu.0', ['label' => 'Home', 'url' => '/', 'new_tab' => false, 'children' => []])
                ->where('navigation.menu.1.url', '')
                ->where('navigation.menu.1.children', [
                    ['label' => 'Beach Tours', 'url' => '/packages?tour_type=beach', 'new_tab' => false],
                ])
                ->where('navigation.menu.2.new_tab', true)
                ->where('navigation.button', ['label' => 'Plan a Trip', 'url' => '/contact'])
            );
    }

    public function test_button_can_be_hidden(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.navigation.update'), $this->payload([
                'button' => ['label' => '', 'url' => '', 'is_visible' => false],
            ]))
            ->assertSessionHasNoErrors();

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->where('navigation.button', null));
    }

    public function test_navigation_is_validated(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.navigation.update'), $this->payload([
                'menu' => [
                    ['label' => '', 'url' => '/', 'new_tab' => false, 'is_visible' => true, 'children' => []],
                    ['label' => 'Bad', 'url' => 'javascript:alert(1)', 'new_tab' => false, 'is_visible' => true, 'children' => []],
                    ['label' => 'Empty', 'url' => '', 'new_tab' => false, 'is_visible' => true, 'children' => []],
                    [
                        'label' => 'Parent',
                        'url' => '/',
                        'new_tab' => false,
                        'is_visible' => true,
                        'children' => [['label' => 'Child', 'url' => '', 'new_tab' => false, 'is_visible' => true]],
                    ],
                ],
                'button' => ['label' => '', 'url' => '/', 'is_visible' => true],
            ]))
            ->assertSessionHasErrors(['menu.0.label', 'menu.1.url', 'menu.2.url', 'menu.3.children.0.url', 'button.label']);

        $this->actingAs($this->admin)
            ->put(route('admin.settings.navigation.update'), $this->payload([
                'menu' => array_fill(0, 11, ['label' => 'Item', 'url' => '/', 'new_tab' => false, 'is_visible' => true, 'children' => []]),
            ]))
            ->assertSessionHasErrors('menu');

        $this->assertDatabaseMissing('settings', ['key' => Setting::NAVIGATION]);
    }

    public function test_admin_can_reset_to_the_original_menu(): void
    {
        $this->actingAs($this->admin)->put(route('admin.settings.navigation.update'), $this->payload());

        $this->actingAs($this->admin)
            ->delete(route('admin.settings.navigation.destroy'))
            ->assertRedirect(route('admin.settings.navigation.edit'));

        $this->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('navigation.menu.0.label', 'Home')
                ->where('navigation.button.label', 'Book Now')
            );
    }
}
