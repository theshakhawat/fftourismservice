<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAvatarRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProfileAvatarController extends Controller
{
    /**
     * Upload a new profile photo, replacing (and deleting) the previous one.
     */
    public function update(UpdateAvatarRequest $request): RedirectResponse
    {
        $user = $request->user();
        $previous = $user->avatar;

        $user->forceFill([
            'avatar' => $request->file('avatar')->store('avatars', 'public'),
        ])->save();

        if ($previous) {
            Storage::disk('public')->delete($previous);
        }

        Inertia::flash('success', 'Your profile photo has been updated.');

        return back();
    }

    /**
     * Remove the profile photo; the initials are shown instead.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->avatar) {
            Storage::disk('public')->delete($user->avatar);
            $user->forceFill(['avatar' => null])->save();
        }

        Inertia::flash('success', 'Your profile photo has been removed.');

        return back();
    }
}
