<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;
use Symfony\Component\HttpFoundation\Response;

/**
 * Puts the admin's General settings (website name, logo, icon, SEO texts) in place for this request,
 * so config('site.name'), config('app.name') and the page <head> all use them.
 */
class ApplySiteSettings
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $branding = Setting::branding();

        config([
            'site.name' => $branding['name'],
            'site.tagline' => $branding['tagline'],
            'app.name' => $branding['name'],
        ]);

        View::share('branding', $branding);

        return $next($request);
    }
}
