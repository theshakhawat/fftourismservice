<?php

namespace Tests\Feature\Panel;

use App\Models\Setting;
use App\Models\User;
use App\Models\Visa;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminVisaTest extends TestCase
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
            'country' => '  Sri   Lanka ',
            'visa_type' => 'Tourist Visa',
            'slug' => '',
            'title' => '',
            'fees' => [
                ['label' => '  Embassy   fee ', 'amount' => '3500'],
                ['label' => 'Service charge', 'amount' => '1000'],
                ['label' => '', 'amount' => ''],
            ],
            'price_note' => 'Embassy fees can change without notice.',
            'processing_time' => '3–5 working days',
            'validity' => '30 days',
            'entry_type' => '',
            'overview' => 'Quick e-visa help.',
            'requirements' => [
                ['title' => 'Passport', 'points' => ['Valid for 6 months', '  ', 'Two blank pages']],
                ['title' => 'Hotel booking', 'points' => [], 'optional' => '1'],
                ['title' => '', 'points' => []],
            ],
            'notes' => '',
            'is_published' => '1',
            ...$overrides,
        ];
    }

    public function test_only_admins_can_manage_visas(): void
    {
        $this->get(route('admin.visas.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->post(route('admin.visas.store'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('visas', 0);
    }

    public function test_list_shows_visas_and_contact_numbers(): void
    {
        $visa = Visa::factory()->create(['country' => 'Nepal']);

        $this->actingAs($this->admin)
            ->get(route('admin.visas.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Visas')
                ->where('visas.0.id', $visa->id)
                ->where('visas.0.documents_count', 2)
                ->where('total', 1)
                ->where('contacts.0.name', 'Visa Desk')
            );
    }

    public function test_admin_can_add_a_visa_with_documents_and_a_photo(): void
    {
        Storage::fake('public');

        $this->actingAs($this->admin)
            ->post(route('admin.visas.store'), $this->payload(['image' => UploadedFile::fake()->image('lanka.jpg', 1200, 700)]))
            ->assertSessionHasNoErrors()
            ->assertInertiaFlash('success', 'Sri Lanka Tourist Visa was added.');

        $visa = Visa::query()->sole();
        $this->assertSame('sri-lanka-tourist-visa', $visa->slug);
        $this->assertNull($visa->title);
        $this->assertSame(4500, $visa->price);
        $this->assertSame([
            ['label' => 'Embassy fee', 'amount' => 3500],
            ['label' => 'Service charge', 'amount' => 1000],
        ], $visa->fees);
        $this->assertNull($visa->entry_type);
        $this->assertSame([
            ['title' => 'Passport', 'points' => ['Valid for 6 months', 'Two blank pages'], 'optional' => false],
            ['title' => 'Hotel booking', 'points' => [], 'optional' => true],
        ], $visa->requirements);
        Storage::disk('public')->assertExists($visa->image);
    }

    public function test_visa_is_validated(): void
    {
        Visa::factory()->create(['slug' => 'taken']);

        $this->actingAs($this->admin)
            ->post(route('admin.visas.store'), $this->payload([
                'country' => '',
                'visa_type' => '',
                'slug' => 'Taken',
                'fees' => [
                    ['label' => 'Embassy fee', 'amount' => '-5'],
                    ['label' => '', 'amount' => '500'],
                ],
                'requirements' => [['title' => '', 'points' => ['A point without a group name']]],
            ]))
            ->assertSessionHasErrors(['country', 'visa_type', 'slug', 'fees.0.amount', 'fees.1.label', 'requirements.0.title']);

        $this->assertDatabaseCount('visas', 1);
    }

    public function test_visa_needs_at_least_one_cost(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.visas.store'), $this->payload([
                'fees' => [['label' => '', 'amount' => '']],
            ]))
            ->assertSessionHasErrors(['fees']);

        $this->assertDatabaseCount('visas', 0);
    }

    public function test_admin_can_edit_a_visa_and_its_link_follows_the_country(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('visas/old.jpg', 'image');
        $visa = Visa::factory()->create(['country' => 'Sri Lanka', 'image' => 'visas/old.jpg']);

        $this->actingAs($this->admin)
            ->put(route('admin.visas.update', $visa), $this->payload([
                'country' => 'Maldives',
                'slug' => $visa->slug,
                'fees' => [
                    ['label' => 'Embassy fee', 'amount' => 4000],
                    ['label' => 'Service charge', 'amount' => 1500],
                    ['label' => 'Courier fee', 'amount' => 500],
                ],
                'remove_image' => '1',
            ]))
            ->assertRedirect(route('admin.visas.edit', $visa));

        $visa->refresh();
        $this->assertSame('Maldives', $visa->country);
        $this->assertSame('maldives-tourist-visa', $visa->slug);
        $this->assertSame(6000, $visa->price);
        $this->assertCount(3, $visa->fees);
        $this->assertNull($visa->image);
        Storage::disk('public')->assertMissing('visas/old.jpg');
    }

    public function test_admin_can_hide_reorder_and_delete_visas(): void
    {
        $first = Visa::factory()->create(['sort_order' => 1]);
        $second = Visa::factory()->create(['sort_order' => 2]);

        $this->actingAs($this->admin)->patch(route('admin.visas.visibility', $first), ['is_published' => false]);
        $this->assertFalse($first->fresh()->is_published);

        $this->actingAs($this->admin)->patch(route('admin.visas.move', $second), ['direction' => 'up']);
        $this->assertSame([$second->id, $first->id], Visa::query()->ordered()->pluck('id')->all());

        $this->actingAs($this->admin)
            ->delete(route('admin.visas.destroy', $first))
            ->assertRedirect(route('admin.visas.index'));
        $this->assertModelMissing($first);
    }

    public function test_admin_can_save_the_visa_contact_numbers(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.visas.contacts'), ['contacts' => [['name' => ' Mr  Faisal ', 'phone' => '01844000000']]])
            ->assertSessionHasNoErrors()
            ->assertInertiaFlash('success', 'Visa contact numbers saved.');

        $this->assertSame([['name' => 'Mr Faisal', 'phone' => '01844000000']], Setting::visaContacts());

        $this->actingAs($this->admin)
            ->put(route('admin.visas.contacts'), ['contacts' => [['name' => '', 'phone' => 'call me']]])
            ->assertSessionHasErrors(['contacts.0.name', 'contacts.0.phone']);

        $this->actingAs($this->admin)->put(route('admin.visas.contacts'), ['contacts' => []]);
        $this->assertSame([], Setting::visaContacts());
    }
}
