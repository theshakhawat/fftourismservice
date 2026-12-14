<?php

namespace Tests\Feature\Frontend;

use App\Models\Destination;
use App\Models\TourPackage;
use App\Models\TourType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PackagesPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_packages_page_lists_every_package_in_order(): void
    {
        $second = TourPackage::factory()->notFeatured()->create(['title' => 'Nepal Explorer', 'sort_order' => 2]);
        $first = TourPackage::factory()
            ->for(Destination::factory()->create(['name' => 'Sajek Valley']))
            ->create(['title' => 'Sajek Valley Tour', 'sort_order' => 1, 'price' => 9900]);

        $this->get(route('packages.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/Packages')
                ->has('packages.data', 2)
                ->where('packages.data.0.id', $first->id)
                ->where('packages.data.0.slug', 'sajek-valley-tour')
                ->where('packages.data.0.destination', 'Sajek Valley')
                ->where('packages.data.0.price', 9900)
                ->where('packages.data.1.id', $second->id)
                ->where('packages.total', 2)
                ->where('filters', ['destination' => '', 'tour_type' => ''])
                ->where('tourTypes', TourType::options())
            );
    }

    public function test_packages_are_shown_nine_per_page(): void
    {
        TourPackage::factory()->count(11)->create();

        $this->get(route('packages.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('packages.data', 9)
                ->where('packages.last_page', 2)
            );

        $this->get(route('packages.index', ['page' => 2]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('packages.data', 2)
                ->where('packages.current_page', 2)
            );
    }

    public function test_packages_can_be_searched_and_filtered_by_tour_type(): void
    {
        $sylhet = Destination::factory()->create(['name' => 'Sylhet']);
        $natureTour = TourPackage::factory()->for($sylhet)->create(['title' => 'Tea Garden Walk', 'tour_type_id' => $this->tourType('nature')->id]);
        TourPackage::factory()->for($sylhet)->create(['title' => 'Sylhet City Beach Day', 'tour_type_id' => $this->tourType('beach')->id]);
        TourPackage::factory()->create(['title' => 'Nepal Explorer', 'tour_type_id' => $this->tourType('nature')->id]);

        $this->get(route('packages.index', ['destination' => ' sylhet ', 'tour_type' => 'nature']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('packages.data', 1)
                ->where('packages.data.0.id', $natureTour->id)
                ->where('filters', ['destination' => 'sylhet', 'tour_type' => 'nature'])
            );
    }

    public function test_pagination_links_keep_the_filters(): void
    {
        TourPackage::factory()->count(10)->create(['tour_type_id' => $this->tourType('hill')->id]);

        $this->get(route('packages.index', ['tour_type' => 'hill']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('packages.next_page_url', fn (string $url) => str_contains($url, 'tour_type=hill') && str_contains($url, 'page=2'))
            );
    }

    public function test_unknown_tour_type_goes_back_to_the_full_list(): void
    {
        $this->get(route('packages.index', ['tour_type' => 'space']))
            ->assertRedirect(route('packages.index'))
            ->assertSessionHasErrors('tour_type');
    }
}
