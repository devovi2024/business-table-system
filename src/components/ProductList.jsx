import React, { useEffect, useState, Fragment } from "react";
import { useDispatch, useSelector } from "react-redux";
import ReactPaginate from "react-paginate";
import {
  loadProductsFromLocal,
  SetPerPage,
  SetCurrentPage,
  SetSearchTerm,
} from "../redux/state-slice/productSlice";
import { useCombobox } from "downshift";
import { motion, AnimatePresence } from "framer-motion";

// Custom debounce hook for search input optimization
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

const perPageOptions = [5, 10, 20, 50];

const ProductList = () => {
  const dispatch = useDispatch();

  const {
    filteredProducts,
    total,
    currentPage,
    perPage,
    loading,
    error,
  } = useSelector((state) => state.product);

  const [searchTerm, setSearchTermLocal] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Load products once on mount
  useEffect(() => {
    dispatch(loadProductsFromLocal());
  }, [dispatch]);

  // Dispatch search term on debounce
  useEffect(() => {
    dispatch(SetSearchTerm(debouncedSearchTerm));
  }, [debouncedSearchTerm, dispatch]);

  const pageCount = total > 0 ? Math.ceil(total / perPage) : 0;

  const handlePageClick = (event) => {
    dispatch(SetCurrentPage(event.selected + 1));
  };

  // Downshift combobox setup for items per page selection
  const {
    isOpen,
    getToggleButtonProps,
    getMenuProps,
    getInputProps,
    getItemProps,
    highlightedIndex,
    selectedItem,
  } = useCombobox({
    items: perPageOptions,
    selectedItem: perPage,
    onSelectedItemChange: ({ selectedItem }) => {
      if (selectedItem) dispatch(SetPerPage(selectedItem));
    },
  });

  // Calculate current page's products slice
  const startIndex = (currentPage - 1) * perPage;
  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + perPage
  );

  return (
    <Fragment>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto rounded-lg shadow-lg bg-gradient-to-br from-[#0a0f2c] via-[#0e1b40] to-[#081028] text-white">
        {/* Total count display */}
        <div className="flex justify-end pb-3 ">
          <p className="text-sm text-gray-400">Total: {total} products</p>
        </div>

        {/* Search input and perPage selector */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <input
            type="text"
            placeholder="🔍 Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTermLocal(e.target.value)}
            className="w-full md:w-1/2 rounded-md px-4 py-2 bg-[#131b3a] border border-[#2b3b69] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-lg"
          />

          <div className="flex items-center gap-3">
            <span className="font-semibold text-gray-300 text-sm">Items:</span>
            <div className="relative w-24">
              <input
                {...getInputProps({
                  id: "perPageSelect",
                  readOnly: true,
                  className:
                    "rounded-md p-2 bg-[#131b3a] border border-[#2b3b69] text-white cursor-pointer w-full focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-md",
                  placeholder: "Select...",
                })}
              />
              <button
                type="button"
                {...getToggleButtonProps()}
                aria-label="toggle menu"
                className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white"
              >
                ▼
              </button>

              <ul
                {...getMenuProps()}
                className={`absolute z-10 mt-1 w-full bg-[#131b3a] border border-[#2b3b69] rounded-md shadow-lg overflow-auto max-h-60 ${
                  !isOpen ? "hidden" : ""
                }`}
              >
                {isOpen &&
                  perPageOptions.map((item, index) => (
                    <li
                      key={item}
                      {...getItemProps({ item, index })}
                      className={`cursor-pointer select-none py-2 pl-3 pr-9 ${
                        highlightedIndex === index
                          ? "bg-blue-600 text-white"
                          : "text-gray-200 hover:bg-[#1e2d5a]"
                      }`}
                    >
                      {item}
                      {selectedItem === item && (
                        <span className="absolute right-4 text-blue-300">✔</span>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Product list content */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.p
              key="loading"
              className="text-center py-16 text-gray-400 text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Loading...
            </motion.p>
          ) : error ? (
            <motion.p
              key="error"
              className="text-center py-16 text-red-400 font-semibold"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {error}
            </motion.p>
          ) : currentProducts.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16 text-gray-400"
            >
              <span className="text-5xl mb-4">📭</span>
              <p className="text-lg">No products found.</p>
            </motion.div>
          ) : (
            <motion.div
              key="product-table"
              className="overflow-x-auto rounded-lg border border-[#2b3b69] shadow-lg"
              style={{ maxHeight: 400 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <table className="min-w-full border-collapse">
                <thead className="bg-[#1e2d5a] uppercase tracking-wide">
                  <tr>
                    {[
                      "ID",
                      "Title",
                      "Price",
                      "Special Price",
                      "Category",
                      "Brand",
                      "Stock",
                      "Image",
                    ].map((header) => (
                      <th
                        key={header}
                        className="px-6 py-3 text-left text-sm font-semibold text-gray-200"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {currentProducts.map(
                    ({
                      id,
                      title,
                      price,
                      special_price,
                      category,
                      brand,
                      stock,
                      image,
                    }) => (
                      <tr
                        key={id}
                        className="hover:bg-[#162447] transition-colors"
                      >
                        <td className="px-6 py-4 text-sm">{id}</td>
                        <td className="px-6 py-4 text-sm font-medium">{title}</td>
                        <td className="px-6 py-4 text-sm">${price}</td>
                        <td className="px-6 py-4 text-sm">
                          {special_price ? `$${special_price}` : "-"}
                        </td>
                        <td className="px-6 py-4 text-sm">{category}</td>
                        <td className="px-6 py-4 text-sm">{brand}</td>
                        <td className="px-6 py-4 text-sm">{stock}</td>
                        <td className="px-6 py-4">
                          {image ? (
                            <img
                              src={image}
                              alt={title}
                              className="h-10 w-10 object-cover rounded"
                            />
                          ) : (
                            <span className="text-gray-500">No Image</span>
                          )}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        {pageCount > 0 && (
          <motion.div
            className="mt-8 flex mb-12 justify-center flex-wrap gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <ReactPaginate
              breakLabel="..."
              nextLabel="Next ›"
              onPageChange={handlePageClick}
              pageRangeDisplayed={3}
              marginPagesDisplayed={2}
              pageCount={pageCount}
              forcePage={currentPage - 1}
              previousLabel="‹ Prev"
              containerClassName="flex flex-wrap gap-2 text-gray-300"
              pageClassName="border border-[#2b3b69] rounded-md px-3 py-1 cursor-pointer hover:bg-[#1e2d5a]"
              activeClassName="bg-blue-600 text-white border-blue-600"
              previousClassName="border border-[#2b3b69] rounded-md px-3 py-1 hover:bg-[#1e2d5a]"
              nextClassName="border border-[#2b3b69] rounded-md px-3 py-1 hover:bg-[#1e2d5a]"
              disabledClassName="opacity-50 cursor-not-allowed"
            />
          </motion.div>
        )}
      </div>
    </Fragment>
  );
};

export default ProductList;
