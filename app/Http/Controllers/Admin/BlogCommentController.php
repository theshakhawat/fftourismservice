<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBlogCommentReplyRequest;
use App\Models\BlogComment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BlogCommentController extends Controller
{
    /**
     * Visibility tabs on the list, in order.
     *
     * @var array<int, string>
     */
    private const array TABS = ['all', 'visible', 'hidden'];

    /**
     * List comments, newest first, with the post they belong to.
     */
    public function index(Request $request): Response
    {
        $tab = in_array($request->query('show'), self::TABS, true) ? $request->query('show') : 'all';
        $search = trim((string) $request->query('search', ''));

        $request->user()->unreadNotifications()->where('data->kind', 'comment')->update(['read_at' => now()]);

        $comments = BlogComment::query()
            ->with(['post:id,title,slug', 'parent:id,name'])
            ->when($tab !== 'all', fn (Builder $query) => $query->where('is_visible', $tab === 'visible'))
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('body', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (BlogComment $comment) => [
                'id' => $comment->id,
                'name' => $comment->name,
                'email' => $comment->email,
                'body' => $comment->body,
                'is_visible' => $comment->is_visible,
                'is_admin_reply' => $comment->is_admin_reply,
                'reply_to' => $comment->parent?->name,
                'post' => $comment->post ? ['title' => $comment->post->title, 'url' => route('blog.show', $comment->post, absolute: false)] : null,
                'date' => $comment->created_at->diffForHumans(),
                'date_full' => $comment->created_at->format('j M Y, g:i A'),
            ]);

        return Inertia::render('Admin/BlogComments', [
            'comments' => $comments,
            'filters' => ['show' => $tab, 'search' => $search],
            'counts' => [
                'all' => BlogComment::query()->count(),
                'visible' => BlogComment::query()->where('is_visible', true)->count(),
                'hidden' => BlogComment::query()->where('is_visible', false)->count(),
            ],
        ]);
    }

    /**
     * Show or hide a comment on the website.
     */
    public function update(Request $request, BlogComment $comment): RedirectResponse
    {
        $comment->update($request->validate(['is_visible' => ['required', 'boolean']]));

        Inertia::flash('success', $comment->is_visible ? 'Comment is shown on the website.' : 'Comment hidden from the website.');

        return back();
    }

    /**
     * Reply to a comment publicly, as the site's team.
     */
    public function reply(StoreBlogCommentReplyRequest $request, BlogComment $comment): RedirectResponse
    {
        BlogComment::create([
            'blog_post_id' => $comment->blog_post_id,
            'parent_id' => $comment->parent_id ?? $comment->id,
            'user_id' => $request->user()->id,
            'name' => $request->user()->name,
            'email' => $request->user()->email,
            'body' => $request->validated('body'),
            'is_admin_reply' => true,
            'ip_address' => $request->ip(),
        ]);

        Inertia::flash('success', 'Your reply was posted.');

        return back();
    }

    /**
     * Delete a comment and its replies.
     */
    public function destroy(BlogComment $comment): RedirectResponse
    {
        $replies = $comment->replies()->count();
        $comment->delete();

        Inertia::flash('success', $replies > 0
            ? sprintf('Comment and %d %s deleted.', $replies, Str::plural('reply', $replies))
            : 'Comment deleted.');

        return back();
    }
}
