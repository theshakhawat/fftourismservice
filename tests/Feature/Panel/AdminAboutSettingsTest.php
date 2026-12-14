<?php

namespace Tests\Feature\Panel;

use App\Http\Requests\Admin\UpdateAboutSettingsRequest;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminAboutSettingsTest extends TestCase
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
     * The form as the admin page sends it: switches as "1"/"0", like FormData.
     *
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        $payload = array_replace_recursive([
            'hero' => ['title' => ' About FNF ', 'subtitle' => 'Trips made easy.'],
            'story' => ['enabled' => '1', 'tag' => 'Who We Are', 'heading' => 'Our story', 'body' => "First paragraph.\n\nSecond paragraph."],
            'stats' => ['enabled' => '1', 'items' => [
                ['value' => '12+', 'label' => 'Years'],
                ['value' => ' ', 'label' => ''],
            ]],
            'services' => ['enabled' => '1', 'heading' => 'What we do', 'intro' => '', 'items' => [
                ['icon' => 'hotel', 'title' => 'Hotels', 'description' => 'Good hotels.'],
            ]],
            'steps' => ['enabled' => '1', 'heading' => 'How it works', 'intro' => 'Easy.', 'items' => [
                ['title' => 'Pick a tour', 'description' => ''],
                ['title' => 'Travel', 'description' => 'Enjoy.'],
            ]],
            'mission' => ['enabled' => '1', 'mission' => 'Our mission.', 'vision' => 'Our vision.'],
            'why' => ['enabled' => '1', 'heading' => 'Why us', 'items' => ['Fair prices', '  ']],
            'cta' => ['enabled' => '1', 'heading' => 'Ready?', 'text' => '', 'button_label' => 'Call us', 'button_url' => '/contact'],
        ], $overrides);

        // A list given in the overrides replaces the default list instead of merging into it.
        foreach (['stats', 'services', 'steps', 'why'] as $section) {
            if (array_key_exists('items', $overrides[$section] ?? [])) {
                $payload[$section]['items'] = $overrides[$section]['items'];
            }
        }

        return $payload;
    }

    public function test_only_admins_can_open_the_about_page_settings(): void
    {
        $this->get(route('admin.settings.about.edit'))->assertRedirect(route('login'));

        $traveler = User::factory()->create();

        $this->actingAs($traveler)
            ->get(route('admin.settings.about.edit'))
            ->assertRedirect(route('user.dashboard'));

        $this->actingAs($traveler)
            ->put(route('admin.settings.about.update'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertNull(Setting::get(Setting::ABOUT));
    }

    public function test_form_shows_the_default_content(): void
    {
        $this->actingAs($this->admin)
            ->get(route('admin.settings.about.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/AboutSettings')
                ->where('about.hero.title', config('about.hero.title'))
                ->where('about.story.heading', config('about.story.heading'))
                ->where('about.services.items', config('about.services.items'))
                ->where('serviceIcons', UpdateAboutSettingsRequest::SERVICE_ICONS)
                ->where('listLimits', UpdateAboutSettingsRequest::LIST_LIMITS)
            );
    }

    public function test_admin_can_update_the_about_page(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload())
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.settings.about.edit'))
            ->assertInertiaFlash('success', 'About page updated. The website now shows the new content.');

        $about = Setting::about();

        $this->assertSame('About FNF', $about['hero']['title']);
        $this->assertTrue($about['story']['enabled']);
        $this->assertSame("First paragraph.\n\nSecond paragraph.", $about['story']['body']);
        $this->assertSame([['value' => '12+', 'label' => 'Years']], $about['stats']['items'], 'Empty rows are left out.');
        $this->assertSame([['icon' => 'hotel', 'title' => 'Hotels', 'description' => 'Good hotels.']], $about['services']['items']);
        $this->assertNull($about['services']['intro']);
        $this->assertSame(['Fair prices'], $about['why']['items']);
        $this->assertSame('/contact', $about['cta']['button_url']);
    }

    public function test_hidden_sections_can_be_left_empty(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload([
                'story' => ['enabled' => '0', 'heading' => '', 'body' => ''],
                'stats' => ['enabled' => '0', 'items' => []],
                'cta' => ['enabled' => '0', 'heading' => '', 'button_label' => '', 'button_url' => ''],
            ]))
            ->assertSessionHasNoErrors();

        $about = Setting::about();

        $this->assertFalse($about['story']['enabled']);
        $this->assertFalse($about['stats']['enabled']);
        $this->assertSame([], $about['stats']['items']);
        $this->assertFalse($about['cta']['enabled']);
    }

    public function test_shown_sections_need_their_content(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload([
                'hero' => ['title' => ''],
                'story' => ['heading' => ''],
                'stats' => ['items' => [['value' => '', 'label' => ''], ['value' => '5', 'label' => '']]],
                'services' => ['items' => [['icon' => 'rocket', 'title' => 'Space trips', 'description' => '']]],
                'why' => ['items' => ['']],
                'cta' => ['button_url' => 'javascript:alert(1)'],
            ]))
            ->assertSessionHasErrors([
                'hero.title',
                'story.heading' => 'This is needed while the section is shown.',
                'stats.items.0.label',
                'services.items.0.icon',
                'why.items' => 'Add at least one item, or switch the section off.',
                'cta.button_url',
            ]);

        $this->assertNull(Setting::get(Setting::ABOUT));
    }

    public function test_lists_have_a_limit(): void
    {
        $tooManyStats = array_fill(0, UpdateAboutSettingsRequest::LIST_LIMITS['stats'] + 1, ['value' => '1', 'label' => 'Thing']);

        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload(['stats' => ['items' => $tooManyStats]]))
            ->assertSessionHasErrors('stats.items');
    }

    public function test_photos_can_be_uploaded_replaced_and_removed(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload([
                'hero_image' => UploadedFile::fake()->image('banner.jpg', 1600, 600),
                'story_image' => UploadedFile::fake()->image('team.jpg', 1200, 900),
            ]))
            ->assertSessionHasNoErrors();

        $first = Setting::about();
        Storage::disk('public')->assertExists([$first['hero']['image'], $first['story']['image']]);

        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload([
                'story_image' => UploadedFile::fake()->image('new-team.jpg'),
                'remove_hero_image' => '1',
            ]))
            ->assertSessionHasNoErrors();

        $second = Setting::about();

        $this->assertNull($second['hero']['image']);
        $this->assertNotSame($first['story']['image'], $second['story']['image']);
        Storage::disk('public')->assertMissing([$first['hero']['image'], $first['story']['image']]);
        Storage::disk('public')->assertExists($second['story']['image']);
    }

    public function test_saving_without_new_photos_keeps_the_current_ones(): void
    {
        Setting::put(Setting::ABOUT, ['story' => ['image' => 'packages/shared.jpg']]);
        Storage::disk('public')->put('packages/shared.jpg', 'image');

        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload())
            ->assertSessionHasNoErrors();

        $this->assertSame('packages/shared.jpg', Setting::about()['story']['image']);

        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload(['remove_story_image' => '1']))
            ->assertSessionHasNoErrors();

        $this->assertNull(Setting::about()['story']['image']);
        Storage::disk('public')->assertExists('packages/shared.jpg');
    }

    public function test_only_images_can_be_uploaded(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.about.update'), $this->payload([
                'hero_image' => UploadedFile::fake()->create('notes.pdf', 100, 'application/pdf'),
            ]))
            ->assertSessionHasErrors('hero_image');
    }
}
