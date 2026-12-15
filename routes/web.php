<?php

use App\Http\Controllers\Admin\AboutSettingsController as AdminAboutSettingsController;
use App\Http\Controllers\Admin\BlogCategoryController as AdminBlogCategoryController;
use App\Http\Controllers\Admin\BlogCommentController as AdminBlogCommentController;
use App\Http\Controllers\Admin\BlogImageController as AdminBlogImageController;
use App\Http\Controllers\Admin\BlogPostController as AdminBlogPostController;
use App\Http\Controllers\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Admin\ContactMessageController as AdminContactMessageController;
use App\Http\Controllers\Admin\ContactSettingsController as AdminContactSettingsController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\DestinationController as AdminDestinationController;
use App\Http\Controllers\Admin\FooterSettingsController as AdminFooterSettingsController;
use App\Http\Controllers\Admin\GeneralSettingsController as AdminGeneralSettingsController;
use App\Http\Controllers\Admin\HomeSettingsController as AdminHomeSettingsController;
use App\Http\Controllers\Admin\MailSettingsController as AdminMailSettingsController;
use App\Http\Controllers\Admin\NavigationSettingsController as AdminNavigationSettingsController;
use App\Http\Controllers\Admin\NewsletterSubscriberController as AdminNewsletterSubscriberController;
use App\Http\Controllers\Admin\NotificationController as AdminNotificationController;
use App\Http\Controllers\Admin\PasswordController as AdminPasswordController;
use App\Http\Controllers\Admin\PaymentSettingsController as AdminPaymentSettingsController;
use App\Http\Controllers\Admin\ProfileAvatarController as AdminProfileAvatarController;
use App\Http\Controllers\Admin\ProfileController as AdminProfileController;
use App\Http\Controllers\Admin\ServiceController as AdminServiceController;
use App\Http\Controllers\Admin\TestimonialController as AdminTestimonialController;
use App\Http\Controllers\Admin\TourPackageController as AdminTourPackageController;
use App\Http\Controllers\Admin\TourTypeController as AdminTourTypeController;
use App\Http\Controllers\Admin\TravelerController as AdminTravelerController;
use App\Http\Controllers\Admin\VisaApplicationController as AdminVisaApplicationController;
use App\Http\Controllers\Admin\VisaController as AdminVisaController;
use App\Http\Controllers\Frontend\AboutController;
use App\Http\Controllers\Frontend\BlogCommentController;
use App\Http\Controllers\Frontend\BlogController;
use App\Http\Controllers\Frontend\BlogPostLikeController;
use App\Http\Controllers\Frontend\BookingController;
use App\Http\Controllers\Frontend\ContactController;
use App\Http\Controllers\Frontend\DestinationController;
use App\Http\Controllers\Frontend\HomeController;
use App\Http\Controllers\Frontend\NewsletterSubscriptionController;
use App\Http\Controllers\Frontend\PackageInquiryController;
use App\Http\Controllers\Frontend\SearchController;
use App\Http\Controllers\Frontend\SslCommerzController;
use App\Http\Controllers\Frontend\TourPackageController;
use App\Http\Controllers\Frontend\VisaApplicationController;
use App\Http\Controllers\Frontend\VisaController;
use App\Http\Controllers\User\BookingController as UserBookingController;
use App\Http\Controllers\User\DashboardController as UserDashboardController;
use App\Http\Controllers\User\VisaApplicationController as UserVisaApplicationController;
use App\Http\Middleware\ApplySiteSettings;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Middleware\ShareErrorsFromSession;

/*
| Public website
*/
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/search', [SearchController::class, 'index'])->name('search');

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

Route::get('/visa', [VisaController::class, 'index'])->name('visas.index');
Route::get('/visa/{visa:slug}', [VisaController::class, 'show'])->name('visas.show');
Route::post('/visa/{visa:slug}/applications', [VisaApplicationController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('visas.applications.store');

Route::get('/about', [AboutController::class, 'index'])->name('about');

Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/{post:slug}', [BlogController::class, 'show'])->name('blog.show');
Route::post('/blog/{post:slug}/comments', [BlogCommentController::class, 'store'])
    ->middleware('throttle:6,1')
    ->name('blog.comments.store');
Route::post('/blog/{post:slug}/like', [BlogPostLikeController::class, 'store'])
    ->middleware('throttle:30,1')
    ->name('blog.like');

Route::get('/contact', [ContactController::class, 'index'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');

Route::post('/newsletter', [NewsletterSubscriptionController::class, 'store'])
    ->middleware('throttle:6,1')
    ->name('newsletter.subscribe');

/*
| SSLCommerz sends the traveler's browser and its own server back here. No session (a new one
| would sign the traveler out) and no CSRF token (the form comes from SSLCommerz).
*/
Route::prefix('payments/sslcommerz')
    ->name('payments.sslcommerz.')
    ->withoutMiddleware([StartSession::class, ShareErrorsFromSession::class, PreventRequestForgery::class, HandleInertiaRequests::class, ApplySiteSettings::class])
    ->group(function () {
        Route::match(['get', 'post'], '/success', [SslCommerzController::class, 'success'])->name('success');
        Route::match(['get', 'post'], '/fail', [SslCommerzController::class, 'fail'])->name('fail');
        Route::match(['get', 'post'], '/cancel', [SslCommerzController::class, 'cancel'])->name('cancel');
        Route::post('/ipn', [SslCommerzController::class, 'ipn'])->name('ipn');
    });

/*
| User panel (travelers)
*/
Route::middleware(['auth', 'role:user'])
    ->name('user.')
    ->group(function () {
        Route::get('/dashboard', [UserDashboardController::class, 'index'])->name('dashboard');
        Route::get('/dashboard/bookings', [UserBookingController::class, 'index'])->name('bookings.index');
        Route::get('/dashboard/bookings/{booking:reference}', [UserBookingController::class, 'show'])->name('bookings.show');
        Route::post('/dashboard/bookings/{booking:reference}/pay', [UserBookingController::class, 'pay'])
            ->middleware('throttle:10,1')
            ->name('bookings.pay');
        Route::get('/dashboard/visa-applications', [UserVisaApplicationController::class, 'index'])->name('visa-applications.index');
        Route::get('/dashboard/visa-applications/{visaApplication:reference}', [UserVisaApplicationController::class, 'show'])->name('visa-applications.show');
        Route::post('/dashboard/visa-applications/{visaApplication:reference}/pay', [UserVisaApplicationController::class, 'pay'])
            ->middleware('throttle:10,1')
            ->name('visa-applications.pay');
    });

/*
| Admin panel
*/

// {traveler} only matches traveler accounts, so admin accounts can never be edited or deleted there.
Route::bind('traveler', fn (string $value): User => User::query()->travelers()->findOrFail($value));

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
        Route::resource('tour-types', AdminTourTypeController::class)
            ->only(['index', 'store', 'update', 'destroy'])
            ->parameters(['tour-types' => 'tourType']);
        Route::patch('/tour-types/{tourType}/move', [AdminTourTypeController::class, 'move'])->name('tour-types.move');
        Route::patch('/services/{service}/move', [AdminServiceController::class, 'move'])->name('services.move');
        Route::patch('/services/{service}/visibility', [AdminServiceController::class, 'visibility'])->name('services.visibility');
        Route::resource('services', AdminServiceController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::put('/visas/contacts', [AdminVisaController::class, 'updateContacts'])->name('visas.contacts');
        Route::patch('/visas/{visa}/move', [AdminVisaController::class, 'move'])->name('visas.move');
        Route::patch('/visas/{visa}/visibility', [AdminVisaController::class, 'visibility'])->name('visas.visibility');
        Route::resource('visas', AdminVisaController::class)->except('show');
        Route::post('/posts/preview', [AdminBlogPostController::class, 'preview'])->name('posts.preview');
        Route::post('/posts/images', [AdminBlogImageController::class, 'store'])->name('posts.images.store');
        Route::resource('posts', AdminBlogPostController::class)->except('show');
        Route::resource('blog-categories', AdminBlogCategoryController::class)
            ->only(['index', 'store', 'update', 'destroy'])
            ->parameters(['blog-categories' => 'category']);
        Route::resource('comments', AdminBlogCommentController::class)->only(['index', 'update', 'destroy']);
        Route::post('/comments/{comment}/reply', [AdminBlogCommentController::class, 'reply'])->name('comments.reply');
        Route::put('/testimonials/section', [AdminTestimonialController::class, 'updateSection'])->name('testimonials.section');
        Route::patch('/testimonials/{testimonial}/move', [AdminTestimonialController::class, 'move'])->name('testimonials.move');
        Route::patch('/testimonials/{testimonial}/visibility', [AdminTestimonialController::class, 'visibility'])->name('testimonials.visibility');
        Route::resource('testimonials', AdminTestimonialController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::get('subscribers/export', [AdminNewsletterSubscriberController::class, 'export'])->name('subscribers.export');
        Route::patch('subscribers/{subscriber}/status', [AdminNewsletterSubscriberController::class, 'status'])->name('subscribers.status');
        Route::resource('subscribers', AdminNewsletterSubscriberController::class)->only(['index', 'store', 'destroy']);
        Route::resource('travelers', AdminTravelerController::class)->only(['index', 'show', 'store', 'update', 'destroy']);
        Route::resource('bookings', AdminBookingController::class)
            ->only(['index', 'show', 'update', 'destroy']);
        Route::get('visa-applications/{visaApplication}/documents/{document}', [AdminVisaApplicationController::class, 'document'])
            ->scopeBindings()
            ->name('visa-applications.documents.show');
        Route::resource('visa-applications', AdminVisaApplicationController::class)
            ->only(['index', 'show', 'update', 'destroy'])
            ->parameters(['visa-applications' => 'visaApplication']);
        Route::resource('contacts', AdminContactMessageController::class)
            ->only(['index', 'show', 'update', 'destroy'])
            ->parameters(['contacts' => 'contactMessage']);

        Route::get('/settings/home', [AdminHomeSettingsController::class, 'edit'])->name('settings.home.edit');
        Route::put('/settings/home', [AdminHomeSettingsController::class, 'update'])->name('settings.home.update');
        Route::delete('/settings/home', [AdminHomeSettingsController::class, 'destroy'])->name('settings.home.destroy');
        Route::get('/settings/contact', [AdminContactSettingsController::class, 'edit'])->name('settings.contact.edit');
        Route::put('/settings/contact', [AdminContactSettingsController::class, 'update'])->name('settings.contact.update');
        Route::get('/settings/navigation', [AdminNavigationSettingsController::class, 'edit'])->name('settings.navigation.edit');
        Route::put('/settings/navigation', [AdminNavigationSettingsController::class, 'update'])->name('settings.navigation.update');
        Route::delete('/settings/navigation', [AdminNavigationSettingsController::class, 'destroy'])->name('settings.navigation.destroy');
        Route::get('/settings/footer', [AdminFooterSettingsController::class, 'edit'])->name('settings.footer.edit');
        Route::put('/settings/footer', [AdminFooterSettingsController::class, 'update'])->name('settings.footer.update');
        Route::delete('/settings/footer', [AdminFooterSettingsController::class, 'destroy'])->name('settings.footer.destroy');
        Route::get('/settings/general', [AdminGeneralSettingsController::class, 'edit'])->name('settings.general.edit');
        Route::put('/settings/general', [AdminGeneralSettingsController::class, 'update'])->name('settings.general.update');
        Route::get('/settings/mail', [AdminMailSettingsController::class, 'edit'])->name('settings.mail.edit');
        Route::put('/settings/mail', [AdminMailSettingsController::class, 'update'])->name('settings.mail.update');
        Route::delete('/settings/mail', [AdminMailSettingsController::class, 'destroy'])->name('settings.mail.destroy');
        Route::post('/settings/mail/test', [AdminMailSettingsController::class, 'test'])->middleware('throttle:5,1')->name('settings.mail.test');
        Route::get('/settings/payment', [AdminPaymentSettingsController::class, 'edit'])->name('settings.payment.edit');
        Route::put('/settings/payment', [AdminPaymentSettingsController::class, 'update'])->name('settings.payment.update');
        Route::delete('/settings/payment', [AdminPaymentSettingsController::class, 'destroy'])->name('settings.payment.destroy');
        Route::post('/settings/payment/test', [AdminPaymentSettingsController::class, 'test'])->middleware('throttle:5,1')->name('settings.payment.test');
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
