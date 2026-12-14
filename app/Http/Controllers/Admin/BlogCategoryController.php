<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBlogCategoryRequest;
use App\Models\BlogCategory;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class BlogCategoryController extends Controller
{
    /**
     * List every blog category with how many posts it has.
     */
    public function index(): Response
    {
        return Inertia::render('Admin/BlogCategories', [
            'categories' => BlogCategory::query()
                ->withCount('posts')
                ->ordered()
                ->get()
                ->map(fn (BlogCategory $category) => [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'posts_count' => $category->posts_count,
                ]),
        ]);
    }

    /**
     * Add a category.
     */
    public function store(StoreBlogCategoryRequest $request): RedirectResponse
    {
        BlogCategory::create($request->validated());

        Inertia::flash('success', "\"{$request->validated('name')}\" was added.");

        return to_route('admin.blog-categories.index');
    }

    /**
     * Rename a category.
     */
    public function update(StoreBlogCategoryRequest $request, BlogCategory $category): RedirectResponse
    {
        $category->update($request->validated());

        Inertia::flash('success', 'Category updated.');

        return to_route('admin.blog-categories.index');
    }

    /**
     * Delete a category. Its posts stay, without a category.
     */
    public function destroy(BlogCategory $category): RedirectResponse
    {
        $category->delete();

        Inertia::flash('success', "\"{$category->name}\" was deleted.");

        return to_route('admin.blog-categories.index');
    }
}
