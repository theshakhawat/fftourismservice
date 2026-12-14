<?php

use App\Http\Controllers\Admin\AboutSettingsController as AdminAboutSettingsController;
use App\Http\Controllers\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Admin\ContactMessageController as AdminContactMessageController;
use App\Http\Controllers\Admin\ContactSettingsController as AdminContactSettingsController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\DestinationController as AdminDestinationController;
use App\Http\Controllers\Admin\NotificationController as AdminNotificationController;
use App\Http\Controllers\Admin\PasswordController as AdminPasswordController;
use App\Http\Controllers\Admin\ProfileAvatarController as AdminProfileAvatarController;
use App\Http\Controllers\Admin\ProfileController as AdminProfileController;
use App\Http\Controllers\Admin\TourPackageController as AdminTourPackageController;
use App\Http\Controllers\Frontend\AboutController;
use App\Http\Controllers\Frontend\BookingController;
use App\Http\Controllers\Frontend\ContactController;
use App\Http\Controllers\Frontend\DestinationController;
use App\Http\Controllers\Frontend\HomeController;
use App\Http\Controllers\Frontend\NewsletterSubscriptionController;
use App\Http\Controllers\Frontend\PackageInquiryController;
use App\Http\Controllers\Frontend\TourPackageController;
use App\Http\Controllers\User\DashboardController as UserDashboardController;
use Illuminate\Support\Facades\Route;

/*
| Public website
*/
Route::get('/', [HomeController::class, 'index'])->name('home');

Route::get('/destinations', [DestinationController::class, 'index'])->name('destinations.index');
Route::get('/destinations/{destination:slug}', [DestinationController::class, 'show'])->name('destinations.show');

Route::get('/packages', [TourPackageController::class, 'index'])->name('packages.index');
Route::get('/packages/{tourPackage:slug}', [TourPackageController::class, 'show'])->name('packages.show');
Route::post('/packages/{tourPackage:slug}/bookings', [BookingController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('packages.bookings.store');
Route::post('/packages/{tourPackage:slug}/inquiries', [PackageInquiryController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('packages.inquiries.store');

Route::get('/about', [AboutController::class, 'index'])->name('about');

Route::get('/contact', [ContactController::class, 'index'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');

Route::post('/newsletter', [NewsletterSubscriptionController::class, 'store'])
    ->middleware('throttle:6,1')
    ->name('newsletter.subscribe');

/*
| User panel (travelers)
*/
Route::middleware(['auth', 'role:user'])
    ->name('user.')
    ->group(function () {
        Route::get('/dashboard', [UserDashboardController::class, 'index'])->name('dashboard');
    });

/*
| Admin panel
*/
Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

        Route::resource('destinations', AdminDestinationController::class)
            ->only(['index', 'store', 'update', 'destroy']);

        Route::resource('packages', AdminTourPackageController::class)
            ->except('show')
            ->parameters(['packages' => 'tourPackage']);
        Route::resource('bookings', AdminBookingController::class)
            ->only(['index', 'show', 'update', 'destroy']);
        Route::resource('contacts', AdminContactMessageController::class)
            ->only(['index', 'show', 'update', 'destroy'])
            ->parameters(['contacts' => 'contactMessage']);

        Route::get('/settings/contact', [AdminContactSettingsController::class, 'edit'])->name('settings.contact.edit');
        Route::put('/settings/contact', [AdminContactSettingsController::class, 'update'])->name('settings.contact.update');
        Route::get('/settings/about', [AdminAboutSettingsController::class, 'edit'])->name('settings.about.edit');
        Route::put('/settings/about', [AdminAboutSettingsController::class, 'update'])->name('settings.about.update');

        Route::get('/notifications', [AdminNotificationController::class, 'index'])->name('notifications.index');
        Route::post('/notifications/read-all', [AdminNotificationController::class, 'markAllAsRead'])
            ->name('notifications.read-all');
        Route::get('/notifications/{notification}', [AdminNotificationController::class, 'show'])
            ->name('notifications.show');

        Route::get('/profile', [AdminProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [AdminProfileController::class, 'update'])->name('profile.update');
        Route::post('/profile/avatar', [AdminProfileAvatarController::class, 'update'])->name('profile.avatar.update');
        Route::delete('/profile/avatar', [AdminProfileAvatarController::class, 'destroy'])->name('profile.avatar.destroy');

        Route::get('/password', [AdminPasswordController::class, 'edit'])->name('password.edit');
        Route::put('/password', [AdminPasswordController::class, 'update'])
            ->middleware('throttle:6,1')
            ->name('password.update');
    });

require __DIR__.'/auth.php';
