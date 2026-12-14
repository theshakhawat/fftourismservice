<?php

namespace Tests\Feature\Frontend;

use App\Models\Destination;
use App\Models\TourPackage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DestinationsPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_page_lists_every_destination_in_order_with_its_tour_count(): void
    {
        $india = Destination::factory()->create(['name' => 'India', 'sort_order' => 2, 'is_featured' => false]);
        Destination::factory()->create(['name' => 'Bangladesh', 'sort_order' => 1, 'image' => 'destinations/bangladesh.jpg']);
        TourPackage::factory()->count(3)->for($india)->create();

        $this->get(route('destinations.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/Destinations')
                ->has('destinations', 2)
                ->where('destinations.0.name', 'Bangladesh')
                ->where('destinations.0.tours_count', 0)
                ->where('destinations.0.image', Storage::disk('public')->url('destinations/bangladesh.jpg'))
                ->where('destinations.1.name', 'India')
                ->where('destinations.1.tours_count', 3)
            );
    }

    public function test_page_renders_without_destinations(): void
    {
        $this->get(route('destinations.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('destinations', 0));
    }

    public function test_destination_page_shows_only_its_own_tour_packages(): void
    {
        $india = Destination::factory()->create(['name' => 'India']);
        TourPackage::factory()->for($india)->create(['title' => 'Delhi Agra Jaipur Tour', 'sort_order' => 1]);
        TourPackage::factory()->for($india)->create(['title' => 'Kashmir Tour', 'sort_order' => 2]);
        TourPackage::factory()->create(['title' => 'Bangkok Pattaya Tour']);

        $this->get(route('destinations.show', $india))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/DestinationDetails')
                ->where('destination.name', 'India')
                ->where('destination.tours_count', 2)
                ->has('packages', 2)
                ->where('packages.0.title', 'Delhi Agra Jaipur Tour')
                ->where('packages.1.title', 'Kashmir Tour')
            );
    }

    public function test_destination_page_uses_the_slug_in_the_url(): void
    {
        $destination = Destination::factory()->create(['name' => "Cox's Bazar"]);

        $this->assertSame(url('/destinations/coxs-bazar'), route('destinations.show', $destination));
        $this->get('/destinations/coxs-bazar')->assertOk();
        $this->get('/destinations/unknown-place')->assertNotFound();
    }
}
