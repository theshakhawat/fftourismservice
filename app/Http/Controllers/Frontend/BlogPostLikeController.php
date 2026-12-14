<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\BlogPostLike;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Str;

class BlogPostLikeController extends Controller
{
    /**
     * How long a guest's browser remembers their likes, in minutes (five years).
     */
    private const int GUEST_COOKIE_MINUTES = 60 * 24 * 365 * 5;

    /**
     * Like a post, or take the like back. Guests are remembered by a browser cookie.
     */
    public function store(Request $request, BlogPost $post): JsonResponse
    {
        abort_unless($post->isPublished(), 404);

        $key = BlogPostLike::keyFor($request);
        $newGuestToken = null;

        if ($key === null) {
            $newGuestToken = (string) Str::uuid();
            $key = "guest:{$newGuestToken}";
        }

        $existing = $post->likes()->where('liker_key', $key)->first();

        if ($existing) {
            $existing->delete();
        } else {
            $post->likes()->firstOrCreate(['liker_key' => $key]);
        }

        $response = response()->json([
            'liked' => $existing === null,
            'likes_count' => $post->likes()->count(),
        ]);

        return $newGuestToken
            ? $response->withCookie(Cookie::make(BlogPostLike::GUEST_COOKIE, $newGuestToken, self::GUEST_COOKIE_MINUTES))
            : $response;
    }
}
