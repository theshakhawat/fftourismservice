<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StoreVisaApplicationRequest;
use App\Models\User;
use App\Models\Visa;
use App\Models\VisaApplication;
use App\Models\VisaApplicationDocument;
use App\Notifications\VisaApplicationReceived;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class VisaApplicationController extends Controller
{
    /**
     * Save a visa application with its documents for the traveler (a guest gets an account),
     * tell the admins, then go to the payment page: the visa price for every traveler.
     */
    public function store(StoreVisaApplicationRequest $request, Visa $visa): Response
    {
        $traveler = $request->traveler();
        $travelers = (int) $request->validated('travelers');

        $application = new VisaApplication([
            'visa_id' => $visa->id,
            'visa_name' => "{$visa->country} – {$visa->visa_type}",
            'user_id' => $traveler->id,
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'phone' => $request->validated('phone'),
            'travelers' => $travelers,
            'unit_price' => $visa->price,
            'total_amount' => $visa->price * $travelers,
            'travel_date' => $request->validated('travel_date'),
            'message' => trim((string) $request->validated('message')) ?: null,
            'ip_address' => $request->ip(),
        ]);

        try {
            DB::transaction(function () use ($request, $application): void {
                $application->save();

                foreach ($request->documentUploads() as $document) {
                    foreach ($document['files'] as $file) {
                        $application->documents()->create([
                            'requirement' => $document['title'],
                            'is_optional' => $document['optional'],
                            'original_name' => mb_substr($file->getClientOriginalName(), 0, 255),
                            'path' => $file->store($application->documentFolder(), VisaApplicationDocument::DISK),
                            'mime_type' => $file->getMimeType(),
                            'size' => $file->getSize(),
                        ]);
                    }
                }
            });
        } catch (Throwable $exception) {
            if ($application->reference) {
                Storage::disk(VisaApplicationDocument::DISK)->deleteDirectory($application->documentFolder());
            }

            throw $exception;
        }

        Notification::send(User::query()->admins()->get(), new VisaApplicationReceived($application));

        return $this->checkoutOrShow($application, "Visa application {$application->reference} was sent. Our visa team will check your documents and call you.");
    }
}
