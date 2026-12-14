<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Http\Request;

/**
 * A "like" on a blog post. `liker_key` is "user:<id>" for members or "guest:<token>" for visitors.
 */
#[Fillable(['blog_post_id', 'liker_key'])]
class BlogPostLike extends Model
{
    /**
     * Cookie that remembers a guest's likes on this browser.
     */
    public const string GUEST_COOKIE = 'blog_visitor';

    /**
     * Who is liking: "user:<id>" when signed in, "guest:<token>" from the browser cookie, or null for a new guest.
     */
    public static function keyFor(Request $request): ?string
    {
        if ($request->user()) {
            return 'user:'.$request->user()->id;
        }

        $token = $request->cookie(self::GUEST_COOKIE);

        return is_string($token) && preg_match('/^[A-Za-z0-9-]{20,64}$/', $token) ? "guest:{$token}" : null;
    }

    /**
     * @return BelongsTo<BlogPost, $this>
     */
    public function post(): BelongsTo
    {
        return $this->belongsTo(BlogPost::class, 'blog_post_id');
    }
}
