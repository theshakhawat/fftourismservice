<?php

namespace Tests\Feature\Panel;

use App\Models\Booking;
use App\Models\Destination;
use App\Models\TourPackage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminTourPackageTest extends TestCase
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
            'title' => ' Srimangal and Sylhet Tour ',
            'destination_id' => Destination::factory()->create(['name' => 'Sylhet'])->id,
            'tour_type_id' => $this->tourType('nature')->id,
            'duration_days' => '4',
            'duration_nights' => '3',
            'price' => '14500',
            'child_price' => '10000',
            'max_children' => '4',
            'max_infants' => '2',
            'image' => UploadedFile::fake()->image('tea.jpg', 1200, 800),
            'is_featured' => '1',
            'inclusions' => ['hotel', 'transport'],
            'overview' => 'Tea gardens and waterfalls.',
            'highlights' => ['Enjoy Srimangal tour', '  '],
            'itinerary' => [
                ['title' => 'Arrival', 'description' => 'Hotel check-in.'],
                ['title' => '', 'description' => ''],
                ['title' => 'Lawachara', 'description' => ''],
            ],
            'included' => ['Daily breakfast', 'AC transport'],
            'excluded' => ['Entry fees'],
            'group_size' => 'Unlimited',
            'languages' => 'Bengali, English',
            'map_embed_url' => '<iframe src="https://www.google.com/maps/embed?pb=!1m18&amp;x=1"></iframe>',
            ...$overrides,
        ];
    }

    public function test_admin_sees_the_packages_list(): void
    {
        $package = TourPackage::factory()->create(['title' => 'Nepal Explorer', 'price' => 45000]);
        Booking::factory()->count(2)->for($package)->create();

        $this->actingAs($this->admin)
            ->get(route('admin.packages.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/TourPackages')
                ->where('total', 1)
                ->where('packages.data.0.title', 'Nepal Explorer')
                ->where('packages.data.0.price', 45000)
                ->where('packages.data.0.bookings_count', 2)
            );
    }

    public function test_list_can_be_searched_by_title_or_destination(): void
    {
        TourPackage::factory()->for(Destination::factory()->create(['name' => 'Nepal']))->create(['title' => 'Himalaya Trip']);
        TourPackage::factory()->create(['title' => "Cox's Bazar Holiday"]);

        $this->actingAs($this->admin)
            ->get(route('admin.packages.index', ['search' => 'nepal']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('packages.data', 1)
                ->where('packages.data.0.title', 'Himalaya Trip')
            );
    }

    public function test_form_lists_destinations_and_tour_types(): void
    {
        Destination::factory()->create(['name' => 'Sylhet']);
        $beach = $this->tourType('beach');

        $this->actingAs($this->admin)
            ->get(route('admin.packages.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/TourPackageForm')
                ->where('tourPackage', null)
                ->where('destinations.0.label', 'Sylhet')
                ->where('tourTypes', [['value' => $beach->id, 'label' => 'Beach Tour']])
            );
    }

    public function test_admin_can_add_a_package_with_all_its_details(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.packages.store'), $this->payload())
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.packages.index'))
            ->assertInertiaFlash('success', '"Srimangal and Sylhet Tour" was added.');

        $package = TourPackage::sole();

        $this->assertSame('Srimangal and Sylhet Tour', $package->title);
        $this->assertSame('srimangal-and-sylhet-tour', $package->slug);
        $this->assertSame('nature', $package->tourType->slug);
        $this->assertSame(14500, $package->price);
        $this->assertSame(10000, $package->child_price);
        $this->assertSame(4, $package->max_children);
        $this->assertSame(2, $package->max_infants);
        $this->assertTrue($package->is_featured);
        $this->assertSame(['hotel', 'transport'], $package->inclusions);
        $this->assertSame(['Enjoy Srimangal tour'], $package->highlights);
        $this->assertSame([
            ['title' => 'Arrival', 'description' => 'Hotel check-in.'],
            ['title' => 'Lawachara', 'description' => ''],
        ], $package->itinerary);
        $this->assertSame(['Entry fees'], $package->excluded);
        $this->assertSame('https://www.google.com/maps/embed?pb=!1m18&x=1', $package->map_embed_url);
        Storage::disk('public')->assertExists($package->image);
    }

    public function test_only_the_basics_prices_and_a_photo_are_required(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.packages.store'), [
                'title' => 'Quick Trip',
                'tour_type_id' => $this->tourType('beach')->id,
                'duration_days' => 1,
                'duration_nights' => 0,
                'price' => 2000,
                'child_price' => 1500,
                'max_children' => 0,
                'max_infants' => 0,
                'image' => UploadedFile::fake()->image('beach.jpg'),
            ])
            ->assertSessionHasNoErrors();

        $package = TourPackage::sole();

        $this->assertNull($package->destination_id);
        $this->assertFalse($package->is_featured);
        $this->assertSame([], $package->itinerary);
    }

    public function test_package_details_are_validated(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.packages.store'), $this->payload([
                'title' => '',
                'tour_type_id' => 999999,
                'duration_days' => 0,
                'price' => -5,
                'child_price' => '',
                'max_children' => 31,
                'max_infants' => -1,
                'image' => null,
                'inclusions' => ['spa'],
                'itinerary' => [['title' => '', 'description' => 'No title for this day']],
                'map_embed_url' => 'https://evil.example.com',
            ]))
            ->assertSessionHasErrors([
                'title', 'tour_type_id', 'duration_days', 'price', 'child_price', 'max_children', 'max_infants', 'image',
                'inclusions.0', 'itinerary.0.title', 'map_embed_url',
            ]);

        $this->assertDatabaseCount('tour_packages', 0);
    }

    public function test_edit_form_shows_the_saved_details(): void
    {
        $package = TourPackage::factory()->create([
            'itinerary' => [['title' => 'Day one', 'description' => '']],
            'child_price' => 7000,
            'max_children' => 5,
            'max_infants' => 2,
        ]);

        $this->actingAs($this->admin)
            ->get(route('admin.packages.edit', $package))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('tourPackage.id', $package->id)
                ->where('tourPackage.itinerary.0.title', 'Day one')
                ->where('tourPackage.overview', '')
                ->where('tourPackage.child_price', 7000)
                ->where('tourPackage.max_children', 5)
                ->where('tourPackage.max_infants', 2)
            );
    }

    public function test_updating_keeps_the_photo_unless_a_new_one_is_chosen(): void
    {
        $package = TourPackage::factory()->create([
            'title' => 'Old Title',
            'image' => UploadedFile::fake()->image('old.jpg')->store('packages', 'public'),
        ]);
        $oldImage = $package->image;

        $this->actingAs($this->admin)
            ->put(route('admin.packages.update', $package), $this->payload(['title' => 'New Title', 'image' => null]))
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.packages.edit', $package));

        $package->refresh();
        $this->assertSame('New Title', $package->title);
        $this->assertSame('new-title', $package->slug);
        $this->assertSame($oldImage, $package->image);

        $this->actingAs($this->admin)
            ->put(route('admin.packages.update', $package), $this->payload(['title' => 'New Title']))
            ->assertSessionHasNoErrors();

        $this->assertNotSame($oldImage, $package->refresh()->image);
        Storage::disk('public')->assertMissing($oldImage);
        Storage::disk('public')->assertExists($package->image);
    }

    public function test_deleting_a_package_keeps_its_bookings(): void
    {
        $package = TourPackage::factory()->create([
            'title' => 'Sajek Valley Tour',
            'image' => UploadedFile::fake()->image('sajek.jpg')->store('packages', 'public'),
        ]);
        $booking = Booking::factory()->for($package)->create(['package_title' => 'Sajek Valley Tour']);

        $this->actingAs($this->admin)
            ->delete(route('admin.packages.destroy', $package))
            ->assertRedirect(route('admin.packages.index'));

        $this->assertModelMissing($package);
        Storage::disk('public')->assertMissing($package->image);

        $booking->refresh();
        $this->assertNull($booking->tour_package_id);
        $this->assertSame('Sajek Valley Tour', $booking->package_title);
    }

    public function test_travelers_cannot_manage_packages(): void
    {
        $traveler = User::factory()->create();

        $this->actingAs($traveler)->get(route('admin.packages.index'))->assertRedirect(route('user.dashboard'));
        $this->actingAs($traveler)->post(route('admin.packages.store'), $this->payload())->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('tour_packages', 0);
    }
}
