<?php

namespace Tests\Feature\Panel;

use App\Enums\VisaApplicationStatus;
use App\Models\User;
use App\Models\Visa;
use App\Models\VisaApplication;
use App\Models\VisaApplicationDocument;
use App\Notifications\VisaApplicationReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminVisaApplicationTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        $this->admin = User::factory()->admin()->create();
    }

    private function applicationWithPassport(): VisaApplication
    {
        $visa = Visa::factory()->create([
            'country' => 'Nepal',
            'requirements' => [
                ['title' => 'Passport', 'points' => [], 'optional' => false],
                ['title' => 'Photographs', 'points' => [], 'optional' => false],
                ['title' => 'Travel documents', 'points' => [], 'optional' => true],
            ],
        ]);
        $application = VisaApplication::factory()->for($visa)->create(['name' => 'Rina Akter', 'visa_name' => 'Nepal – Tourist Visa']);
        $path = UploadedFile::fake()->create('passport.pdf', 100, 'application/pdf')->store($application->documentFolder(), 'local');
        $application->documents()->create([
            'requirement' => 'Passport',
            'original_name' => 'passport.pdf',
            'path' => $path,
            'mime_type' => 'application/pdf',
            'size' => 102400,
        ]);

        return $application;
    }

    public function test_only_admins_can_see_visa_applications(): void
    {
        $application = $this->applicationWithPassport();
        $document = $application->documents()->first();

        $this->get(route('admin.visa-applications.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->get(route('admin.visa-applications.documents.show', [$application, $document]))
            ->assertRedirect(route('user.dashboard'));
    }

    public function test_admin_can_list_and_search_applications(): void
    {
        $this->applicationWithPassport();
        VisaApplication::factory()->processing()->create(['name' => 'Someone Else']);

        $this->actingAs($this->admin)
            ->get(route('admin.visa-applications.index', ['search' => 'rina']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/VisaApplications')
                ->where('applications.total', 1)
                ->where('applications.data.0.visa', 'Nepal – Tourist Visa')
                ->where('applications.data.0.documents_count', 1)
                ->where('counts.all', 2)
                ->where('counts.pending', 1)
                ->where('counts.processing', 1)
            );

        $this->actingAs($this->admin)
            ->get(route('admin.visa-applications.index', ['status' => 'processing']))
            ->assertInertia(fn (Assert $page) => $page->where('applications.total', 1)->where('applications.data.0.name', 'Someone Else'));
    }

    public function test_admin_sees_each_document_and_what_is_missing(): void
    {
        $application = $this->applicationWithPassport();
        $this->admin->notify(new VisaApplicationReceived($application));

        $this->actingAs($this->admin)
            ->get(route('admin.visa-applications.show', $application))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/VisaApplicationDetails')
                ->where('application.reference', $application->reference)
                ->where('documents.0.title', 'Passport')
                ->where('documents.0.files.0.name', 'passport.pdf')
                ->where('documents.1.title', 'Photographs')
                ->where('documents.1.files', [])
                ->where('documents.2.optional', true)
            );

        $this->assertSame(0, $this->admin->unreadNotifications()->count());
    }

    public function test_admin_can_open_and_download_an_uploaded_file(): void
    {
        $application = $this->applicationWithPassport();
        $document = $application->documents()->first();

        $this->actingAs($this->admin)
            ->get(route('admin.visa-applications.documents.show', [$application, $document]))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf')
            ->assertHeader('content-disposition', 'inline; filename=passport.pdf');

        $this->actingAs($this->admin)
            ->get(route('admin.visa-applications.documents.show', [$application, $document, 'download' => 1]))
            ->assertDownload('passport.pdf');
    }

    public function test_a_file_cannot_be_opened_through_another_application(): void
    {
        $application = $this->applicationWithPassport();
        $other = VisaApplication::factory()->create();

        $this->actingAs($this->admin)
            ->get(route('admin.visa-applications.documents.show', [$other, $application->documents()->first()]))
            ->assertNotFound();
    }

    public function test_admin_can_change_the_status(): void
    {
        $application = $this->applicationWithPassport();

        $this->actingAs($this->admin)
            ->patch(route('admin.visa-applications.update', $application), ['status' => 'approved'])
            ->assertRedirect()
            ->assertInertiaFlash('success', "Application {$application->reference} is now Approved.");

        $this->assertSame(VisaApplicationStatus::Approved, $application->refresh()->status);

        $this->actingAs($this->admin)
            ->patch(route('admin.visa-applications.update', $application), ['status' => 'lost'])
            ->assertSessionHasErrors('status');
    }

    public function test_deleting_an_application_removes_its_files_and_notifications(): void
    {
        $application = $this->applicationWithPassport();
        $path = $application->documents()->first()->path;
        $this->admin->notify(new VisaApplicationReceived($application));

        $this->actingAs($this->admin)
            ->delete(route('admin.visa-applications.destroy', $application))
            ->assertRedirect(route('admin.visa-applications.index'));

        $this->assertModelMissing($application);
        $this->assertDatabaseCount(VisaApplicationDocument::class, 0);
        $this->assertSame(0, $this->admin->notifications()->count());
        Storage::disk('local')->assertMissing($path);
    }
}
