
import React from 'react';
import ReactDOM from 'react-dom/client';
import Products from './Products.js';

// Mount the Products component if the blade has a mount point
const el = document.getElementById('product-inventory');
if (el) {
	const root = ReactDOM.createRoot(el);
	root.render(
		<React.StrictMode>
			<Products />
		</React.StrictMode>
	);
}

export default Products;

