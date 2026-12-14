<?php

namespace Tests\Feature\Frontend;

use App\Models\BlogPost;
use App\Models\Destination;
use App\Models\Service;
use App\Models\Testimonial;
use App\Models\TourPackage;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\TourTypeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_renders_seeded_content(): void
    {
        Storage::fake('public');
        $this->seed(DatabaseSeeder::class);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/Home')
                ->has('destinations', 5)
                ->where('destinations.0.name', "Cox's Bazar")
                ->has('packages', 4)
                ->where('packages.0.duration', '3 Days 2 Nights')
                ->where('packages.0.price', 8500)
                ->where('packages.2.duration', '2 Days 1 Night')
                ->has('services', 6)
                ->has('testimonials', 3)
                ->has('posts', 3)
                ->where('posts.0.published_at_formatted', 'Dec 5, 2026')
                ->has('tourTypes', count(TourTypeSeeder::TYPES))
                ->where('tourTypes.0', ['value' => 'beach', 'label' => 'Beach Tour', 'icon' => 'palmtree'])
                ->where('site.name', config('site.name'))
            );
    }

    public function test_seeded_images_are_stored_on_the_public_disk(): void
    {
        Storage::fake('public');
        $this->seed(DatabaseSeeder::class);

        $destination = Destination::query()->where('slug', 'coxs-bazar')->firstOrFail();

        $this->assertSame('destinations/coxs-bazar.jpg', $destination->image);
        Storage::disk('public')->assertExists([
            'destinations/coxs-bazar.jpg',
            'packages/nepal-explorer.jpg',
            'testimonials/nusrat-jahan.jpg',
            'blog/10-travel-tips-for-your-next-trip.jpg',
        ]);

        $this->get('/')
            ->assertInertia(fn (Assert $page) => $page
                ->where('destinations.0.image', Storage::disk('public')->url('destinations/coxs-bazar.jpg'))
            );
    }

    public function test_home_page_renders_with_an_empty_database(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/Home')
                ->has('destinations', 0)
                ->has('packages', 0)
            );
    }

    public function test_only_featured_and_published_content_is_shown(): void
    {
        TourPackage::factory()->create(['title' => 'Featured Trip']);
        TourPackage::factory()->notFeatured()->create(['title' => 'Hidden Trip']);
        Destination::factory()->create(['is_featured' => false]);
        Testimonial::factory()->unpublished()->create();
        BlogPost::factory()->draft()->create();
        BlogPost::factory()->create(['published_at' => now()->addWeek()]);

        $this->get('/')
            ->assertInertia(fn (Assert $page) => $page
                ->has('packages', 1)
                ->where('packages.0.title', 'Featured Trip')
                ->has('testimonials', 0)
                ->has('posts', 0)
            );
    }

    public function test_search_filters_packages_by_destination_and_tour_type(): void
    {
        $sajek = Destination::factory()->create(['name' => 'Sajek Valley']);
        TourPackage::factory()->for($sajek)->create(['title' => 'Hill Escape', 'tour_type_id' => $this->tourType('hill')->id]);
        TourPackage::factory()->notFeatured()->create(['title' => 'Sajek Budget Trip', 'tour_type_id' => $this->tourType('hill')->id]);
        TourPackage::factory()->create(['title' => 'Beach Fun', 'tour_type_id' => $this->tourType('beach')->id]);

        $this->get('/?destination=sajek')
            ->assertInertia(fn (Assert $page) => $page
                ->has('packages', 2)
                ->where('filters.destination', 'sajek')
            );

        $this->get('/?tour_type=beach')
            ->assertInertia(fn (Assert $page) => $page
                ->has('packages', 1)
                ->where('packages.0.title', 'Beach Fun')
            );
    }

    public function test_invalid_search_redirects_home_with_errors(): void
    {
        $this->get('/?tour_type=space&travel_date=2000-01-01')
            ->assertRedirect(route('home'))
            ->assertSessionHasErrors(['tour_type', 'travel_date']);
    }

    public function test_services_are_returned_in_sort_order(): void
    {
        Service::factory()->create(['title' => 'Second', 'sort_order' => 2]);
        Service::factory()->create(['title' => 'First', 'sort_order' => 1]);

        $this->get('/')
            ->assertInertia(fn (Assert $page) => $page
                ->where('services.0.title', 'First')
                ->where('services.1.title', 'Second')
            );
    }
}
