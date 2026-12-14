<?php

namespace Tests\Feature\Panel;

use App\Models\Destination;
use App\Models\TourPackage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminDestinationTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->admin = User::factory()->admin()->create();
    }

    public function test_admin_sees_the_destinations_list(): void
    {
        $destination = Destination::factory()->create(['name' => 'Sajek Valley', 'image' => 'destinations/sajek.jpg']);
        TourPackage::factory()->count(2)->create(['destination_id' => $destination->id]);

        $this->actingAs($this->admin)
            ->get(route('admin.destinations.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Destinations')
                ->where('total', 1)
                ->has('destinations.data', 1)
                ->where('destinations.data.0.name', 'Sajek Valley')
                ->where('destinations.data.0.slug', 'sajek-valley')
                ->where('destinations.data.0.packages_count', 2)
                ->where('destinations.data.0.image', Storage::disk('public')->url('destinations/sajek.jpg'))
            );
    }

    public function test_list_can_be_searched_by_name(): void
    {
        Destination::factory()->create(['name' => 'Sylhet']);
        Destination::factory()->create(['name' => 'Nepal']);

        $this->actingAs($this->admin)
            ->get(route('admin.destinations.index', ['search' => 'syl']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.search', 'syl')
                ->has('destinations.data', 1)
                ->where('destinations.data.0.name', 'Sylhet')
            );
    }

    public function test_admin_can_add_a_destination_with_a_photo(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.destinations.store'), [
                'name' => "  Cox's Bazar ",
                'image' => UploadedFile::fake()->image('beach.jpg', 1200, 800),
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.destinations.index'))
            ->assertInertiaFlash('success', 'Destination added.');

        $destination = Destination::sole();

        $this->assertSame("Cox's Bazar", $destination->name);
        $this->assertSame('coxs-bazar', $destination->slug);
        $this->assertNull($destination->location);
        $this->assertTrue($destination->is_featured);
        $this->assertStringStartsWith('destinations/', $destination->image);
        Storage::disk('public')->assertExists($destination->image);
    }

    public function test_slug_is_made_unique(): void
    {
        Destination::factory()->create(['name' => 'Sylhet']);

        $this->actingAs($this->admin)->post(route('admin.destinations.store'), [
            'name' => 'Sylhet',
            'image' => UploadedFile::fake()->image('tea.jpg'),
        ]);

        $this->assertDatabaseHas('destinations', ['slug' => 'sylhet-2']);
    }

    public function test_name_and_photo_are_required_when_adding(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.destinations.store'), ['name' => ''])
            ->assertSessionHasErrors(['name', 'image']);

        $this->assertDatabaseCount('destinations', 0);
    }

    public function test_only_images_are_accepted(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.destinations.store'), [
                'name' => 'Bandarban',
                'image' => UploadedFile::fake()->create('notes.pdf', 100, 'application/pdf'),
            ])
            ->assertSessionHasErrors('image');

        $this->actingAs($this->admin)
            ->post(route('admin.destinations.store'), [
                'name' => 'Bandarban',
                'image' => UploadedFile::fake()->image('huge.jpg')->size(5000),
            ])
            ->assertSessionHasErrors('image');
    }

    public function test_renaming_keeps_the_photo_and_updates_the_slug(): void
    {
        Storage::disk('public')->put('destinations/old.jpg', 'image');
        $destination = Destination::factory()->create(['name' => 'Sylhet', 'image' => 'destinations/old.jpg']);

        $this->actingAs($this->admin)
            ->put(route('admin.destinations.update', $destination), ['name' => 'Sylhet Tea Gardens'])
            ->assertSessionHasNoErrors()
            ->assertInertiaFlash('success', 'Destination updated.');

        $destination->refresh();

        $this->assertSame('Sylhet Tea Gardens', $destination->name);
        $this->assertSame('sylhet-tea-gardens', $destination->slug);
        $this->assertSame('destinations/old.jpg', $destination->image);
        Storage::disk('public')->assertExists('destinations/old.jpg');
    }

    public function test_replacing_the_photo_deletes_the_old_file(): void
    {
        Storage::disk('public')->put('destinations/old.jpg', 'image');
        $destination = Destination::factory()->create(['image' => 'destinations/old.jpg']);

        $this->actingAs($this->admin)
            ->post(route('admin.destinations.update', $destination), [
                '_method' => 'put',
                'name' => $destination->name,
                'image' => UploadedFile::fake()->image('new.png'),
            ])
            ->assertSessionHasNoErrors();

        $destination->refresh();

        $this->assertNotSame('destinations/old.jpg', $destination->image);
        Storage::disk('public')->assertExists($destination->image);
        Storage::disk('public')->assertMissing('destinations/old.jpg');
    }

    public function test_deleting_removes_the_record_and_photo_but_keeps_packages(): void
    {
        Storage::disk('public')->put('destinations/nepal.jpg', 'image');
        $destination = Destination::factory()->create(['name' => 'Nepal', 'image' => 'destinations/nepal.jpg']);
        $package = TourPackage::factory()->create(['destination_id' => $destination->id]);

        $this->actingAs($this->admin)
            ->delete(route('admin.destinations.destroy', $destination))
            ->assertInertiaFlash('success', '"Nepal" was deleted.');

        $this->assertModelMissing($destination);
        Storage::disk('public')->assertMissing('destinations/nepal.jpg');
        $this->assertNull($package->refresh()->destination_id);
    }

    public function test_travelers_cannot_manage_destinations(): void
    {
        $traveler = User::factory()->create();
        $destination = Destination::factory()->create();

        $this->actingAs($traveler)->get(route('admin.destinations.index'))->assertRedirect(route('user.dashboard'));

        $this->actingAs($traveler)->post(route('admin.destinations.store'), [
            'name' => 'Hacked',
            'image' => UploadedFile::fake()->image('x.jpg'),
        ])->assertRedirect(route('user.dashboard'));

        $this->actingAs($traveler)->delete(route('admin.destinations.destroy', $destination));

        $this->assertDatabaseCount('destinations', 1);
        $this->assertDatabaseMissing('destinations', ['name' => 'Hacked']);
    }
}
