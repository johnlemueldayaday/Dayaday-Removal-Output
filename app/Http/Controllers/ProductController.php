<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $products = Product::orderBy('id', 'desc')->get();
        return response()->json($products);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Handle JSON requests
        if ($request->isJson()) {
            $data = $request->validate([
                'name' => 'required|string|max:255',
                'product_id' => 'required|string|max:100|unique:products,product_id',
                'quantity' => 'nullable|integer|min:0',
                'price' => 'nullable|numeric|min:0',
                'category' => 'nullable|string|max:100',
            ]);
        } else {
            // Handle form data with file upload
            $data = $request->validate([
                'name' => 'required|string|max:255',
                'product_id' => 'required|string|max:100|unique:products,product_id',
                'quantity' => 'nullable|integer|min:0',
                'price' => 'nullable|numeric|min:0',
                'category' => 'nullable|string|max:100',
                'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // Handle image upload
            if ($request->hasFile('image')) {
                $path = $request->file('image')->store('products', 'public');
                $data['image'] = $path;
            }
        }

        $product = Product::create($data);

        return response()->json($product, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Product $product)
    {
        return response()->json($product);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product)
    {
        // Handle JSON requests
        if ($request->isJson()) {
            $data = $request->validate([
                'name' => 'required|string|max:255',
                'product_id' => 'required|string|max:100|unique:products,product_id,' . $product->id,
                'quantity' => 'nullable|integer|min:0',
                'price' => 'nullable|numeric|min:0',
                'category' => 'nullable|string|max:100',
            ]);
        } else {
            // Handle form data with file upload
            $data = $request->validate([
                'name' => 'required|string|max:255',
                'product_id' => 'required|string|max:100|unique:products,product_id,' . $product->id,
                'quantity' => 'nullable|integer|min:0',
                'price' => 'nullable|numeric|min:0',
                'category' => 'nullable|string|max:100',
                'image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);

            // Handle image upload
            if ($request->hasFile('image')) {
                // Delete old image if exists
                if ($product->image) {
                    \Storage::disk('public')->delete($product->image);
                }
                
                $path = $request->file('image')->store('products', 'public');
                $data['image'] = $path;
            }
        }

        $product->update($data);

        return response()->json($product);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product)
    {
        // Delete associated image if exists
        if ($product->image) {
            \Storage::disk('public')->delete($product->image);
        }
        
        $product->delete();
        return response()->json(null, 204);
    }
}
