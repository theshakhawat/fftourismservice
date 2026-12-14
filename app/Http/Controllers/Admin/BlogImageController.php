<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UploadBlogImageRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class BlogImageController extends Controller
{
    /**
     * Store a photo for use inside a post's text and return its address.
     */
    public function store(UploadBlogImageRequest $request): JsonResponse
    {
        $path = $request->file('image')->store('blog/content', 'public');

        return response()->json([
            'url' => Storage::disk('public')->url($path),
        ], 201);
    }
}
