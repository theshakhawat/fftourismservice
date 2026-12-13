<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdatePasswordRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PasswordController extends Controller
{
    /**
     * Show the change-password form.
     */
    public function edit(): Response
    {
        return Inertia::render('Admin/ChangePassword');
    }

    /**
     * Replace the admin's password after checking the current one.
     */
    public function update(UpdatePasswordRequest $request): RedirectResponse
    {
        $request->user()->update([
            'password' => $request->validated('password'),
        ]);

        Inertia::flash('success', 'Your password has been changed.');

        return to_route('admin.password.edit');
    }
}
