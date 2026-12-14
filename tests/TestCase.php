<?php

namespace Tests;

use App\Models\TourType;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /**
     * The tour type with this slug, created the first time it is asked for.
     */
    protected function tourType(string $slug): TourType
    {
        return TourType::query()->where('slug', $slug)->first()
            ?? TourType::factory()->create(['slug' => $slug, 'name' => ucfirst($slug).' Tour']);
    }
}
