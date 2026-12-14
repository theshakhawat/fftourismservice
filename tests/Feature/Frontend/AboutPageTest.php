<?php

namespace Tests\Feature\Frontend;

use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AboutPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_about_page_shows_the_default_content(): void
    {
        $this->get(route('about'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/About')
                ->where('about.hero.title', config('about.hero.title'))
                ->where('about.hero.image', null)
                ->where('about.story.enabled', true)
                ->where('about.steps.items', config('about.steps.items'))
                ->where('about.cta.button_url', '/contact')
            );
    }

    public function test_saved_content_replaces_the_defaults_section_by_section(): void
    {
        Setting::put(Setting::ABOUT, [
            'story' => ['heading' => 'Since 2015', 'image' => 'about/team.jpg'],
            'stats' => ['enabled' => false],
            'unknown' => ['anything' => 'ignored'],
        ]);

        $this->get(route('about'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('about.story.heading', 'Since 2015')
                ->where('about.story.body', config('about.story.body'))
                ->where('about.story.image', Storage::disk('public')->url('about/team.jpg'))
                ->where('about.stats.enabled', false)
                ->where('about.stats.items', config('about.stats.items'))
                ->missing('about.unknown')
            );
    }
}
