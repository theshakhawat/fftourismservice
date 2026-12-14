<?php

namespace Tests\Feature\Panel;

use App\Models\Setting;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminTestimonialTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'name' => '  Nusrat   Jahan ',
            'location' => 'Dhaka, Bangladesh',
            'message' => 'A wonderful trip, everything was well organised.',
            'rating' => 5,
            'is_published' => '1',
            ...$overrides,
        ];
    }

    public function test_only_admins_can_manage_testimonials(): void
    {
        $this->get(route('admin.testimonials.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->post(route('admin.testimonials.store'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('testimonials', 0);
    }

    public function test_list_shows_testimonials_in_order_with_the_section_settings(): void
    {
        $second = Testimonial::factory()->create(['sort_order' => 2]);
        $first = Testimonial::factory()->unpublished()->create(['sort_order' => 1]);

        $this->actingAs($this->admin)
            ->get(route('admin.testimonials.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Testimonials')
                ->where('testimonials.0.id', $first->id)
                ->where('testimonials.0.is_published', false)
                ->where('testimonials.1.id', $second->id)
                ->where('section', Setting::TESTIMONIALS_DEFAULTS)
            );
    }

    public function test_admin_can_add_a_testimonial_with_a_photo_at_the_end(): void
    {
        Storage::fake('public');
        Testimonial::factory()->create(['sort_order' => 3]);

        $this->actingAs($this->admin)
            ->post(route('admin.testimonials.store'), $this->payload(['avatar' => UploadedFile::fake()->image('nusrat.jpg', 300, 300)]))
            ->assertRedirect(route('admin.testimonials.index'))
            ->assertInertiaFlash('success', 'Testimonial from Nusrat Jahan was added.');

        $testimonial = Testimonial::query()->where('name', 'Nusrat Jahan')->sole();
        $this->assertSame(4, $testimonial->sort_order);
        $this->assertSame(5, $testimonial->rating);
        $this->assertTrue($testimonial->is_published);
        Storage::disk('public')->assertExists($testimonial->avatar);
    }

    public function test_testimonial_is_validated(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.testimonials.store'), $this->payload([
                'name' => '',
                'message' => 'Too short',
                'rating' => 6,
                'avatar' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf'),
            ]))
            ->assertSessionHasErrors(['name', 'message', 'rating', 'avatar']);

        $this->assertDatabaseCount('testimonials', 0);
    }

    public function test_admin_can_edit_a_testimonial_and_remove_its_photo(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('testimonials/old.jpg', 'image');
        $testimonial = Testimonial::factory()->create(['avatar' => 'testimonials/old.jpg']);

        $this->actingAs($this->admin)
            ->put(route('admin.testimonials.update', $testimonial), $this->payload([
                'name' => 'Tanvir Ahmed',
                'rating' => 4,
                'is_published' => '0',
                'remove_avatar' => '1',
            ]))
            ->assertRedirect(route('admin.testimonials.index'));

        $testimonial->refresh();
        $this->assertSame('Tanvir Ahmed', $testimonial->name);
        $this->assertSame(4, $testimonial->rating);
        $this->assertFalse($testimonial->is_published);
        $this->assertNull($testimonial->avatar);
        Storage::disk('public')->assertMissing('testimonials/old.jpg');
    }

    public function test_admin_can_hide_reorder_and_delete_testimonials(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('testimonials/a.jpg', 'image');
        $first = Testimonial::factory()->create(['sort_order' => 1, 'avatar' => 'testimonials/a.jpg']);
        $second = Testimonial::factory()->create(['sort_order' => 2]);

        $this->actingAs($this->admin)
            ->patch(route('admin.testimonials.visibility', $first), ['is_published' => false])
            ->assertSessionHasNoErrors();
        $this->assertFalse($first->fresh()->is_published);

        $this->actingAs($this->admin)->patch(route('admin.testimonials.move', $second), ['direction' => 'up']);
        $this->assertSame([$second->id, $first->id], Testimonial::query()->ordered()->pluck('id')->all());

        $this->actingAs($this->admin)
            ->delete(route('admin.testimonials.destroy', $first))
            ->assertRedirect(route('admin.testimonials.index'));

        $this->assertModelMissing($first);
        Storage::disk('public')->assertMissing('testimonials/a.jpg');
    }

    public function test_section_heading_and_switch_control_the_home_page(): void
    {
        $shown = Testimonial::factory()->create(['sort_order' => 1]);
        Testimonial::factory()->unpublished()->create(['sort_order' => 2]);

        $this->actingAs($this->admin)
            ->put(route('admin.testimonials.section'), [
                'is_visible' => true,
                'tag' => 'Reviews',
                'title' => 'Happy Travelers',
                'description' => '',
            ])
            ->assertInertiaFlash('success', 'Testimonials section updated.');

        $this->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('testimonials', 1)
                ->where('testimonials.0.id', $shown->id)
                ->where('testimonialSection', ['is_visible' => true, 'tag' => 'Reviews', 'title' => 'Happy Travelers', 'description' => ''])
            );

        $this->actingAs($this->admin)
            ->put(route('admin.testimonials.section'), ['is_visible' => false, 'tag' => 'Reviews', 'title' => 'Happy Travelers'])
            ->assertSessionHasNoErrors();

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->has('testimonials', 0));

        $this->actingAs($this->admin)
            ->put(route('admin.testimonials.section'), ['is_visible' => true, 'title' => ''])
            ->assertSessionHasErrors('title');
    }
}
