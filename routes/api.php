<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the framework and are typically assigned the
| "api" middleware group which provides sensible defaults.
|
*/

Route::middleware('api')->group(function () {
    Route::get('/status', function (Request $request) {
        return ['status' => 'ok'];
    });

    // API resource for products (uses `App\\Http\\Controllers\\ProductController`)
    Route::apiResource('products', ProductController::class);
});
