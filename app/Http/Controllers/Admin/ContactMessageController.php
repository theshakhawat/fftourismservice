<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ContactMessageFilterRequest;
use App\Models\ContactMessage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Inertia;
use Inertia\Response;

class ContactMessageController extends Controller
{
    /**
     * List messages sent from the contact page, newest first.
     */
    public function index(ContactMessageFilterRequest $request): Response
    {
        $status = $request->status();
        $search = $request->search();

        $messages = ContactMessage::query()
            ->when($status === 'unread', fn (Builder $query) => $query->whereNull('read_at'))
            ->when($status === 'read', fn (Builder $query) => $query->whereNotNull('read_at'))
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('message', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (ContactMessage $message) => [
                'id' => $message->id,
                'name' => $message->name,
                'email' => $message->email,
                'phone' => $message->phone,
                'subject' => $message->subject->label(),
                'excerpt' => str($message->message)->squish()->limit(90)->toString(),
                'is_unread' => $message->read_at === null,
                'received' => $message->created_at->diffForHumans(),
                'received_at' => $message->created_at->format('j M Y, g:i A'),
            ]);

        return Inertia::render('Admin/Contacts', [
            'messages' => $messages,
            'filters' => ['status' => $status, 'search' => $search],
            'counts' => [
                'all' => ContactMessage::query()->count(),
                'unread' => ContactMessage::query()->unread()->count(),
                'read' => ContactMessage::query()->whereNotNull('read_at')->count(),
            ],
        ]);
    }

    /**
     * Show one message. Opening it marks it, and its notifications, as read.
     */
    public function show(Request $request, ContactMessage $contactMessage): Response
    {
        if ($contactMessage->read_at === null) {
            $contactMessage->forceFill(['read_at' => now()])->save();
        }

        $request->user()
            ->unreadNotifications()
            ->where('data->contact_message_id', $contactMessage->id)
            ->update(['read_at' => now()]);

        return Inertia::render('Admin/ContactDetails', [
            'message' => [
                'id' => $contactMessage->id,
                'name' => $contactMessage->name,
                'email' => $contactMessage->email,
                'phone' => $contactMessage->phone,
                'subject' => $contactMessage->subject->label(),
                'body' => $contactMessage->message,
                'ip_address' => $contactMessage->ip_address,
                'received' => $contactMessage->created_at->diffForHumans(),
                'received_at' => $contactMessage->created_at->format('l, j F Y \a\t g:i A'),
                'read_at' => $contactMessage->read_at?->format('j M Y, g:i A'),
            ],
            'newerId' => ContactMessage::query()->where('id', '>', $contactMessage->id)->min('id'),
            'olderId' => ContactMessage::query()->where('id', '<', $contactMessage->id)->max('id'),
        ]);
    }

    /**
     * Mark a message as read or unread.
     */
    public function update(Request $request, ContactMessage $contactMessage): RedirectResponse
    {
        $isRead = $request->validate(['is_read' => ['required', 'boolean']])['is_read'];

        $contactMessage->forceFill(['read_at' => $isRead ? now() : null])->save();

        if ($isRead) {
            Inertia::flash('success', 'Marked as read.');

            return back();
        }

        Inertia::flash('success', "Message from {$contactMessage->name} marked as unread.");

        return to_route('admin.contacts.index');
    }

    /**
     * Delete a message and the notifications that point to it.
     */
    public function destroy(ContactMessage $contactMessage): RedirectResponse
    {
        DatabaseNotification::query()
            ->where('data->contact_message_id', $contactMessage->id)
            ->delete();

        $contactMessage->delete();

        Inertia::flash('success', "Message from {$contactMessage->name} was deleted.");

        return to_route('admin.contacts.index');
    }
}
