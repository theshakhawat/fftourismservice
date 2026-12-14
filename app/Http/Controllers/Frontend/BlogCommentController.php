<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StoreBlogCommentRequest;
use App\Models\BlogComment;
use App\Models\BlogPost;
use App\Models\User;
use App\Notifications\BlogCommentPosted;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;

class BlogCommentController extends Controller
{
    /**
     * Post a comment, or a reply to one, and let the admins know.
     * Replies to replies are attached to the same thread.
     */
    public function store(StoreBlogCommentRequest $request, BlogPost $post): RedirectResponse
    {
        abort_unless($post->isPublished() && $post->allow_comments, 403);

        $parentId = $request->validated('parent_id');

        if ($parentId) {
            $parentId = BlogComment::query()->whereKey($parentId)->value('parent_id') ?? $parentId;
        }

        $comment = $post->comments()->create([
            ...$request->safe()->only(['name', 'email', 'body']),
            'parent_id' => $parentId,
            'user_id' => $request->user()?->id,
            'ip_address' => $request->ip(),
        ]);

        Notification::send(
            User::query()->admins()->get(),
            new BlogCommentPosted($comment->setRelation('post', $post)),
        );

        Inertia::flash('success', $parentId ? 'Your reply was posted.' : 'Thanks! Your comment was posted.');

        return back();
    }
}
