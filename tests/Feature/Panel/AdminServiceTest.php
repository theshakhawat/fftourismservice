<?php

namespace Tests\Feature\Panel;

use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminServiceTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_only_admins_can_manage_services(): void
    {
        $this->get(route('admin.services.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->post(route('admin.services.store'), ['title' => 'Air Ticketing', 'icon' => 'plane'])
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('services', 0);
    }

    public function test_admin_can_add_a_service_at_the_end(): void
    {
        Service::factory()->create(['sort_order' => 4]);

        $this->actingAs($this->admin)
            ->post(route('admin.services.store'), [
                'title' => '  Air   Ticketing ',
                'icon' => 'ticket',
                'description' => 'Domestic and international flights.',
                'link' => '/contact',
                'is_published' => true,
            ])
            ->assertRedirect(route('admin.services.index'))
            ->assertInertiaFlash('success', '"Air Ticketing" was added.');

        $service = Service::query()->where('title', 'Air Ticketing')->sole();
        $this->assertSame('air-ticketing', $service->slug);
        $this->assertSame('ticket', $service->icon);
        $this->assertSame(5, $service->sort_order);
    }

    public function test_service_is_validated(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.services.store'), [
                'title' => '',
                'icon' => 'rocket',
                'description' => str_repeat('a', 201),
                'link' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors(['title', 'icon', 'description', 'link']);

        $this->assertDatabaseCount('services', 0);
    }

    public function test_admin_can_edit_hide_reorder_and_delete_services(): void
    {
        $first = Service::factory()->create(['sort_order' => 1]);
        $second = Service::factory()->create(['sort_order' => 2]);

        $this->actingAs($this->admin)
            ->put(route('admin.services.update', $first), ['title' => 'Visa Help', 'icon' => 'visa', 'description' => '', 'link' => '/visa', 'is_published' => true])
            ->assertSessionHasNoErrors();
        $this->assertSame('visa-help', $first->fresh()->slug);
        $this->assertSame('/visa', $first->fresh()->link);

        $this->actingAs($this->admin)->patch(route('admin.services.visibility', $first), ['is_published' => false]);
        $this->assertFalse($first->fresh()->is_published);

        $this->actingAs($this->admin)->patch(route('admin.services.move', $second), ['direction' => 'up']);
        $this->assertSame([$second->id, $first->id], Service::query()->ordered()->pluck('id')->all());

        $this->actingAs($this->admin)->delete(route('admin.services.destroy', $second));
        $this->assertModelMissing($second);
    }

    public function test_home_page_shows_only_published_services_in_order(): void
    {
        $second = Service::factory()->create(['sort_order' => 2, 'link' => '/visa']);
        $first = Service::factory()->create(['sort_order' => 1]);
        Service::factory()->unpublished()->create();

        $this->actingAs($this->admin)
            ->get(route('admin.services.index'))
            ->assertInertia(fn (Assert $page) => $page->component('Admin/Services')->has('services', 3)->where('icons', Service::ICONS));

        $this->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('services', 2)
                ->where('services.0.id', $first->id)
                ->where('services.1.link', '/visa')
            );
    }
}
