<?php

namespace Tests\Feature\Frontend;

use App\Http\Controllers\Frontend\SearchController;
use App\Models\Destination;
use App\Models\TourPackage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SearchPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_search_results_open_on_their_own_page(): void
    {
        $sajek = Destination::factory()->create(['name' => 'Sajek Valley']);
        TourPackage::factory()->for($sajek)->create(['title' => 'Hill Escape', 'tour_type_id' => $this->tourType('hill')->id]);
        TourPackage::factory()->notFeatured()->create(['title' => 'Sajek Budget Trip', 'tour_type_id' => $this->tourType('hill')->id]);
        TourPackage::factory()->create(['title' => 'Beach Fun', 'tour_type_id' => $this->tourType('beach')->id]);

        $date = now()->addWeek()->toDateString();

        $this->get(route('search', ['destination' => ' sajek ', 'travel_date' => $date, 'travelers' => 3]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/SearchResults')
                ->where('packages.total', 2)
                ->where('filters', ['destination' => 'sajek', 'travel_date' => $date, 'travelers' => 3, 'tour_type' => ''])
                ->has('tourTypes')
                ->has('destinations')
            );

        $this->get(route('search', ['tour_type' => 'beach']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('packages.total', 1)
                ->where('packages.data.0.title', 'Beach Fun')
            );
    }

    public function test_an_empty_search_lists_every_package(): void
    {
        TourPackage::factory()->count(2)->create();
        TourPackage::factory()->notFeatured()->create();

        $this->get(route('search'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('packages.total', 3)
                ->where('filters.travelers', 1)
            );
    }

    public function test_results_are_paginated_and_keep_the_search(): void
    {
        TourPackage::factory()->count(SearchController::PER_PAGE + 1)->create(['tour_type_id' => $this->tourType('hill')->id]);

        $this->get(route('search', ['tour_type' => 'hill', 'page' => 2]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('packages.data', 1)
                ->where('packages.current_page', 2)
                ->where('packages.first_page_url', fn (string $url) => str_contains($url, 'tour_type=hill'))
            );
    }

    public function test_invalid_search_returns_to_a_clean_search_page_with_errors(): void
    {
        $this->get(route('search', ['tour_type' => 'space', 'travel_date' => '2000-01-01']))
            ->assertRedirect(route('search'))
            ->assertSessionHasErrors(['tour_type', 'travel_date']);
    }

    public function test_the_home_page_ignores_search_parameters(): void
    {
        TourPackage::factory()->create(['title' => 'Beach Fun', 'tour_type_id' => $this->tourType('beach')->id]);
        TourPackage::factory()->create(['title' => 'Hill Escape', 'tour_type_id' => $this->tourType('hill')->id]);

        $this->get('/?tour_type=beach')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/Home')
                ->has('packages', 2)
                ->missing('filters')
            );
    }
}
