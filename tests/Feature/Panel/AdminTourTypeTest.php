<?php

namespace Tests\Feature\Panel;

use App\Models\TourPackage;
use App\Models\TourType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminTourTypeTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_only_admins_can_manage_tour_types(): void
    {
        $this->get(route('admin.tour-types.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->post(route('admin.tour-types.store'), ['name' => 'Honeymoon Tour', 'icon' => 'heart'])
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('tour_types', 0);
    }

    public function test_list_shows_tour_types_in_order_with_package_counts(): void
    {
        $hill = TourType::factory()->create(['name' => 'Hill Tour', 'sort_order' => 2]);
        $beach = TourType::factory()->create(['name' => 'Beach Tour', 'sort_order' => 1, 'icon' => 'palmtree']);
        TourPackage::factory()->count(2)->for($hill)->create();

        $this->actingAs($this->admin)
            ->get(route('admin.tour-types.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/TourTypes')
                ->where('tourTypes.0.id', $beach->id)
                ->where('tourTypes.0.icon', 'palmtree')
                ->where('tourTypes.0.packages_count', 0)
                ->where('tourTypes.1.id', $hill->id)
                ->where('tourTypes.1.packages_count', 2)
                ->where('icons', TourType::ICONS)
            );
    }

    public function test_admin_can_add_a_tour_type_at_the_end(): void
    {
        TourType::factory()->create(['sort_order' => 4]);

        $this->actingAs($this->admin)
            ->post(route('admin.tour-types.store'), ['name' => '  Honeymoon   Tour ', 'icon' => 'heart'])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.tour-types.index'))
            ->assertInertiaFlash('success', '"Honeymoon Tour" was added.');

        $type = TourType::query()->where('name', 'Honeymoon Tour')->sole();

        $this->assertSame('honeymoon-tour', $type->slug);
        $this->assertSame('heart', $type->icon);
        $this->assertSame(5, $type->sort_order);
    }

    public function test_new_tour_types_appear_in_the_website_filters(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.tour-types.store'), ['name' => 'Honeymoon Tour', 'icon' => 'heart']);

        $honeymoon = TourType::query()->sole();
        TourPackage::factory()->for($honeymoon)->create(['title' => 'Bali for Two']);
        TourPackage::factory()->create(['title' => 'Other Trip']);

        $this->get(route('packages.index', ['tour_type' => 'honeymoon-tour']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('tourTypes', fn ($types) => collect($types)->contains('value', 'honeymoon-tour'))
                ->has('packages.data', 1)
                ->where('packages.data.0.title', 'Bali for Two')
            );
    }

    public function test_names_must_be_unique_and_icons_known(): void
    {
        TourType::factory()->create(['name' => 'Beach Tour']);

        $this->actingAs($this->admin)
            ->post(route('admin.tour-types.store'), ['name' => 'Beach Tour', 'icon' => 'rocket'])
            ->assertSessionHasErrors([
                'name' => 'There is already a tour type with this name.',
                'icon',
            ]);

        $this->actingAs($this->admin)
            ->post(route('admin.tour-types.store'), ['name' => '', 'icon' => ''])
            ->assertSessionHasErrors(['name', 'icon']);
    }

    public function test_admin_can_rename_a_tour_type_and_change_its_icon(): void
    {
        $type = TourType::factory()->create(['name' => 'Hill Tour', 'slug' => 'hill', 'icon' => 'compass']);

        $this->actingAs($this->admin)
            ->put(route('admin.tour-types.update', $type), ['name' => 'Hill Tour', 'icon' => 'mountain'])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.tour-types.index'));

        $type->refresh();
        $this->assertSame('mountain', $type->icon);
        $this->assertSame('hill', $type->slug, 'Keeping the name keeps the slug.');

        $this->actingAs($this->admin)
            ->put(route('admin.tour-types.update', $type), ['name' => 'Hill Track', 'icon' => 'mountain'])
            ->assertSessionHasNoErrors();

        $this->assertSame('hill-track', $type->refresh()->slug);
    }

    public function test_tour_types_can_be_reordered(): void
    {
        $first = TourType::factory()->create(['sort_order' => 1]);
        $second = TourType::factory()->create(['sort_order' => 2]);
        $third = TourType::factory()->create(['sort_order' => 3]);

        $this->actingAs($this->admin)
            ->patch(route('admin.tour-types.move', $third), ['direction' => 'up'])
            ->assertRedirect();

        $this->assertSame([$first->id, $third->id, $second->id], TourType::query()->ordered()->pluck('id')->all());

        $this->actingAs($this->admin)
            ->patch(route('admin.tour-types.move', $first), ['direction' => 'up']);

        $this->assertSame([$first->id, $third->id, $second->id], TourType::query()->ordered()->pluck('id')->all(), 'The first one cannot move up.');

        $this->actingAs($this->admin)
            ->patch(route('admin.tour-types.move', $first), ['direction' => 'sideways'])
            ->assertSessionHasErrors('direction');
    }

    public function test_unused_tour_type_can_be_deleted(): void
    {
        $type = TourType::factory()->create(['name' => 'Ski Tour']);

        $this->actingAs($this->admin)
            ->delete(route('admin.tour-types.destroy', $type))
            ->assertRedirect()
            ->assertInertiaFlash('success', '"Ski Tour" was deleted.');

        $this->assertModelMissing($type);
    }

    public function test_tour_type_used_by_packages_cannot_be_deleted(): void
    {
        $type = TourType::factory()->create(['name' => 'Beach Tour']);
        TourPackage::factory()->count(2)->for($type)->create();

        $this->actingAs($this->admin)
            ->delete(route('admin.tour-types.destroy', $type))
            ->assertRedirect()
            ->assertInertiaFlash('error', '"Beach Tour" is used by 2 packages. Change their tour type first.');

        $this->assertModelExists($type);
    }
}
