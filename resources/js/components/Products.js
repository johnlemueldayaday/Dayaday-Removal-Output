import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom/client';

// Helper function to format price with commas and peso sign
function formatPrice(price) {
    if (price === null || price === undefined || price === '') return '₱0.00';
    return `₱${parseFloat(price).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}

function numberOrEmpty(v) {
    if (v === null || v === undefined || v === '') return '';
    return Number(v);
}

function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({
        id: null,
        name: '',
        product_id: '',
        quantity: '',
        price: '',
        category: '',
        image: null
    });

    const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'];
    const apiBase = '/api/products';

	useEffect(() => {
		fetchList();
	}, []);

	async function fetchList() {
		setLoading(true);
		try {
			const res = await fetch('/api/products');
			const data = await res.json();
			setProducts(Array.isArray(data) ? data : []);
		} catch (e) {
			console.error(e);
			setProducts([]);
		} finally {
			setLoading(false);
		}
	}

    function resetForm() {
        setForm({ 
            id: null, 
            name: '', 
            product_id: '', 
            quantity: '', 
            price: '',
            category: '',
            image: null
        });
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setForm({ ...form, image: file });
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    async function handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('name', form.name);
        formData.append('product_id', form.product_id);
        formData.append('quantity', numberOrEmpty(form.quantity));
        formData.append('price', numberOrEmpty(form.price));
        formData.append('category', form.category);
        if (form.image) {
            formData.append('image', form.image);
        }

        try {
            let res;
            const headers = {};
            
            // Only set Content-Type to multipart/form-data if we have a file
            if (!form.image) {
                headers['Content-Type'] = 'application/json';
                headers['Accept'] = 'application/json';
            }

            if (form.id) {
                // For updates, we need to use POST with _method=PUT for file uploads
                if (form.image) {
                    formData.append('_method', 'PUT');
                    res = await fetch(`${apiBase}/${form.id}`, {
                        method: 'POST',
                        body: formData
                    });
                } else {
                    const payload = Object.fromEntries(formData);
                    res = await fetch(`${apiBase}/${form.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                }
            } else {
                if (form.image) {
                    res = await fetch(apiBase, {
                        method: 'POST',
                        body: formData
                    });
                } else {
                    const payload = Object.fromEntries(formData);
                    res = await fetch(apiBase, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                }
            }

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Request failed');
            }
            
            await fetchList();
            resetForm();
            setShowModal(false);
        } catch (err) {
            console.error(err);
            alert(`Save failed: ${err.message}`);
        }
    }

	async function handleDelete(id) {
		if (!confirm('Delete this product?')) return;
		try {
			const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE', headers: { Accept: 'application/json' } });
			if (!res.ok) throw new Error('Delete failed');
			await fetchList();
		} catch (err) {
			console.error(err);
			alert('Delete failed — check console');
		}
	}

    function handleEdit(p) {
        setForm({ 
            id: p.id, 
            name: p.name ?? '', 
            product_id: p.product_id ?? '', 
            quantity: p.quantity ?? '', 
            price: p.price ?? '',
            category: p.category ?? '',
            image: p.image ? p.image : null
        });
        
        if (p.image) {
            setImagePreview(`/storage/${p.image}`);
        } else {
            setImagePreview(null);
        }
        
        setShowModal(true);
    }

    const visible = products.filter(p => !filter || 
        (p.name || '').toLowerCase().includes(filter.toLowerCase()) ||
        (p.product_id || '').toLowerCase().includes(filter.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold">Dayaday Inventory Management</h1>
                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <input
                            type="text"
                            className="border rounded-lg px-4 py-2 pl-10 w-64 focus:outline-none focus:ring-2 focus:ring-gray-300"
                            placeholder="Search products..."
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        />
                        <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <button 
                        onClick={() => {
                            resetForm();
                            setShowModal(true);
                        }}
                        className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                    >
                        + Add Product
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="py-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-600"></div>
                    <p className="mt-2 text-gray-600">Loading products...</p>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {visible.map((product) => (
                                    <tr key={product.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                {product.image ? (
                                                    <div className="flex-shrink-0 h-10 w-10">
                                                        <img className="h-10 w-10 rounded-md object-cover" src={`/storage/${product.image}`} alt={product.name} />
                                                    </div>
                                                ) : (
                                                    <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-md flex items-center justify-center">
                                                        <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                    </div>
                                                )}
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{product.product_id}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                                {product.category || 'Uncategorized'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{product.quantity}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatPrice(product.price)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleEdit(product)}
                                                className="text-gray-600 hover:text-gray-900 mr-3"
                                                title="Edit"
                                            >
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="text-gray-600 hover:text-red-600"
                                                title="Delete"
                                            >
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {visible.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                            </svg>
                                            <h3 className="mt-2 text-sm font-medium">No products found</h3>
                                            <p className="mt-1 text-sm">Get started by adding a new product.</p>
                                            <div className="mt-6">
                                                <button
                                                    onClick={() => setShowModal(true)}
                                                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                                                >
                                                    <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                                        <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                                                    </svg>
                                                    New Product
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {/* Product Modal */}
            {showModal && (
                <div className="fixed inset-0 overflow-y-auto z-50">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        {/* Background overlay */}
                        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                            <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
                        </div>

                        {/* Modal panel */}
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="sm:flex sm:items-start">
                                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                                {form.id ? 'Edit Product' : 'Add New Product'}
                                            </h3>
                                            <button
                                                type="button"
                                                className="text-gray-400 hover:text-gray-500"
                                                onClick={() => {
                                                    resetForm();
                                                    setShowModal(false);
                                                }}
                                            >
                                                <span className="sr-only">Close</span>
                                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                        
                                        <div className="mt-6">
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                {/* Image Upload */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Product Image
                                                    </label>
                                                    <div className="mt-1 flex items-center">
                                                        <div className="w-20 h-20 rounded-md overflow-hidden bg-gray-100 flex items-center justify-center">
                                                            {imagePreview ? (
                                                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <svg className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                                </svg>
                                                            )}
                                                        </div>
                                                        <div className="ml-4">
                                                            <label className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none">
                                                                <span>Upload</span>
                                                                <input 
                                                                    type="file" 
                                                                    className="sr-only" 
                                                                    onChange={handleImageChange}
                                                                    accept="image/*"
                                                                    ref={fileInputRef}
                                                                />
                                                            </label>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Product Name */}
                                                <div>
                                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                                        Product Name <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        id="name"
                                                        required
                                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                                                        value={form.name}
                                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                                    />
                                                </div>

                                                {/* Product ID */}
                                                <div>
                                                    <label htmlFor="product_id" className="block text-sm font-medium text-gray-700">
                                                        Product ID <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        id="product_id"
                                                        required
                                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                                                        value={form.product_id}
                                                        onChange={e => setForm({ ...form, product_id: e.target.value })}
                                                    />
                                                </div>

                                                {/* Category */}
                                                <div>
                                                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                                                        Category
                                                    </label>
                                                    <select
                                                        id="category"
                                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                                                        value={form.category}
                                                        onChange={e => setForm({ ...form, category: e.target.value })}
                                                    >
                                                        <option value="">Select a category</option>
                                                        {categories.map(category => (
                                                            <option key={category} value={category}>{category}</option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    {/* Quantity */}
                                                    <div>
                                                        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
                                                            Quantity
                                                        </label>
                                                        <input
                                                            type="number"
                                                            id="quantity"
                                                            min="0"
                                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                                                            value={form.quantity}
                                                            onChange={e => setForm({ ...form, quantity: e.target.value })}
                                                        />
                                                    </div>

                                                    {/* Price */}
                                                    <div>
                                                        <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                                                            Price
                                                        </label>
                                                        <div className="mt-1 relative rounded-md shadow-sm">
                                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                                <span className="text-gray-500 sm:text-sm">₱</span>
                                                            </div>
                                                            <input
                                                                type="number"
                                                                id="price"
                                                                min="0"
                                                                step="0.01"
                                                                className="focus:ring-black focus:border-black block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md py-2 pl-7"
                                                                placeholder="0.00"
                                                                value={form.price}
                                                                onChange={e => setForm({ ...form, price: e.target.value })}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                                    <button
                                                        type="submit"
                                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-black text-base font-medium text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black sm:col-start-2 sm:text-sm"
                                                    >
                                                        {form.id ? 'Update Product' : 'Add Product'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black sm:mt-0 sm:col-start-1 sm:text-sm"
                                                        onClick={() => {
                                                            resetForm();
                                                            setShowModal(false);
                                                        }}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Products;

// Also auto-mount if a `product-inventory` element exists for non-router usage
if (document.getElementById('product-inventory') && !window.__products_mounted) {
    const el = document.getElementById('product-inventory');
	const root = ReactDOM.createRoot(el);
	root.render(
		<React.StrictMode>
			<Products />
		</React.StrictMode>
	);
	window.__products_mounted = true;
}
